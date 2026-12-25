import { IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateAICritiqueDto {
  @IsString()
  submissionId!: string;

  @IsString()
  prompt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  focus?: string;
}

export class AskAITutorDto {
  @IsString()
  courseVersionId!: string;

  @IsString()
  question!: string;

  @IsOptional()
  @IsString()
  submissionId?: string;
}

export class AIRetrieveDto {
  @IsString()
  courseVersionId!: string;

  @IsString()
  query!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}

export class SuggestEvidenceTagsDto {
  @IsString()
  evidenceId!: string;
}
