import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  AcademicRecordStatus,
  EvidenceReviewStatus,
  EvidenceSourceType,
  EvidenceTagSource,
  EvidenceTagSuggestionStatus,
  OutcomeSnapshotType,
  Prisma,
  SubmissionStatus
} from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import { CreateEvidenceDto, EvidenceQueryDto, ReviewEvidenceDto, ReviewEvidenceTagSuggestionDto } from "./evidence.dto";

const outcomeSnapshotSelect = {
  id: true,
  evidenceId: true,
  outcomeType: true,
  outcomeId: true,
  code: true,
  title: true,
  parentOutcomeId: true,
  parentOutcomeCode: true,
  weight: true,
  source: true,
  createdAt: true
} satisfies Prisma.EvidenceOutcomeSnapshotSelect;

const evidenceTagSelect = {
  id: true,
  evidenceId: true,
  suggestionId: true,
  outcomeType: true,
  outcomeId: true,
  code: true,
  title: true,
  source: true,
  approvedByUserId: true,
  approvedAt: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.EvidenceTagSelect;

const evidenceTagSuggestionSelect = {
  id: true,
  evidenceId: true,
  suggestedByUsageLogId: true,
  outcomeType: true,
  outcomeId: true,
  code: true,
  title: true,
  confidence: true,
  rationale: true,
  status: true,
  reviewedByUserId: true,
  reviewedAt: true,
  reviewNote: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.EvidenceTagSuggestionSelect;

const evidenceSelect = {
  id: true,
  programId: true,
  courseId: true,
  courseVersionId: true,
  studentUserId: true,
  assessmentId: true,
  submissionId: true,
  submissionFileId: true,
  teacherFeedbackId: true,
  peerReviewId: true,
  rubricScoreId: true,
  aiFeedbackId: true,
  sourceType: true,
  title: true,
  summary: true,
  artifactUri: true,
  mappingSnapshot: true,
  reviewStatus: true,
  status: true,
  reviewedByUserId: true,
  reviewedAt: true,
  reviewNote: true,
  createdAt: true,
  updatedAt: true,
  outcomeSnapshots: {
    select: outcomeSnapshotSelect,
    orderBy: [{ outcomeType: "asc" }, { code: "asc" }]
  },
  tags: {
    where: { status: AcademicRecordStatus.ACTIVE },
    select: evidenceTagSelect,
    orderBy: [{ outcomeType: "asc" }, { code: "asc" }]
  },
  tagSuggestions: {
    select: evidenceTagSuggestionSelect,
    orderBy: { createdAt: "desc" }
  }
} satisfies Prisma.EvidenceSelect;

type EvidenceSourceContext = {
  courseVersionId: string;
  studentUserId: string;
  assessmentId: string | null;
  submissionId: string | null;
  submissionFileId: string | null;
  teacherFeedbackId: string | null;
  peerReviewId: string | null;
  rubricScoreId: string | null;
  aiFeedbackId: string | null;
  missionId: string | null;
  challengeId: string | null;
  artifactUri: string | null;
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
export class EvidenceService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listEvidence(query: EvidenceQueryDto) {
    const and: Prisma.EvidenceWhereInput[] = [];
    if (query.cloId) {
      and.push({ outcomeSnapshots: { some: { outcomeType: OutcomeSnapshotType.CLO, outcomeId: query.cloId } } });
    }
    if (query.piId) {
      and.push({ outcomeSnapshots: { some: { outcomeType: OutcomeSnapshotType.PI, outcomeId: query.piId } } });
    }
    if (query.ploId) {
      and.push({ outcomeSnapshots: { some: { outcomeType: OutcomeSnapshotType.PLO, outcomeId: query.ploId } } });
    }

    return this.prisma.evidence.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        ...(query.programId ? { programId: query.programId } : {}),
        ...(query.courseId ? { courseId: query.courseId } : {}),
        ...(query.courseVersionId ? { courseVersionId: query.courseVersionId } : {}),
        ...(query.studentUserId ? { studentUserId: query.studentUserId } : {}),
        ...(query.assessmentId ? { assessmentId: query.assessmentId } : {}),
        ...(query.reviewStatus ? { reviewStatus: query.reviewStatus } : {}),
        ...(query.dateFrom || query.dateTo
          ? {
              createdAt: {
                ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
                ...(query.dateTo ? { lte: new Date(query.dateTo) } : {})
              }
            }
          : {}),
        ...(and.length > 0 ? { AND: and } : {})
      },
      select: evidenceSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  async getEvidence(id: string) {
    return this.requireRecord(await this.prisma.evidence.findUnique({ where: { id }, select: evidenceSelect }), "Evidence");
  }

  createEvidence(actor: ActorContext, dto: CreateEvidenceDto) {
    return this.prisma.$transaction((tx) => this.createEvidenceInTransaction(actor, dto, tx));
  }

  async createEvidenceInTransaction(actor: ActorContext, dto: CreateEvidenceDto, tx: Prisma.TransactionClient) {
    const source = await this.resolveSourceContext(dto, tx);
    const courseVersion = await this.ensureCourseVersionContext(source.courseVersionId, tx);
    const assessmentId = await this.resolveAssessment(
      dto.assessmentId ?? source.assessmentId ?? undefined,
      source.courseVersionId,
      dto.sourceType,
      tx
    );
    const snapshots = await this.collectOutcomeSnapshots(source, assessmentId, tx);

    if (snapshots.length === 0) {
      throw new BadRequestException("Evidence requires at least one active CLO, PI, or PLO mapping snapshot.");
    }

    const mappingSnapshot = this.buildMappingSnapshot(dto.sourceType, source, assessmentId, snapshots);
    const record = await tx.evidence.create({
      data: {
        programId: courseVersion.programId,
        courseId: courseVersion.courseId,
        courseVersionId: source.courseVersionId,
        studentUserId: source.studentUserId,
        assessmentId,
        submissionId: source.submissionId,
        submissionFileId: source.submissionFileId,
        teacherFeedbackId: source.teacherFeedbackId,
        peerReviewId: source.peerReviewId,
        rubricScoreId: source.rubricScoreId,
        aiFeedbackId: source.aiFeedbackId,
        sourceType: dto.sourceType,
        title: dto.title,
        summary: dto.summary,
        artifactUri: dto.artifactUri ?? source.artifactUri,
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
      select: evidenceSelect
    });
    await this.audit.record(actor, this.auditInput("created", "Evidence", record.id), tx);
    return record;
  }

  reviewEvidence(actor: ActorContext, id: string, dto: ReviewEvidenceDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureActiveEvidence(id, tx);
      if (dto.reviewStatus === EvidenceReviewStatus.ARCHIVED) {
        throw new BadRequestException("Use the archive endpoint to archive evidence.");
      }
      const record = await tx.evidence.update({
        where: { id },
        data: {
          reviewStatus: dto.reviewStatus,
          reviewNote: dto.reviewNote,
          reviewedByUserId: actor.userId,
          reviewedAt: new Date()
        },
        select: evidenceSelect
      });
      await this.audit.record(actor, this.auditInput("reviewed", "Evidence", record.id), tx);
      return record;
    });
  }

  archiveEvidence(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureActiveEvidence(id, tx);
      const record = await tx.evidence.update({
        where: { id },
        data: {
          status: AcademicRecordStatus.ARCHIVED,
          reviewStatus: EvidenceReviewStatus.ARCHIVED
        },
        select: evidenceSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Evidence", record.id), tx);
      return record;
    });
  }

  listEvidenceTags(evidenceId?: string) {
    return this.prisma.evidenceTag.findMany({
      where: {
        status: AcademicRecordStatus.ACTIVE,
        ...(evidenceId ? { evidenceId } : {})
      },
      select: evidenceTagSelect,
      orderBy: [{ evidenceId: "asc" }, { outcomeType: "asc" }, { code: "asc" }]
    });
  }

  listEvidenceTagSuggestions(evidenceId?: string) {
    return this.prisma.evidenceTagSuggestion.findMany({
      where: {
        status: { not: EvidenceTagSuggestionStatus.ARCHIVED },
        ...(evidenceId ? { evidenceId } : {})
      },
      select: evidenceTagSuggestionSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  approveEvidenceTagSuggestion(actor: ActorContext, id: string, dto: ReviewEvidenceTagSuggestionDto) {
    if (!actor.userId) {
      throw new BadRequestException("Reviewer identity is required to approve evidence tags.");
    }
    const reviewerUserId = actor.userId;

    return this.prisma.$transaction(async (tx) => {
      const suggestion = await this.ensurePendingTagSuggestion(id, tx);
      const approvedAt = new Date();
      const tag = await tx.evidenceTag.create({
        data: {
          evidenceId: suggestion.evidenceId,
          suggestionId: suggestion.id,
          outcomeType: suggestion.outcomeType,
          outcomeId: suggestion.outcomeId,
          code: suggestion.code,
          title: suggestion.title,
          source: EvidenceTagSource.AI_SUGGESTED,
          approvedByUserId: reviewerUserId,
          approvedAt
        },
        select: evidenceTagSelect
      });
      const record = await tx.evidenceTagSuggestion.update({
        where: { id },
        data: {
          status: EvidenceTagSuggestionStatus.APPROVED,
          reviewedByUserId: reviewerUserId,
          reviewedAt: approvedAt,
          reviewNote: dto.reviewNote
        },
        select: evidenceTagSuggestionSelect
      });
      await this.audit.record(actor, this.auditInput("created", "EvidenceTag", tag.id), tx);
      await this.audit.record(actor, this.auditInput("approved", "EvidenceTagSuggestion", record.id), tx);
      return { suggestion: record, tag };
    });
  }

  rejectEvidenceTagSuggestion(actor: ActorContext, id: string, dto: ReviewEvidenceTagSuggestionDto) {
    if (!actor.userId) {
      throw new BadRequestException("Reviewer identity is required to reject evidence tag suggestions.");
    }
    const reviewerUserId = actor.userId;

    return this.prisma.$transaction(async (tx) => {
      await this.ensurePendingTagSuggestion(id, tx);
      const record = await tx.evidenceTagSuggestion.update({
        where: { id },
        data: {
          status: EvidenceTagSuggestionStatus.REJECTED,
          reviewedByUserId: reviewerUserId,
          reviewedAt: new Date(),
          reviewNote: dto.reviewNote
        },
        select: evidenceTagSuggestionSelect
      });
      await this.audit.record(actor, this.auditInput("rejected", "EvidenceTagSuggestion", record.id), tx);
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

  private async ensureActiveEvidence(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.evidence.findUnique({ where: { id }, select: { id: true, status: true } }),
      "Evidence"
    );
    this.assertActive(record.status, "Evidence");
    return record;
  }

  private async ensurePendingTagSuggestion(id: string, tx: Prisma.TransactionClient) {
    const record = this.requireRecord(
      await tx.evidenceTagSuggestion.findUnique({
        where: { id },
        select: {
          id: true,
          evidenceId: true,
          outcomeType: true,
          outcomeId: true,
          code: true,
          title: true,
          status: true,
          evidence: { select: { status: true } }
        }
      }),
      "EvidenceTagSuggestion"
    );
    if (record.status !== EvidenceTagSuggestionStatus.PENDING) {
      throw new BadRequestException("Only pending evidence tag suggestions can be reviewed.");
    }
    this.assertActive(record.evidence.status, "Evidence");
    return record;
  }

  private async ensureCourseVersionContext(courseVersionId: string, tx: Prisma.TransactionClient) {
    const courseVersion = this.requireRecord(
      await tx.courseVersion.findUnique({
        where: { id: courseVersionId },
        select: {
          id: true,
          courseId: true,
          status: true,
          curriculumVersion: { select: { programId: true } }
        }
      }),
      "CourseVersion"
    );
    this.assertActive(courseVersion.status, "CourseVersion");
    return {
      courseId: courseVersion.courseId,
      programId: courseVersion.curriculumVersion.programId
    };
  }

  private async resolveSourceContext(dto: CreateEvidenceDto, tx: Prisma.TransactionClient): Promise<EvidenceSourceContext> {
    if (dto.sourceType === EvidenceSourceType.SUBMISSION) {
      if (!dto.submissionId) {
        throw new BadRequestException("Submission evidence requires submissionId.");
      }
      const submission = await this.ensureEvidenceSubmission(dto.submissionId, tx);
      return this.contextFromSubmission(submission);
    }

    if (dto.sourceType === EvidenceSourceType.SUBMISSION_FILE) {
      if (!dto.submissionFileId) {
        throw new BadRequestException("Submission file evidence requires submissionFileId.");
      }
      const file = this.requireRecord(
        await tx.submissionFile.findUnique({
          where: { id: dto.submissionFileId },
          select: {
            id: true,
            bucket: true,
            objectKey: true,
            storageProvider: true,
            status: true,
            submission: this.submissionContextSelect()
          }
        }),
        "SubmissionFile"
      );
      this.assertActive(file.status, "SubmissionFile");
      return {
        ...this.contextFromSubmission(file.submission),
        submissionFileId: file.id,
        artifactUri: `${file.storageProvider}://${file.bucket}/${file.objectKey}`
      };
    }

    if (dto.sourceType === EvidenceSourceType.TEACHER_FEEDBACK) {
      if (!dto.teacherFeedbackId) {
        throw new BadRequestException("Teacher feedback evidence requires teacherFeedbackId.");
      }
      const feedback = this.requireRecord(
        await tx.teacherFeedback.findUnique({
          where: { id: dto.teacherFeedbackId },
          select: { id: true, status: true, submission: this.submissionContextSelect() }
        }),
        "TeacherFeedback"
      );
      this.assertActive(feedback.status, "TeacherFeedback");
      return {
        ...this.contextFromSubmission(feedback.submission),
        teacherFeedbackId: feedback.id
      };
    }

    if (dto.sourceType === EvidenceSourceType.PEER_REVIEW) {
      if (!dto.peerReviewId) {
        throw new BadRequestException("Peer review evidence requires peerReviewId.");
      }
      const peerReview = this.requireRecord(
        await tx.peerReview.findUnique({
          where: { id: dto.peerReviewId },
          select: { id: true, status: true, submission: this.submissionContextSelect() }
        }),
        "PeerReview"
      );
      this.assertActive(peerReview.status, "PeerReview");
      return {
        ...this.contextFromSubmission(peerReview.submission),
        peerReviewId: peerReview.id
      };
    }

    if (dto.sourceType === EvidenceSourceType.RUBRIC_SCORE) {
      if (!dto.rubricScoreId) {
        throw new BadRequestException("Rubric score evidence requires rubricScoreId.");
      }
      const rubricScore = this.requireRecord(
        await tx.rubricScore.findUnique({
          where: { id: dto.rubricScoreId },
          select: {
            id: true,
            status: true,
            rubric: { select: { assessmentId: true, assessment: { select: { courseVersionId: true, status: true } } } },
            submission: this.submissionContextSelect()
          }
        }),
        "RubricScore"
      );
      this.assertActive(rubricScore.status, "RubricScore");
      this.assertActive(rubricScore.rubric.assessment.status, "Assessment");
      if (rubricScore.rubric.assessment.courseVersionId !== rubricScore.submission.courseVersionId) {
        throw new BadRequestException("Rubric score assessment and submission must belong to the same CourseVersion.");
      }
      return {
        ...this.contextFromSubmission(rubricScore.submission),
        assessmentId: rubricScore.rubric.assessmentId,
        rubricScoreId: rubricScore.id
      };
    }

    if (dto.sourceType === EvidenceSourceType.AI_FEEDBACK) {
      if (!dto.aiFeedbackId) {
        throw new BadRequestException("AI feedback evidence requires aiFeedbackId.");
      }
      const feedback = this.requireRecord(
        await tx.aIFeedback.findUnique({
          where: { id: dto.aiFeedbackId },
          select: { id: true, status: true, submission: this.submissionContextSelect() }
        }),
        "AIFeedback"
      );
      this.assertActive(feedback.status, "AIFeedback");
      return {
        ...this.contextFromSubmission(feedback.submission),
        aiFeedbackId: feedback.id
      };
    }

    throw new BadRequestException("Unsupported evidence source type.");
  }

  private submissionContextSelect() {
    return {
      select: {
        id: true,
        courseVersionId: true,
        missionId: true,
        challengeId: true,
        studentUserId: true,
        status: true
      }
    };
  }

  private async ensureEvidenceSubmission(id: string, tx: Prisma.TransactionClient) {
    const submission = this.requireRecord(
      await tx.submission.findUnique({ where: { id }, ...this.submissionContextSelect() }),
      "Submission"
    );
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot generate evidence.");
    }
    return submission;
  }

  private contextFromSubmission(submission: {
    id: string;
    courseVersionId: string;
    missionId: string | null;
    challengeId: string | null;
    studentUserId: string;
    status: SubmissionStatus;
  }): EvidenceSourceContext {
    if (submission.status === SubmissionStatus.ARCHIVED) {
      throw new BadRequestException("Archived submissions cannot generate evidence.");
    }
    return {
      courseVersionId: submission.courseVersionId,
      studentUserId: submission.studentUserId,
      assessmentId: null,
      submissionId: submission.id,
      submissionFileId: null,
      teacherFeedbackId: null,
      peerReviewId: null,
      rubricScoreId: null,
      aiFeedbackId: null,
      missionId: submission.missionId,
      challengeId: submission.challengeId,
      artifactUri: null
    };
  }

  private emptySourceContext(courseVersionId: string, studentUserId: string): EvidenceSourceContext {
    return {
      courseVersionId,
      studentUserId,
      assessmentId: null,
      submissionId: null,
      submissionFileId: null,
      teacherFeedbackId: null,
      peerReviewId: null,
      rubricScoreId: null,
      aiFeedbackId: null,
      missionId: null,
      challengeId: null,
      artifactUri: null
    };
  }

  private async resolveAssessment(
    assessmentId: string | undefined,
    courseVersionId: string,
    sourceType: EvidenceSourceType,
    tx: Prisma.TransactionClient
  ) {
    if (!assessmentId) {
      return null;
    }
    const assessment = this.requireRecord(
      await tx.assessment.findUnique({
        where: { id: assessmentId },
        select: { id: true, courseVersionId: true, status: true }
      }),
      "Assessment"
    );
    this.assertActive(assessment.status, "Assessment");
    if (assessment.courseVersionId !== courseVersionId) {
      throw new BadRequestException("Evidence assessment must belong to the evidence CourseVersion.");
    }
    if (sourceType === EvidenceSourceType.RUBRIC_SCORE) {
      return assessment.id;
    }
    return assessment.id;
  }

  private async collectOutcomeSnapshots(
    source: EvidenceSourceContext,
    assessmentId: string | null,
    tx: Prisma.TransactionClient
  ) {
    const accumulator = new Map<string, OutcomeSnapshotInput>();
    await this.addStudioSnapshots(accumulator, source, tx);
    if (source.rubricScoreId) {
      await this.addRubricScoreSnapshots(accumulator, source.rubricScoreId, tx);
    }
    if (assessmentId) {
      await this.addAssessmentSnapshots(accumulator, assessmentId, tx);
    }
    return [...accumulator.values()].sort((first, second) => {
      const typeCompare = first.outcomeType.localeCompare(second.outcomeType);
      return typeCompare === 0 ? first.code.localeCompare(second.code) : typeCompare;
    });
  }

  private async addStudioSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    source: EvidenceSourceContext,
    tx: Prisma.TransactionClient
  ) {
    let studioProjectId: string | null = null;
    if (source.challengeId) {
      const challenge = this.requireRecord(
        await tx.challenge.findUnique({
          where: { id: source.challengeId },
          select: { mission: { select: { studioProjectId: true } } }
        }),
        "Challenge"
      );
      studioProjectId = challenge.mission.studioProjectId;
      await this.addChallengeCloSnapshots(accumulator, source.challengeId, "challenge.clo", tx);
      await this.addChallengePiSnapshots(accumulator, source.challengeId, "challenge.pi", tx);
    }

    if (source.missionId && !studioProjectId) {
      const mission = this.requireRecord(
        await tx.mission.findUnique({ where: { id: source.missionId }, select: { studioProjectId: true } }),
        "Mission"
      );
      studioProjectId = mission.studioProjectId;
    }

    if (studioProjectId) {
      await this.addStudioProjectCloSnapshots(accumulator, studioProjectId, "studioProject.clo", tx);
      await this.addStudioProjectPiSnapshots(accumulator, studioProjectId, "studioProject.pi", tx);
    }
  }

  private async addAssessmentSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    assessmentId: string,
    tx: Prisma.TransactionClient
  ) {
    const cloMappings = await tx.assessmentCLOMapping.findMany({
      where: { assessmentId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, clo: this.cloSnapshotSelect() }
    });
    cloMappings.forEach((mapping) =>
      this.addCloWithHierarchy(accumulator, mapping.clo, this.weightToNumber(mapping.weight), "assessment.clo")
    );

    const piMappings = await tx.assessmentPIMapping.findMany({
      where: { assessmentId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, pi: this.piSnapshotSelect() }
    });
    piMappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), "assessment.pi")
    );
  }

  private async addRubricScoreSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    rubricScoreId: string,
    tx: Prisma.TransactionClient
  ) {
    const score = this.requireRecord(
      await tx.rubricScore.findUnique({ where: { id: rubricScoreId }, select: { criterionId: true } }),
      "RubricScore"
    );
    const cloMappings = await tx.rubricCriterionCLOMapping.findMany({
      where: { criterionId: score.criterionId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, clo: this.cloSnapshotSelect() }
    });
    cloMappings.forEach((mapping) =>
      this.addCloWithHierarchy(accumulator, mapping.clo, this.weightToNumber(mapping.weight), "rubricScore.clo")
    );

    const piMappings = await tx.rubricCriterionPIMapping.findMany({
      where: { criterionId: score.criterionId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, pi: this.piSnapshotSelect() }
    });
    piMappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), "rubricScore.pi")
    );
  }

  private async addChallengeCloSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    challengeId: string,
    source: string,
    tx: Prisma.TransactionClient
  ) {
    const mappings = await tx.challengeCLOMapping.findMany({
      where: { challengeId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, clo: this.cloSnapshotSelect() }
    });
    mappings.forEach((mapping) =>
      this.addCloWithHierarchy(accumulator, mapping.clo, this.weightToNumber(mapping.weight), source)
    );
  }

  private async addChallengePiSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    challengeId: string,
    source: string,
    tx: Prisma.TransactionClient
  ) {
    const mappings = await tx.challengePIMapping.findMany({
      where: { challengeId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, pi: this.piSnapshotSelect() }
    });
    mappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), source)
    );
  }

  private async addStudioProjectCloSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    studioProjectId: string,
    source: string,
    tx: Prisma.TransactionClient
  ) {
    const mappings = await tx.studioProjectCLOMapping.findMany({
      where: { studioProjectId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, clo: this.cloSnapshotSelect() }
    });
    mappings.forEach((mapping) =>
      this.addCloWithHierarchy(accumulator, mapping.clo, this.weightToNumber(mapping.weight), source)
    );
  }

  private async addStudioProjectPiSnapshots(
    accumulator: Map<string, OutcomeSnapshotInput>,
    studioProjectId: string,
    source: string,
    tx: Prisma.TransactionClient
  ) {
    const mappings = await tx.studioProjectPIMapping.findMany({
      where: { studioProjectId, status: AcademicRecordStatus.ACTIVE },
      select: { weight: true, pi: this.piSnapshotSelect() }
    });
    mappings.forEach((mapping) =>
      this.addPiWithPlo(accumulator, mapping.pi, this.weightToNumber(mapping.weight), source)
    );
  }

  private cloSnapshotSelect() {
    return {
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
          select: { weight: true, pi: this.piSnapshotSelect() }
        }
      }
    };
  }

  private piSnapshotSelect() {
    return {
      select: {
        id: true,
        code: true,
        title: true,
        plo: { select: { id: true, code: true, title: true } }
      }
    };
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

  private buildMappingSnapshot(
    sourceType: EvidenceSourceType,
    source: EvidenceSourceContext,
    assessmentId: string | null,
    snapshots: OutcomeSnapshotInput[]
  ): Prisma.InputJsonValue {
    return {
      generatedAt: new Date().toISOString(),
      sourceType,
      sourceIds: {
        submissionId: source.submissionId,
        submissionFileId: source.submissionFileId,
        teacherFeedbackId: source.teacherFeedbackId,
        peerReviewId: source.peerReviewId,
        rubricScoreId: source.rubricScoreId,
        aiFeedbackId: source.aiFeedbackId,
        assessmentId,
        missionId: source.missionId,
        challengeId: source.challengeId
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
