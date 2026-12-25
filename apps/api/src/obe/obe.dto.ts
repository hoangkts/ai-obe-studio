import { IsDateString, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateOrganizationDto {
  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  name!: string;
}

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class CreateFacultyDto {
  @IsString()
  organizationId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  name!: string;
}

export class UpdateFacultyDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class CreateDepartmentDto {
  @IsString()
  facultyId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  name!: string;
}

export class UpdateDepartmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class CreateProgramDto {
  @IsString()
  departmentId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  name!: string;
}

export class UpdateProgramDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class CreateCurriculumVersionDto {
  @IsString()
  programId!: string;

  @IsString()
  @MaxLength(80)
  versionLabel!: string;

  @IsString()
  @MaxLength(24)
  academicYear!: string;

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string;

  @IsOptional()
  @IsDateString()
  effectiveTo?: string;
}

export class UpdateCurriculumVersionDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  versionLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  academicYear?: string;

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string;

  @IsOptional()
  @IsDateString()
  effectiveTo?: string;
}

export class CreatePloDto {
  @IsString()
  curriculumVersionId!: string;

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
}

export class UpdatePloDto {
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
}

export class CreatePiDto {
  @IsString()
  ploId!: string;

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
}

export class UpdatePiDto {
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
}

export class CreateCourseDto {
  @IsString()
  organizationId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCourseDto {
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
}

export class CreateCourseVersionDto {
  @IsString()
  courseId!: string;

  @IsString()
  curriculumVersionId!: string;

  @IsString()
  @MaxLength(80)
  versionLabel!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  syllabusSummary?: string;
}

export class UpdateCourseVersionDto {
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
  syllabusSummary?: string;
}

export class CreateCloDto {
  @IsString()
  courseVersionId!: string;

  @IsString()
  @MaxLength(32)
  code!: string;

  @IsString()
  statement!: string;

  @IsInt()
  @Min(1)
  position!: number;
}

export class UpdateCloDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  code?: string;

  @IsOptional()
  @IsString()
  statement?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}

export class CreateCloPloMappingDto {
  @IsString()
  cloId!: string;

  @IsString()
  ploId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateCloPloMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class CreateCloPiMappingDto {
  @IsString()
  cloId!: string;

  @IsString()
  piId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}

export class UpdateCloPiMappingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;
}
