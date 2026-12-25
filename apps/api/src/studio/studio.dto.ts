import { CritiqueSessionStatus } from "@prisma/client";
import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateStudioProjectDto {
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
  brief?: string;
}

export class UpdateStudioProjectDto {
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
  brief?: string;
}

export class CreateStudioProjectCloMappingDto {
  @IsString()
  studioProjectId!: string;

  @IsString()
  cloId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateStudioProjectCloMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateStudioProjectPiMappingDto {
  @IsString()
  studioProjectId!: string;

  @IsString()
  piId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateStudioProjectPiMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateMissionDto {
  @IsString()
  studioProjectId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  brief?: string;

  @IsInt()
  @Min(1)
  position!: number;

  @IsOptional()
  @IsDateString()
  opensAt?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;
}

export class UpdateMissionDto {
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
  brief?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;

  @IsOptional()
  @IsDateString()
  opensAt?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;
}

export class CreateStudioMilestoneDto {
  @IsString()
  studioProjectId!: string;

  @IsOptional()
  @IsString()
  missionId?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;

  @IsInt()
  @Min(1)
  position!: number;
}

export class UpdateStudioMilestoneDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreateCritiqueSessionDto {
  @IsString()
  studioProjectId!: string;

  @IsOptional()
  @IsString()
  missionId?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  mode?: string;
}

export class UpdateCritiqueSessionDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  mode?: string;

  @IsOptional()
  @IsEnum(CritiqueSessionStatus)
  status?: CritiqueSessionStatus;
}
