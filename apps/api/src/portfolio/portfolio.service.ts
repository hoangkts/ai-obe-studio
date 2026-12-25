import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  EvidenceReviewStatus,
  PortfolioPublicationStatus,
  PortfolioVisibility,
  Prisma
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreatePortfolioDto,
  CreatePortfolioEvidenceLinkDto,
  CreatePortfolioProjectDto,
  PortfolioQueryDto,
  PublishPortfolioDto,
  UpdatePortfolioDto,
  UpdatePortfolioProjectDto,
  UpdatePortfolioVisibilityPolicyDto
} from "./portfolio.dto";
import { canMutatePortfolio, canReadPortfolio, canUseInstitutionPolicy, isPortfolioOwner } from "./portfolio-visibility.policy";

const evidenceSnapshotSelect = {
  id: true,
  status: true,
  title: true,
  summary: true,
  artifactUri: true,
  sourceType: true,
  reviewStatus: true,
  courseVersionId: true,
  studentUserId: true,
  mappingSnapshot: true,
  createdAt: true,
  outcomeSnapshots: {
    select: {
      outcomeType: true,
      outcomeId: true,
      code: true,
      title: true,
      parentOutcomeId: true,
      parentOutcomeCode: true,
      weight: true,
      source: true
    },
    orderBy: [{ outcomeType: "asc" }, { code: "asc" }]
  },
  tags: {
    where: { status: AcademicRecordStatus.ACTIVE },
    select: {
      outcomeType: true,
      outcomeId: true,
      code: true,
      title: true,
      source: true,
      approvedByUserId: true,
      approvedAt: true
    },
    orderBy: [{ outcomeType: "asc" }, { code: "asc" }]
  }
} satisfies Prisma.EvidenceSelect;

