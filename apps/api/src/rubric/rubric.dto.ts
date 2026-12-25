import { IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateRubricDto {
  @IsString()
  assessmentId!: string;

  @IsString()
  @MaxLength(80)
  versionLabel!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateRubricDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  versionLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateRubricCriterionDto {
  @IsString()
  rubricId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  @Min(1)
  position!: number;

  @IsNumber()
  @Min(0)
  maxScore!: number;
}

export class UpdateRubricCriterionDto {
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
  @IsInt()
  @Min(1)
  position?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxScore?: number;
}

export class CreateRubricLevelDto {
  @IsString()
  criterionId!: string;

  @IsString()
  @MaxLength(80)
  label!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  score!: number;

  @IsInt()
  @Min(1)
  position!: number;
}

export class UpdateRubricLevelDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  score?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreateRubricCriterionCloMappingDto {
  @IsString()
  criterionId!: string;

  @IsString()
  cloId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateRubricCriterionCloMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateRubricCriterionPiMappingDto {
  @IsString()
  criterionId!: string;

  @IsString()
  piId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateRubricCriterionPiMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}
