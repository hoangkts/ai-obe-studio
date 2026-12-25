import { AttainmentFormulaType, AttainmentTargetType } from "@prisma/client";
import { IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateAttainmentRuleDto {
  @IsString()
  courseVersionId!: string;

  @IsEnum(AttainmentTargetType)
  targetType!: AttainmentTargetType;

  @IsEnum(AttainmentFormulaType)
  formula!: AttainmentFormulaType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  threshold?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  latestAttempts?: number;
}

export class UpdateAttainmentRuleDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  threshold?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  latestAttempts?: number;
}

export class CreateAttainmentRunDto {
  @IsString()
  ruleId!: string;
}

export class OverrideAttainmentRecordDto {
  @IsNumber()
  @Min(0)
  normalizedScore!: number;

  @IsBoolean()
  achieved!: boolean;

  @IsString()
  overrideReason!: string;
}
