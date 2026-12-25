import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  EvidenceReviewStatus,
  KnowledgeIngestionStatus,
  OperationalDrillStatus,
  PilotSupportStatus,
  Prisma
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  AuditRetentionPreviewQueryDto,
  CreateOperationalDrillDto,
  CreatePilotSupportRequestDto,
  OperationalDrillQueryDto,
  OperationWindowQueryDto,
  PilotSupportQueryDto,
  UpdateOperationalDrillDto,
  UpdatePilotSupportRequestDto
} from "./operations.dto";
import { OperationCheck, previewAuditRetention, summarizeAIUsage, summarizeChecks } from "./operations-checks";

const operationalDrillSelect = {
  id: true,
  drillType: true,
  status: true,
  title: true,
  summary: true,
  notes: true,
  evidenceUri: true,
  performedByUserId: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.OperationalDrillRecordSelect;

const pilotSupportSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  priority: true,
  status: true,
  reporterUserId: true,
  ownerUserId: true,
  entityType: true,
  entityId: true,
  resolutionNote: true,
  resolvedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PilotSupportRequestSelect;

@Injectable()
export class OperationsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  async getReadiness() {
    const database = await this.databaseCheck();
    const [activeEvidenceCount, pendingEvidenceCount, failedKnowledgeSources, pendingTagSuggestions, activePortfolios] =
      await Promise.all([
        this.prisma.evidence.count({ where: { status: AcademicRecordStatus.ACTIVE } }),
        this.prisma.evidence.count({
          where: { status: AcademicRecordStatus.ACTIVE, reviewStatus: EvidenceReviewStatus.PENDING_REVIEW }
        }),
        this.prisma.knowledgeSource.count({
          where: { status: AcademicRecordStatus.ACTIVE, ingestionStatus: KnowledgeIngestionStatus.FAILED }
        }),
        this.prisma.evidenceTagSuggestion.count({ where: { status: "PENDING" } }),
        this.prisma.portfolio.count({ where: { status: AcademicRecordStatus.ACTIVE } })
      ]);
    const checks: OperationCheck[] = [
      database,
      {
        key: "evidence-bank",
        label: "Evidence bank",
        status: activeEvidenceCount > 0 ? "PASS" : "WARN",
        detail:
          activeEvidenceCount > 0
            ? `${activeEvidenceCount} active evidence records are available.`
            : "No active evidence records yet; pilot dashboards will be sparse."
      },
      {
        key: "evidence-review",
        label: "Evidence review queue",
        status: pendingEvidenceCount > 50 ? "WARN" : "PASS",
        detail: `${pendingEvidenceCount} evidence records are pending review.`
      },
      {
        key: "knowledge-ingestion",
        label: "Knowledge ingestion",
        status: failedKnowledgeSources > 0 ? "WARN" : "PASS",
        detail: `${failedKnowledgeSources} active knowledge sources are in FAILED ingestion state.`
      },
      {
        key: "ai-tag-review",
        label: "AI tag review",
        status: pendingTagSuggestions > 100 ? "WARN" : "PASS",
        detail: `${pendingTagSuggestions} AI evidence tag suggestions are waiting for human review.`
      },
      {
        key: "portfolio",
        label: "Portfolio records",
        status: activePortfolios > 0 ? "PASS" : "WARN",
        detail:
          activePortfolios > 0 ? `${activePortfolios} active portfolio records exist.` : "No portfolio records exist yet."
      }
    ];

    return {
      checkedAt: new Date().toISOString(),
      summary: summarizeChecks(checks),
      checks
    };
  }

  async getSecurityReview() {
    const checks: OperationCheck[] = [
      {
        key: "policy-guard",
        label: "Policy guard",
        status: "PASS",
        detail: "Protected controllers use role metadata enforced by the global PolicyGuard."
      },
      {
        key: "cors-origin",
        label: "CORS origin",
        status: process.env.CORS_ORIGIN ? "PASS" : "WARN",
        detail: process.env.CORS_ORIGIN
          ? "CORS origin is explicitly configured."
          : "CORS origin is using the local development default."
      },
      {
        key: "database-url",
        label: "Database configuration",
        status: process.env.DATABASE_URL ? "PASS" : "FAIL",
        detail: process.env.DATABASE_URL ? "Database URL is configured and not exposed in responses." : "DATABASE_URL is missing."
      },
      {
        key: "academic-hard-delete",
        label: "Academic hard-delete policy",
        status: "PASS",
        detail: "Product APIs archive academic-critical records instead of hard-deleting them."
      }
    ];
    return { checkedAt: new Date().toISOString(), summary: summarizeChecks(checks), checks };
  }

  async getPrivacyReview() {
    const [publicPortfolios, publishedPortfolios, aiUsageLogs] = await Promise.all([
      this.prisma.portfolio.count({ where: { visibility: "PUBLIC", status: AcademicRecordStatus.ACTIVE } }),
      this.prisma.portfolio.count({ where: { publishedAt: { not: null }, status: AcademicRecordStatus.ACTIVE } }),
      this.prisma.aIUsageLog.count()
    ]);
    const checks: OperationCheck[] = [
      {
        key: "portfolio-default",
        label: "Portfolio default privacy",
        status: "PASS",
        detail: "Portfolio records default to PRIVATE and publication requires consent or institution policy."
      },
      {
        key: "public-portfolios",
        label: "Public portfolio exposure",
        status: publicPortfolios > 0 ? "WARN" : "PASS",
        detail: `${publicPortfolios} active portfolios are public out of ${publishedPortfolios} published portfolios.`
      },
      {
        key: "ai-usage-audit",
        label: "AI usage audit",
        status: aiUsageLogs > 0 ? "PASS" : "WARN",
        detail: `${aiUsageLogs} AI usage logs are stored for auditability.`
      },
      {
        key: "secret-redaction",
        label: "Secret redaction",
        status: "PASS",
        detail: "Operational endpoints report configuration presence without returning secret values."
      }
    ];
    return { checkedAt: new Date().toISOString(), summary: summarizeChecks(checks), checks };
  }

  async getAIUsageCost(query: OperationWindowQueryDto) {
    const records = await this.prisma.aIUsageLog.findMany({
      where: this.createdAtWindow(query),
      select: { taskType: true, model: true, inputTokens: true, outputTokens: true, createdAt: true },
      orderBy: { createdAt: "desc" }
    });
    return {
      filters: query,
      requestCount: records.length,
      totalInputTokens: records.reduce((sum, record) => sum + record.inputTokens, 0),
      totalOutputTokens: records.reduce((sum, record) => sum + record.outputTokens, 0),
      byTaskAndModel: summarizeAIUsage(records)
    };
  }

  async getBackgroundJobs() {
    const [sourcesByStatus, pendingSuggestions, rejectedSuggestions, failedRuns] = await Promise.all([
      this.prisma.knowledgeSource.groupBy({
        by: ["ingestionStatus"],
        where: { status: AcademicRecordStatus.ACTIVE },
        _count: { _all: true }
      }),
      this.prisma.evidenceTagSuggestion.count({ where: { status: "PENDING" } }),
      this.prisma.evidenceTagSuggestion.count({ where: { status: "REJECTED" } }),
      this.prisma.attainmentCalculationRun.count({ where: { status: "FAILED" } })
    ]);
    return {
      queueProvider: "in-process MVP",
      externalQueueConfigured: false,
      failureStates: {
        knowledgeSources: sourcesByStatus.map((row) => ({
          status: row.ingestionStatus,
          count: row._count._all
        })),
        pendingEvidenceTagSuggestions: pendingSuggestions,
        rejectedEvidenceTagSuggestions: rejectedSuggestions,
        failedAttainmentRuns: failedRuns
      }
    };
  }

  async previewAuditRetention(query: AuditRetentionPreviewQueryDto) {
    const retentionDays = query.retentionDays ?? 365;
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    const [totalCount, candidateCount] = await Promise.all([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.count({ where: { createdAt: { lt: cutoff } } })
    ]);
    return {
      retentionDays,
      cutoff: cutoff.toISOString(),
      ...previewAuditRetention(totalCount, candidateCount)
    };
  }

  listDrills(query: OperationalDrillQueryDto) {
    return this.prisma.operationalDrillRecord.findMany({
      where: {
        ...(query.drillType ? { drillType: query.drillType } : {}),
        ...(query.status ? { status: query.status } : { status: { not: OperationalDrillStatus.ARCHIVED } })
      },
      select: operationalDrillSelect,
      orderBy: [{ createdAt: "desc" }]
    });
  }

  createDrill(actor: ActorContext, dto: CreateOperationalDrillDto) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.operationalDrillRecord.create({
        data: {
          drillType: dto.drillType,
          status: dto.status,
          title: dto.title,
          summary: dto.summary,
          notes: dto.notes,
          evidenceUri: dto.evidenceUri,
          performedByUserId: actor.userId,
          startedAt: dto.startedAt ? new Date(dto.startedAt) : undefined,
          completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined
        },
        select: operationalDrillSelect
      });
      await this.audit.record(actor, this.auditInput("created", "OperationalDrillRecord", record.id), tx);
      return record;
    });
  }

  updateDrill(actor: ActorContext, id: string, dto: UpdateOperationalDrillDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureDrill(id, tx);
      const record = await tx.operationalDrillRecord.update({
        where: { id },
        data: {
          status: dto.status,
          summary: dto.summary,
          notes: dto.notes,
          evidenceUri: dto.evidenceUri,
          completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined
        },
        select: operationalDrillSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "OperationalDrillRecord", record.id), tx);
      return record;
    });
  }

  archiveDrill(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureDrill(id, tx);
      const record = await tx.operationalDrillRecord.update({
        where: { id },
        data: { status: OperationalDrillStatus.ARCHIVED },
        select: operationalDrillSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "OperationalDrillRecord", record.id), tx);
      return record;
    });
  }

  listPilotSupport(actor: ActorContext, query: PilotSupportQueryDto) {
    const canSeeAll = ["PROGRAM_CHAIR", "FACULTY_ADMIN", "QA_ADMIN", "SYSTEM_ADMIN"].includes(actor.role);
    return this.prisma.pilotSupportRequest.findMany({
      where: {
        ...(query.status ? { status: query.status } : { status: { not: PilotSupportStatus.ARCHIVED } }),
        ...(query.priority ? { priority: query.priority } : {}),
        ...(query.category ? { category: query.category } : {}),
        ...(canSeeAll && query.reporterUserId ? { reporterUserId: query.reporterUserId } : {}),
        ...(!canSeeAll ? { reporterUserId: actor.userId ?? "__missing_user__" } : {}),
        ...(query.ownerUserId ? { ownerUserId: query.ownerUserId } : {})
      },
      select: pilotSupportSelect,
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }]
    });
  }

  createPilotSupport(actor: ActorContext, dto: CreatePilotSupportRequestDto) {
    if (!actor.userId) {
      throw new BadRequestException("Pilot support request requires a reporter user id.");
    }
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.pilotSupportRequest.create({
        data: {
          title: dto.title,
          description: dto.description,
          category: dto.category,
          priority: dto.priority,
          reporterUserId: actor.userId,
          entityType: dto.entityType,
          entityId: dto.entityId
        },
        select: pilotSupportSelect
      });
      await this.audit.record(actor, this.auditInput("created", "PilotSupportRequest", record.id), tx);
      return record;
    });
  }

  updatePilotSupport(actor: ActorContext, id: string, dto: UpdatePilotSupportRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePilotSupport(id, tx);
      const record = await tx.pilotSupportRequest.update({
        where: { id },
        data: {
          priority: dto.priority,
          status: dto.status,
          ownerUserId: dto.ownerUserId,
          resolutionNote: dto.resolutionNote,
          resolvedAt: dto.status === PilotSupportStatus.RESOLVED ? new Date() : undefined
        },
        select: pilotSupportSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "PilotSupportRequest", record.id), tx);
      return record;
    });
  }

  archivePilotSupport(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePilotSupport(id, tx);
      const record = await tx.pilotSupportRequest.update({
        where: { id },
        data: { status: PilotSupportStatus.ARCHIVED },
        select: pilotSupportSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PilotSupportRequest", record.id), tx);
      return record;
    });
  }

  private async databaseCheck(): Promise<OperationCheck> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { key: "database", label: "Database connectivity", status: "PASS", detail: "PostgreSQL responded." };
    } catch {
      return { key: "database", label: "Database connectivity", status: "FAIL", detail: "PostgreSQL did not respond." };
    }
  }

  private createdAtWindow(query: OperationWindowQueryDto) {
    return query.dateFrom || query.dateTo
      ? {
          createdAt: {
            ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
            ...(query.dateTo ? { lte: new Date(query.dateTo) } : {})
          }
        }
      : {};
  }

  private async ensureDrill(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.operationalDrillRecord.findUnique({ where: { id }, select: { id: true } }),
      "OperationalDrillRecord"
    );
  }

  private async ensurePilotSupport(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.pilotSupportRequest.findUnique({ where: { id }, select: { id: true } }),
      "PilotSupportRequest"
    );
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
}
