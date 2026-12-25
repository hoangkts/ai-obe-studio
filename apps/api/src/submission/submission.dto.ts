import { AIUsageDeclarationType, SubmissionStatus } from "@prisma/client";
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateSubmissionDto {
  @IsString()
  courseVersionId!: string;

  @IsOptional()
  @IsString()
  missionId?: string;

  @IsOptional()
  @IsString()
  challengeId?: string;

  @IsOptional()
  @IsString()
  studentUserId?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsEnum(SubmissionStatus)
  status?: SubmissionStatus;
}

export class UpdateSubmissionDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsEnum(SubmissionStatus)
  status?: SubmissionStatus;
}

export class CreateReflectionDto {
  @IsString()
  submissionId!: string;

  @IsOptional()
  @IsString()
  authorUserId?: string;

  @IsOptional()
  @IsString()
  prompt?: string;

  @IsString()
  content!: string;
}

export class UpdateReflectionDto {
  @IsOptional()
  @IsString()
  prompt?: string;

  @IsOptional()
  @IsString()
  content?: string;
}

export class CreateSubmissionFileDto {
  @IsString()
  submissionId!: string;

  @IsOptional()
  @IsString()
  uploadedByUserId?: string;

  @IsString()
  @MaxLength(255)
  fileName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  mimeType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sizeBytes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  storageProvider?: string;

  @IsString()
  @MaxLength(120)
  bucket!: string;

  @IsString()
  @MaxLength(512)
  objectKey!: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  checksumSha256?: string;
}

export class UpdateSubmissionFileDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fileName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  mimeType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sizeBytes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  checksumSha256?: string;
}

export class CreateTeacherFeedbackDto {
  @IsString()
  submissionId!: string;

  @IsOptional()
  @IsString()
  authorUserId?: string;

  @IsString()
  content!: string;
}

export class UpdateTeacherFeedbackDto {
  @IsOptional()
  @IsString()
  content?: string;
}

export class CreatePeerReviewDto {
  @IsString()
  submissionId!: string;

  @IsOptional()
  @IsString()
  reviewerUserId?: string;

  @IsString()
  feedback!: string;
}

export class UpdatePeerReviewDto {
  @IsOptional()
  @IsString()
  feedback?: string;
}

export class CreateAIUsageDeclarationDto {
  @IsString()
  submissionId!: string;

  @IsOptional()
  @IsString()
  studentUserId?: string;

  @IsEnum(AIUsageDeclarationType)
  usageType!: AIUsageDeclarationType;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateAIUsageDeclarationDto {
  @IsOptional()
  @IsString()
  description?: string;
}