const portfolioEvidenceLinkSelect = {
  id: true,
  portfolioProjectId: true,
  evidenceId: true,
  rationale: true,
  position: true,
  evidenceSnapshot: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PortfolioEvidenceLinkSelect;

const portfolioProjectSelect = {
  id: true,
  portfolioId: true,
  title: true,
  description: true,
  reflection: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  evidenceLinks: {
    where: { status: AcademicRecordStatus.ACTIVE },
    select: portfolioEvidenceLinkSelect,
    orderBy: { position: "asc" }
  }
} satisfies Prisma.PortfolioProjectSelect;

const portfolioSelect = {
  id: true,
  studentUserId: true,
  programId: true,
  title: true,
  professionalSummary: true,
  visibility: true,
  publishedAt: true,
  publicationConsentAt: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  projects: {
    where: { status: AcademicRecordStatus.ACTIVE },
    select: portfolioProjectSelect,
    orderBy: { position: "asc" }
  },
  visibilityPolicy: {
    select: {
      id: true,
      portfolioId: true,
      visibility: true,
      studentConsentRequired: true,
      studentConsentedAt: true,
      institutionPolicyAllowed: true,
      institutionPolicyApprovedBy: true,
      policyNote: true,
      status: true,
      createdAt: true,
      updatedAt: true
    }
  },
  publications: {
    where: { status: PortfolioPublicationStatus.PUBLISHED },
    select: {
      id: true,
      portfolioId: true,
      visibility: true,
      status: true,
      publishedByUserId: true,
      publishedAt: true,
      studentConsentedAt: true,
      institutionPolicyBasis: true,
      createdAt: true
    },
    orderBy: { publishedAt: "desc" }
  }
} satisfies Prisma.PortfolioSelect;

type PortfolioAccessRecord = {
  id: string;
  studentUserId: string;
  programId: string | null;
  visibility: PortfolioVisibility;
  publishedAt: Date | null;
  status: AcademicRecordStatus;
};

@Injectable()
export class PortfolioService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listPortfolios(actor: ActorContext, query: PortfolioQueryDto) {
    const where: Prisma.PortfolioWhereInput = {
      status: AcademicRecordStatus.ACTIVE,
      ...(query.programId ? { programId: query.programId } : {})
    };

    if (actor.role === "STUDENT") {
      where.studentUserId = actor.userId ?? "__missing_user__";
    } else if (actor.role === "MENTOR" || actor.role === "EMPLOYER") {
      where.publishedAt = { not: null };
      where.visibility = { in: [PortfolioVisibility.MENTOR_EMPLOYER, PortfolioVisibility.PUBLIC] };
      if (query.studentUserId) {
        where.studentUserId = query.studentUserId;
      }
    } else if (query.studentUserId) {
      where.studentUserId = query.studentUserId;
    }

    return this.prisma.portfolio.findMany({
      where,
      select: portfolioSelect,
      orderBy: { updatedAt: "desc" }
    });
  }

  async getPortfolio(actor: ActorContext, id: string) {
    const portfolio = await this.ensurePortfolio(id);
    this.assertCanRead(actor, portfolio);
    return this.prisma.portfolio.findUniqueOrThrow({ where: { id }, select: portfolioSelect });
  }

  async getPublishedPortfolio(actor: ActorContext, id: string) {
    const portfolio = await this.ensurePortfolio(id);
    if (!portfolio.publishedAt) {
      throw new NotFoundException("Published portfolio was not found.");
    }
    this.assertCanRead(actor, portfolio);
    return this.prisma.portfolio.findUniqueOrThrow({ where: { id }, select: portfolioSelect });
  }

  createPortfolio(actor: ActorContext, dto: CreatePortfolioDto) {
    this.assertActorHasUser(actor, "Portfolio creation requires a student identity.");
    if (actor.role !== "STUDENT" && actor.role !== "SYSTEM_ADMIN") {
      throw new ForbiddenException("Only students can create portfolio records.");
    }
    const studentUserId = actor.userId;
    if (!studentUserId) {
      throw new BadRequestException("Portfolio creation requires a student identity.");
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.programId) {
        await this.ensureProgram(dto.programId, tx);
      }
      const portfolio = await tx.portfolio.create({
        data: {
          studentUserId,
          programId: dto.programId,
          title: dto.title,
          professionalSummary: dto.professionalSummary,
          visibilityPolicy: {
            create: {
              visibility: PortfolioVisibility.PRIVATE,
              studentConsentRequired: true
            }
          }
        },
        select: portfolioSelect
      });
      await this.audit.record(actor, this.auditInput("created", "Portfolio", portfolio.id), tx);
      return portfolio;
    });
  }

  async updatePortfolio(actor: ActorContext, id: string, dto: UpdatePortfolioDto) {
    const portfolio = await this.ensurePortfolio(id);
    this.assertCanMutate(actor, portfolio);
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.portfolio.update({
        where: { id },
        data: {
          title: dto.title,
          professionalSummary: dto.professionalSummary
        },
        select: portfolioSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "Portfolio", id), tx);
      return record;
    });
  }

  async archivePortfolio(actor: ActorContext, id: string) {
    const portfolio = await this.ensurePortfolio(id);
    this.assertCanMutate(actor, portfolio);
    return this.prisma.$transaction(async (tx) => {
      await tx.portfolioEvidenceLink.updateMany({
        where: { portfolioProject: { portfolioId: id }, status: AcademicRecordStatus.ACTIVE },
        data: { status: AcademicRecordStatus.ARCHIVED }
      });
      await tx.portfolioProject.updateMany({
        where: { portfolioId: id, status: AcademicRecordStatus.ACTIVE },
        data: { status: AcademicRecordStatus.ARCHIVED }
      });
      const record = await tx.portfolio.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: portfolioSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Portfolio", id), tx);
      return record;
    });
  }

  async createProject(actor: ActorContext, dto: CreatePortfolioProjectDto) {
    const portfolio = await this.ensurePortfolio(dto.portfolioId);
    this.assertCanMutate(actor, portfolio);

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.portfolioProject.create({
        data: {
          portfolioId: dto.portfolioId,
          title: dto.title,
          description: dto.description,
          reflection: dto.reflection,
          position: dto.position ?? 1
        },
        select: portfolioProjectSelect
      });
      await this.audit.record(actor, this.auditInput("created", "PortfolioProject", record.id), tx);
      return record;
    });
  }

  async updateProject(actor: ActorContext, id: string, dto: UpdatePortfolioProjectDto) {
    const project = await this.ensureProject(id);
    this.assertCanMutate(actor, project.portfolio);
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.portfolioProject.update({
        where: { id },
        data: {
          title: dto.title,
          description: dto.description,
          reflection: dto.reflection,
          position: dto.position
        },
        select: portfolioProjectSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "PortfolioProject", record.id), tx);
      return record;
    });
  }

  async archiveProject(actor: ActorContext, id: string) {
    const project = await this.ensureProject(id);
    this.assertCanMutate(actor, project.portfolio);
    return this.prisma.$transaction(async (tx) => {
      await tx.portfolioEvidenceLink.updateMany({
        where: { portfolioProjectId: id, status: AcademicRecordStatus.ACTIVE },
        data: { status: AcademicRecordStatus.ARCHIVED }
      });
      const record = await tx.portfolioProject.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: portfolioProjectSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PortfolioProject", record.id), tx);
      return record;
    });
  }

  async listEvidenceLinks(actor: ActorContext, portfolioProjectId?: string) {
    if (portfolioProjectId) {
      const project = await this.ensureProject(portfolioProjectId);
      this.assertCanRead(actor, project.portfolio);
    }
    return this.prisma.portfolioEvidenceLink.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        ...(portfolioProjectId ? { portfolioProjectId } : {}),
        ...(actor.role === "STUDENT"
          ? { portfolioProject: { portfolio: { studentUserId: actor.userId ?? "__missing_user__" } } }
          : actor.role === "MENTOR" || actor.role === "EMPLOYER"
            ? {
                portfolioProject: {
                  portfolio: {
                    publishedAt: { not: null },
                    visibility: { in: [PortfolioVisibility.MENTOR_EMPLOYER, PortfolioVisibility.PUBLIC] }
                  }
                }
              }
          : {})
      },
      select: portfolioEvidenceLinkSelect,
      orderBy: [{ portfolioProjectId: "asc" }, { position: "asc" }]
    });
  }

  async createEvidenceLink(actor: ActorContext, dto: CreatePortfolioEvidenceLinkDto) {
    const project = await this.ensureProject(dto.portfolioProjectId);
    this.assertCanMutate(actor, project.portfolio);
    const evidence = await this.ensureLinkableEvidence(dto.evidenceId, project.portfolio.studentUserId);

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.portfolioEvidenceLink.create({
        data: {
          portfolioProjectId: dto.portfolioProjectId,
          evidenceId: dto.evidenceId,
          rationale: dto.rationale,
          position: dto.position ?? 1,
          evidenceSnapshot: buildEvidenceSnapshot(evidence)
        },
        select: portfolioEvidenceLinkSelect
      });
      await this.audit.record(actor, this.auditInput("created", "PortfolioEvidenceLink", record.id), tx);
      return record;
    });
  }

  async archiveEvidenceLink(actor: ActorContext, id: string) {
    const link = await this.ensureEvidenceLink(id);
    this.assertCanMutate(actor, link.portfolioProject.portfolio);
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.portfolioEvidenceLink.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: portfolioEvidenceLinkSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PortfolioEvidenceLink", record.id), tx);
      return record;
    });
  }

  async updateVisibilityPolicy(actor: ActorContext, id: string, dto: UpdatePortfolioVisibilityPolicyDto) {
    const portfolio = await this.ensurePortfolio(id);
    const actorIsOwner = isPortfolioOwner(actor, portfolio.studentUserId);
    if (!actorIsOwner && !canUseInstitutionPolicy(actor)) {
      throw new ForbiddenException("Portfolio visibility can be changed only by the owner or policy roles.");
    }
    if (dto.institutionPolicyAllowed && !canUseInstitutionPolicy(actor)) {
      throw new ForbiddenException("Institution policy approval requires an authorized policy role.");
    }

    const studentConsentedAt = dto.studentConsent && actorIsOwner ? new Date() : undefined;
    const institutionPolicyAllowed = dto.institutionPolicyAllowed ?? false;
    return this.prisma.$transaction(async (tx) => {
      const policy = await tx.portfolioVisibilityPolicy.upsert({
        where: { portfolioId: id },
        create: {
          portfolioId: id,
          visibility: dto.visibility,
          studentConsentedAt,
          institutionPolicyAllowed,
          institutionPolicyApprovedBy: institutionPolicyAllowed ? actor.userId : null,
          policyNote: dto.policyNote
        },
        update: {
          visibility: dto.visibility,
          ...(studentConsentedAt ? { studentConsentedAt } : {}),
          institutionPolicyAllowed,
          institutionPolicyApprovedBy: institutionPolicyAllowed ? actor.userId : null,
          policyNote: dto.policyNote
        }
      });
      await tx.portfolio.update({ where: { id }, data: { visibility: dto.visibility } });
      await this.audit.record(actor, this.auditInput("updated", "PortfolioVisibilityPolicy", policy.id), tx);
      return tx.portfolio.findUniqueOrThrow({ where: { id }, select: portfolioSelect });
    });
  }

  async publishPortfolio(actor: ActorContext, id: string, dto: PublishPortfolioDto) {
    if (dto.visibility === PortfolioVisibility.PRIVATE) {
      throw new BadRequestException("Published portfolio visibility cannot be PRIVATE.");
    }
    const portfolio = await this.ensurePortfolioWithPolicyAndEvidence(id);
    const actorIsOwner = isPortfolioOwner(actor, portfolio.studentUserId);
    const actorCanPublishByPolicy = canUseInstitutionPolicy(actor);
    if (!actorIsOwner && !actorCanPublishByPolicy) {
      throw new ForbiddenException("Portfolio publication requires student consent or institution policy authority.");
    }
    if (portfolio.projects.length === 0 || portfolio.projects.every((project) => project.evidenceLinks.length === 0)) {
      throw new BadRequestException("Portfolio publication requires at least one active evidence link.");
    }

    const studentConsentedAt =
      dto.studentConsent && actorIsOwner ? new Date() : portfolio.visibilityPolicy?.studentConsentedAt ?? null;
    const institutionPolicyAllowed =
      actorCanPublishByPolicy && Boolean(dto.institutionPolicyBasis || portfolio.visibilityPolicy?.institutionPolicyAllowed);
    if (!studentConsentedAt && !institutionPolicyAllowed) {
      throw new BadRequestException("Portfolio publication requires student consent or institution policy basis.");
    }

    return this.prisma.$transaction(async (tx) => {
      const publication = await tx.portfolioPublication.create({
        data: {
          portfolioId: id,
          visibility: dto.visibility,
          publishedByUserId: actor.userId,
          studentConsentedAt,
          institutionPolicyBasis: institutionPolicyAllowed
            ? dto.institutionPolicyBasis ?? portfolio.visibilityPolicy?.policyNote ?? "Institution policy"
            : null
        }
      });
      await tx.portfolioVisibilityPolicy.upsert({
        where: { portfolioId: id },
        create: {
          portfolioId: id,
          visibility: dto.visibility,
          studentConsentedAt,
          institutionPolicyAllowed,
          institutionPolicyApprovedBy: institutionPolicyAllowed ? actor.userId : null,
          policyNote: dto.institutionPolicyBasis
        },
        update: {
          visibility: dto.visibility,
          ...(studentConsentedAt ? { studentConsentedAt } : {}),
          institutionPolicyAllowed,
          institutionPolicyApprovedBy: institutionPolicyAllowed ? actor.userId : null,
          policyNote: dto.institutionPolicyBasis ?? portfolio.visibilityPolicy?.policyNote
        }
      });
      const record = await tx.portfolio.update({
        where: { id },
        data: {
          visibility: dto.visibility,
          publishedAt: publication.publishedAt,
          publicationConsentAt: studentConsentedAt
        },
        select: portfolioSelect
      });
      await this.audit.record(
        actor,
        {
          ...this.auditInput("published", "Portfolio", id),
          metadata: { visibility: dto.visibility, publicationId: publication.id }
        },
        tx
      );
      return record;
    });
  }

  private async ensurePortfolio(id: string): Promise<PortfolioAccessRecord> {
    const portfolio = this.requireRecord(
      await this.prisma.portfolio.findUnique({
        where: { id },
        select: {
          id: true,
          studentUserId: true,
          programId: true,
          visibility: true,
          publishedAt: true,
          status: true
        }
      }),
      "Portfolio"
    );
    this.assertActive(portfolio.status, "Portfolio");
    return portfolio;
  }

  private async ensurePortfolioWithPolicyAndEvidence(id: string) {
    const portfolio = this.requireRecord(
      await this.prisma.portfolio.findUnique({
        where: { id },
        select: {
          id: true,
          studentUserId: true,
          status: true,
          visibilityPolicy: {
            select: {
              id: true,
              studentConsentedAt: true,
              institutionPolicyAllowed: true,
              policyNote: true
            }
          },
          projects: {
            where: { status: AcademicRecordStatus.ACTIVE },
            select: {
              id: true,
              evidenceLinks: {
                where: { status: AcademicRecordStatus.ACTIVE },
                select: { id: true }
              }
            }
          }
        }
      }),
      "Portfolio"
    );
    this.assertActive(portfolio.status, "Portfolio");
    return portfolio;
  }

  private async ensureProject(id: string) {
    const project = this.requireRecord(
      await this.prisma.portfolioProject.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          portfolio: {
            select: {
              id: true,
              studentUserId: true,
              programId: true,
              visibility: true,
              publishedAt: true,
              status: true
            }
          }
        }
      }),
      "PortfolioProject"
    );
    this.assertActive(project.status, "PortfolioProject");
    this.assertActive(project.portfolio.status, "Portfolio");
    return project;
  }

  private async ensureEvidenceLink(id: string) {
    const link = this.requireRecord(
      await this.prisma.portfolioEvidenceLink.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          portfolioProject: {
            select: {
              portfolio: {
                select: {
                  id: true,
                  studentUserId: true,
                  programId: true,
                  visibility: true,
                  publishedAt: true,
                  status: true
                }
              }
            }
          }
        }
      }),
      "PortfolioEvidenceLink"
    );
    this.assertActive(link.status, "PortfolioEvidenceLink");
    this.assertActive(link.portfolioProject.portfolio.status, "Portfolio");
    return link;
  }

  private async ensureLinkableEvidence(id: string, studentUserId: string) {
    const evidence = this.requireRecord(
      await this.prisma.evidence.findUnique({ where: { id }, select: evidenceSnapshotSelect }),
      "Evidence"
    );
    if (evidence.status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException("Only active evidence can be linked to a portfolio.");
    }
    if (evidence.reviewStatus !== EvidenceReviewStatus.ACCEPTED) {
      throw new BadRequestException("Portfolio projects can link only accepted evidence.");
    }
    if (evidence.studentUserId !== studentUserId) {
      throw new BadRequestException("Portfolio evidence must belong to the portfolio student.");
    }
    return evidence;
  }

  private async ensureProgram(id: string, tx: Prisma.TransactionClient) {
    const program = this.requireRecord(
      await tx.program.findUnique({ where: { id }, select: { id: true, status: true } }),
      "Program"
    );
    this.assertActive(program.status, "Program");
  }

  private assertActorHasUser(actor: ActorContext, message: string) {
    if (!actor.userId) {
      throw new BadRequestException(message);
    }
  }

  private assertCanRead(actor: ActorContext, portfolio: PortfolioAccessRecord) {
    if (!canReadPortfolio(actor, portfolio)) {
      throw new ForbiddenException("This portfolio is not visible to the current actor.");
    }
  }

  private assertCanMutate(actor: ActorContext, portfolio: { studentUserId: string }) {
    if (!canMutatePortfolio(actor, portfolio)) {
      throw new ForbiddenException("Only the portfolio owner can modify this portfolio.");
    }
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

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}

