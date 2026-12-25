import { EvidenceReviewStatus, EvidenceSourceType } from "@prisma/client";
import { IsDateString, IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateEvidenceDto {
  @IsEnum(EvidenceSourceType)
  sourceType!: EvidenceSourceType;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  artifactUri?: string;

  @IsOptional()
  @IsString()
  assessmentId?: string;

  @IsOptional()
  @IsString()
  submissionId?: string;

  @IsOptional()
  @IsString()
  submissionFileId?: string;

  @IsOptional()
  @IsString()
  teacherFeedbackId?: string;

  @IsOptional()
  @IsString()
  peerReviewId?: string;

  @IsOptional()
  @IsString()
  rubricScoreId?: string;

  @IsOptional()
  @IsString()
  aiFeedbackId?: string;

  @IsOptional()
  @IsString()
  studentUserId?: string;
}

export class ReviewEvidenceDto {
  @IsEnum(EvidenceReviewStatus)
  reviewStatus!: EvidenceReviewStatus;

  @IsOptional()
  @IsString()
  reviewNote?: string;
}

export class EvidenceQueryDto {
  @IsOptional()
  @IsString()
  programId?: string;

  @IsOptional()
  @IsString()
  courseId?: string;

  @IsOptional()
  @IsString()
  courseVersionId?: string;

  @IsOptional()
  @IsString()
  studentUserId?: string;

  @IsOptional()
  @IsString()
  assessmentId?: string;

  @IsOptional()
  @IsString()
  cloId?: string;

  @IsOptional()
  @IsString()
  piId?: string;

  @IsOptional()
  @IsString()
  ploId?: string;

  @IsOptional()
  @IsEnum(EvidenceReviewStatus)
  reviewStatus?: EvidenceReviewStatus;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}

export class ReviewEvidenceTagSuggestionDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reviewNote?: string;
}
