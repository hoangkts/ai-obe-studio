import { PortfolioVisibility } from "@prisma/client";
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreatePortfolioDto {
  @IsOptional()
  @IsString()
  programId?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  professionalSummary?: string;
}

export class UpdatePortfolioDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  professionalSummary?: string;
}

export class CreatePortfolioProjectDto {
  @IsString()
  portfolioId!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  reflection?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class UpdatePortfolioProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  reflection?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreatePortfolioEvidenceLinkDto {
  @IsString()
  portfolioProjectId!: string;

  @IsString()
  evidenceId!: string;

  @IsOptional()
  @IsString()
  rationale?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class PortfolioQueryDto {
  @IsOptional()
  @IsString()
  studentUserId?: string;

  @IsOptional()
  @IsString()
  programId?: string;
}

export class UpdatePortfolioVisibilityPolicyDto {
  @IsEnum(PortfolioVisibility)
  visibility!: PortfolioVisibility;

  @IsOptional()
  @IsBoolean()
  studentConsent?: boolean;

  @IsOptional()
  @IsBoolean()
  institutionPolicyAllowed?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  policyNote?: string;
}

export class PublishPortfolioDto {
  @IsEnum(PortfolioVisibility)
  visibility!: PortfolioVisibility;

  @IsOptional()
  @IsBoolean()
  studentConsent?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  institutionPolicyBasis?: string;
}
