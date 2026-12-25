import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, Prisma, SubmissionStatus } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreatePeerReviewDto,
  CreateAIUsageDeclarationDto,
  CreateReflectionDto,
  CreateSubmissionFileDto,
  CreateSubmissionDto,
  CreateTeacherFeedbackDto,
  UpdatePeerReviewDto,
  UpdateAIUsageDeclarationDto,
  UpdateReflectionDto,
  UpdateSubmissionFileDto,
  UpdateSubmissionDto,
  UpdateTeacherFeedbackDto
} from "./submission.dto";

const submissionSelect = {
  id: true,
  courseVersionId: true,
  missionId: true,
  challengeId: true,
  studentUserId: true,
  title: true,
  content: true,
  status: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.SubmissionSelect;

const reflectionSelect = {
  id: true,
  submissionId: true,
  authorUserId: true,
  prompt: true,
  content: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ReflectionSelect;

const submissionFileSelect = {
  id: true,
  submissionId: true,
  uploadedByUserId: true,
  fileName: true,
  mimeType: true,
  sizeBytes: true,
  storageProvider: true,
  bucket: true,
  objectKey: true,
  checksumSha256: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.SubmissionFileSelect;

const teacherFeedbackSelect = {
  id: true,
  submissionId: true,
  authorUserId: true,
  content: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.TeacherFeedbackSelect;

const peerReviewSelect = {
  id: true,
  submissionId: true,
  reviewerUserId: true,
  feedback: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PeerReviewSelect;

const aiUsageDeclarationSelect = {
  id: true,
  submissionId: true,
  studentUserId: true,
  usageType: true,
  description: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.AIUsageDeclarationSelect;

@Injectable()
export class SubmissionService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listSubmissions(courseVersionId?: string, missionId?: string, challengeId?: string, studentUserId?: string) {
    return this.prisma.submission.findMany({
      where: {
        ...(courseVersionId ? { courseVersionId } : {}),
        ...(missionId ? { missionId } : {}),
        ...(challengeId ? { challengeId } : {}),
        ...(studentUserId ? { studentUserId } : {})
      },
      select: submissionSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getSubmission(id: string) {
    return this.requireRecord(
      await this.prisma.submission.findUnique({ where: { id }, select: submissionSelect }),
      "Submission"
    );
  }

  createSubmission(actor: ActorContext, dto: CreateSubmissionDto) {
    return this.prisma.$transaction(async (tx) => {
      const status = dto.status ?? SubmissionStatus.SUBMITTED;
      this.assertCreatableSubmissionStatus(status);
      const studentUserId = this.resolveStudentUserId(actor, dto.studentUserId);
      await this.assertSubmissionTarget(dto.courseVersionId, dto.missionId, dto.challengeId, tx);

      const record = await tx.submission.create({
        data: {
          courseVersionId: dto.courseVersionId,
          missionId: dto.missionId,
          challengeId: dto.challengeId,
          studentUserId,
          title: dto.title,
          content: dto.content,
          status,
          submittedAt: status === SubmissionStatus.SUBMITTED ? new Date() : null
        },
        select: submissionSelect
      });
      await this.audit.record(actor, this.auditInput("created", "Submission", record.id), tx);
      return record;
    });
  }

  updateSubmission(actor: ActorContext, id: string, dto: UpdateSubmissionDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await this.ensureSubmission(id, tx);
      const record = await tx.submission.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.status === SubmissionStatus.SUBMITTED && !existing.submittedAt ? { submittedAt: new Date() } : {})
        },
        select: submissionSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "Submission", record.id), tx);
      return record;
    });
  }

  archiveSubmission(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmission(id, tx);
      const record = await tx.submission.update({
        where: { id },
        data: { status: SubmissionStatus.ARCHIVED },
        select: submissionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Submission", record.id), tx);
      return record;
    });
  }

  listReflections(submissionId?: string, authorUserId?: string) {
    return this.prisma.reflection.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(authorUserId ? { authorUserId } : {})
      },
      select: reflectionSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createReflection(actor: ActorContext, dto: CreateReflectionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionOpen(dto.submissionId, tx);
      const authorUserId = this.resolveActorUserId(actor, dto.authorUserId, "Reflection");
      const record = await tx.reflection.create({
        data: {
          submissionId: dto.submissionId,
          authorUserId,
          prompt: dto.prompt,
          content: dto.content
        },
        select: reflectionSelect
      });
      await this.audit.record(actor, this.auditInput("created", "Reflection", record.id), tx);
      return record;
    });
  }

  updateReflection(actor: ActorContext, id: string, dto: UpdateReflectionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureReflection(id, tx);
      const record = await tx.reflection.update({ where: { id }, data: dto, select: reflectionSelect });
      await this.audit.record(actor, this.auditInput("updated", "Reflection", record.id), tx);
      return record;
    });
  }

  archiveReflection(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureReflection(id, tx);
      const record = await tx.reflection.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: reflectionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Reflection", record.id), tx);
      return record;
    });
  }

  listSubmissionFiles(submissionId?: string, uploadedByUserId?: string) {
    return this.prisma.submissionFile.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(uploadedByUserId ? { uploadedByUserId } : {})
      },
      select: submissionFileSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getSubmissionFile(id: string) {
    return this.requireRecord(
      await this.prisma.submissionFile.findUnique({ where: { id }, select: submissionFileSelect }),
      "SubmissionFile"
    );
  }

  createSubmissionFile(actor: ActorContext, dto: CreateSubmissionFileDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionOpen(dto.submissionId, tx);
      const uploadedByUserId = this.resolveActorUserId(actor, dto.uploadedByUserId, "SubmissionFile");
      const record = await tx.submissionFile.create({
        data: {
          submissionId: dto.submissionId,
          uploadedByUserId,
          fileName: dto.fileName,
          mimeType: dto.mimeType,
          sizeBytes: dto.sizeBytes,
          storageProvider: dto.storageProvider ?? "object-storage",
          bucket: dto.bucket,
          objectKey: dto.objectKey,
          checksumSha256: dto.checksumSha256
        },
        select: submissionFileSelect
      });
      await this.audit.record(actor, this.auditInput("created", "SubmissionFile", record.id), tx);
      return record;
    });
  }

  updateSubmissionFile(actor: ActorContext, id: string, dto: UpdateSubmissionFileDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionFile(id, tx);
      const record = await tx.submissionFile.update({ where: { id }, data: dto, select: submissionFileSelect });
      await this.audit.record(actor, this.auditInput("updated", "SubmissionFile", record.id), tx);
      return record;
    });
  }

  archiveSubmissionFile(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionFile(id, tx);
      const record = await tx.submissionFile.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: submissionFileSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "SubmissionFile", record.id), tx);
      return record;
    });
  }

  listTeacherFeedback(submissionId?: string, authorUserId?: string) {
    return this.prisma.teacherFeedback.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(authorUserId ? { authorUserId } : {})
      },
      select: teacherFeedbackSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getTeacherFeedback(id: string) {
    return this.requireRecord(
      await this.prisma.teacherFeedback.findUnique({ where: { id }, select: teacherFeedbackSelect }),
      "TeacherFeedback"
    );
  }

  createTeacherFeedback(actor: ActorContext, dto: CreateTeacherFeedbackDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionOpen(dto.submissionId, tx);
      const authorUserId = this.resolveActorUserId(actor, dto.authorUserId, "TeacherFeedback");
      const record = await tx.teacherFeedback.create({
        data: {
          submissionId: dto.submissionId,
          authorUserId,
          content: dto.content
        },
        select: teacherFeedbackSelect
      });
      await this.audit.record(actor, this.auditInput("created", "TeacherFeedback", record.id), tx);
      return record;
    });
  }

  updateTeacherFeedback(actor: ActorContext, id: string, dto: UpdateTeacherFeedbackDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureTeacherFeedback(id, tx);
      const record = await tx.teacherFeedback.update({ where: { id }, data: dto, select: teacherFeedbackSelect });
      await this.audit.record(actor, this.auditInput("updated", "TeacherFeedback", record.id), tx);
      return record;
    });
  }

  archiveTeacherFeedback(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureTeacherFeedback(id, tx);
      const record = await tx.teacherFeedback.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: teacherFeedbackSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "TeacherFeedback", record.id), tx);
      return record;
    });
  }

  listPeerReviews(submissionId?: string, reviewerUserId?: string) {
    return this.prisma.peerReview.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(reviewerUserId ? { reviewerUserId } : {})
      },
      select: peerReviewSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createPeerReview(actor: ActorContext, dto: CreatePeerReviewDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureSubmissionOpen(dto.submissionId, tx);
      const reviewerUserId = this.resolveActorUserId(actor, dto.reviewerUserId, "PeerReview");
      const record = await tx.peerReview.create({
        data: {
          submissionId: dto.submissionId,
          reviewerUserId,
          feedback: dto.feedback
        },
        select: peerReviewSelect
      });
      await this.audit.record(actor, this.auditInput("created", "PeerReview", record.id), tx);
      return record;
    });
  }

  updatePeerReview(actor: ActorContext, id: string, dto: UpdatePeerReviewDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePeerReview(id, tx);
      const record = await tx.peerReview.update({ where: { id }, data: dto, select: peerReviewSelect });
      await this.audit.record(actor, this.auditInput("updated", "PeerReview", record.id), tx);
      return record;
    });
  }

  archivePeerReview(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePeerReview(id, tx);
      const record = await tx.peerReview.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: peerReviewSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PeerReview", record.id), tx);
      return record;
    });
  }

  listAIUsageDeclarations(submissionId?: string, studentUserId?: string) {
    return this.prisma.aIUsageDeclaration.findMany({
      where: {
        ...(submissionId ? { submissionId } : {}),
        ...(studentUserId ? { studentUserId } : {})
      },
      select: aiUsageDeclarationSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createAIUsageDeclaration(actor: ActorContext, dto: CreateAIUsageDeclarationDto) {
    return this.prisma.$transaction(async (tx) => {
      const submission = await this.ensureSubmissionForDeclaration(dto.submissionId, tx);
      const studentUserId = this.resolveDeclarationStudentUserId(actor, dto.studentUserId, submission.studentUserId);
      const record = await tx.aIUsageDeclaration.create({
        data: {
          submissionId: dto.submissionId,
          studentUserId,
          usageType: dto.usageType,
          description: dto.description
        },
        select: aiUsageDeclarationSelect
      });
      await this.audit.record(actor, this.auditInput("created", "AIUsageDeclaration", record.id), tx);
      return record;
    });
  }

  updateAIUsageDeclaration(actor: ActorContext, id: string, dto: UpdateAIUsageDeclarationDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAIUsageDeclaration(id, tx);
      const record = await tx.aIUsageDeclaration.update({ where: { id }, data: dto, select: aiUsageDeclarationSelect });
      await this.audit.record(actor, this.auditInput("updated", "AIUsageDeclaration", record.id), tx);
      return record;
    });
  }

  archiveAIUsageDeclaration(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureAIUsageDeclaration(id, tx);
      const record = await tx.aIUsageDeclaration.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: aiUsageDeclarationSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "AIUsageDeclaration", record.id), tx);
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

  private async ensureSubmission(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.submission.findUnique({
        where: { id },
        select: { id: true, status: true, submittedAt: true }
      }),
      "Submission"
    );
  }

  private async ensureSubmissionOpen(id: string, tx: Prisma.TransactionClient) {
    const submission = await this.ensureSubmission(id, tx);
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot receive new learning artifacts.");
    }
    return submission;
  }

  private async ensureReflection(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.reflection.findUnique({ where: { id }, select: { id: true } }),
      "Reflection"
    );
  }

  private async ensureSubmissionFile(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.submissionFile.findUnique({ where: { id }, select: { id: true } }),
      "SubmissionFile"
    );
  }

  private async ensureTeacherFeedback(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.teacherFeedback.findUnique({ where: { id }, select: { id: true } }),
      "TeacherFeedback"
    );
  }

  private async ensurePeerReview(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.peerReview.findUnique({ where: { id }, select: { id: true } }),
      "PeerReview"
    );
  }

  private async ensureAIUsageDeclaration(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.aIUsageDeclaration.findUnique({ where: { id }, select: { id: true } }),
      "AIUsageDeclaration"
    );
  }

  private async ensureSubmissionForDeclaration(id: string, tx: Prisma.TransactionClient) {
    const submission = this.requireRecord(
      await tx.submission.findUnique({ where: { id }, select: { id: true, status: true, studentUserId: true } }),
      "Submission"
    );
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot receive AI usage declarations.");
    }
    return submission;
  }

  private async assertSubmissionTarget(
    courseVersionId: string,
    missionId: string | undefined,
    challengeId: string | undefined,
    tx: Prisma.TransactionClient
  ) {
    if (!missionId && !challengeId) {
      throw new BadRequestException("Submission must target a Mission or Challenge.");
    }

    const courseVersion = this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id: courseVersionId }, select: { status: true } }),
      "CourseVersion"
    );
    this.assertActive(courseVersion.status, "CourseVersion");

    if (missionId) {
      const mission = this.requireRecord(
        await tx.mission.findUnique({
          where: { id: missionId },
          select: {
            status: true,
            studioProject: { select: { status: true, courseVersionId: true } }
          }
        }),
        "Mission"
      );
      this.assertActive(mission.status, "Mission");
      this.assertActive(mission.studioProject.status, "StudioProject");
      if (mission.studioProject.courseVersionId !== courseVersionId) {
        throw new BadRequestException("Submission Mission must belong to the selected CourseVersion.");
      }
    }

    if (challengeId) {
      const challenge = this.requireRecord(
        await tx.challenge.findUnique({
          where: { id: challengeId },
          select: {
            missionId: true,
            status: true,
            mission: {
              select: {
                status: true,
                studioProject: { select: { status: true, courseVersionId: true } }
              }
            }
          }
        }),
        "Challenge"
      );
      this.assertActive(challenge.status, "Challenge");
      this.assertActive(challenge.mission.status, "Mission");
      this.assertActive(challenge.mission.studioProject.status, "StudioProject");
      if (challenge.mission.studioProject.courseVersionId !== courseVersionId) {
        throw new BadRequestException("Submission Challenge must belong to the selected CourseVersion.");
      }
      if (missionId && challenge.missionId !== missionId) {
        throw new BadRequestException("Submission Challenge must belong to the selected Mission.");
      }
    }
  }

  private resolveStudentUserId(actor: ActorContext, providedUserId: string | undefined) {
    if (actor.role === "STUDENT") {
      if (!actor.userId) {
        throw new BadRequestException("Student submissions require an actor user id.");
      }
      if (providedUserId && providedUserId !== actor.userId) {
        throw new BadRequestException("Students can only create submissions for themselves.");
      }
      return actor.userId;
    }

    const resolvedUserId = providedUserId ?? actor.userId;
    if (!resolvedUserId) {
      throw new BadRequestException("Submission requires a studentUserId.");
    }
    return resolvedUserId;
  }

  private resolveActorUserId(actor: ActorContext, providedUserId: string | undefined, entityType: string) {
    const resolvedUserId = actor.userId ?? providedUserId;
    if (!resolvedUserId) {
      throw new BadRequestException(`${entityType} requires an actor user id.`);
    }
    return resolvedUserId;
  }

  private resolveDeclarationStudentUserId(
    actor: ActorContext,
    providedUserId: string | undefined,
    submissionStudentUserId: string
  ) {
    if (actor.role === "STUDENT") {
      if (!actor.userId) {
        throw new BadRequestException("AI usage declarations require an actor user id.");
      }
      if (actor.userId !== submissionStudentUserId || (providedUserId && providedUserId !== actor.userId)) {
        throw new BadRequestException("Students can only declare AI usage for their own submissions.");
      }
      return actor.userId;
    }

    const resolvedUserId = providedUserId ?? submissionStudentUserId;
    if (resolvedUserId !== submissionStudentUserId) {
      throw new BadRequestException("AI usage declaration studentUserId must match the submission owner.");
    }
    return resolvedUserId;
  }

  private assertCreatableSubmissionStatus(status: SubmissionStatus) {
    if (status !== SubmissionStatus.DRAFT && status !== SubmissionStatus.SUBMITTED) {
      throw new BadRequestException("Submissions can only be created as DRAFT or SUBMITTED.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active for this operation.`);
    }
  }
}
