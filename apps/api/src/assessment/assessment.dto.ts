import { AssessmentType } from "@prisma/client";
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateAssessmentDto {
  @IsString()
  courseVersionId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(AssessmentType)
  assessmentType!: AssessmentType;

  @IsBoolean()
  outcomeContributing!: boolean;
}

export class UpdateAssessmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AssessmentType)
  assessmentType?: AssessmentType;

  @IsOptional()
  @IsBoolean()
  outcomeContributing?: boolean;
}

export class CreateAssessmentCloMappingDto {
  @IsString()
  assessmentId!: string;

  @IsString()
  cloId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateAssessmentCloMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateAssessmentPiMappingDto {
  @IsString()
  assessmentId!: string;

  @IsString()
  piId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateAssessmentPiMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}
