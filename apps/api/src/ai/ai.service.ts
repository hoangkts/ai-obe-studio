import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import {
  AcademicRecordStatus,
  AIFeedbackType,
  AITaskType,
  EvidenceSourceType,
  EvidenceTagSuggestionStatus,
  Prisma,
  SubmissionStatus
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { EvidenceService } from "../evidence/evidence.service";
import { KnowledgeBaseService, KnowledgeRetrievalResult, sourceDocumentsJson } from "../knowledge-base/knowledge-base.service";
import { PrismaService } from "../prisma/prisma.service";
import { AIRetrieveDto, AskAITutorDto, CreateAICritiqueDto, SuggestEvidenceTagsDto } from "./ai.dto";
import { AI_ADVISORY_NOTICE, buildStructuredCritique } from "./ai-policy";

const aiFeedbackSelect = {
  id: true,
  submissionId: true,
  usageLogId: true,
  requestedByUserId: true,
  feedbackType: true,
  advisoryNotice: true,
  summary: true,
  structuredResponse: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AIFeedbackSelect;

const evidenceTagSuggestionSelect = {
  id: true,
  evidenceId: true,
  suggestedByUsageLogId: true,
  outcomeType: true,
  outcomeId: true,
  code: true,
  title: true,
  confidence: true,
  rationale: true,
  status: true,
  reviewedByUserId: true,
  reviewedAt: true,
  reviewNote: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.EvidenceTagSuggestionSelect;

type EvidenceTagSuggestionRecord = Prisma.EvidenceTagSuggestionGetPayload<{
  select: typeof evidenceTagSuggestionSelect;
}>;

@Injectable()
export class AIService {
  private readonly modelName = "aiobe-advisory-simulator-v1";

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(EvidenceService) private readonly evidence: EvidenceService,
    @Inject(KnowledgeBaseService) private readonly knowledge: KnowledgeBaseService
  ) {}

  createCritique(actor: ActorContext, dto: CreateAICritiqueDto) {
    return this.prisma.$transaction(async (tx) => {
      const submission = await this.ensureSubmissionForAI(dto.submissionId, tx);
      this.assertSubmissionAccess(actor, submission.studentUserId);
      const structured = buildStructuredCritique({
        submissionTitle: submission.title,
        submissionContent: submission.content,
        prompt: dto.prompt,
        focus: dto.focus
      });
      const usageLog = await tx.aIUsageLog.create({
        data: {
          userId: actor.userId,
          courseVersionId: submission.courseVersionId,
          submissionId: submission.id,
          taskType: AITaskType.CRITIQUE,
          promptMetadata: {
            prompt: dto.prompt,
            focus: dto.focus ?? null,
            submissionTitle: submission.title,
            safety: { advisoryOnly: true, officialGrade: false }
          },
          model: this.modelName,
          inputTokens: estimateTokens(`${dto.prompt} ${dto.focus ?? ""} ${submission.content ?? ""}`),
          outputTokens: estimateTokens(JSON.stringify(structured)),
          sourceDocuments: [],
          outputType: "STRUCTURED_AI_CRITIQUE"
        },
        select: { id: true }
      });
      await this.audit.record(actor, this.auditInput("created", "AIUsageLog", usageLog.id), tx);

      const feedback = await tx.aIFeedback.create({
        data: {
          submissionId: submission.id,
          usageLogId: usageLog.id,
          requestedByUserId: actor.userId,
          feedbackType: AIFeedbackType.CRITIQUE,
          advisoryNotice: structured.advisoryNotice,
          summary: structured.summary,
          structuredResponse: structured
        },
        select: aiFeedbackSelect
      });
      await this.audit.record(actor, this.auditInput("created", "AIFeedback", feedback.id), tx);

      const evidence = await this.evidence.createEvidenceInTransaction(
        actor,
        {
          sourceType: EvidenceSourceType.AI_FEEDBACK,
          aiFeedbackId: feedback.id,
          title: `AI critique: ${submission.title}`,
          summary: structured.summary
        },
        tx
      );

      return { ...feedback, evidenceId: evidence.id };
    });
  }

  async answerTutorQuestion(actor: ActorContext, dto: AskAITutorDto) {
    if (dto.submissionId) {
      await this.ensureSubmissionBelongsToCourse(dto.submissionId, dto.courseVersionId);
    }
    this.assertCourseVersionScope(actor, dto.courseVersionId);
    const sources = await this.knowledge.retrieveForCourse(dto.courseVersionId, dto.question, 3, actor);
    const answer = buildTutorAnswer(dto.question, sources);
    const usageLog = await this.prisma.aIUsageLog.create({
      data: {
        userId: actor.userId,
        courseVersionId: dto.courseVersionId,
        submissionId: dto.submissionId,
        taskType: AITaskType.TUTOR,
        promptMetadata: {
          question: dto.question,
          safety: { advisoryOnly: true, officialGrade: false }
        },
        model: this.modelName,
        inputTokens: estimateTokens(dto.question),
        outputTokens: estimateTokens(answer.answer),
        sourceDocuments: sourceDocumentsJson(sources),
        outputType: "AI_TUTOR_ANSWER"
      },
      select: { id: true }
    });
    await this.audit.record(actor, this.auditInput("created", "AIUsageLog", usageLog.id));

    return {
      usageLogId: usageLog.id,
      advisoryNotice: AI_ADVISORY_NOTICE,
      ...answer
    };
  }

  async retrieveContext(actor: ActorContext, dto: AIRetrieveDto) {
    this.assertCourseVersionScope(actor, dto.courseVersionId);
    const sources = await this.knowledge.retrieveForCourse(dto.courseVersionId, dto.query, dto.limit ?? 3, actor);
    const usageLog = await this.prisma.aIUsageLog.create({
      data: {
        userId: actor.userId,
        courseVersionId: dto.courseVersionId,
        taskType: AITaskType.RAG_RETRIEVAL,
        promptMetadata: { query: dto.query },
        model: this.modelName,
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

  async suggestEvidenceTags(actor: ActorContext, dto: SuggestEvidenceTagsDto) {
    const evidence = await this.prisma.evidence.findUnique({
      where: { id: dto.evidenceId },
      select: {
        id: true,
        title: true,
        summary: true,
        courseVersionId: true,
        studentUserId: true,
        status: true,
        outcomeSnapshots: {
          select: {
            id: true,
            outcomeType: true,
            outcomeId: true,
            code: true,
            title: true,
            source: true
          },
          orderBy: [{ outcomeType: "asc" }, { code: "asc" }]
        },
        tags: {
          where: { status: AcademicRecordStatus.ACTIVE },
          select: { outcomeType: true, outcomeId: true }
        },
        tagSuggestions: {
          where: {
            status: {
              in: [EvidenceTagSuggestionStatus.PENDING, EvidenceTagSuggestionStatus.APPROVED]
            }
          },
          select: { outcomeType: true, outcomeId: true }
        }
      }
    });
    if (!evidence) {
      throw new BadRequestException("Evidence was not found.");
    }
    if (evidence.status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException("Only active evidence can receive AI-suggested tags.");
    }
    if (actor.role === "STUDENT" && actor.userId !== evidence.studentUserId) {
      throw new BadRequestException("Students can only request AI tag suggestions for their own evidence.");
    }
    this.assertCourseVersionScope(actor, evidence.courseVersionId);

    const existingKeys = new Set([
      ...evidence.tags.map((tag) => `${tag.outcomeType}:${tag.outcomeId}`),
      ...evidence.tagSuggestions.map((suggestion) => `${suggestion.outcomeType}:${suggestion.outcomeId}`)
    ]);
    const candidates = evidence.outcomeSnapshots.filter(
      (snapshot) => !existingKeys.has(`${snapshot.outcomeType}:${snapshot.outcomeId}`)
    );

    return this.prisma.$transaction(async (tx) => {
      const usageLog = await tx.aIUsageLog.create({
        data: {
          userId: actor.userId,
          courseVersionId: evidence.courseVersionId,
          taskType: AITaskType.EVIDENCE_TAGGING,
          promptMetadata: {
            evidenceId: evidence.id,
            evidenceTitle: evidence.title,
            advisoryOnly: true,
            officialTagCreated: false
          },
          model: this.modelName,
          inputTokens: estimateTokens(`${evidence.title} ${evidence.summary ?? ""}`),
          outputTokens: estimateTokens(JSON.stringify(candidates)),
          sourceDocuments: evidenceSourceDocumentsJson(evidence.outcomeSnapshots),
          outputType: "AI_EVIDENCE_TAG_SUGGESTIONS"
        },
        select: { id: true }
      });
      await this.audit.record(actor, this.auditInput("created", "AIUsageLog", usageLog.id), tx);

      const suggestions: EvidenceTagSuggestionRecord[] = [];
      for (const snapshot of candidates) {
        const suggestion = await tx.evidenceTagSuggestion.create({
          data: {
            evidenceId: evidence.id,
            suggestedByUsageLogId: usageLog.id,
            outcomeType: snapshot.outcomeType,
            outcomeId: snapshot.outcomeId,
            code: snapshot.code,
            title: snapshot.title,
            confidence: new Prisma.Decimal("0.8500"),
            rationale: `Suggested from the evidence mapping snapshot (${snapshot.source}); it becomes official only after authorized human approval.`
          },
          select: evidenceTagSuggestionSelect
        });
        await this.audit.record(actor, this.auditInput("created", "EvidenceTagSuggestion", suggestion.id), tx);
        suggestions.push(suggestion);
      }

      return {
        usageLogId: usageLog.id,
        advisoryNotice: AI_ADVISORY_NOTICE,
        suggestions,
        officialTagsCreated: 0
      };
    });
  }

  private auditInput(action: string, entityType: string, entityId: string) {
    return { action: `${entityType}.${action}`, entityType, entityId };
  }

  private async ensureSubmissionForAI(id: string, tx: Prisma.TransactionClient) {
    const submission = await tx.submission.findUnique({
      where: { id },
      select: {
        id: true,
        courseVersionId: true,
        studentUserId: true,
        title: true,
        content: true,
        status: true
      }
    });
    if (!submission) {
      throw new BadRequestException("Submission was not found.");
    }
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot receive AI feedback.");
    }
    return submission;
  }

  private assertSubmissionAccess(actor: ActorContext, studentUserId: string) {
    if (actor.role === "STUDENT" && actor.userId !== studentUserId) {
      throw new BadRequestException("Students can only request AI critique for their own submissions.");
    }
  }

  private async ensureSubmissionBelongsToCourse(submissionId: string, courseVersionId: string) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      select: { id: true, courseVersionId: true, status: true }
    });
    if (!submission) {
      throw new BadRequestException("Submission was not found.");
    }
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot be used for AI tutor context.");
    }
    if (submission.courseVersionId !== courseVersionId) {
      throw new BadRequestException("AI tutor submission context must belong to the selected CourseVersion.");
    }
  }

  private assertCourseVersionScope(actor: ActorContext, courseVersionId: string) {
    if (actor.scopeType === "COURSE_VERSION" && actor.scopeId && actor.scopeId !== courseVersionId) {
      throw new BadRequestException("AI assistance is limited to the actor's CourseVersion scope.");
    }
  }
}

function buildTutorAnswer(question: string, sources: KnowledgeRetrievalResult[]) {
  if (sources.length === 0) {
    return {
      answer:
        "I could not find a reliable source in the knowledge base for this question. Ask a teacher or add a relevant course source before relying on this answer.",
      citations: [],
      noReliableSource: true
    };
  }

  const primary = sources[0];
  if (!primary) {
    throw new Error("Expected at least one knowledge source.");
  }
  return {
    answer: `Based on "${primary.title}", start from this source-backed point: ${primary.excerpt}`,
    citations: sources,
    noReliableSource: false
  };
}

function estimateTokens(value: string) {
  return Math.max(1, Math.ceil(value.trim().split(/\s+/).filter(Boolean).length * 1.3));
}

function evidenceSourceDocumentsJson(
  snapshots: {
    id: string;
    outcomeType: string;
    outcomeId: string;
    code: string;
    title: string;
    source: string;
  }[]
): Prisma.InputJsonValue {
  return snapshots.map((snapshot) => ({
    evidenceOutcomeSnapshotId: snapshot.id,
    outcomeType: snapshot.outcomeType,
    outcomeId: snapshot.outcomeId,
    code: snapshot.code,
    title: snapshot.title,
    source: snapshot.source
  }));
}