type EvidenceSnapshotRecord = Prisma.EvidenceGetPayload<{ select: typeof evidenceSnapshotSelect }>;

function buildEvidenceSnapshot(evidence: EvidenceSnapshotRecord): Prisma.InputJsonValue {
  return {
    evidenceId: evidence.id,
    title: evidence.title,
    summary: evidence.summary,
    artifactUri: evidence.artifactUri,
    sourceType: evidence.sourceType,
    reviewStatus: evidence.reviewStatus,
    courseVersionId: evidence.courseVersionId,
    studentUserId: evidence.studentUserId,
    mappingSnapshot: evidence.mappingSnapshot,
    createdAt: evidence.createdAt.toISOString(),
    outcomeSnapshots: evidence.outcomeSnapshots.map((snapshot) => ({
      outcomeType: snapshot.outcomeType,
      outcomeId: snapshot.outcomeId,
      code: snapshot.code,
      title: snapshot.title,
      parentOutcomeId: snapshot.parentOutcomeId,
      parentOutcomeCode: snapshot.parentOutcomeCode,
      weight: snapshot.weight === null ? null : Number(snapshot.weight),
      source: snapshot.source
    })),
    tags: evidence.tags.map((tag) => ({
      outcomeType: tag.outcomeType,
      outcomeId: tag.outcomeId,
      code: tag.code,
      title: tag.title,
      source: tag.source,
      approvedByUserId: tag.approvedByUserId,
      approvedAt: tag.approvedAt.toISOString()
    }))
  };
}
