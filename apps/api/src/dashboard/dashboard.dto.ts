import { AttainmentTargetType, CQIActionStatus } from "@prisma/client";
import { IsDateString, IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class DashboardFilterDto {
  @IsOptional()
  @IsString()
  organizationId?: string;

  @IsOptional()
  @IsString()
  programId?: string;

  @IsOptional()
  @IsString()
  curriculumVersionId?: string;

  @IsOptional()
  @IsString()
  cohort?: string;

  @IsOptional()
  @IsString()
  courseId?: string;

  @IsOptional()
  @IsString()
  courseVersionId?: string;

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
  @IsString()
  academicTerm?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}

export class AuditLogQueryDto {
  @IsOptional()
  @IsString()
  entityType?: string;

  @IsOptional()
  @IsString()
  entityId?: string;

  @IsOptional()
  @IsString()
  actorUserId?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}

export class CQIActionQueryDto extends DashboardFilterDto {
  @IsOptional()
  @IsEnum(CQIActionStatus)
  status?: CQIActionStatus;

  @IsOptional()
  @IsString()
  ownerUserId?: string;
}

export class CreateCQIActionDto {
  @IsOptional()
  @IsString()
  programId?: string;

  @IsOptional()
  @IsString()
  courseVersionId?: string;

  @IsOptional()
  @IsString()
  attainmentRecordId?: string;

  @IsOptional()
  @IsEnum(AttainmentTargetType)
  targetType?: AttainmentTargetType;

  @IsOptional()
  @IsString()
  targetId?: string;

  @IsOptional()
  @IsString()
  targetCode?: string;

  @IsOptional()
  @IsString()
  targetTitle?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  rootCause?: string;

  @IsString()
  plannedAction!: string;

  @IsOptional()
  @IsString()
  ownerUserId?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;
}

export class UpdateCQIActionDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  rootCause?: string;

  @IsOptional()
  @IsString()
  plannedAction?: string;

  @IsOptional()
  @IsString()
  ownerUserId?: string;

  @IsOptional()
  @IsDateString()
  dueAt?: string;

  @IsOptional()
  @IsEnum(CQIActionStatus)
  status?: CQIActionStatus;
}

export class CreateAccreditationExportDto extends DashboardFilterDto {
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
