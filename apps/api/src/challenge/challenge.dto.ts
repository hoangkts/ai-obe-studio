import { ChallengeKind } from "@prisma/client";
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateChallengeDto {
  @IsString()
  missionId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  brief?: string;

  @IsEnum(ChallengeKind)
  kind!: ChallengeKind;

  @IsInt()
  @Min(1)
  position!: number;
}

export class UpdateChallengeDto {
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
  @IsEnum(ChallengeKind)
  kind?: ChallengeKind;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreateConundrumDto {
  @IsString()
  challengeId!: string;

  @IsString()
  prompt!: string;

  @IsOptional()
  @IsString()
  context?: string;

  @IsInt()
  @Min(1)
  position!: number;
}

export class UpdateConundrumDto {
  @IsOptional()
  @IsString()
  prompt?: string;

  @IsOptional()
  @IsString()
  context?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreateChallengeCloMappingDto {
  @IsString()
  challengeId!: string;

  @IsString()
  cloId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateChallengeCloMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateChallengePiMappingDto {
  @IsString()
  challengeId!: string;

  @IsString()
  piId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateChallengePiMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}
