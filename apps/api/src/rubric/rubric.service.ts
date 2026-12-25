import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateRubricCriterionCloMappingDto,
  CreateRubricCriterionDto,
  CreateRubricCriterionPiMappingDto,
  CreateRubricDto,
  CreateRubricLevelDto,
  UpdateRubricCriterionCloMappingDto,
  UpdateRubricCriterionDto,
  UpdateRubricCriterionPiMappingDto,
  UpdateRubricDto,
  UpdateRubricLevelDto
} from "./rubric.dto";

const rubricSelect = {
  id: true,
  assessmentId: true,
  versionLabel: true,
  title: true,
  description: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricSelect;

const criterionSelect = {
  id: true,
  rubricId: true,
  code: true,
  title: true,
  description: true,
  position: true,
  maxScore: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricCriterionSelect;

const levelSelect = {
  id: true,
  criterionId: true,
  label: true,
  description: true,
  score: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricLevelSelect;

const criterionCloMappingSelect = {
  id: true,
  criterionId: true,
  cloId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricCriterionCLOMappingSelect;

const criterionPiMappingSelect = {
  id: true,
  criterionId: true,
  piId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.RubricCriterionPIMappingSelect;

@Injectable()
export class RubricService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listRubrics(assessmentId?: string) {
    return this.prisma.rubric.findMany({
      where: assessmentId ? { assessmentId } : undefined,
      select: rubricSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getRubric(id: string) {
    return this.requireRecord(await this.prisma.rubric.findUnique({ where: { id }, select: rubricSelect }), "Rubric");
  }

  createRubric(actor: ActorContext, dto: CreateRubricDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessment(dto.assessmentId, tx);
      const record = await tx.rubric.create({ data: dto, select: rubricSelect });
      await this.audit.record(actor, this.auditInput("created", "Rubric", record.id), tx);
      return record;
    });
  }

  updateRubric(actor: ActorContext, id: string, dto: UpdateRubricDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditable(id, tx);
      const record = await tx.rubric.update({ where: { id }, data: dto, select: rubricSelect });
      await this.audit.record(actor, this.auditInput("updated", "Rubric", record.id), tx);
      return record;
    });
  }

  archiveRubric(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubric(id, tx);
      const record = await tx.rubric.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: rubricSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Rubric", record.id), tx);
      return record;
    });
  }

  publishRubric(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertRubricCanPublish(id, tx);
      const record = await tx.rubric.update({
        where: { id },
        data: { publishedAt: new Date() },
        select: rubricSelect
      });
      await this.audit.record(actor, this.auditInput("published", "Rubric", record.id), tx);
      return record;
    });
  }

  listCriteria(rubricId?: string) {
    return this.prisma.rubricCriterion.findMany({
      where: rubricId ? { rubricId } : undefined,
      select: criterionSelect,
      orderBy: [{ rubricId: "asc" }, { position: "asc" }]
    });
  }

  createCriterion(actor: ActorContext, dto: CreateRubricCriterionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditable(dto.rubricId, tx);
      const record = await tx.rubricCriterion.create({ data: dto, select: criterionSelect });
      await this.audit.record(actor, this.auditInput("created", "RubricCriterion", record.id), tx);
      return record;
    });
  }

  updateCriterion(actor: ActorContext, id: string, dto: UpdateRubricCriterionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterion(id, tx);
      const record = await tx.rubricCriterion.update({ where: { id }, data: dto, select: criterionSelect });
      await this.audit.record(actor, this.auditInput("updated", "RubricCriterion", record.id), tx);
      return record;
    });
  }

  archiveCriterion(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterion(id, tx);
      const record = await tx.rubricCriterion.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: criterionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "RubricCriterion", record.id), tx);
      return record;
    });
  }

  listLevels(criterionId?: string) {
    return this.prisma.rubricLevel.findMany({
      where: criterionId ? { criterionId } : undefined,
      select: levelSelect,
      orderBy: [{ criterionId: "asc" }, { position: "asc" }]
    });
  }

  createLevel(actor: ActorContext, dto: CreateRubricLevelDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterion(dto.criterionId, tx);
      const record = await tx.rubricLevel.create({ data: dto, select: levelSelect });
      await this.audit.record(actor, this.auditInput("created", "RubricLevel", record.id), tx);
      return record;
    });
  }

  updateLevel(actor: ActorContext, id: string, dto: UpdateRubricLevelDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByLevel(id, tx);
      const record = await tx.rubricLevel.update({ where: { id }, data: dto, select: levelSelect });
      await this.audit.record(actor, this.auditInput("updated", "RubricLevel", record.id), tx);
      return record;
    });
  }

  archiveLevel(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByLevel(id, tx);
      const record = await tx.rubricLevel.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: levelSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "RubricLevel", record.id), tx);
      return record;
    });
  }

  listCriterionCloMappings(criterionId?: string, cloId?: string) {
    return this.prisma.rubricCriterionCLOMapping.findMany({
      where: {
        ...(criterionId ? { criterionId } : {}),
        ...(cloId ? { cloId } : {})
      },
      select: criterionCloMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createCriterionCloMapping(actor: ActorContext, dto: CreateRubricCriterionCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertCriterionAndCloShareCourseVersion(dto.criterionId, dto.cloId, tx);
      const record = await tx.rubricCriterionCLOMapping.create({ data: dto, select: criterionCloMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "RubricCriterionCLOMapping", record.id), tx);
      return record;
    });
  }

  updateCriterionCloMapping(actor: ActorContext, id: string, dto: UpdateRubricCriterionCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterionCloMapping(id, tx);
      const record = await tx.rubricCriterionCLOMapping.update({
        where: { id },
        data: dto,
        select: criterionCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "RubricCriterionCLOMapping", record.id), tx);
      return record;
    });
  }

  archiveCriterionCloMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterionCloMapping(id, tx);
      const record = await tx.rubricCriterionCLOMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: criterionCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "RubricCriterionCLOMapping", record.id), tx);
      return record;
    });
  }

  listCriterionPiMappings(criterionId?: string, piId?: string) {
    return this.prisma.rubricCriterionPIMapping.findMany({
      where: {
        ...(criterionId ? { criterionId } : {}),
        ...(piId ? { piId } : {})
      },
      select: criterionPiMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createCriterionPiMapping(actor: ActorContext, dto: CreateRubricCriterionPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertCriterionAndPiShareCurriculum(dto.criterionId, dto.piId, tx);
      const record = await tx.rubricCriterionPIMapping.create({ data: dto, select: criterionPiMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "RubricCriterionPIMapping", record.id), tx);
      return record;
    });
  }

  updateCriterionPiMapping(actor: ActorContext, id: string, dto: UpdateRubricCriterionPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterionPiMapping(id, tx);
      const record = await tx.rubricCriterionPIMapping.update({
        where: { id },
        data: dto,
        select: criterionPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "RubricCriterionPIMapping", record.id), tx);
      return record;
    });
  }

  archiveCriterionPiMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureRubricEditableByCriterionPiMapping(id, tx);
      const record = await tx.rubricCriterionPIMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: criterionPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "RubricCriterionPIMapping", record.id), tx);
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

  private async ensureAssessment(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.assessment.findUnique({ where: { id }, select: { id: true, status: true } }),
      "Assessment"
    );
    this.assertActive(record.status, "Assessment");
    return record;
  }

  private async ensureRubric(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.rubric.findUnique({ where: { id }, select: { id: true, status: true, publishedAt: true } }),
      "Rubric"
    );
  }

  private async ensureRubricEditable(id: string, tx: Prisma.TransactionClient) {
    const rubric = await this.ensureRubric(id, tx);
    this.assertActive(rubric.status, "Rubric");
    if (rubric.publishedAt) {
      throw new BadRequestException("Published rubrics are immutable. Create a new version instead.");
    }
    return rubric;
  }

  private async ensureRubricEditableByCriterion(id: string, tx: Prisma.TransactionClient) {
    const criterion = this.requireRecord(
      await tx.rubricCriterion.findUnique({ where: { id }, select: { rubricId: true } }),
      "RubricCriterion"
    );
    return this.ensureRubricEditable(criterion.rubricId, tx);
  }

  private async ensureRubricEditableByLevel(id: string, tx: Prisma.TransactionClient) {
    const level = this.requireRecord(
      await tx.rubricLevel.findUnique({
        where: { id },
        select: { criterion: { select: { rubricId: true } } }
      }),
      "RubricLevel"
    );
    return this.ensureRubricEditable(level.criterion.rubricId, tx);
  }

  private async ensureRubricEditableByCriterionCloMapping(id: string, tx: Prisma.TransactionClient) {
    const mapping = this.requireRecord(
      await tx.rubricCriterionCLOMapping.findUnique({
        where: { id },
        select: { criterion: { select: { rubricId: true } } }
      }),
      "RubricCriterionCLOMapping"
    );
    return this.ensureRubricEditable(mapping.criterion.rubricId, tx);
  }

  private async ensureRubricEditableByCriterionPiMapping(id: string, tx: Prisma.TransactionClient) {
    const mapping = this.requireRecord(
      await tx.rubricCriterionPIMapping.findUnique({
        where: { id },
        select: { criterion: { select: { rubricId: true } } }
      }),
      "RubricCriterionPIMapping"
    );
    return this.ensureRubricEditable(mapping.criterion.rubricId, tx);
  }

  private async assertCriterionAndCloShareCourseVersion(
    criterionId: string,
    cloId: string,
    tx: Prisma.TransactionClient
  ) {
    const criterion = await tx.rubricCriterion.findUnique({
      where: { id: criterionId },
      select: {
        status: true,
        rubric: { select: { id: true, publishedAt: true, assessment: { select: { courseVersionId: true } } } }
      }
    });
    const clo = await tx.cLO.findUnique({ where: { id: cloId }, select: { status: true, courseVersionId: true } });

    const existingCriterion = this.requireRecord(criterion, "RubricCriterion");
    const existingClo = this.requireRecord(clo, "CLO");
    this.assertEditableRubricSnapshot(existingCriterion.rubric.publishedAt);
    this.assertActive(existingCriterion.status, "RubricCriterion");
    this.assertActive(existingClo.status, "CLO");

    if (existingCriterion.rubric.assessment.courseVersionId !== existingClo.courseVersionId) {
      throw new BadRequestException("RubricCriterion and CLO must belong to the same CourseVersion.");
    }
  }

  private async assertCriterionAndPiShareCurriculum(
    criterionId: string,
    piId: string,
    tx: Prisma.TransactionClient
  ) {
    const criterion = await tx.rubricCriterion.findUnique({
      where: { id: criterionId },
      select: {
        status: true,
        rubric: {
          select: {
            publishedAt: true,
            assessment: { select: { courseVersion: { select: { curriculumVersionId: true } } } }
          }
        }
      }
    });
    const pi = await tx.pI.findUnique({
      where: { id: piId },
      select: { status: true, plo: { select: { curriculumVersionId: true } } }
    });

    const existingCriterion = this.requireRecord(criterion, "RubricCriterion");
    const existingPi = this.requireRecord(pi, "PI");
    this.assertEditableRubricSnapshot(existingCriterion.rubric.publishedAt);
    this.assertActive(existingCriterion.status, "RubricCriterion");
    this.assertActive(existingPi.status, "PI");

    if (existingCriterion.rubric.assessment.courseVersion.curriculumVersionId !== existingPi.plo.curriculumVersionId) {
      throw new BadRequestException("RubricCriterion and PI must belong to the same CurriculumVersion.");
    }
  }

  private async assertRubricCanPublish(id: string, tx: Prisma.TransactionClient) {
    const rubric = this.requireRecord(
      await tx.rubric.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          publishedAt: true,
          assessmentId: true,
          assessment: { select: { outcomeContributing: true, status: true } },
          criteria: {
            where: { status: AcademicRecordStatus.ACTIVE },
            select: {
              id: true,
              levels: { where: { status: AcademicRecordStatus.ACTIVE }, select: { id: true } },
              cloMappings: { where: { status: AcademicRecordStatus.ACTIVE }, select: { id: true } },
              piMappings: { where: { status: AcademicRecordStatus.ACTIVE }, select: { id: true } }
            }
          }
        }
      }),
      "Rubric"
    );

    this.assertActive(rubric.status, "Rubric");
    this.assertActive(rubric.assessment.status, "Assessment");
    this.assertEditableRubricSnapshot(rubric.publishedAt);

    if (rubric.criteria.length === 0) {
      throw new BadRequestException("A rubric needs at least one active criterion before publication.");
    }

    const unmappedCriterion = rubric.criteria.find(
      (criterion) => criterion.cloMappings.length === 0 && criterion.piMappings.length === 0
    );
    if (unmappedCriterion) {
      throw new BadRequestException("Every active rubric criterion must map to CLO and/or PI before publication.");
    }

    const criterionWithoutLevel = rubric.criteria.find((criterion) => criterion.levels.length === 0);
    if (criterionWithoutLevel) {
      throw new BadRequestException("Every active rubric criterion must have at least one active level.");
    }

    if (rubric.assessment.outcomeContributing) {
      const [cloCount, piCount] = await Promise.all([
        tx.assessmentCLOMapping.count({
          where: { assessmentId: rubric.assessmentId, status: AcademicRecordStatus.ACTIVE }
        }),
        tx.assessmentPIMapping.count({
          where: { assessmentId: rubric.assessmentId, status: AcademicRecordStatus.ACTIVE }
        })
      ]);
      if (cloCount + piCount === 0) {
        throw new BadRequestException("Outcome-contributing assessments must map to CLO and/or PI.");
      }
    }
  }

  private assertEditableRubricSnapshot(publishedAt: Date | null) {
    if (publishedAt) {
      throw new BadRequestException("Published rubrics are immutable. Create a new version instead.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
