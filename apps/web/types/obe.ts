// ─── OBE Domain Types ─────────────────────────────────────────────────────
export type Status = "ACTIVE" | "ARCHIVED" | "SUPERSEDED" | "INACTIVE";

export interface Organization {
  id: string;
  name: string;
  shortName?: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface Faculty {
  id: string;
  organizationId: string;
  name: string;
  shortName?: string;
  status: Status;
  createdAt: string;
}

export interface Department {
  id: string;
  facultyId: string;
  name: string;
  shortName?: string;
  status: Status;
  createdAt: string;
}

export interface Program {
  id: string;
  departmentId: string;
  name: string;
  shortName?: string;
  degreeLevel?: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface CurriculumVersion {
  id: string;
  programId: string;
  name: string;
  cohort?: string;
  academicYear?: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface PLO {
  id: string;
  curriculumVersionId: string;
  code: string;
  title: string;
  description?: string;
  status: Status;
  createdAt: string;
}

export interface PI {
  id: string;
  ploId: string;
  code: string;
  title: string;
  description?: string;
  status: Status;
  createdAt: string;
}

export interface Course {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  credits?: number;
  status: Status;
  createdAt: string;
}

export interface CourseVersion {
  id: string;
  courseId: string;
  curriculumVersionId: string;
  academicYear?: string;
  semester?: string;
  status: Status;
  createdAt: string;
}

export interface CLO {
  id: string;
  courseVersionId: string;
  code: string;
  title: string;
  description?: string;
  status: Status;
  createdAt: string;
}

export interface CLOPLOMapping {
  id: string;
  cloId: string;
  ploId: string;
  status: Status;
  createdAt: string;
}

export interface CLOPIMapping {
  id: string;
  cloId: string;
  piId: string;
  status: Status;
  createdAt: string;
}

// Form DTOs
export interface CreateProgramDto {
  departmentId: string;
  name: string;
  shortName?: string;
  degreeLevel?: string;
}

export interface CreateCurriculumVersionDto {
  programId: string;
  name: string;
  cohort?: string;
  academicYear?: string;
}

export interface CreatePLODto {
  curriculumVersionId: string;
  code: string;
  title: string;
  description?: string;
}

export interface CreatePIDto {
  ploId: string;
  code: string;
  title: string;
  description?: string;
}

export interface CreateCLODto {
  courseVersionId: string;
  code: string;
  title: string;
  description?: string;
}

export interface CreateCourseDto {
  organizationId: string;
  code: string;
  name: string;
  credits?: number;
}

export interface CreateCourseVersionDto {
  courseId: string;
  curriculumVersionId: string;
  academicYear?: string;
  semester?: string;
}
