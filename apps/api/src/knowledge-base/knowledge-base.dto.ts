import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class CreateKnowledgeSourceDto {
  @IsOptional()
  @IsString()
  courseVersionId?: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  uri?: string;
}

export class CreateKnowledgeChunkDto {
  @IsString()
  knowledgeSourceId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  sectionLabel?: string;

  @IsString()
  content!: string;
}

export class IngestKnowledgeSourceDto {
  @IsString()
  content!: string;

  @IsOptional()
  @IsInt()
  @Min(80)
  @Max(400)
  chunkSize?: number;
}

export class RetrieveKnowledgeDto {
  @IsString()
  courseVersionId!: string;

  @IsString()
  query!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}
