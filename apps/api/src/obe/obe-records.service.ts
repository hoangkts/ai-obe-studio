import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { AcademicRecordStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateCloDto,
  CreateCloPiMappingDto,
  CreateCloPloMappingDto,
  CreateCourseDto,
  CreateCourseVersionDto,
  CreateCurriculumVersionDto,
  CreateDepartmentDto,
  CreateFacultyDto,
  CreateOrganizationDto,
  CreatePiDto,
  CreatePloDto,
  CreateProgramDto,
  UpdateCloDto,
  UpdateCloPiMappingDto,
  UpdateCloPloMappingDto,
  UpdateCourseDto,
  UpdateCourseVersionDto,
  UpdateCurriculumVersionDto,
  UpdateDepartmentDto,
  UpdateFacultyDto,
  UpdateOrganizationDto,
  UpdatePiDto,
  UpdatePloDto,
  UpdateProgramDto
} from "./obe.dto";

const organizationSelect = {
  id: true,
  code: true,
  name: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.OrganizationSelect;

const facultySelect = {
  id: true,
  organizationId: true,
  code: true,
  name: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.FacultySelect;

const departmentSelect = {
  id: true,
  facultyId: true,
  code: true,
  name: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.DepartmentSelect;

const programSelect = {
  id: true,
  departmentId: true,
  code: true,
  name: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ProgramSelect;

const curriculumVersionSelect = {
  id: true,
  programId: true,
  versionLabel: true,
  academicYear: true,
  effectiveFrom: true,
  effectiveTo: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CurriculumVersionSelect;

const ploSelect = {
  id: true,
  curriculumVersionId: true,
  code: true,
  title: true,
  description: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PLOSelect;

const piSelect = {
  id: true,
  ploId: true,
  code: true,
  title: true,
  description: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PISelect;

const courseSelect = {
  id: true,
  organizationId: true,
  code: true,
  title: true,
  description: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CourseSelect;

const courseVersionSelect = {
  id: true,
  courseId: true,
  curriculumVersionId: true,
  versionLabel: true,
  title: true,
  syllabusSummary: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CourseVersionSelect;

const cloSelect = {
  id: true,
  courseVersionId: true,
  code: true,
  statement: true,
  position: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CLOSelect;

const cloPloMappingSelect = {
  id: true,
  cloId: true,
  ploId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CLOPLOMappingSelect;

const cloPiMappingSelect = {
  id: true,
  cloId: true,
  piId: true,
  weight: true,
  status: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.CLOPIMappingSelect;

@Injectable()
export class ObeRecordsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listOrganizations() {
    return this.prisma.organization.findMany({
      select: organizationSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getOrganization(id: string) {
    const record = await this.prisma.organization.findUnique({ where: { id }, select: organizationSelect });
    return this.requireRecord(record, "Organization");
  }

  createOrganization(actor: ActorContext, dto: CreateOrganizationDto) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.organization.create({ data: dto, select: organizationSelect });
      await this.audit.record(actor, this.auditInput("created", "Organization", record.id), tx);
      return record;
    });
  }

  updateOrganization(actor: ActorContext, id: string, dto: UpdateOrganizationDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureOrganization(id, tx);
      const record = await tx.organization.update({ where: { id }, data: dto, select: organizationSelect });
      await this.audit.record(actor, this.auditInput("updated", "Organization", record.id), tx);
      return record;
    });
  }

  archiveOrganization(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureOrganization(id, tx);
      const record = await tx.organization.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: organizationSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Organization", record.id), tx);
      return record;
    });
  }

  listFaculties(organizationId?: string) {
    return this.prisma.faculty.findMany({
      where: organizationId ? { organizationId } : undefined,
      select: facultySelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getFaculty(id: string) {
    const record = await this.prisma.faculty.findUnique({ where: { id }, select: facultySelect });
    return this.requireRecord(record, "Faculty");
  }

  createFaculty(actor: ActorContext, dto: CreateFacultyDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureOrganization(dto.organizationId, tx);
      const record = await tx.faculty.create({ data: dto, select: facultySelect });
      await this.audit.record(actor, this.auditInput("created", "Faculty", record.id), tx);
      return record;
    });
  }

  updateFaculty(actor: ActorContext, id: string, dto: UpdateFacultyDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureFaculty(id, tx);
      const record = await tx.faculty.update({ where: { id }, data: dto, select: facultySelect });
      await this.audit.record(actor, this.auditInput("updated", "Faculty", record.id), tx);
      return record;
    });
  }

  archiveFaculty(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureFaculty(id, tx);
      const record = await tx.faculty.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: facultySelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Faculty", record.id), tx);
      return record;
    });
  }

  listDepartments(facultyId?: string) {
    return this.prisma.department.findMany({
      where: facultyId ? { facultyId } : undefined,
      select: departmentSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getDepartment(id: string) {
    const record = await this.prisma.department.findUnique({ where: { id }, select: departmentSelect });
    return this.requireRecord(record, "Department");
  }

  createDepartment(actor: ActorContext, dto: CreateDepartmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureFaculty(dto.facultyId, tx);
      const record = await tx.department.create({ data: dto, select: departmentSelect });
      await this.audit.record(actor, this.auditInput("created", "Department", record.id), tx);
      return record;
    });
  }

  updateDepartment(actor: ActorContext, id: string, dto: UpdateDepartmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureDepartment(id, tx);
      const record = await tx.department.update({ where: { id }, data: dto, select: departmentSelect });
      await this.audit.record(actor, this.auditInput("updated", "Department", record.id), tx);
      return record;
    });
  }

  archiveDepartment(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureDepartment(id, tx);
      const record = await tx.department.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: departmentSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Department", record.id), tx);
      return record;
    });
  }

  listPrograms(departmentId?: string) {
    return this.prisma.program.findMany({
      where: departmentId ? { departmentId } : undefined,
      select: programSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getProgram(id: string) {
    const record = await this.prisma.program.findUnique({ where: { id }, select: programSelect });
    return this.requireRecord(record, "Program");
  }

  createProgram(actor: ActorContext, dto: CreateProgramDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureDepartment(dto.departmentId, tx);
      const record = await tx.program.create({ data: dto, select: programSelect });
      await this.audit.record(actor, this.auditInput("created", "Program", record.id), tx);
      return record;
    });
  }

  updateProgram(actor: ActorContext, id: string, dto: UpdateProgramDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureProgram(id, tx);
      const record = await tx.program.update({ where: { id }, data: dto, select: programSelect });
      await this.audit.record(actor, this.auditInput("updated", "Program", record.id), tx);
      return record;
    });
  }

  archiveProgram(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureProgram(id, tx);
      const record = await tx.program.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: programSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Program", record.id), tx);
      return record;
    });
  }

  listCurriculumVersions(programId?: string) {
    return this.prisma.curriculumVersion.findMany({
      where: programId ? { programId } : undefined,
      select: curriculumVersionSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getCurriculumVersion(id: string) {
    const record = await this.prisma.curriculumVersion.findUnique({
      where: { id },
      select: curriculumVersionSelect
    });
    return this.requireRecord(record, "CurriculumVersion");
  }

  createCurriculumVersion(actor: ActorContext, dto: CreateCurriculumVersionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureProgram(dto.programId, tx);
      const record = await tx.curriculumVersion.create({
        data: {
          ...dto,
          effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : null,
          effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null
        },
        select: curriculumVersionSelect
      });
      await this.audit.record(actor, this.auditInput("created", "CurriculumVersion", record.id), tx);
      return record;
    });
  }

  updateCurriculumVersion(actor: ActorContext, id: string, dto: UpdateCurriculumVersionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCurriculumVersion(id, tx);
      const record = await tx.curriculumVersion.update({
        where: { id },
        data: {
          ...dto,
          effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : undefined,
          effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : undefined
        },
        select: curriculumVersionSelect
      });
      await this.audit.record(actor, this.auditInput("updated", "CurriculumVersion", record.id), tx);
      return record;
    });
  }

  archiveCurriculumVersion(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCurriculumVersion(id, tx);
      const record = await tx.curriculumVersion.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: curriculumVersionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CurriculumVersion", record.id), tx);
      return record;
    });
  }

  listPlos(curriculumVersionId?: string) {
    return this.prisma.pLO.findMany({
      where: curriculumVersionId ? { curriculumVersionId } : undefined,
      select: ploSelect,
      orderBy: [{ curriculumVersionId: "asc" }, { position: "asc" }]
    });
  }

  async getPlo(id: string) {
    const record = await this.prisma.pLO.findUnique({ where: { id }, select: ploSelect });
    return this.requireRecord(record, "PLO");
  }

  createPlo(actor: ActorContext, dto: CreatePloDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCurriculumVersion(dto.curriculumVersionId, tx);
      const record = await tx.pLO.create({ data: dto, select: ploSelect });
      await this.audit.record(actor, this.auditInput("created", "PLO", record.id), tx);
      return record;
    });
  }

  updatePlo(actor: ActorContext, id: string, dto: UpdatePloDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePlo(id, tx);
      const record = await tx.pLO.update({ where: { id }, data: dto, select: ploSelect });
      await this.audit.record(actor, this.auditInput("updated", "PLO", record.id), tx);
      return record;
    });
  }

  archivePlo(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePlo(id, tx);
      const record = await tx.pLO.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: ploSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PLO", record.id), tx);
      return record;
    });
  }

  listPis(ploId?: string) {
    return this.prisma.pI.findMany({
      where: ploId ? { ploId } : undefined,
      select: piSelect,
      orderBy: [{ ploId: "asc" }, { position: "asc" }]
    });
  }

  async getPi(id: string) {
    const record = await this.prisma.pI.findUnique({ where: { id }, select: piSelect });
    return this.requireRecord(record, "PI");
  }

  createPi(actor: ActorContext, dto: CreatePiDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePlo(dto.ploId, tx);
      const record = await tx.pI.create({ data: dto, select: piSelect });
      await this.audit.record(actor, this.auditInput("created", "PI", record.id), tx);
      return record;
    });
  }

  updatePi(actor: ActorContext, id: string, dto: UpdatePiDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePi(id, tx);
      const record = await tx.pI.update({ where: { id }, data: dto, select: piSelect });
      await this.audit.record(actor, this.auditInput("updated", "PI", record.id), tx);
      return record;
    });
  }

  archivePi(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensurePi(id, tx);
      const record = await tx.pI.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: piSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "PI", record.id), tx);
      return record;
    });
  }

  listCourses(organizationId?: string) {
    return this.prisma.course.findMany({
      where: organizationId ? { organizationId } : undefined,
      select: courseSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getCourse(id: string) {
    const record = await this.prisma.course.findUnique({ where: { id }, select: courseSelect });
    return this.requireRecord(record, "Course");
  }

  createCourse(actor: ActorContext, dto: CreateCourseDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureOrganization(dto.organizationId, tx);
      const record = await tx.course.create({ data: dto, select: courseSelect });
      await this.audit.record(actor, this.auditInput("created", "Course", record.id), tx);
      return record;
    });
  }

  updateCourse(actor: ActorContext, id: string, dto: UpdateCourseDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourse(id, tx);
      const record = await tx.course.update({ where: { id }, data: dto, select: courseSelect });
      await this.audit.record(actor, this.auditInput("updated", "Course", record.id), tx);
      return record;
    });
  }

  archiveCourse(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourse(id, tx);
      const record = await tx.course.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: courseSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Course", record.id), tx);
      return record;
    });
  }

  listCourseVersions(curriculumVersionId?: string, courseId?: string) {
    return this.prisma.courseVersion.findMany({
      where: {
        ...(curriculumVersionId ? { curriculumVersionId } : {}),
        ...(courseId ? { courseId } : {})
      },
      select: courseVersionSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  async getCourseVersion(id: string) {
    const record = await this.prisma.courseVersion.findUnique({ where: { id }, select: courseVersionSelect });
    return this.requireRecord(record, "CourseVersion");
  }

  createCourseVersion(actor: ActorContext, dto: CreateCourseVersionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourse(dto.courseId, tx);
      await this.ensureCurriculumVersion(dto.curriculumVersionId, tx);
      const record = await tx.courseVersion.create({ data: dto, select: courseVersionSelect });
      await this.audit.record(actor, this.auditInput("created", "CourseVersion", record.id), tx);
      return record;
    });
  }

  updateCourseVersion(actor: ActorContext, id: string, dto: UpdateCourseVersionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(id, tx);
      const record = await tx.courseVersion.update({ where: { id }, data: dto, select: courseVersionSelect });
      await this.audit.record(actor, this.auditInput("updated", "CourseVersion", record.id), tx);
      return record;
    });
  }

  archiveCourseVersion(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(id, tx);
      const record = await tx.courseVersion.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: courseVersionSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CourseVersion", record.id), tx);
      return record;
    });
  }

  listClos(courseVersionId?: string) {
    return this.prisma.cLO.findMany({
      where: courseVersionId ? { courseVersionId } : undefined,
      select: cloSelect,
      orderBy: [{ courseVersionId: "asc" }, { position: "asc" }]
    });
  }

  async getClo(id: string) {
    const record = await this.prisma.cLO.findUnique({ where: { id }, select: cloSelect });
    return this.requireRecord(record, "CLO");
  }

  createClo(actor: ActorContext, dto: CreateCloDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCourseVersion(dto.courseVersionId, tx);
      const record = await tx.cLO.create({ data: dto, select: cloSelect });
      await this.audit.record(actor, this.auditInput("created", "CLO", record.id), tx);
      return record;
    });
  }

  updateClo(actor: ActorContext, id: string, dto: UpdateCloDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureClo(id, tx);
      const record = await tx.cLO.update({ where: { id }, data: dto, select: cloSelect });
      await this.audit.record(actor, this.auditInput("updated", "CLO", record.id), tx);
      return record;
    });
  }

  archiveClo(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureClo(id, tx);
      const record = await tx.cLO.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: cloSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CLO", record.id), tx);
      return record;
    });
  }

  listCloPloMappings(cloId?: string, ploId?: string) {
    return this.prisma.cLOPLOMapping.findMany({
      where: {
        ...(cloId ? { cloId } : {}),
        ...(ploId ? { ploId } : {})
      },
      select: cloPloMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createCloPloMapping(actor: ActorContext, dto: CreateCloPloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertCloAndPloShareCurriculum(dto.cloId, dto.ploId, tx);
      const record = await tx.cLOPLOMapping.create({ data: dto, select: cloPloMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "CLOPLOMapping", record.id), tx);
      return record;
    });
  }

  updateCloPloMapping(actor: ActorContext, id: string, dto: UpdateCloPloMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCloPloMapping(id, tx);
      const record = await tx.cLOPLOMapping.update({ where: { id }, data: dto, select: cloPloMappingSelect });
      await this.audit.record(actor, this.auditInput("updated", "CLOPLOMapping", record.id), tx);
      return record;
    });
  }

  archiveCloPloMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCloPloMapping(id, tx);
      const record = await tx.cLOPLOMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: cloPloMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CLOPLOMapping", record.id), tx);
      return record;
    });
  }

  listCloPiMappings(cloId?: string, piId?: string) {
    return this.prisma.cLOPIMapping.findMany({
      where: {
        ...(cloId ? { cloId } : {}),
        ...(piId ? { piId } : {})
      },
      select: cloPiMappingSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  createCloPiMapping(actor: ActorContext, dto: CreateCloPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertCloAndPiShareCurriculum(dto.cloId, dto.piId, tx);
      const record = await tx.cLOPIMapping.create({ data: dto, select: cloPiMappingSelect });
      await this.audit.record(actor, this.auditInput("created", "CLOPIMapping", record.id), tx);
      return record;
    });
  }

  updateCloPiMapping(actor: ActorContext, id: string, dto: UpdateCloPiMappingDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCloPiMapping(id, tx);
      const record = await tx.cLOPIMapping.update({ where: { id }, data: dto, select: cloPiMappingSelect });
      await this.audit.record(actor, this.auditInput("updated", "CLOPIMapping", record.id), tx);
      return record;
    });
  }

  archiveCloPiMapping(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureCloPiMapping(id, tx);
      const record = await tx.cLOPIMapping.update({
        where: { id },
        data: { status: AcademicRecordStatus.ARCHIVED },
        select: cloPiMappingSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "CLOPIMapping", record.id), tx);
      return record;
    });
  }

  private requireRecord<T>(record: T | null, entityType: string): T {
    if (!record) {
      throw new NotFoundException(`${entityType} was not found.`);
    }
    return record;
  }

  private auditInput(action: string, entityType: string, entityId: string) {
    return {
      action: `${entityType}.${action}`,
      entityType,
      entityId
    };
  }

  private async ensureOrganization(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.organization.findUnique({ where: { id }, select: { id: true } }), "Organization");
  }

  private async ensureFaculty(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.faculty.findUnique({ where: { id }, select: { id: true } }), "Faculty");
  }

  private async ensureDepartment(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.department.findUnique({ where: { id }, select: { id: true } }), "Department");
  }

  private async ensureProgram(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.program.findUnique({ where: { id }, select: { id: true } }), "Program");
  }

  private async ensureCurriculumVersion(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.curriculumVersion.findUnique({ where: { id }, select: { id: true } }),
      "CurriculumVersion"
    );
  }

  private async ensurePlo(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.pLO.findUnique({ where: { id }, select: { id: true } }), "PLO");
  }

  private async ensurePi(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.pI.findUnique({ where: { id }, select: { id: true } }), "PI");
  }

  private async ensureCourse(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.course.findUnique({ where: { id }, select: { id: true } }), "Course");
  }

  private async ensureCourseVersion(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.courseVersion.findUnique({ where: { id }, select: { id: true } }),
      "CourseVersion"
    );
  }

  private async ensureClo(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(await tx.cLO.findUnique({ where: { id }, select: { id: true } }), "CLO");
  }

  private async ensureCloPloMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.cLOPLOMapping.findUnique({ where: { id }, select: { id: true } }),
      "CLOPLOMapping"
    );
  }

  private async ensureCloPiMapping(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.cLOPIMapping.findUnique({ where: { id }, select: { id: true } }),
      "CLOPIMapping"
    );
  }

  private async assertCloAndPloShareCurriculum(cloId: string, ploId: string, tx: Prisma.TransactionClient) {
    const clo = await tx.cLO.findUnique({
      where: { id: cloId },
      select: { status: true, courseVersion: { select: { curriculumVersionId: true } } }
    });
    const plo = await tx.pLO.findUnique({
      where: { id: ploId },
      select: { status: true, curriculumVersionId: true }
    });

    const existingClo = this.requireRecord(clo, "CLO");
    const existingPlo = this.requireRecord(plo, "PLO");
    this.assertActive(existingClo.status, "CLO");
    this.assertActive(existingPlo.status, "PLO");

    if (existingClo.courseVersion.curriculumVersionId !== existingPlo.curriculumVersionId) {
      throw new BadRequestException("CLO and PLO must belong to the same CurriculumVersion.");
    }
  }

  private async assertCloAndPiShareCurriculum(cloId: string, piId: string, tx: Prisma.TransactionClient) {
    const clo = await tx.cLO.findUnique({
      where: { id: cloId },
      select: { status: true, courseVersion: { select: { curriculumVersionId: true } } }
    });
    const pi = await tx.pI.findUnique({
      where: { id: piId },
      select: { status: true, plo: { select: { curriculumVersionId: true } } }
    });

    const existingClo = this.requireRecord(clo, "CLO");
    const existingPi = this.requireRecord(pi, "PI");
    this.assertActive(existingClo.status, "CLO");
    this.assertActive(existingPi.status, "PI");

    if (existingClo.courseVersion.curriculumVersionId !== existingPi.plo.curriculumVersionId) {
      throw new BadRequestException("CLO and PI must belong to the same CurriculumVersion.");
    }
  }

  private assertActive(status: AcademicRecordStatus, entityType: string) {
    if (status !== AcademicRecordStatus.ACTIVE) {
      throw new BadRequestException(`${entityType} must be active before it can be mapped.`);
    }
  }
}
