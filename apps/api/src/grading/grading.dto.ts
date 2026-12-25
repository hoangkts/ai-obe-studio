import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateRubricScoreDto {
  @IsString()
  submissionId!: string;

  @IsString()
  rubricId!: string;

  @IsString()
  criterionId!: string;

  @IsOptional()
  @IsString()
  scoredByUserId?: string;

  @IsNumber()
  @Min(0)
  score!: number;

  @IsOptional()
  @IsString()
  feedback?: string;
}

export class UpdateRubricScoreDto {
  @IsNumber()
  @Min(0)
  score!: number;

  @IsOptional()
  @IsString()
  feedback?: string;
}
