import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, OBE_MANAGEMENT_ROLES, OBE_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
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
import { ObeRecordsService } from "./obe-records.service";

@Controller("obe")
export class ObeRecordsController {
  constructor(@Inject(ObeRecordsService) private readonly records: ObeRecordsService) {}

  @Get("organizations")
  @RequireRoles(...OBE_READ_ROLES)
  listOrganizations() {
    return this.records.listOrganizations();
  }

  @Post("organizations")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createOrganization(@CurrentActor() actor: ActorContext, @Body() dto: CreateOrganizationDto) {
    return this.records.createOrganization(actor, dto);
  }

  @Get("organizations/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getOrganization(@Param("id") id: string) {
    return this.records.getOrganization(id);
  }

  @Patch("organizations/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateOrganization(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateOrganizationDto
  ) {
    return this.records.updateOrganization(actor, id, dto);
  }

  @Post("organizations/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveOrganization(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveOrganization(actor, id);
  }

  @Get("faculties")
  @RequireRoles(...OBE_READ_ROLES)
  listFaculties(@Query("organizationId") organizationId?: string) {
    return this.records.listFaculties(organizationId);
  }

  @Post("faculties")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createFaculty(@CurrentActor() actor: ActorContext, @Body() dto: CreateFacultyDto) {
    return this.records.createFaculty(actor, dto);
  }

  @Get("faculties/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getFaculty(@Param("id") id: string) {
    return this.records.getFaculty(id);
  }

  @Patch("faculties/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateFaculty(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateFacultyDto) {
    return this.records.updateFaculty(actor, id, dto);
  }

  @Post("faculties/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveFaculty(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveFaculty(actor, id);
  }

  @Get("departments")
  @RequireRoles(...OBE_READ_ROLES)
  listDepartments(@Query("facultyId") facultyId?: string) {
    return this.records.listDepartments(facultyId);
  }

  @Post("departments")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createDepartment(@CurrentActor() actor: ActorContext, @Body() dto: CreateDepartmentDto) {
    return this.records.createDepartment(actor, dto);
  }

  @Get("departments/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getDepartment(@Param("id") id: string) {
    return this.records.getDepartment(id);
  }

  @Patch("departments/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateDepartment(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateDepartmentDto) {
    return this.records.updateDepartment(actor, id, dto);
  }

  @Post("departments/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveDepartment(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveDepartment(actor, id);
  }

  @Get("programs")
  @RequireRoles(...OBE_READ_ROLES)
  listPrograms(@Query("departmentId") departmentId?: string) {
    return this.records.listPrograms(departmentId);
  }

  @Post("programs")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createProgram(@CurrentActor() actor: ActorContext, @Body() dto: CreateProgramDto) {
    return this.records.createProgram(actor, dto);
  }

  @Get("programs/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getProgram(@Param("id") id: string) {
    return this.records.getProgram(id);
  }

  @Patch("programs/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateProgram(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateProgramDto) {
    return this.records.updateProgram(actor, id, dto);
  }

  @Post("programs/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveProgram(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveProgram(actor, id);
  }

  @Get("curriculum-versions")
  @RequireRoles(...OBE_READ_ROLES)
  listCurriculumVersions(@Query("programId") programId?: string) {
    return this.records.listCurriculumVersions(programId);
  }

  @Post("curriculum-versions")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createCurriculumVersion(@CurrentActor() actor: ActorContext, @Body() dto: CreateCurriculumVersionDto) {
    return this.records.createCurriculumVersion(actor, dto);
  }

  @Get("curriculum-versions/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getCurriculumVersion(@Param("id") id: string) {
    return this.records.getCurriculumVersion(id);
  }

  @Patch("curriculum-versions/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateCurriculumVersion(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateCurriculumVersionDto
  ) {
    return this.records.updateCurriculumVersion(actor, id, dto);
  }

  @Post("curriculum-versions/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveCurriculumVersion(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveCurriculumVersion(actor, id);
  }

  @Get("plos")
  @RequireRoles(...OBE_READ_ROLES)
  listPlos(@Query("curriculumVersionId") curriculumVersionId?: string) {
    return this.records.listPlos(curriculumVersionId);
  }

  @Post("plos")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createPlo(@CurrentActor() actor: ActorContext, @Body() dto: CreatePloDto) {
    return this.records.createPlo(actor, dto);
  }

  @Get("plos/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getPlo(@Param("id") id: string) {
    return this.records.getPlo(id);
  }

  @Patch("plos/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updatePlo(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdatePloDto) {
    return this.records.updatePlo(actor, id, dto);
  }

