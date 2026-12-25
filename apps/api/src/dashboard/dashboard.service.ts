import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  AccreditationExportStatus,
  AttainmentTargetType,
  CQIActionStatus,
  EvidenceReviewStatus,
  OutcomeSnapshotType,
  Prisma
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  AuditLogQueryDto,
  CQIActionQueryDto,
  CreateAccreditationExportDto,
  CreateCQIActionDto,
  DashboardFilterDto,
  UpdateCQIActionDto
} from "./dashboard.dto";
import { buildEvidenceCoverage, summarizeAttainment } from "./dashboard-metrics";

const cqiActionSelect = {
  id: true,
  programId: true,
  courseVersionId: true,
  attainmentRecordId: true,
  targetType: true,
  targetId: true,
  targetCode: true,
  targetTitle: true,
  title: true,
  description: true,
  rootCause: true,
  plannedAction: true,
  ownerUserId: true,
  dueAt: true,
  completedAt: true,
  status: true,
  createdByUserId: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CQIActionSelect;

const accreditationExportSelect = {
  id: true,
  title: true,
  description: true,
  organizationId: true,
  programId: true,
  curriculumVersionId: true,
  courseId: true,
  courseVersionId: true,
  cohort: true,
  academicTerm: true,
  requestedByUserId: true,
  filters: true,
  packageSnapshot: true,
  evidenceCount: true,
  attainmentRecordCount: true,
  cqiActionCount: true,
  auditLogCount: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AccreditationExportRecordSelect;

type DashboardScope = {
  courseVersionIds: string[];
  curriculumVersionIds: string[];
  courseIds: string[];
  programIds: string[];
  organizationIds: string[];
};

type ExportEntityIds = {
  evidenceIds: string[];
  attainmentRecordIds: string[];
  cqiActionIds: string[];
};

@Injectable()
export class DashboardService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  async getQualityDashboard(query: DashboardFilterDto) {
    const scope = await this.resolveScope(query);
    const [attainmentRecords, evidenceCoverage, evidenceReviewCounts, cqiActions, recentAuditLogs] = await Promise.all([
      this.listScopedAttainmentRecords(query, scope),
      this.getEvidenceCoverage(query),
      this.countEvidenceReviews(query, scope),
      this.listCqiActions({ ...query }),
      this.listAuditLogs({})
    ]);

    const gaps = attainmentRecords
      .filter((record) => !record.achieved)
      .map((record) => ({
        attainmentRecordId: record.id,
        studentUserId: record.studentUserId,
        targetType: record.targetType,
        targetId: record.targetId,
        targetCode: record.targetCode,
        targetTitle: record.targetTitle,
        normalizedScore: Number(record.normalizedScore),
        evidenceCount: record.evidenceCount
      }))
      .slice(0, 12);

    return {
      filters: this.filterSnapshot(query),
      scope,
      courseAttainment: summarizeAttainment(
        attainmentRecords.map((record) => ({
          targetType: record.targetType,
          normalizedScore: Number(record.normalizedScore),
          achieved: record.achieved,
          evidenceCount: record.evidenceCount
        }))
      ),
      programAttainment: {
        outcomeRecords: attainmentRecords
          .filter((record) => record.targetType === AttainmentTargetType.PI || record.targetType === AttainmentTargetType.PLO)
          .map((record) => ({
            id: record.id,
            targetType: record.targetType,
            targetId: record.targetId,
            targetCode: record.targetCode,
            targetTitle: record.targetTitle,
            normalizedScore: Number(record.normalizedScore),
            achieved: record.achieved,
            evidenceCount: record.evidenceCount,
            isManualOverride: record.isManualOverride
          })),
        gaps
      },
      evidenceReviewCounts,
      evidenceCoverage,
      cqiActions,
      exportReadiness: {
        acceptedEvidenceCount: evidenceReviewCounts.find((item) => item.reviewStatus === EvidenceReviewStatus.ACCEPTED)?.count ?? 0,
        pendingEvidenceCount:
          evidenceReviewCounts.find((item) => item.reviewStatus === EvidenceReviewStatus.PENDING_REVIEW)?.count ?? 0,
        attainmentRecordCount: attainmentRecords.length,
        cqiActionCount: cqiActions.length,
        gapCount: gaps.length
      },
      recentAuditLogs
    };
  }

  async getEvidenceCoverage(query: DashboardFilterDto) {
    const scope = await this.resolveScope(query);
    const [expectedOutcomes, snapshots] = await Promise.all([
      this.listExpectedOutcomes(query, scope),
      this.listEvidenceSnapshots(query, scope)
    ]);
    return buildEvidenceCoverage(expectedOutcomes, snapshots);
  }

  async listAuditLogs(query: AuditLogQueryDto) {
    return this.prisma.auditLog.findMany({
      where: {
        ...(query.entityType ? { entityType: query.entityType } : {}),
        ...(query.entityId ? { entityId: query.entityId } : {}),
        ...(query.actorUserId ? { actorUserId: query.actorUserId } : {}),
        ...(query.dateFrom || query.dateTo
          ? {
              createdAt: {
                ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
                ...(query.dateTo ? { lte: new Date(query.dateTo) } : {})
              }
            }
          : {})
      },
      select: {
        id: true,
        actorUserId: true,
        action: true,
        entityType: true,
        entityId: true,
        metadata: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }

  async listCqiActions(query: CQIActionQueryDto) {
    const scope = await this.resolveScope(query);
    return this.prisma.cQIAction.findMany({
      where: {
        ...(query.status ? { status: query.status } : { status: { not: CQIActionStatus.ARCHIVED } }),
        ...(query.ownerUserId ? { ownerUserId: query.ownerUserId } : {}),
        ...(query.programId ? { programId: query.programId } : {}),
        ...(query.courseVersionId ? { courseVersionId: query.courseVersionId } : {}),
        ...(query.cloId ? { targetType: AttainmentTargetType.CLO, targetId: query.cloId } : {}),
        ...(query.piId ? { targetType: AttainmentTargetType.PI, targetId: query.piId } : {}),
        ...(query.ploId ? { targetType: AttainmentTargetType.PLO, targetId: query.ploId } : {}),
        ...(scope.courseVersionIds.length > 0 && !query.courseVersionId
          ? {
              OR: [
                { courseVersionId: { in: scope.courseVersionIds } },
                { programId: { in: scope.programIds.length > 0 ? scope.programIds : ["__no_program_scope__"] } }
              ]
            }
          : {})
      },
      select: cqiActionSelect,
      orderBy: [{ status: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }]
    });
  }

  createCqiAction(actor: ActorContext, dto: CreateCQIActionDto) {
    if (!dto.programId && !dto.courseVersionId && !dto.attainmentRecordId) {
      throw new BadRequestException("CQI action requires a program, course version, or attainment record link.");
    }

    return this.prisma.$transaction(async (tx) => {
      const attainmentRecord = dto.attainmentRecordId
        ? await this.ensureAttainmentRecord(dto.attainmentRecordId, tx)
        : null;
      const courseVersionId = dto.courseVersionId ?? attainmentRecord?.courseVersionId ?? null;
      const programId = dto.programId ?? (courseVersionId ? await this.programIdForCourseVersion(courseVersionId, tx) : null);

      if (programId) {
        await this.ensureProgram(programId, tx);
      }
      if (courseVersionId) {
        await this.ensureCourseVersion(courseVersionId, tx);
      }

      const record = await tx.cQIAction.create({
        data: {
          programId,
          courseVersionId,
          attainmentRecordId: dto.attainmentRecordId,
          targetType: dto.targetType ?? attainmentRecord?.targetType,
          targetId: dto.targetId ?? attainmentRecord?.targetId,
          targetCode: dto.targetCode ?? attainmentRecord?.targetCode,
          targetTitle: dto.targetTitle ?? attainmentRecord?.targetTitle,
          title: dto.title,
          description: dto.description,
          rootCause: dto.rootCause,
          plannedAction: dto.plannedAction,
          ownerUserId: dto.ownerUserId,
          dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined,
          createdByUserId: actor.userId
        },
        select: cqiActionSelect
      });
      await this.audit.record(actor, this.auditInput("created", "CQIAction", record.id), tx);
      return record;
    });
  }

  updateCqiAction(actor: ActorContext, id: string, dto: UpdateCQIActionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCqiAction(id, tx);
      const record = await tx.cQIAction.update({
        where: { id },
        data: {
          title: dto.title,
          description: dto.description,
          rootCause: dto.rootCause,
          plannedAction: dto.plannedAction,
          ownerUserId: dto.ownerUserId,
          dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined,
          status: dto.status,
          completedAt: dto.status === CQIActionStatus.COMPLETED ? new Date() : undefined
        },
        select: cqiActionSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "CQIAction", record.id), tx);
      return record;
    });
  }

  archiveCqiAction(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCqiAction(id, tx);
      const record = await tx.cQIAction.update({
        where: { id },
        data: { status: CQIActionStatus.ARCHIVED },
        select: cqiActionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CQIAction", record.id), tx);
      return record;
    });
  }

  listAccreditationExports(query: DashboardFilterDto) {
    return this.prisma.accreditationExportRecord.findMany({
      where: {
        status: AccreditationExportStatus.READY,
        ...(query.organizationId ? { organizationId: query.organizationId } : {}),
        ...(query.programId ? { programId: query.programId } : {}),
        ...(query.curriculumVersionId ? { curriculumVersionId: query.curriculumVersionId } : {}),
        ...(query.courseId ? { courseId: query.courseId } : {}),
        ...(query.courseVersionId ? { courseVersionId: query.courseVersionId } : {}),
        ...(query.cohort ? { cohort: query.cohort } : {}),
        ...(query.academicTerm ? { academicTerm: query.academicTerm } : {})
      },
      select: accreditationExportSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  async getAccreditationExport(id: string) {
    return this.requireRecord(
      await this.prisma.accreditationExportRecord.findUnique({ where: { id }, select: accreditationExportSelect }),
      "AccreditationExportRecord"
    );
  }

  createAccreditationExport(actor: ActorContext, dto: CreateAccreditationExportDto) {
    return this.prisma.$transaction(async (tx) => {
      const exportFilters = this.dashboardFilters(dto);
      const scope = await this.resolveScope(exportFilters, tx);
      const evidence = await this.listExportEvidence(exportFilters, scope, tx);
      const attainmentRecords = await this.listScopedAttainmentRecords(exportFilters, scope, tx);
      const cqiActions = await this.listExportCqiActions(exportFilters, scope, tx);
      const entityIds = {
        evidenceIds: evidence.map((record) => record.id),
        attainmentRecordIds: attainmentRecords.map((record) => record.id),
        cqiActionIds: cqiActions.map((record) => record.id)
      };
      const auditLogs = await this.listExportAuditLogs(entityIds, tx);
      const packageSnapshot = this.buildExportSnapshot(exportFilters, evidence, attainmentRecords, cqiActions, auditLogs);
      const record = await tx.accreditationExportRecord.create({
        data: {
          title: dto.title,
          description: dto.description,
          organizationId: exportFilters.organizationId ?? scope.organizationIds[0],
          programId: exportFilters.programId ?? scope.programIds[0],
          curriculumVersionId: exportFilters.curriculumVersionId ?? scope.curriculumVersionIds[0],
          courseId: exportFilters.courseId ?? scope.courseIds[0],
          courseVersionId: exportFilters.courseVersionId ?? scope.courseVersionIds[0],
          cohort: exportFilters.cohort,
          academicTerm: exportFilters.academicTerm,
          requestedByUserId: actor.userId,
          filters: this.filterSnapshot(exportFilters),
          packageSnapshot,
          evidenceCount: evidence.length,
          attainmentRecordCount: attainmentRecords.length,
          cqiActionCount: cqiActions.length,
          auditLogCount: auditLogs.length
        },
        select: accreditationExportSelect
      });
      await this.audit.record(
        actor,
        {
          ...this.auditInput("created", "AccreditationExportRecord", record.id),
          metadata: {
            evidenceCount: evidence.length,
            attainmentRecordCount: attainmentRecords.length,
            cqiActionCount: cqiActions.length
          }
        },
        tx
      );
      return record;
    });
  }

  archiveAccreditationExport(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAccreditationExport(id, tx);
      const record = await tx.accreditationExportRecord.update({
        where: { id },
        data: { status: AccreditationExportStatus.ARCHIVED },
        select: accreditationExportSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AccreditationExportRecord", record.id), tx);
      return record;
    });
  }

  private async resolveScope(query: DashboardFilterDto, client: PrismaService | Prisma.TransactionClient = this.prisma) {
    const where: Prisma.CourseVersionWhereInput = {
      status: AcademicRecordStatus.ACTIVE,
      ...(query.courseVersionId ? { id: query.courseVersionId } : {}),
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.curriculumVersionId ? { curriculumVersionId: query.curriculumVersionId } : {}),
      ...(query.programId || query.cohort
        ? {
            curriculumVersion: {
              ...(query.programId ? { programId: query.programId } : {}),
              ...(query.cohort ? { academicYear: query.cohort } : {})
            }
          }
        : {}),
      ...(query.organizationId ? { course: { organizationId: query.organizationId } } : {})
    };
    const courseVersions = await client.courseVersion.findMany({
      where,
      select: {
        id: true,
        courseId: true,
        curriculumVersionId: true,
        course: { select: { organizationId: true } },
        curriculumVersion: { select: { programId: true } }
      }
    });

    if (query.courseVersionId && courseVersions.length === 0) {
      throw new NotFoundException("CourseVersion was not found.");
    }

    return {
      courseVersionIds: unique(courseVersions.map((record) => record.id)),
      curriculumVersionIds: unique([
        ...courseVersions.map((record) => record.curriculumVersionId),
        ...(query.curriculumVersionId ? [query.curriculumVersionId] : [])
      ]),
      courseIds: unique([...courseVersions.map((record) => record.courseId), ...(query.courseId ? [query.courseId] : [])]),
      programIds: unique([
        ...courseVersions.map((record) => record.curriculumVersion.programId),
        ...(query.programId ? [query.programId] : [])
      ]),
      organizationIds: unique([
        ...courseVersions.map((record) => record.course.organizationId),
        ...(query.organizationId ? [query.organizationId] : [])
      ])
    } satisfies DashboardScope;
  }

  private async listScopedAttainmentRecords(
    query: DashboardFilterDto,
    scope: DashboardScope,
    client: PrismaService | Prisma.TransactionClient = this.prisma
  ) {
    return client.attainmentRecord.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        courseVersionId: { in: scope.courseVersionIds },
        ...(query.cloId ? { targetType: AttainmentTargetType.CLO, targetId: query.cloId } : {}),
        ...(query.piId ? { targetType: AttainmentTargetType.PI, targetId: query.piId } : {}),
        ...(query.ploId ? { targetType: AttainmentTargetType.PLO, targetId: query.ploId } : {})
      },
      select: {
        id: true,
        courseVersionId: true,
        studentUserId: true,
        targetType: true,
        targetId: true,
        targetCode: true,
        targetTitle: true,
        normalizedScore: true,
        achieved: true,
        evidenceCount: true,
        isManualOverride: true,
        reviewedByUserId: true,
        reviewedAt: true,
        createdAt: true
      },
      orderBy: [{ targetType: "asc" }, { targetCode: "asc" }, { createdAt: "desc" }]
    });
  }

  private async countEvidenceReviews(query: DashboardFilterDto, scope: DashboardScope) {
    const evidence = await this.prisma.evidence.findMany({
      where: this.evidenceWhere(query, scope),
      select: { reviewStatus: true }
    });
    const statuses = Object.values(EvidenceReviewStatus);
    return statuses.map((reviewStatus) => ({
      reviewStatus,
      count: evidence.filter((record) => record.reviewStatus === reviewStatus).length
    }));
  }

  private async listExpectedOutcomes(query: DashboardFilterDto, scope: DashboardScope) {
    const [clos, pis, plos] = await Promise.all([
      this.prisma.cLO.findMany({
        where: {
          status: AcademicRecordStatus.ACTIVE,
          courseVersionId: { in: scope.courseVersionIds },
          ...(query.cloId ? { id: query.cloId } : {})
        },
        select: { id: true, code: true, statement: true }
      }),
      this.prisma.pI.findMany({
        where: {
          status: AcademicRecordStatus.ACTIVE,
          ...(query.piId ? { id: query.piId } : {}),
          plo: {
            curriculumVersionId: { in: scope.curriculumVersionIds },
            ...(query.ploId ? { id: query.ploId } : {})
          }
        },
        select: { id: true, code: true, title: true }
      }),
      this.prisma.pLO.findMany({
        where: {
          status: AcademicRecordStatus.ACTIVE,
          curriculumVersionId: { in: scope.curriculumVersionIds },
          ...(query.ploId ? { id: query.ploId } : {})
        },
        select: { id: true, code: true, title: true }
      })
    ]);

    return [
      ...clos.map((record) => ({
        outcomeType: OutcomeSnapshotType.CLO,
        outcomeId: record.id,
        code: record.code,
        title: record.statement
      })),
      ...pis.map((record) => ({
        outcomeType: OutcomeSnapshotType.PI,
        outcomeId: record.id,
        code: record.code,
        title: record.title
      })),
      ...plos.map((record) => ({
        outcomeType: OutcomeSnapshotType.PLO,
        outcomeId: record.id,
        code: record.code,
        title: record.title
      }))
    ];
  }

  private async listEvidenceSnapshots(query: DashboardFilterDto, scope: DashboardScope) {
    const snapshots = await this.prisma.evidenceOutcomeSnapshot.findMany({
      where: {
        evidence: this.evidenceWhere(query, scope),
        ...(query.cloId ? { outcomeType: OutcomeSnapshotType.CLO, outcomeId: query.cloId } : {}),
        ...(query.piId ? { outcomeType: OutcomeSnapshotType.PI, outcomeId: query.piId } : {}),
        ...(query.ploId ? { outcomeType: OutcomeSnapshotType.PLO, outcomeId: query.ploId } : {})
      },
      select: {
        outcomeType: true,
        outcomeId: true,
        evidence: { select: { reviewStatus: true } }
      }
    });

    return snapshots.map((snapshot) => ({
      outcomeType: snapshot.outcomeType,
      outcomeId: snapshot.outcomeId,
      reviewStatus: snapshot.evidence.reviewStatus
    }));
  }

  private evidenceWhere(query: DashboardFilterDto, scope: DashboardScope) {
    return {
      status: AcademicRecordStatus.ACTIVE,
      courseVersionId: { in: scope.courseVersionIds },
      ...(query.programId ? { programId: query.programId } : {}),
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.dateFrom || query.dateTo
        ? {
            createdAt: {
              ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
              ...(query.dateTo ? { lte: new Date(query.dateTo) } : {})
            }
          }
        : {}),
      ...(query.cloId || query.piId || query.ploId
        ? {
            outcomeSnapshots: {
              some: {
                OR: [
                  ...(query.cloId ? [{ outcomeType: OutcomeSnapshotType.CLO, outcomeId: query.cloId }] : []),
                  ...(query.piId ? [{ outcomeType: OutcomeSnapshotType.PI, outcomeId: query.piId }] : []),
                  ...(query.ploId ? [{ outcomeType: OutcomeSnapshotType.PLO, outcomeId: query.ploId }] : [])
                ]
              }
            }
          }
        : {})
    } satisfies Prisma.EvidenceWhereInput;
  }

  private async listExportEvidence(
    query: DashboardFilterDto,
    scope: DashboardScope,
    client: Prisma.TransactionClient
  ) {
    return client.evidence.findMany({
      where: this.evidenceWhere(query, scope),
      select: {
        id: true,
        programId: true,
        courseId: true,
        courseVersionId: true,
        studentUserId: true,
        assessmentId: true,
        sourceType: true,
        title: true,
        summary: true,
        artifactUri: true,
        reviewStatus: true,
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
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  private async listExportCqiActions(
    query: DashboardFilterDto,
    scope: DashboardScope,
    client: Prisma.TransactionClient
  ) {
    return client.cQIAction.findMany({
      where: {
        status: { not: CQIActionStatus.ARCHIVED },
        ...(query.programId ? { programId: query.programId } : {}),
        ...(query.courseVersionId ? { courseVersionId: query.courseVersionId } : {}),
        ...(query.cloId ? { targetType: AttainmentTargetType.CLO, targetId: query.cloId } : {}),
        ...(query.piId ? { targetType: AttainmentTargetType.PI, targetId: query.piId } : {}),
        ...(query.ploId ? { targetType: AttainmentTargetType.PLO, targetId: query.ploId } : {}),
        ...(scope.courseVersionIds.length > 0 && !query.courseVersionId ? { courseVersionId: { in: scope.courseVersionIds } } : {})
      },
      select: cqiActionSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  private async listExportAuditLogs(entityIds: ExportEntityIds, client: Prisma.TransactionClient) {
    const entityFilters = [
      ...entityIds.evidenceIds.map((entityId) => ({ entityType: "Evidence", entityId })),
      ...entityIds.attainmentRecordIds.map((entityId) => ({ entityType: "AttainmentRecord", entityId })),
      ...entityIds.cqiActionIds.map((entityId) => ({ entityType: "CQIAction", entityId }))
    ];
    if (entityFilters.length === 0) {
      return [];
    }
    return client.auditLog.findMany({
      where: { OR: entityFilters },
      select: {
        id: true,
        actorUserId: true,
        action: true,
        entityType: true,
        entityId: true,
        metadata: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });
  }

  private buildExportSnapshot(
    query: DashboardFilterDto,
    evidence: Awaited<ReturnType<DashboardService["listExportEvidence"]>>,
    attainmentRecords: Awaited<ReturnType<DashboardService["listScopedAttainmentRecords"]>>,
    cqiActions: Awaited<ReturnType<DashboardService["listExportCqiActions"]>>,
    auditLogs: Awaited<ReturnType<DashboardService["listExportAuditLogs"]>>
  ) {
    return {
      generatedAt: new Date().toISOString(),
      filters: this.filterSnapshot(query),
      integrityRules: [
        "Evidence package preserves source metadata and outcome snapshots.",
        "CQI actions are linked to attainment gaps where available.",
        "Audit logs are included for exported academic-critical records."
      ],
      evidence: evidence.map((record) => ({
        ...record,
        createdAt: record.createdAt.toISOString(),
        outcomeSnapshots: record.outcomeSnapshots.map((snapshot) => ({
          ...snapshot,
          weight: snapshot.weight ? Number(snapshot.weight) : null
        })),
        tags: record.tags.map((tag) => ({
          ...tag,
          approvedAt: tag.approvedAt.toISOString()
        }))
      })),
      attainmentRecords: attainmentRecords.map((record) => ({
        ...record,
        normalizedScore: Number(record.normalizedScore),
        reviewedAt: record.reviewedAt?.toISOString() ?? null,
        createdAt: record.createdAt.toISOString()
      })),
      cqiActions: cqiActions.map((record) => ({
        ...record,
        dueAt: record.dueAt?.toISOString() ?? null,
        completedAt: record.completedAt?.toISOString() ?? null,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString()
      })),
      auditLogs: auditLogs.map((record) => ({
        ...record,
        createdAt: record.createdAt.toISOString()
      }))
    } satisfies Prisma.InputJsonValue;
  }

  private filterSnapshot(query: DashboardFilterDto) {
    return Object.fromEntries(
      Object.entries(query).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].length > 0)
    ) satisfies Prisma.InputJsonObject;
  }

  private dashboardFilters(query: DashboardFilterDto) {
    return {
      organizationId: query.organizationId,
      programId: query.programId,
      curriculumVersionId: query.curriculumVersionId,
      cohort: query.cohort,
      courseId: query.courseId,
      courseVersionId: query.courseVersionId,
      cloId: query.cloId,
      piId: query.piId,
      ploId: query.ploId,
      academicTerm: query.academicTerm,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo
    } satisfies DashboardFilterDto;
  }

  private async ensureProgram(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.program.findUnique({ where: { id }, select: { id: true, status: true } }),
      "Program"
    );
    this.assertActive(record.status, "Program");
    return record;
  }

  private async ensureCourseVersion(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id }, select: { id: true, status: true } }),
      "CourseVersion"
    );
    this.assertActive(record.status, "CourseVersion");
    return record;
  }

  private async programIdForCourseVersion(id: string, tx: Prisma.TransactionClient) {
    const courseVersion = this.requireRecord(
      await tx.courseVersion.findUnique({
        where: { id },
        select: { curriculumVersion: { select: { programId: true } } }
      }),
      "CourseVersion"
    );
    return courseVersion.curriculumVersion.programId;
  }

  private async ensureAttainmentRecord(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.attainmentRecord.findUnique({
        where: { id },
        select: {
          id: true,
          courseVersionId: true,
          targetType: true,
          targetId: true,
          targetCode: true,
          targetTitle: true,
          status: true
        }
      }),
      "AttainmentRecord"
    );
  }

  private async ensureCqiAction(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.cQIAction.findUnique({ where: { id }, select: { id: true } }), "CQIAction");
  }

  private async ensureAccreditationExport(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.accreditationExportRecord.findUnique({ where: { id }, select: { id: true } }),
      "AccreditationExportRecord"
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

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}

function unique(values: string[]) {
  return [...new Set(values.filter((value) => value.length > 0))];
}
