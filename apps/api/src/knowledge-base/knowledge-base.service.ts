import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, AITaskType, KnowledgeIngestionStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import { cosineSimilarity, EmbeddingService } from "./embedding.service";
import {
  CreateKnowledgeChunkDto,
  CreateKnowledgeSourceDto,
  IngestKnowledgeSourceDto,
  RetrieveKnowledgeDto
} from "./knowledge-base.dto";

const retrievalModelName = "aiobe-knowledge-retrieval-cosine-v1";

const knowledgeSourceSelect = {
  id: true,
  courseVersionId: true,
  title: true,
  description: true,
  uri: true,
  ingestionStatus: true,
  chunkCount: true,
  lastIngestedAt: true,
  ingestionError: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.KnowledgeSourceSelect;

const knowledgeChunkSelect = {
  id: true,
  knowledgeSourceId: true,
  sectionLabel: true,
  content: true,
  embeddingProvider: true,
  embeddingModel: true,
  embeddingDimension: true,
  embeddedAt: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  knowledgeSource: {
    select: {
      id: true,
      courseVersionId: true,
      title: true,
      uri: true
    }
  }
} satisfies Prisma.KnowledgeChunkSelect;

const retrievalChunkSelect = {
  ...knowledgeChunkSelect,
  embedding: true
} satisfies Prisma.KnowledgeChunkSelect;

export type KnowledgeRetrievalResult = {
  knowledgeSourceId: string;
  knowledgeChunkId: string;
  title: string;
  sectionLabel: string | null;
  uri: string | null;
  excerpt: string;
  score: number;
};

@Injectable()
export class KnowledgeBaseService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService
  ) {}

  listSources(actor: ActorContext, courseVersionId?: string) {
    if (courseVersionId) {
      this.assertCourseVersionScope(actor, courseVersionId);
    }
    return this.prisma.knowledgeSource.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        ...(courseVersionId ? { OR: [{ courseVersionId }, { courseVersionId: null }] } : {})
      },
      select: knowledgeSourceSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createSource(actor: ActorContext, dto: CreateKnowledgeSourceDto) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.courseVersionId) {
        this.assertCourseVersionScope(actor, dto.courseVersionId);
        await this.ensureCourseVersion(dto.courseVersionId, tx);
      }
      const record = await tx.knowledgeSource.create({ data: dto, select: knowledgeSourceSelect });
      await this.audit.record(actor, this.auditInput("created", "KnowledgeSource", record.id), tx);
      return record;
    });
  }

  archiveSource(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const source = await this.ensureSource(id, tx);
      if (source.courseVersionId) {
        this.assertCourseVersionScope(actor, source.courseVersionId);
      }
      await tx.knowledgeChunk.updateMany({
        where: { knowledgeSourceId: id, status: AcademicRecordStatus.ACTIVE },
        data: { status: AcademicRecordStatus.ARCHIVED }
      });
      const record = await tx.knowledgeSource.update({
        where: { id },
        data: {
          status: AcademicRecordStatus.ARCHIVED,
          ingestionStatus: KnowledgeIngestionStatus.ARCHIVED
        },
        select: knowledgeSourceSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "KnowledgeSource", record.id), tx);
      return record;
    });
  }

  listChunks(actor: ActorContext, knowledgeSourceId?: string) {
    return this.prisma.knowledgeChunk.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        ...(knowledgeSourceId ? { knowledgeSourceId } : {}),
        knowledgeSource: this.sourceWhereForActor(actor)
      },
      select: knowledgeChunkSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async createChunk(actor: ActorContext, dto: CreateKnowledgeChunkDto) {
    const source = await this.ensureSource(dto.knowledgeSourceId, this.prisma);
    if (source.courseVersionId) {
      this.assertCourseVersionScope(actor, source.courseVersionId);
    }
    const embedding = await this.embeddings.embed(`${dto.sectionLabel ?? ""} ${dto.content}`);

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.knowledgeChunk.create({
        data: {
          knowledgeSourceId: dto.knowledgeSourceId,
          sectionLabel: dto.sectionLabel,
          content: dto.content,
          embedding: embedding.embedding,
          embeddingProvider: embedding.provider,
          embeddingModel: embedding.model,
          embeddingDimension: embedding.embedding.length,
          embeddedAt: new Date()
        },
        select: knowledgeChunkSelect
      });
      await this.refreshSourceIngestionMetadata(dto.knowledgeSourceId, tx);
      await this.audit.record(actor, this.auditInput("created", "KnowledgeChunk", record.id), tx);
      return record;
    });
  }

  async ingestSource(actor: ActorContext, id: string, dto: IngestKnowledgeSourceDto) {
    const source = await this.ensureSource(id, this.prisma);
    if (source.courseVersionId) {
      this.assertCourseVersionScope(actor, source.courseVersionId);
    }

    const chunks = chunkDocument(dto.content, dto.chunkSize ?? 140);
    if (chunks.length === 0) {
      throw new BadRequestException("Knowledge source ingestion requires non-empty document content.");
    }

    try {
      const embeddedChunks = await Promise.all(
        chunks.map(async (content, index) => ({
          sectionLabel: `Chunk ${index + 1}`,
          content,
          embedding: await this.embeddings.embed(content)
        }))
      );

      return await this.prisma.$transaction(async (tx) => {
        await tx.knowledgeChunk.updateMany({
          where: { knowledgeSourceId: id, status: AcademicRecordStatus.ACTIVE },
          data: { status: AcademicRecordStatus.ARCHIVED }
        });

        for (const chunk of embeddedChunks) {
          await tx.knowledgeChunk.create({
            data: {
              knowledgeSourceId: id,
              sectionLabel: chunk.sectionLabel,
              content: chunk.content,
              embedding: chunk.embedding.embedding,
              embeddingProvider: chunk.embedding.provider,
              embeddingModel: chunk.embedding.model,
              embeddingDimension: chunk.embedding.embedding.length,
              embeddedAt: new Date()
            }
          });
        }

        const record = await tx.knowledgeSource.update({
          where: { id },
          data: {
            ingestionStatus: KnowledgeIngestionStatus.INGESTED,
            chunkCount: embeddedChunks.length,
            lastIngestedAt: new Date(),
            ingestionError: null
          },
          select: knowledgeSourceSelect
        });
        await this.audit.record(
          actor,
          {
            ...this.auditInput("ingested", "KnowledgeSource", record.id),
            metadata: { chunkCount: embeddedChunks.length }
          },
          tx
        );
        return record;
      });
    } catch (error) {
      await this.prisma.knowledgeSource.update({
        where: { id },
        data: {
          ingestionStatus: KnowledgeIngestionStatus.FAILED,
          ingestionError: error instanceof Error ? error.message.slice(0, 500) : "Unknown ingestion failure"
        }
      });
      throw new BadRequestException("Knowledge source ingestion failed.");
    }
  }

  async retrieve(actor: ActorContext, dto: RetrieveKnowledgeDto) {
    const sources = await this.retrieveForCourse(dto.courseVersionId, dto.query, dto.limit, actor);
    const usageLog = await this.prisma.aIUsageLog.create({
      data: {
        userId: actor.userId,
        courseVersionId: dto.courseVersionId,
        taskType: AITaskType.RAG_RETRIEVAL,
        promptMetadata: {
          query: dto.query,
          permissionScope: {
            role: actor.role,
            scopeType: actor.scopeType,
            scopeId: actor.scopeId
          }
        },
        model: retrievalModelName,
        inputTokens: estimateTokens(dto.query),
        outputTokens: estimateTokens(JSON.stringify(sources)),
        sourceDocuments: sourceDocumentsJson(sources),
        outputType: "KNOWLEDGE_RETRIEVAL"
      },
      select: { id: true }
    });
    await this.audit.record(actor, this.auditInput("created", "AIUsageLog", usageLog.id));

    return {
      usageLogId: usageLog.id,
      citations: sources,
      noReliableSource: sources.length === 0,
      message: sources.length === 0 ? "No reliable knowledge-base source was found for this query." : null
    };
  }

  async retrieveForCourse(
    courseVersionId: string,
    query: string,
    limit = 3,
    actor?: ActorContext
  ): Promise<KnowledgeRetrievalResult[]> {
    if (actor) {
      this.assertCourseVersionScope(actor, courseVersionId);
    }
    await this.ensureCourseVersion(courseVersionId, this.prisma);
    const terms = tokenize(query);
    if (terms.length === 0) {
      return [];
    }

    const queryEmbedding = await this.embeddings.embed(query);
    const chunks = await this.prisma.knowledgeChunk.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        knowledgeSource: {
          status: AcademicRecordStatus.ACTIVE,
          OR: [{ courseVersionId }, { courseVersionId: null }]
        }
      },
      select: retrievalChunkSelect
    });

    return chunks
      .map((chunk) => {
        const lexicalMatches = scoreChunk(`${chunk.sectionLabel ?? ""} ${chunk.content}`, terms);
        const lexicalScore = lexicalMatches / terms.length;
        const vectorScore =
          chunk.embedding.length > 0 ? Math.max(0, cosineSimilarity(queryEmbedding.embedding, chunk.embedding)) : 0;
        const score = lexicalScore > 0 ? lexicalScore * 0.72 + vectorScore * 0.28 : Math.max(0, vectorScore - 0.55);
        return { chunk, score };
      })
      .filter((item) => item.score >= 0.15)
      .sort((first, second) => second.score - first.score)
      .slice(0, Math.max(1, limit))
      .map(({ chunk, score }) => ({
        knowledgeSourceId: chunk.knowledgeSource.id,
        knowledgeChunkId: chunk.id,
        title: chunk.knowledgeSource.title,
        sectionLabel: chunk.sectionLabel,
        uri: chunk.knowledgeSource.uri,
        excerpt: buildExcerpt(chunk.content, terms),
        score: Number(score.toFixed(4))
      }));
  }

  private requireRecord<T>(record: T | null, entityType: string): T {
    if (!record) {
      throw new NotFoundException(`${entityType} was not found.`);
    }
    return record;
  }

  private auditInput(action: string, entityType: string, entityId: string) {
    return { action: `${entityType}.${action}`, entityType, entityId };
  }

  private async ensureCourseVersion(id: string, tx: Prisma.TransactionClient | PrismaService) {
    const record = this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id }, select: { id: true, status: true } }),
      "CourseVersion"
    );
    this.assertActive(record.status, "CourseVersion");
    return record;
  }

  private async ensureSource(id: string, tx: Prisma.TransactionClient | PrismaService) {
    const record = this.requireRecord(
      await tx.knowledgeSource.findUnique({
        where: { id },
        select: { id: true, courseVersionId: true, status: true }
      }),
      "KnowledgeSource"
    );
    this.assertActive(record.status, "KnowledgeSource");
    return record;
  }

  private sourceWhereForActor(actor: ActorContext): Prisma.KnowledgeSourceWhereInput {
    if (actor.scopeType === "COURSE_VERSION" && actor.scopeId) {
      return {
        OR: [{ courseVersionId: actor.scopeId }, { courseVersionId: null }]
      };
    }
    return {};
  }

  private assertCourseVersionScope(actor: ActorContext, courseVersionId: string) {
    if (actor.scopeType === "COURSE_VERSION" && actor.scopeId && actor.scopeId !== courseVersionId) {
      throw new BadRequestException("Knowledge retrieval is limited to the actor's CourseVersion scope.");
    }
  }

  private async refreshSourceIngestionMetadata(knowledgeSourceId: string, tx: Prisma.TransactionClient) {
    const chunkCount = await tx.knowledgeChunk.count({
      where: { knowledgeSourceId, status: AcademicRecordStatus.ACTIVE }
    });
    await tx.knowledgeSource.update({
      where: { id: knowledgeSourceId },
      data: {
        ingestionStatus: chunkCount > 0 ? KnowledgeIngestionStatus.INGESTED : KnowledgeIngestionStatus.REGISTERED,
        chunkCount,
        lastIngestedAt: chunkCount > 0 ? new Date() : null,
        ingestionError: null
      }
    });
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}