  @Post("plos/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archivePlo(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archivePlo(actor, id);
  }

  @Get("pis")
  @RequireRoles(...OBE_READ_ROLES)
  listPis(@Query("ploId") ploId?: string) {
    return this.records.listPis(ploId);
  }

  @Post("pis")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createPi(@CurrentActor() actor: ActorContext, @Body() dto: CreatePiDto) {
    return this.records.createPi(actor, dto);
  }

  @Get("pis/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getPi(@Param("id") id: string) {
    return this.records.getPi(id);
  }

  @Patch("pis/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updatePi(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdatePiDto) {
    return this.records.updatePi(actor, id, dto);
  }

  @Post("pis/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archivePi(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archivePi(actor, id);
  }

  @Get("courses")
  @RequireRoles(...OBE_READ_ROLES)
  listCourses(@Query("organizationId") organizationId?: string) {
    return this.records.listCourses(organizationId);
  }

  @Post("courses")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createCourse(@CurrentActor() actor: ActorContext, @Body() dto: CreateCourseDto) {
    return this.records.createCourse(actor, dto);
  }

  @Get("courses/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getCourse(@Param("id") id: string) {
    return this.records.getCourse(id);
  }

  @Patch("courses/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateCourse(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateCourseDto) {
    return this.records.updateCourse(actor, id, dto);
  }

  @Post("courses/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveCourse(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveCourse(actor, id);
  }

  @Get("course-versions")
  @RequireRoles(...OBE_READ_ROLES)
  listCourseVersions(@Query("curriculumVersionId") curriculumVersionId?: string, @Query("courseId") courseId?: string) {
    return this.records.listCourseVersions(curriculumVersionId, courseId);
  }

  @Post("course-versions")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createCourseVersion(@CurrentActor() actor: ActorContext, @Body() dto: CreateCourseVersionDto) {
    return this.records.createCourseVersion(actor, dto);
  }

  @Get("course-versions/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getCourseVersion(@Param("id") id: string) {
    return this.records.getCourseVersion(id);
  }

  @Patch("course-versions/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateCourseVersion(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateCourseVersionDto
  ) {
    return this.records.updateCourseVersion(actor, id, dto);
  }

  @Post("course-versions/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveCourseVersion(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveCourseVersion(actor, id);
  }

  @Get("clos")
  @RequireRoles(...OBE_READ_ROLES)
  listClos(@Query("courseVersionId") courseVersionId?: string) {
    return this.records.listClos(courseVersionId);
  }

  @Post("clos")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createClo(@CurrentActor() actor: ActorContext, @Body() dto: CreateCloDto) {
    return this.records.createClo(actor, dto);
  }

  @Get("clos/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getClo(@Param("id") id: string) {
    return this.records.getClo(id);
  }

  @Patch("clos/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateClo(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateCloDto) {
    return this.records.updateClo(actor, id, dto);
  }

  @Post("clos/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveClo(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveClo(actor, id);
  }

  @Get("mappings/clo-plo")
  @RequireRoles(...OBE_READ_ROLES)
  listCloPloMappings(@Query("cloId") cloId?: string, @Query("ploId") ploId?: string) {
    return this.records.listCloPloMappings(cloId, ploId);
  }

  @Post("mappings/clo-plo")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createCloPloMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateCloPloMappingDto) {
    return this.records.createCloPloMapping(actor, dto);
  }

  @Patch("mappings/clo-plo/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateCloPloMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateCloPloMappingDto
  ) {
    return this.records.updateCloPloMapping(actor, id, dto);
  }

  @Post("mappings/clo-plo/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveCloPloMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveCloPloMapping(actor, id);
  }

  @Get("mappings/clo-pi")
  @RequireRoles(...OBE_READ_ROLES)
  listCloPiMappings(@Query("cloId") cloId?: string, @Query("piId") piId?: string) {
    return this.records.listCloPiMappings(cloId, piId);
  }

  @Post("mappings/clo-pi")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  createCloPiMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateCloPiMappingDto) {
    return this.records.createCloPiMapping(actor, dto);
  }

  @Patch("mappings/clo-pi/:id")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  updateCloPiMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateCloPiMappingDto
  ) {
    return this.records.updateCloPiMapping(actor, id, dto);
  }

  @Post("mappings/clo-pi/:id/archive")
  @RequireRoles(...OBE_MANAGEMENT_ROLES)
  archiveCloPiMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.records.archiveCloPiMapping(actor, id);
  }
}
