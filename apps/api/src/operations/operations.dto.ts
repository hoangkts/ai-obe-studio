import {
  OperationalDrillStatus,
  OperationalDrillType,
  PilotSupportPriority,
  PilotSupportStatus
} from "@prisma/client";
import { Type } from "class-transformer";
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class OperationWindowQueryDto {
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}

export class AuditRetentionPreviewQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(30)
  @Max(3650)
  retentionDays?: number;
}

export class OperationalDrillQueryDto {
  @IsOptional()
  @IsEnum(OperationalDrillType)
  drillType?: OperationalDrillType;

  @IsOptional()
  @IsEnum(OperationalDrillStatus)
  status?: OperationalDrillStatus;
}

export class CreateOperationalDrillDto {
  @IsEnum(OperationalDrillType)
  drillType!: OperationalDrillType;

  @IsString()
  title!: string;

  @IsOptional()
  @IsEnum(OperationalDrillStatus)
  status?: OperationalDrillStatus;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  evidenceUri?: string;

  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @IsOptional()
  @IsDateString()
  completedAt?: string;
}

export class UpdateOperationalDrillDto {
  @IsOptional()
  @IsEnum(OperationalDrillStatus)
  status?: OperationalDrillStatus;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  evidenceUri?: string;

  @IsOptional()
  @IsDateString()
  completedAt?: string;
}

export class PilotSupportQueryDto {
  @IsOptional()
  @IsEnum(PilotSupportStatus)
  status?: PilotSupportStatus;

  @IsOptional()
  @IsEnum(PilotSupportPriority)
  priority?: PilotSupportPriority;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  reporterUserId?: string;

  @IsOptional()
  @IsString()
  ownerUserId?: string;
}

export class CreatePilotSupportRequestDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsString()
  category!: string;

  @IsOptional()
  @IsEnum(PilotSupportPriority)
  priority?: PilotSupportPriority;

  @IsOptional()
  @IsString()
  entityType?: string;

  @IsOptional()
  @IsString()
  entityId?: string;
}

export class UpdatePilotSupportRequestDto {
  @IsOptional()
  @IsEnum(PilotSupportPriority)
  priority?: PilotSupportPriority;

  @IsOptional()
  @IsEnum(PilotSupportStatus)
  status?: PilotSupportStatus;

  @IsOptional()
  @IsString()
  ownerUserId?: string;

  @IsOptional()
  @IsString()
  resolutionNote?: string;
}