export function sourceDocumentsJson(sources: KnowledgeRetrievalResult[]): Prisma.InputJsonValue {
  return sources.map((source) => ({
    knowledgeSourceId: source.knowledgeSourceId,
    knowledgeChunkId: source.knowledgeChunkId,
    title: source.title,
    sectionLabel: source.sectionLabel,
    uri: source.uri
  }));
}

function chunkDocument(content: string, chunkSize: number) {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const words = paragraphs.length > 0 ? paragraphs.join("\n\n").split(/\s+/) : content.trim().split(/\s+/);
  if (words.length === 0 || !words[0]) {
    return [];
  }

  const chunks: string[] = [];
  for (let index = 0; index < words.length; index += chunkSize) {
    chunks.push(words.slice(index, index + chunkSize).join(" "));
  }
  return chunks;
}

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((term) => term.length >= 3);
}

function scoreChunk(value: string, terms: string[]) {
  const normalized = ` ${value.toLowerCase()} `;
  return terms.reduce((score, term) => score + (normalized.includes(term) ? 1 : 0), 0);
}

function buildExcerpt(content: string, terms: string[]) {
  const lower = content.toLowerCase();
  const firstTerm = terms.find((term) => lower.includes(term));
  if (!firstTerm) {
    return content.slice(0, 240);
  }
  const index = Math.max(0, lower.indexOf(firstTerm) - 80);
  return content.slice(index, index + 240);
}

function estimateTokens(value: string) {
  return Math.max(1, Math.ceil(value.trim().split(/\s+/).filter(Boolean).length * 1.3));
}
