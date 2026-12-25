import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, STUDIO_AUTHOR_ROLES, STUDIO_PARTICIPANT_ROLES, STUDIO_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateAIUsageDeclarationDto,
  CreatePeerReviewDto,
  CreateReflectionDto,
  CreateSubmissionFileDto,
  CreateSubmissionDto,
  CreateTeacherFeedbackDto,
  UpdateAIUsageDeclarationDto,
  UpdatePeerReviewDto,
  UpdateReflectionDto,
  UpdateSubmissionFileDto,
  UpdateSubmissionDto,
  UpdateTeacherFeedbackDto
} from "./submission.dto";
import { SubmissionService } from "./submission.service";

@Controller()
export class SubmissionController {
  constructor(@Inject(SubmissionService) private readonly submissions: SubmissionService) {}

  @Get("submissions")
  @RequireRoles(...STUDIO_READ_ROLES)
  listSubmissions(
    @Query("courseVersionId") courseVersionId?: string,
    @Query("missionId") missionId?: string,
    @Query("challengeId") challengeId?: string,
    @Query("studentUserId") studentUserId?: string
  ) {
    return this.submissions.listSubmissions(courseVersionId, missionId, challengeId, studentUserId);
  }

  @Post("submissions")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  createSubmission(@CurrentActor() actor: ActorContext, @Body() dto: CreateSubmissionDto) {
    return this.submissions.createSubmission(actor, dto);
  }

  @Get("submissions/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getSubmission(@Param("id") id: string) {
    return this.submissions.getSubmission(id);
  }

  @Patch("submissions/:id")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  updateSubmission(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateSubmissionDto) {
    return this.submissions.updateSubmission(actor, id, dto);
  }

  @Post("submissions/:id/archive")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  archiveSubmission(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archiveSubmission(actor, id);
  }

  @Get("reflections")
  @RequireRoles(...STUDIO_READ_ROLES)
  listReflections(@Query("submissionId") submissionId?: string, @Query("authorUserId") authorUserId?: string) {
    return this.submissions.listReflections(submissionId, authorUserId);
  }

  @Post("reflections")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  createReflection(@CurrentActor() actor: ActorContext, @Body() dto: CreateReflectionDto) {
    return this.submissions.createReflection(actor, dto);
  }

  @Patch("reflections/:id")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  updateReflection(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateReflectionDto) {
    return this.submissions.updateReflection(actor, id, dto);
  }

  @Post("reflections/:id/archive")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  archiveReflection(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archiveReflection(actor, id);
  }

  @Get("submission-files")
  @RequireRoles(...STUDIO_READ_ROLES)
  listSubmissionFiles(
    @Query("submissionId") submissionId?: string,
    @Query("uploadedByUserId") uploadedByUserId?: string
  ) {
    return this.submissions.listSubmissionFiles(submissionId, uploadedByUserId);
  }

  @Post("submission-files")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  createSubmissionFile(@CurrentActor() actor: ActorContext, @Body() dto: CreateSubmissionFileDto) {
    return this.submissions.createSubmissionFile(actor, dto);
  }

  @Get("submission-files/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getSubmissionFile(@Param("id") id: string) {
    return this.submissions.getSubmissionFile(id);
  }

  @Patch("submission-files/:id")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  updateSubmissionFile(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateSubmissionFileDto
  ) {
    return this.submissions.updateSubmissionFile(actor, id, dto);
  }

  @Post("submission-files/:id/archive")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  archiveSubmissionFile(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archiveSubmissionFile(actor, id);
  }

  @Get("teacher-feedback")
  @RequireRoles(...STUDIO_READ_ROLES)
  listTeacherFeedback(@Query("submissionId") submissionId?: string, @Query("authorUserId") authorUserId?: string) {
    return this.submissions.listTeacherFeedback(submissionId, authorUserId);
  }

  @Post("teacher-feedback")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createTeacherFeedback(@CurrentActor() actor: ActorContext, @Body() dto: CreateTeacherFeedbackDto) {
    return this.submissions.createTeacherFeedback(actor, dto);
  }

  @Get("teacher-feedback/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getTeacherFeedback(@Param("id") id: string) {
    return this.submissions.getTeacherFeedback(id);
  }

  @Patch("teacher-feedback/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateTeacherFeedback(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateTeacherFeedbackDto
  ) {
    return this.submissions.updateTeacherFeedback(actor, id, dto);
  }

  @Post("teacher-feedback/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveTeacherFeedback(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archiveTeacherFeedback(actor, id);
  }

  @Get("peer-reviews")
  @RequireRoles(...STUDIO_READ_ROLES)
  listPeerReviews(@Query("submissionId") submissionId?: string, @Query("reviewerUserId") reviewerUserId?: string) {
    return this.submissions.listPeerReviews(submissionId, reviewerUserId);
  }

  @Post("peer-reviews")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  createPeerReview(@CurrentActor() actor: ActorContext, @Body() dto: CreatePeerReviewDto) {
    return this.submissions.createPeerReview(actor, dto);
  }

  @Patch("peer-reviews/:id")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  updatePeerReview(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdatePeerReviewDto) {
    return this.submissions.updatePeerReview(actor, id, dto);
  }

  @Post("peer-reviews/:id/archive")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  archivePeerReview(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archivePeerReview(actor, id);
  }

  @Get("ai-usage-declarations")
  @RequireRoles(...STUDIO_READ_ROLES)
  listAIUsageDeclarations(
    @Query("submissionId") submissionId?: string,
    @Query("studentUserId") studentUserId?: string
  ) {
    return this.submissions.listAIUsageDeclarations(submissionId, studentUserId);
  }

  @Post("ai-usage-declarations")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  createAIUsageDeclaration(@CurrentActor() actor: ActorContext, @Body() dto: CreateAIUsageDeclarationDto) {
    return this.submissions.createAIUsageDeclaration(actor, dto);
  }

  @Patch("ai-usage-declarations/:id")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  updateAIUsageDeclaration(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateAIUsageDeclarationDto
  ) {
    return this.submissions.updateAIUsageDeclaration(actor, id, dto);
  }

  @Post("ai-usage-declarations/:id/archive")
  @RequireRoles(...STUDIO_PARTICIPANT_ROLES)
  archiveAIUsageDeclaration(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.submissions.archiveAIUsageDeclaration(actor, id);
  }
}
