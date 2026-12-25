import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateAssessmentCloMappingDto,
  CreateAssessmentDto,
  CreateAssessmentPiMappingDto,
  UpdateAssessmentCloMappingDto,
  UpdateAssessmentDto,
  UpdateAssessmentPiMappingDto
} from "./assessment.dto";

const assessmentSelect = {
  id: true,
  courseVersionId: true,
  code: true,
  title: true,
  description: true,
  assessmentType: true,
  outcomeContributing: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AssessmentSelect;

const assessmentCloMappingSelect = {
  id: true,
  assessmentId: true,
  cloId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AssessmentCLOMappingSelect;

const assessmentPiMappingSelect = {
  id: true,
  assessmentId: true,
  piId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AssessmentPIMappingSelect;

@Injectable()
export class AssessmentService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listAssessments(courseVersionId?: string) {
    return this.prisma.assessment.findMany({
      where: courseVersionId ? { courseVersionId } : undefined,
      select: assessmentSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getAssessment(id: string) {
    return this.requireRecord(
      await this.prisma.assessment.findUnique({ where: { id }, select: assessmentSelect }),
      "Assessment"
    );
  }

  createAssessment(actor: ActorContext, dto: CreateAssessmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(dto.courseVersionId, tx);
      const record = await tx.assessment.create({ data: dto, select: assessmentSelect });
      await this.audit.record(actor, this.auditInput("created", "Assessment", record.id), tx);
      return record;
    });
  }

  updateAssessment(actor: ActorContext, id: string, dto: UpdateAssessmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessment(id, tx);
      const record = await tx.assessment.update({ where: { id }, data: dto, select: assessmentSelect });
      await this.audit.record(actor, this.auditInput("updated", "Assessment", record.id), tx);
      return record;
    });
  }

  archiveAssessment(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessment(id, tx);
      const record = await tx.assessment.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: assessmentSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Assessment", record.id), tx);
      return record;
    });
  }

  listAssessmentCloMappings(assessmentId?: string, cloId?: string) {
    return this.prisma.assessmentCLOMapping.findMany({
      where: {
        ...(assessmentId ? { assessmentId } : {}),
        ...(cloId ? { cloId } : {})
      },
      select: assessmentCloMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createAssessmentCloMapping(actor: ActorContext, dto: CreateAssessmentCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertAssessmentAndCloShareCourseVersion(dto.assessmentId, dto.cloId, tx);
      const record = await tx.assessmentCLOMapping.create({ data: dto, select: assessmentCloMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "AssessmentCLOMapping", record.id), tx);
      return record;
    });
  }

  updateAssessmentCloMapping(actor: ActorContext, id: string, dto: UpdateAssessmentCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessmentCloMapping(id, tx);
      const record = await tx.assessmentCLOMapping.update({
        where: { id },
        data: dto,
        select: assessmentCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "AssessmentCLOMapping", record.id), tx);
      return record;
    });
  }

  archiveAssessmentCloMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessmentCloMapping(id, tx);
      const record = await tx.assessmentCLOMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: assessmentCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AssessmentCLOMapping", record.id), tx);
      return record;
    });
  }

  listAssessmentPiMappings(assessmentId?: string, piId?: string) {
    return this.prisma.assessmentPIMapping.findMany({
      where: {
        ...(assessmentId ? { assessmentId } : {}),
        ...(piId ? { piId } : {})
      },
      select: assessmentPiMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createAssessmentPiMapping(actor: ActorContext, dto: CreateAssessmentPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertAssessmentAndPiShareCurriculum(dto.assessmentId, dto.piId, tx);
      const record = await tx.assessmentPIMapping.create({ data: dto, select: assessmentPiMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "AssessmentPIMapping", record.id), tx);
      return record;
    });
  }

  updateAssessmentPiMapping(actor: ActorContext, id: string, dto: UpdateAssessmentPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessmentPiMapping(id, tx);
      const record = await tx.assessmentPIMapping.update({
        where: { id },
        data: dto,
        select: assessmentPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "AssessmentPIMapping", record.id), tx);
      return record;
    });
  }

  archiveAssessmentPiMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAssessmentPiMapping(id, tx);
      const record = await tx.assessmentPIMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: assessmentPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AssessmentPIMapping", record.id), tx);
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
    return this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id }, select: { id: true } }),
      "CourseVersion"
    );
  }

  private async ensureAssessment(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.assessment.findUnique({ where: { id }, select: { id: true } }), "Assessment");
  }

  private async ensureAssessmentCloMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.assessmentCLOMapping.findUnique({ where: { id }, select: { id: true } }),
      "AssessmentCLOMapping"
    );
  }

  private async ensureAssessmentPiMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.assessmentPIMapping.findUnique({ where: { id }, select: { id: true } }),
      "AssessmentPIMapping"
    );
  }

  private async assertAssessmentAndCloShareCourseVersion(
    assessmentId: string,
    cloId: string,
    tx: Prisma.TransactionClient
  ) {
    const assessment = await tx.assessment.findUnique({
      where: { id: assessmentId },
      select: { status: true, courseVersionId: true }
    });
    const clo = await tx.cLO.findUnique({ where: { id: cloId }, select: { status: true, courseVersionId: true } });

    const existingAssessment = this.requireRecord(assessment, "Assessment");
    const existingClo = this.requireRecord(clo, "CLO");
    this.assertActive(existingAssessment.status, "Assessment");
    this.assertActive(existingClo.status, "CLO");

    if (existingAssessment.courseVersionId !== existingClo.courseVersionId) {
      throw new BadRequestException("Assessment and CLO must belong to the same CourseVersion.");
    }
  }

  private async assertAssessmentAndPiShareCurriculum(
    assessmentId: string,
    piId: string,
    tx: Prisma.TransactionClient
  ) {
    const assessment = await tx.assessment.findUnique({
      where: { id: assessmentId },
      select: {
        status: true,
        courseVersion: { select: { curriculumVersionId: true } }
      }
    });
    const pi = await tx.pI.findUnique({
      where: { id: piId },
      select: { status: true, plo: { select: { curriculumVersionId: true } } }
    });

    const existingAssessment = this.requireRecord(assessment, "Assessment");
    const existingPi = this.requireRecord(pi, "PI");
    this.assertActive(existingAssessment.status, "Assessment");
    this.assertActive(existingPi.status, "PI");

    if (existingAssessment.courseVersion.curriculumVersionId !== existingPi.plo.curriculumVersionId) {
      throw new BadRequestException("Assessment and PI must belong to the same CurriculumVersion.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active before it can be mapped.`);
    }
  }
}
