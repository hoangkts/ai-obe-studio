import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  AttainmentFormulaType,
  AttainmentRunStatus,
  AttainmentTargetType,
  EvidenceSourceType,
  OutcomeSnapshotType,
  Prisma,
  SubmissionStatus
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateAttainmentRuleDto,
  CreateAttainmentRunDto,
  OverrideAttainmentRecordDto,
  UpdateAttainmentRuleDto
} from "./attainment.dto";
import { AttainmentAttempt, calculateAttainment } from "./attainment-formulas";

const attainmentRuleSelect = {
  id: true,
  courseVersionId: true,
  targetType: true,
  formula: true,
  threshold: true,
  latestAttempts: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AttainmentRuleSelect;

const attainmentRunSelect = {
  id: true,
  courseVersionId: true,
  ruleId: true,
  status: true,
  startedByUserId: true,
  completedAt: true,
  errorMessage: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AttainmentCalculationRunSelect;

const attainmentRecordSelect = {
  id: true,
  runId: true,
  ruleId: true,
  courseVersionId: true,
  studentUserId: true,
  targetType: true,
  targetId: true,
  targetCode: true,
  targetTitle: true,
  formula: true,
  rawScore: true,
  normalizedScore: true,
  achieved: true,
  evidenceCount: true,
  status: true,
  isManualOverride: true,
  overrideReason: true,
  reviewedByUserId: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AttainmentRecordSelect;

type GroupedAttempt = {
  studentUserId: string;
  targetType: AttainmentTargetType;
  targetId: string;
  targetCode: string;
  targetTitle: string;
  attempts: AttainmentAttempt[];
};

@Injectable()
export class AttainmentService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listRules(courseVersionId?: string, targetType?: AttainmentTargetType) {
    return this.prisma.attainmentRule.findMany({
      where: {
        ...(courseVersionId ? { courseVersionId } : {}),
        ...(targetType ? { targetType } : {})
      },
      select: attainmentRuleSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createRule(actor: ActorContext, dto: CreateAttainmentRuleDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(dto.courseVersionId, tx);
      const record = await tx.attainmentRule.create({
        data: {
          courseVersionId: dto.courseVersionId,
          targetType: dto.targetType,
          formula: dto.formula,
          threshold: dto.threshold ?? 50,
          latestAttempts: dto.latestAttempts
        },
        select: attainmentRuleSelect
      });
      await this.audit.record(actor, this.auditInput("created", "AttainmentRule", record.id), tx);
      return record;
    });
  }

  updateRule(actor: ActorContext, id: string, dto: UpdateAttainmentRuleDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRule(id, tx);
      const record = await tx.attainmentRule.update({
        where: { id },
        data: dto,
        select: attainmentRuleSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "AttainmentRule", record.id), tx);
      return record;
    });
  }

  archiveRule(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRule(id, tx);
      const record = await tx.attainmentRule.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: attainmentRuleSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AttainmentRule", record.id), tx);
      return record;
    });
  }

  listRuns(courseVersionId?: string, ruleId?: string) {
    return this.prisma.attainmentCalculationRun.findMany({
      where: {
        ...(courseVersionId ? { courseVersionId } : {}),
        ...(ruleId ? { ruleId } : {})
      },
      select: attainmentRunSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  async getRun(id: string) {
    return this.requireRecord(
      await this.prisma.attainmentCalculationRun.findUnique({ where: { id }, select: attainmentRunSelect }),
      "AttainmentCalculationRun"
    );
  }

  createRun(actor: ActorContext, dto: CreateAttainmentRunDto) {
    return this.prisma.$transaction(async (tx) => {
      const rule = await this.ensureRule(dto.ruleId, tx);
      this.assertActive(rule.status, "AttainmentRule");
      const groupedAttempts = await this.collectAttempts(rule, tx);
      const run = await tx.attainmentCalculationRun.create({
        data: {
          courseVersionId: rule.courseVersionId,
          ruleId: rule.id,
          status: AttainmentRunStatus.COMPLETED,
          startedByUserId: actor.userId,
          completedAt: new Date(),
          attainmentRecords: {
            create: groupedAttempts.map((group) => {
              const result = calculateAttainment({
                formula: rule.formula,
                attempts: group.attempts,
                threshold: Number(rule.threshold),
                latestAttempts: rule.latestAttempts
              });
              return {
                ruleId: rule.id,
                courseVersionId: rule.courseVersionId,
                studentUserId: group.studentUserId,
                targetType: group.targetType,
                targetId: group.targetId,
                targetCode: group.targetCode,
                targetTitle: group.targetTitle,
                formula: rule.formula,
                rawScore: result.rawScore,
                normalizedScore: result.normalizedScore,
                achieved: result.achieved,
                evidenceCount: result.evidenceCount
              };
            })
          }
        },
        select: attainmentRunSelect
      });
      await this.audit.record(actor, this.auditInput("created", "AttainmentCalculationRun", run.id), tx);
      return run;
    });
  }

  listRecords(
    runId?: string,
    courseVersionId?: string,
    studentUserId?: string,
    targetType?: AttainmentTargetType,
    targetId?: string
  ) {
    return this.prisma.attainmentRecord.findMany({
      where: {
        ...(runId ? { runId } : {}),
        ...(courseVersionId ? { courseVersionId } : {}),
        ...(studentUserId ? { studentUserId } : {}),
        ...(targetType ? { targetType } : {}),
        ...(targetId ? { targetId } : {})
      },
      select: attainmentRecordSelect,
      orderBy: [{ createdAt: "desc" }, { targetCode: "asc" }]
    });
  }

  overrideRecord(actor: ActorContext, id: string, dto: OverrideAttainmentRecordDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRecord(id, tx);
      if (!actor.userId) {
        throw new BadRequestException("Manual override requires a reviewer user id.");
      }
      if (dto.overrideReason.trim().length === 0) {
        throw new BadRequestException("Manual override requires a reviewer reason.");
      }
      const record = await tx.attainmentRecord.update({
        where: { id },
        data: {
          rawScore: dto.normalizedScore,
          normalizedScore: dto.normalizedScore,
          achieved: dto.achieved,
          isManualOverride: true,
          overrideReason: dto.overrideReason,
          reviewedByUserId: actor.userId,
          reviewedAt: new Date()
        },
        select: attainmentRecordSelect
      });
      await this.audit.record(actor, this.auditInput("overridden", "AttainmentRecord", record.id), tx);
      return record;
    });
  }

  archiveRecord(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRecord(id, tx);
      const record = await tx.attainmentRecord.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: attainmentRecordSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AttainmentRecord", record.id), tx);
      return record;
    });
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

  private async ensureCourseVersion(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id }, select: { id: true, status: true } }),
      "CourseVersion"
    );
    this.assertActive(record.status, "CourseVersion");
    return record;
  }

  private async ensureRule(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.attainmentRule.findUnique({
        where: { id },
        select: {
          id: true,
          courseVersionId: true,
          targetType: true,
          formula: true,
          threshold: true,
          latestAttempts: true,
          status: true
        }
      }),
      "AttainmentRule"
    );
  }

  private async ensureRecord(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.attainmentRecord.findUnique({ where: { id }, select: { id: true } }),
      "AttainmentRecord"
    );
  }

  private async collectAttempts(
    rule: {
      id: string;
      courseVersionId: string;
      targetType: AttainmentTargetType;
      formula: AttainmentFormulaType;
      threshold: Prisma.Decimal;
      latestAttempts: number | null;
      status: AcademicRecordStatus;
    },
    tx: Prisma.TransactionClient
  ) {
    const scores = await tx.rubricScore.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        submission: {
          courseVersionId: rule.courseVersionId,
          status: { not: SubmissionStatus.ARCHIVED }
        },
        evidenceRecords: {
          some: {
            status: AcademicRecordStatus.ACTIVE,
            sourceType: EvidenceSourceType.RUBRIC_SCORE,
            outcomeSnapshots: {
              some: { outcomeType: this.toOutcomeSnapshotType(rule.targetType) }
            }
          }
        }
      },
      select: {
        id: true,
        score: true,
        updatedAt: true,
        submission: { select: { studentUserId: true } },
        criterion: { select: { maxScore: true } },
        evidenceRecords: {
          where: { status: AcademicRecordStatus.ACTIVE, sourceType: EvidenceSourceType.RUBRIC_SCORE },
          select: {
            outcomeSnapshots: {
              where: { outcomeType: this.toOutcomeSnapshotType(rule.targetType) },
              select: {
                outcomeType: true,
                outcomeId: true,
                code: true,
                title: true,
                weight: true
              }
            }
          }
        }
      },
      orderBy: { updatedAt: "asc" }
    });

    const grouped = new Map<string, GroupedAttempt>();
    for (const score of scores) {
      const maxScore = Number(score.criterion.maxScore);
      const normalizedScore = maxScore === 0 ? 0 : (Number(score.score) / maxScore) * 100;
      for (const evidence of score.evidenceRecords) {
        for (const snapshot of evidence.outcomeSnapshots) {
          const key = `${score.submission.studentUserId}:${rule.targetType}:${snapshot.outcomeId}`;
          const group =
            grouped.get(key) ??
            {
              studentUserId: score.submission.studentUserId,
              targetType: rule.targetType,
              targetId: snapshot.outcomeId,
              targetCode: snapshot.code,
              targetTitle: snapshot.title,
              attempts: []
            };
          group.attempts.push({
            normalizedScore,
            weight: snapshot.weight ? Number(snapshot.weight) : 1,
            createdAt: score.updatedAt
          });
          grouped.set(key, group);
        }
      }
    }
    return [...grouped.values()];
  }

  private toOutcomeSnapshotType(targetType: AttainmentTargetType) {
    if (targetType === AttainmentTargetType.CLO) {
      return OutcomeSnapshotType.CLO;
    }
    if (targetType === AttainmentTargetType.PI) {
      return OutcomeSnapshotType.PI;
    }
    return OutcomeSnapshotType.PLO;
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
