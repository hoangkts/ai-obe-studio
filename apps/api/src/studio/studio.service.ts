import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, CritiqueSessionStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateCritiqueSessionDto,
  CreateMissionDto,
  CreateStudioMilestoneDto,
  CreateStudioProjectCloMappingDto,
  CreateStudioProjectDto,
  CreateStudioProjectPiMappingDto,
  UpdateCritiqueSessionDto,
  UpdateMissionDto,
  UpdateStudioMilestoneDto,
  UpdateStudioProjectCloMappingDto,
  UpdateStudioProjectDto,
  UpdateStudioProjectPiMappingDto
} from "./studio.dto";

const studioProjectSelect = {
  id: true,
  courseVersionId: true,
  code: true,
  title: true,
  brief: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.StudioProjectSelect;

const studioProjectCloMappingSelect = {
  id: true,
  studioProjectId: true,
  cloId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.StudioProjectCLOMappingSelect;

const studioProjectPiMappingSelect = {
  id: true,
  studioProjectId: true,
  piId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.StudioProjectPIMappingSelect;

const missionSelect = {
  id: true,
  studioProjectId: true,
  code: true,
  title: true,
  brief: true,
  position: true,
  opensAt: true,
  dueAt: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.MissionSelect;

const milestoneSelect = {
  id: true,
  studioProjectId: true,
  missionId: true,
  title: true,
  description: true,
  dueAt: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.StudioMilestoneSelect;

const critiqueSessionSelect = {
  id: true,
  studioProjectId: true,
  missionId: true,
  title: true,
  scheduledAt: true,
  mode: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CritiqueSessionSelect;

@Injectable()
export class StudioService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listStudioProjects(courseVersionId?: string) {
    return this.prisma.studioProject.findMany({
      where: courseVersionId ? { courseVersionId } : undefined,
      select: studioProjectSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getStudioProject(id: string) {
    return this.requireRecord(
      await this.prisma.studioProject.findUnique({ where: { id }, select: studioProjectSelect }),
      "StudioProject"
    );
  }

  createStudioProject(actor: ActorContext, dto: CreateStudioProjectDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(dto.courseVersionId, tx);
      const record = await tx.studioProject.create({ data: dto, select: studioProjectSelect });
      await this.audit.record(actor, this.auditInput("created", "StudioProject", record.id), tx);
      return record;
    });
  }

  updateStudioProject(actor: ActorContext, id: string, dto: UpdateStudioProjectDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProject(id, tx);
      const record = await tx.studioProject.update({ where: { id }, data: dto, select: studioProjectSelect });
      await this.audit.record(actor, this.auditInput("updated", "StudioProject", record.id), tx);
      return record;
    });
  }

  archiveStudioProject(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProject(id, tx);
      const record = await tx.studioProject.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: studioProjectSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "StudioProject", record.id), tx);
      return record;
    });
  }

  listStudioProjectCloMappings(studioProjectId?: string, cloId?: string) {
    return this.prisma.studioProjectCLOMapping.findMany({
      where: {
        ...(studioProjectId ? { studioProjectId } : {}),
        ...(cloId ? { cloId } : {})
      },
      select: studioProjectCloMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createStudioProjectCloMapping(actor: ActorContext, dto: CreateStudioProjectCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertStudioProjectAndCloShareCourseVersion(dto.studioProjectId, dto.cloId, tx);
      const record = await tx.studioProjectCLOMapping.create({ data: dto, select: studioProjectCloMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "StudioProjectCLOMapping", record.id), tx);
      return record;
    });
  }

  updateStudioProjectCloMapping(actor: ActorContext, id: string, dto: UpdateStudioProjectCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProjectCloMapping(id, tx);
      const record = await tx.studioProjectCLOMapping.update({
        where: { id },
        data: dto,
        select: studioProjectCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "StudioProjectCLOMapping", record.id), tx);
      return record;
    });
  }

  archiveStudioProjectCloMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProjectCloMapping(id, tx);
      const record = await tx.studioProjectCLOMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: studioProjectCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "StudioProjectCLOMapping", record.id), tx);
      return record;
    });
  }

  listStudioProjectPiMappings(studioProjectId?: string, piId?: string) {
    return this.prisma.studioProjectPIMapping.findMany({
      where: {
        ...(studioProjectId ? { studioProjectId } : {}),
        ...(piId ? { piId } : {})
      },
      select: studioProjectPiMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createStudioProjectPiMapping(actor: ActorContext, dto: CreateStudioProjectPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertStudioProjectAndPiShareCurriculum(dto.studioProjectId, dto.piId, tx);
      const record = await tx.studioProjectPIMapping.create({ data: dto, select: studioProjectPiMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "StudioProjectPIMapping", record.id), tx);
      return record;
    });
  }

  updateStudioProjectPiMapping(actor: ActorContext, id: string, dto: UpdateStudioProjectPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProjectPiMapping(id, tx);
      const record = await tx.studioProjectPIMapping.update({
        where: { id },
        data: dto,
        select: studioProjectPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "StudioProjectPIMapping", record.id), tx);
      return record;
    });
  }

  archiveStudioProjectPiMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureStudioProjectPiMapping(id, tx);
      const record = await tx.studioProjectPIMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: studioProjectPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "StudioProjectPIMapping", record.id), tx);
      return record;
    });
  }

  listMissions(studioProjectId?: string) {
    return this.prisma.mission.findMany({
      where: studioProjectId ? { studioProjectId } : undefined,
      select: missionSelect,
      orderBy: [{ studioProjectId: "asc" }, { position: "asc" }]
    });
  }

  async getMission(id: string) {
    return this.requireRecord(await this.prisma.mission.findUnique({ where: { id }, select: missionSelect }), "Mission");
  }

  createMission(actor: ActorContext, dto: CreateMissionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureActiveStudioProject(dto.studioProjectId, tx);
      const record = await tx.mission.create({ data: dto, select: missionSelect });
      await this.audit.record(actor, this.auditInput("created", "Mission", record.id), tx);
      return record;
    });
  }

  updateMission(actor: ActorContext, id: string, dto: UpdateMissionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureMission(id, tx);
      const record = await tx.mission.update({ where: { id }, data: dto, select: missionSelect });
      await this.audit.record(actor, this.auditInput("updated", "Mission", record.id), tx);
      return record;
    });
  }

  archiveMission(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureMission(id, tx);
      const record = await tx.mission.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: missionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Mission", record.id), tx);
      return record;
    });
  }

  listMilestones(studioProjectId?: string, missionId?: string) {
    return this.prisma.studioMilestone.findMany({
      where: {
        ...(studioProjectId ? { studioProjectId } : {}),
        ...(missionId ? { missionId } : {})
      },
      select: milestoneSelect,
      orderBy: [{ studioProjectId: "asc" }, { position: "asc" }]
    });
  }

  createMilestone(actor: ActorContext, dto: CreateStudioMilestoneDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertMissionBelongsToProject(dto.studioProjectId, dto.missionId, tx);
      const record = await tx.studioMilestone.create({ data: dto, select: milestoneSelect });
      await this.audit.record(actor, this.auditInput("created", "StudioMilestone", record.id), tx);
      return record;
    });
  }

  updateMilestone(actor: ActorContext, id: string, dto: UpdateStudioMilestoneDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureMilestone(id, tx);
      const record = await tx.studioMilestone.update({ where: { id }, data: dto, select: milestoneSelect });
      await this.audit.record(actor, this.auditInput("updated", "StudioMilestone", record.id), tx);
      return record;
    });
  }

  archiveMilestone(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureMilestone(id, tx);
      const record = await tx.studioMilestone.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: milestoneSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "StudioMilestone", record.id), tx);
      return record;
    });
  }

  listCritiqueSessions(studioProjectId?: string, missionId?: string) {
    return this.prisma.critiqueSession.findMany({
      where: {
        ...(studioProjectId ? { studioProjectId } : {}),
        ...(missionId ? { missionId } : {})
      },
      select: critiqueSessionSelect,
      orderBy: [{ studioProjectId: "asc" }, { scheduledAt: "asc" }]
    });
  }

  async getCritiqueSession(id: string) {
    return this.requireRecord(
      await this.prisma.critiqueSession.findUnique({ where: { id }, select: critiqueSessionSelect }),
      "CritiqueSession"
    );
  }

  createCritiqueSession(actor: ActorContext, dto: CreateCritiqueSessionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertMissionBelongsToProject(dto.studioProjectId, dto.missionId, tx);
      const record = await tx.critiqueSession.create({ data: dto, select: critiqueSessionSelect });
      await this.audit.record(actor, this.auditInput("created", "CritiqueSession", record.id), tx);
      return record;
    });
  }

  updateCritiqueSession(actor: ActorContext, id: string, dto: UpdateCritiqueSessionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCritiqueSession(id, tx);
      const record = await tx.critiqueSession.update({ where: { id }, data: dto, select: critiqueSessionSelect });
      await this.audit.record(actor, this.auditInput("updated", "CritiqueSession", record.id), tx);
      return record;
    });
  }

  archiveCritiqueSession(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCritiqueSession(id, tx);
      const record = await tx.critiqueSession.update({
        where: { id },
        data: { status: CritiqueSessionStatus.ARCHIVED },
        select: critiqueSessionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CritiqueSession", record.id), tx);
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

  private async ensureStudioProject(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.studioProject.findUnique({ where: { id }, select: { id: true, status: true } }),
      "StudioProject"
    );
  }

  private async ensureActiveStudioProject(id: string, tx: Prisma.TransactionClient) {
    const record = await this.ensureStudioProject(id, tx);
    this.assertActive(record.status, "StudioProject");
    return record;
  }

  private async ensureStudioProjectCloMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.studioProjectCLOMapping.findUnique({ where: { id }, select: { id: true } }),
      "StudioProjectCLOMapping"
    );
  }

  private async ensureStudioProjectPiMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.studioProjectPIMapping.findUnique({ where: { id }, select: { id: true } }),
      "StudioProjectPIMapping"
    );
  }

  private async ensureMission(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.mission.findUnique({ where: { id }, select: { id: true, studioProjectId: true, status: true } }),
      "Mission"
    );
  }

  private async ensureMilestone(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.studioMilestone.findUnique({ where: { id }, select: { id: true } }),
      "StudioMilestone"
    );
  }

  private async ensureCritiqueSession(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.critiqueSession.findUnique({ where: { id }, select: { id: true } }),
      "CritiqueSession"
    );
  }

  private async assertStudioProjectAndCloShareCourseVersion(
    studioProjectId: string,
    cloId: string,
    tx: Prisma.TransactionClient
  ) {
    const studioProject = await tx.studioProject.findUnique({
      where: { id: studioProjectId },
      select: { status: true, courseVersionId: true }
    });
    const clo = await tx.cLO.findUnique({ where: { id: cloId }, select: { status: true, courseVersionId: true } });

    const existingProject = this.requireRecord(studioProject, "StudioProject");
    const existingClo = this.requireRecord(clo, "CLO");
    this.assertActive(existingProject.status, "StudioProject");
    this.assertActive(existingClo.status, "CLO");

    if (existingProject.courseVersionId !== existingClo.courseVersionId) {
      throw new BadRequestException("StudioProject and CLO must belong to the same CourseVersion.");
    }
  }

  private async assertStudioProjectAndPiShareCurriculum(
    studioProjectId: string,
    piId: string,
    tx: Prisma.TransactionClient
  ) {
    const studioProject = await tx.studioProject.findUnique({
      where: { id: studioProjectId },
      select: {
        status: true,
        courseVersion: { select: { curriculumVersionId: true } }
      }
    });
    const pi = await tx.pI.findUnique({
      where: { id: piId },
      select: { status: true, plo: { select: { curriculumVersionId: true } } }
    });

    const existingProject = this.requireRecord(studioProject, "StudioProject");
    const existingPi = this.requireRecord(pi, "PI");
    this.assertActive(existingProject.status, "StudioProject");
    this.assertActive(existingPi.status, "PI");

    if (existingProject.courseVersion.curriculumVersionId !== existingPi.plo.curriculumVersionId) {
      throw new BadRequestException("StudioProject and PI must belong to the same CurriculumVersion.");
    }
  }

  private async assertMissionBelongsToProject(
    studioProjectId: string,
    missionId: string | undefined,
    tx: Prisma.TransactionClient
  ) {
    await this.ensureActiveStudioProject(studioProjectId, tx);
    if (!missionId) {
      return;
    }

    const mission = await this.ensureMission(missionId, tx);
    this.assertActive(mission.status, "Mission");
    if (mission.studioProjectId !== studioProjectId) {
      throw new BadRequestException("Mission must belong to the same StudioProject.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
