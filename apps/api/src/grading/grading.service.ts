import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  EvidenceSourceType,
  OutcomeSnapshotType,
  Prisma,
  SubmissionStatus
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRubricScoreDto, UpdateRubricScoreDto } from "./grading.dto";

const rubricScoreSelect = {
  id: true,
  submissionId: true,
  rubricId: true,
  criterionId: true,
  scoredByUserId: true,
  score: true,
  feedback: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricScoreSelect;

type ScoreContext = {
  submission: {
    id: string;
    courseVersionId: string;
    studentUserId: string;
    status: SubmissionStatus;
    courseVersion: {
      courseId: string;
      curriculumVersion: { programId: string };
    };
  };
  rubric: {
    id: string;
    assessmentId: string;
    publishedAt: Date | null;
    status: AcademicRecordStatus;
    assessment: { courseVersionId: string; status: AcademicRecordStatus };
  };
  criterion: {
    id: string;
    code: string;
    title: string;
    maxScore: Prisma.Decimal;
    status: AcademicRecordStatus;
  };
};

type OutcomeSnapshotInput = {
  outcomeType: OutcomeSnapshotType;
  outcomeId: string;
  code: string;
  title: string;
  parentOutcomeId: string | null;
  parentOutcomeCode: string | null;
  weight: number | null;
  source: string;
};

@Injectable()
export class GradingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listRubricScores(submissionId?: string, rubricId?: string, criterionId?: string, scoredByUserId?: string) {
    return this.prisma.rubricScore.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(rubricId ? { rubricId } : {}),
        ...(criterionId ? { criterionId } : {}),
        ...(scoredByUserId ? { scoredByUserId } : {})
      },
      select: rubricScoreSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getRubricScore(id: string) {
    return this.requireRecord(
      await this.prisma.rubricScore.findUnique({ where: { id }, select: rubricScoreSelect }),
      "RubricScore"
    );
  }

  createRubricScore(actor: ActorContext, dto: CreateRubricScoreDto) {
    return this.prisma.$transaction(async (tx) => {
      const context = await this.assertScoreContext(dto.submissionId, dto.rubricId, dto.criterionId, dto.score, tx);
      const scoredByUserId = this.resolveScorer(actor, dto.scoredByUserId);
      const record = await tx.rubricScore.create({
        data: {
          submissionId: dto.submissionId,
          rubricId: dto.rubricId,
          criterionId: dto.criterionId,
          scoredByUserId,
          score: dto.score,
          feedback: dto.feedback
        },
        select: rubricScoreSelect
      });
      await this.createRubricScoreEvidence(actor, record.id, dto.score, dto.feedback, context, tx);
      await this.audit.record(actor, this.auditInput("created", "RubricScore", record.id), tx);
      return record;
    });
  }

  updateRubricScore(actor: ActorContext, id: string, dto: UpdateRubricScoreDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = this.requireRecord(
        await tx.rubricScore.findUnique({
          where: { id },
          select: { submissionId: true, rubricId: true, criterionId: true, status: true }
        }),
        "RubricScore"
      );
      this.assertActive(existing.status, "RubricScore");
      await this.assertScoreContext(existing.submissionId, existing.rubricId, existing.criterionId, dto.score, tx);
      const record = await tx.rubricScore.update({
        where: { id },
        data: { score: dto.score, feedback: dto.feedback },
        select: rubricScoreSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "RubricScore", record.id), tx);
      return record;
    });
  }

  archiveRubricScore(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricScore(id, tx);
      const record = await tx.rubricScore.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: rubricScoreSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "RubricScore", record.id), tx);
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

  private async ensureRubricScore(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.rubricScore.findUnique({ where: { id }, select: { id: true } }),
      "RubricScore"
    );
  }

  private async assertScoreContext(
    submissionId: string,
    rubricId: string,
    criterionId: string,
    score: number,
    tx: Prisma.TransactionClient
  ): Promise<ScoreContext> {
    const submission = this.requireRecord(
      await tx.submission.findUnique({
        where: { id: submissionId },
        select: {
          id: true,
          courseVersionId: true,
          studentUserId: true,
          status: true,
          courseVersion: {
            select: {
              courseId: true,
              curriculumVersion: { select: { programId: true } }
            }
          }
        }
      }),
      "Submission"
    );
    const rubric = this.requireRecord(
      await tx.rubric.findUnique({
        where: { id: rubricId },
        select: {
          id: true,
          assessmentId: true,
          publishedAt: true,
          status: true,
          assessment: { select: { courseVersionId: true, status: true } }
        }
      }),
      "Rubric"
    );
    const criterion = this.requireRecord(
      await tx.rubricCriterion.findUnique({
        where: { id: criterionId },
        select: { id: true, code: true, title: true, maxScore: true, status: true, rubricId: true }
      }),
      "RubricCriterion"
    );

    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot receive official rubric scores.");
    }
    this.assertActive(rubric.status, "Rubric");
    this.assertActive(rubric.assessment.status, "Assessment");
    this.assertActive(criterion.status, "RubricCriterion");
    if (!rubric.publishedAt) {
      throw new BadRequestException("Official grading requires a published rubric version.");
    }
    if (criterion.rubricId !== rubric.id) {
      throw new BadRequestException("RubricCriterion must belong to the selected Rubric.");
    }
    if (rubric.assessment.courseVersionId !== submission.courseVersionId) {
      throw new BadRequestException("Rubric assessment and submission must belong to the same CourseVersion.");
    }
    if (score > Number(criterion.maxScore)) {
      throw new BadRequestException("Rubric score cannot exceed the criterion maxScore.");
    }

    return { submission, rubric, criterion };
  }

  private resolveScorer(actor: ActorContext, providedUserId: string | undefined) {
    const scoredByUserId = actor.userId ?? providedUserId;
    if (!scoredByUserId) {
      throw new BadRequestException("Official rubric scoring requires an actor user id.");
    }
    if (providedUserId && actor.userId && providedUserId !== actor.userId) {
      throw new BadRequestException("Rubric scores must be recorded by the current actor.");
    }
    return scoredByUserId;
  }

  private async createRubricScoreEvidence(
    actor: ActorContext,
    rubricScoreId: string,
    score: number,
    feedback: string | undefined,
    context: ScoreContext,
    tx: Prisma.TransactionClient
  ) {
    const snapshots = await this.collectCriterionSnapshots(context.criterion.id, tx);
    if (snapshots.length === 0) {
      throw new BadRequestException("Rubric score evidence requires criterion CLO, PI, or PLO mappings.");
    }

    const maxScore = Number(context.criterion.maxScore);
    const normalizedScore = maxScore === 0 ? 0 : (score / maxScore) * 100;
    const mappingSnapshot: Prisma.InputJsonValue = {
      generatedAt: new Date().toISOString(),
      sourceType: EvidenceSourceType.RUBRIC_SCORE,
      sourceIds: {
        rubricScoreId,
        rubricId: context.rubric.id,
        criterionId: context.criterion.id,
        submissionId: context.submission.id,
        assessmentId: context.rubric.assessmentId
      },
      score: {
        raw: score,
        maxScore,
        normalizedScore
      },
      outcomes: snapshots.map((snapshot) => ({
        outcomeType: snapshot.outcomeType,
        outcomeId: snapshot.outcomeId,
        code: snapshot.code,
        title: snapshot.title,
        parentOutcomeId: snapshot.parentOutcomeId,
        parentOutcomeCode: snapshot.parentOutcomeCode,
        weight: snapshot.weight,
        source: snapshot.source
      }))
    };

    const evidence = await tx.evidence.create({
      data: {
        programId: context.submission.courseVersion.curriculumVersion.programId,
        courseId: context.submission.courseVersion.courseId,
        courseVersionId: context.submission.courseVersionId,
        studentUserId: context.submission.studentUserId,
        assessmentId: context.rubric.assessmentId,
        submissionId: context.submission.id,
        rubricScoreId,
        sourceType: EvidenceSourceType.RUBRIC_SCORE,
        title: `Rubric score: ${context.criterion.code}`,
        summary: feedback ?? `Official score ${score}/${maxScore} for ${context.criterion.title}.`,
        mappingSnapshot,
        outcomeSnapshots: {
          create: snapshots.map((snapshot) => ({
            outcomeType: snapshot.outcomeType,
            outcomeId: snapshot.outcomeId,
            code: snapshot.code,
            title: snapshot.title,
            parentOutcomeId: snapshot.parentOutcomeId,
            parentOutcomeCode: snapshot.parentOutcomeCode,
            weight: snapshot.weight,
            source: snapshot.source
          }))
        }
      },
      select: { id: true }
    });
    await this.audit.record(actor, this.auditInput("created", "Evidence", evidence.id), tx);
  }

  private async collectCriterionSnapshots(criterionId: string, tx: Prisma.TransactionClient) {
    const accumulator = new Map<string, OutcomeSnapshotInput>();
    const cloMappings = await tx.rubricCriterionCLOMapping.findMany({
      where: { criterionId, status: AcademicRecordStatus.ACTIVE },
      select: {
        weight: true,
        clo: {
          select: {
            id: true,
            code: true,
            statement: true,
            ploMappings: {
              where: { status: AcademicRecordStatus.ACTIVE },
              select: { weight: true, plo: { select: { id: true, code: true, title: true } } }
            },
            piMappings: {
              where: { status: AcademicRecordStatus.ACTIVE },
              select: {
                weight: true,
                pi: { select: { id: true, code: true, title: true, plo: { select: { id: true, code: true, title: true } } } }
              }
            }
          }
        }
      }
    });
    cloMappings.forEach((mapping) =>
      this.addCloWithHierarchy(accumulator, mapping.clo, this.weightToNumber(mapping.weight), "rubricCriterion.clo")
    );

    const piMappings = await tx.rubricCriterionPIMapping.findMany({
      where: { criterionId, status: AcademicRecordStatus.ACTIVE },
      select: {
        weight: true,
        pi: { select: { id: true, code: true, title: true, plo: { select: { id: true, code: true, title: true } } } }
      }
    });
    piMappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), "rubricCriterion.pi")
    );
    return [...accumulator.values()];
  }

  private addCloWithHierarchy(
    accumulator: Map<string, OutcomeSnapshotInput>,
    clo: {
      id: string;
      code: string;
      statement: string;
      ploMappings: { weight: Prisma.Decimal | null; plo: { id: string; code: string; title: string } }[];
      piMappings: {
        weight: Prisma.Decimal | null;
        pi: { id: string; code: string; title: string; plo: { id: string; code: string; title: string } };
      }[];
    },
    weight: number | null,
    source: string
  ) {
    this.addSnapshot(accumulator, {
      outcomeType: OutcomeSnapshotType.CLO,
      outcomeId: clo.id,
      code: clo.code,
      title: clo.statement,
      parentOutcomeId: null,
      parentOutcomeCode: null,
      weight,
      source
    });
    clo.ploMappings.forEach((mapping) =>
      this.addPlo(accumulator, mapping.plo, this.weightToNumber(mapping.weight), `${source}.plo`)
    );
    clo.piMappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), `${source}.pi`)
    );
  }

  private addPiWithPlo(
    accumulator: Map<string, OutcomeSnapshotInput>,
    pi: { id: string; code: string; title: string; plo: { id: string; code: string; title: string } },
    weight: number | null,
    source: string
  ) {
    this.addSnapshot(accumulator, {
      outcomeType: OutcomeSnapshotType.PI,
      outcomeId: pi.id,
      code: pi.code,
      title: pi.title,
      parentOutcomeId: pi.plo.id,
      parentOutcomeCode: pi.plo.code,
      weight,
      source
    });
    this.addPlo(accumulator, pi.plo, weight, `${source}.plo`);
  }

  private addPlo(
    accumulator: Map<string, OutcomeSnapshotInput>,
    plo: { id: string; code: string; title: string },
    weight: number | null,
    source: string
  ) {
    this.addSnapshot(accumulator, {
      outcomeType: OutcomeSnapshotType.PLO,
      outcomeId: plo.id,
      code: plo.code,
      title: plo.title,
      parentOutcomeId: null,
      parentOutcomeCode: null,
      weight,
      source
    });
  }

  private addSnapshot(accumulator: Map<string, OutcomeSnapshotInput>, snapshot: OutcomeSnapshotInput) {
    const key = `${snapshot.outcomeType}:${snapshot.outcomeId}`;
    const existing = accumulator.get(key);
    if (!existing) {
      accumulator.set(key, snapshot);
      return;
    }
    const sources = new Set(existing.source.split(", "));
    sources.add(snapshot.source);
    existing.source = [...sources].sort().join(", ");
    if (existing.weight === null && snapshot.weight !== null) {
      existing.weight = snapshot.weight;
    }
  }

  private weightToNumber(weight: Prisma.Decimal | null | undefined) {
    return weight === null || weight === undefined ? null : Number(weight);
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
