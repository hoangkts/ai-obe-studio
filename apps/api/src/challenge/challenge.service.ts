import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateChallengeCloMappingDto,
  CreateChallengeDto,
  CreateChallengePiMappingDto,
  CreateConundrumDto,
  UpdateChallengeCloMappingDto,
  UpdateChallengeDto,
  UpdateChallengePiMappingDto,
  UpdateConundrumDto
} from "./challenge.dto";

const challengeSelect = {
  id: true,
  missionId: true,
  code: true,
  title: true,
  brief: true,
  kind: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ChallengeSelect;

const conundrumSelect = {
  id: true,
  challengeId: true,
  prompt: true,
  context: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ConundrumSelect;

const challengeCloMappingSelect = {
  id: true,
  challengeId: true,
  cloId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ChallengeCLOMappingSelect;

const challengePiMappingSelect = {
  id: true,
  challengeId: true,
  piId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ChallengePIMappingSelect;

@Injectable()
export class ChallengeService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listChallenges(missionId?: string) {
    return this.prisma.challenge.findMany({
      where: missionId ? { missionId } : undefined,
      select: challengeSelect,
      orderBy: [{ missionId: "asc" }, { position: "asc" }]
    });
  }

  async getChallenge(id: string) {
    return this.requireRecord(
      await this.prisma.challenge.findUnique({ where: { id }, select: challengeSelect }),
      "Challenge"
    );
  }

  createChallenge(actor: ActorContext, dto: CreateChallengeDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureActiveMissionWithStudioProject(dto.missionId, tx);
      const record = await tx.challenge.create({ data: dto, select: challengeSelect });
      await this.audit.record(actor, this.auditInput("created", "Challenge", record.id), tx);
      return record;
    });
  }

  updateChallenge(actor: ActorContext, id: string, dto: UpdateChallengeDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallenge(id, tx);
      const record = await tx.challenge.update({ where: { id }, data: dto, select: challengeSelect });
      await this.audit.record(actor, this.auditInput("updated", "Challenge", record.id), tx);
      return record;
    });
  }

  archiveChallenge(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallenge(id, tx);
      const record = await tx.challenge.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: challengeSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Challenge", record.id), tx);
      return record;
    });
  }

  listConundrums(challengeId?: string) {
    return this.prisma.conundrum.findMany({
      where: challengeId ? { challengeId } : undefined,
      select: conundrumSelect,
      orderBy: [{ challengeId: "asc" }, { position: "asc" }]
    });
  }

  async getConundrum(id: string) {
    return this.requireRecord(
      await this.prisma.conundrum.findUnique({ where: { id }, select: conundrumSelect }),
      "Conundrum"
    );
  }

  createConundrum(actor: ActorContext, dto: CreateConundrumDto) {
    return this.prisma.$transaction(async (tx) => {
      const challenge = await this.ensureChallenge(dto.challengeId, tx);
      this.assertActive(challenge.status, "Challenge");
      const record = await tx.conundrum.create({ data: dto, select: conundrumSelect });
      await this.audit.record(actor, this.auditInput("created", "Conundrum", record.id), tx);
      return record;
    });
  }

  updateConundrum(actor: ActorContext, id: string, dto: UpdateConundrumDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureConundrum(id, tx);
      const record = await tx.conundrum.update({ where: { id }, data: dto, select: conundrumSelect });
      await this.audit.record(actor, this.auditInput("updated", "Conundrum", record.id), tx);
      return record;
    });
  }

  archiveConundrum(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureConundrum(id, tx);
      const record = await tx.conundrum.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: conundrumSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Conundrum", record.id), tx);
      return record;
    });
  }

  listChallengeCloMappings(challengeId?: string, cloId?: string) {
    return this.prisma.challengeCLOMapping.findMany({
      where: {
        ...(challengeId ? { challengeId } : {}),
        ...(cloId ? { cloId } : {})
      },
      select: challengeCloMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createChallengeCloMapping(actor: ActorContext, dto: CreateChallengeCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertChallengeAndCloShareCourseVersion(dto.challengeId, dto.cloId, tx);
      const record = await tx.challengeCLOMapping.create({ data: dto, select: challengeCloMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "ChallengeCLOMapping", record.id), tx);
      return record;
    });
  }

  updateChallengeCloMapping(actor: ActorContext, id: string, dto: UpdateChallengeCloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallengeCloMapping(id, tx);
      const record = await tx.challengeCLOMapping.update({
        where: { id },
        data: dto,
        select: challengeCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "ChallengeCLOMapping", record.id), tx);
      return record;
    });
  }

  archiveChallengeCloMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallengeCloMapping(id, tx);
      const record = await tx.challengeCLOMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: challengeCloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "ChallengeCLOMapping", record.id), tx);
      return record;
    });
  }

  listChallengePiMappings(challengeId?: string, piId?: string) {
    return this.prisma.challengePIMapping.findMany({
      where: {
        ...(challengeId ? { challengeId } : {}),
        ...(piId ? { piId } : {})
      },
      select: challengePiMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createChallengePiMapping(actor: ActorContext, dto: CreateChallengePiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertChallengeAndPiShareCurriculum(dto.challengeId, dto.piId, tx);
      const record = await tx.challengePIMapping.create({ data: dto, select: challengePiMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "ChallengePIMapping", record.id), tx);
      return record;
    });
  }

  updateChallengePiMapping(actor: ActorContext, id: string, dto: UpdateChallengePiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallengePiMapping(id, tx);
      const record = await tx.challengePIMapping.update({
        where: { id },
        data: dto,
        select: challengePiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "ChallengePIMapping", record.id), tx);
      return record;
    });
  }

  archiveChallengePiMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureChallengePiMapping(id, tx);
      const record = await tx.challengePIMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: challengePiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "ChallengePIMapping", record.id), tx);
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

  private async ensureActiveMissionWithStudioProject(id: string, tx: Prisma.TransactionClient) {
    const mission = this.requireRecord(
      await tx.mission.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          studioProject: { select: { status: true } }
        }
      }),
      "Mission"
    );
    this.assertActive(mission.status, "Mission");
    this.assertActive(mission.studioProject.status, "StudioProject");
    return mission;
  }

  private async ensureChallenge(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.challenge.findUnique({ where: { id }, select: { id: true, status: true } }),
      "Challenge"
    );
  }

  private async ensureConundrum(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.conundrum.findUnique({ where: { id }, select: { id: true } }),
      "Conundrum"
    );
  }

  private async ensureChallengeCloMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.challengeCLOMapping.findUnique({ where: { id }, select: { id: true } }),
      "ChallengeCLOMapping"
    );
  }

  private async ensureChallengePiMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.challengePIMapping.findUnique({ where: { id }, select: { id: true } }),
      "ChallengePIMapping"
    );
  }

  private async assertChallengeAndCloShareCourseVersion(
    challengeId: string,
    cloId: string,
    tx: Prisma.TransactionClient
  ) {
    const challenge = await tx.challenge.findUnique({
      where: { id: challengeId },
      select: {
        status: true,
        mission: {
          select: {
            status: true,
            studioProject: { select: { status: true, courseVersionId: true } }
          }
        }
      }
    });
    const clo = await tx.cLO.findUnique({ where: { id: cloId }, select: { status: true, courseVersionId: true } });

    const existingChallenge = this.requireRecord(challenge, "Challenge");
    const existingClo = this.requireRecord(clo, "CLO");
    this.assertActive(existingChallenge.status, "Challenge");
    this.assertActive(existingChallenge.mission.status, "Mission");
    this.assertActive(existingChallenge.mission.studioProject.status, "StudioProject");
    this.assertActive(existingClo.status, "CLO");

    if (existingChallenge.mission.studioProject.courseVersionId !== existingClo.courseVersionId) {
      throw new BadRequestException("Challenge and CLO must belong to the same CourseVersion.");
    }
  }

  private async assertChallengeAndPiShareCurriculum(
    challengeId: string,
    piId: string,
    tx: Prisma.TransactionClient
  ) {
    const challenge = await tx.challenge.findUnique({
      where: { id: challengeId },
      select: {
        status: true,
        mission: {
          select: {
            status: true,
            studioProject: {
              select: {
                status: true,
                courseVersion: { select: { curriculumVersionId: true } }
              }
            }
          }
        }
      }
    });
    const pi = await tx.pI.findUnique({
      where: { id: piId },
      select: { status: true, plo: { select: { curriculumVersionId: true } } }
    });

    const existingChallenge = this.requireRecord(challenge, "Challenge");
    const existingPi = this.requireRecord(pi, "PI");
    this.assertActive(existingChallenge.status, "Challenge");
    this.assertActive(existingChallenge.mission.status, "Mission");
    this.assertActive(existingChallenge.mission.studioProject.status, "StudioProject");
    this.assertActive(existingPi.status, "PI");

    if (
      existingChallenge.mission.studioProject.courseVersion.curriculumVersionId !== existingPi.plo.curriculumVersionId
    ) {
      throw new BadRequestException("Challenge and PI must belong to the same CurriculumVersion.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
