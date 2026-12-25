import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, ASSESSMENT_AUTHOR_ROLES, OBE_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateAssessmentCloMappingDto,
  CreateAssessmentDto,
  CreateAssessmentPiMappingDto,
  UpdateAssessmentCloMappingDto,
  UpdateAssessmentDto,
  UpdateAssessmentPiMappingDto
} from "./assessment.dto";
import { AssessmentService } from "./assessment.service";

@Controller()
export class AssessmentController {
  constructor(@Inject(AssessmentService) private readonly assessments: AssessmentService) {}

  @Get("assessments")
  @RequireRoles(...OBE_READ_ROLES)
  listAssessments(@Query("courseVersionId") courseVersionId?: string) {
    return this.assessments.listAssessments(courseVersionId);
  }

  @Post("assessments")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createAssessment(@CurrentActor() actor: ActorContext, @Body() dto: CreateAssessmentDto) {
    return this.assessments.createAssessment(actor, dto);
  }

  @Get("assessments/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getAssessment(@Param("id") id: string) {
    return this.assessments.getAssessment(id);
  }

  @Patch("assessments/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateAssessment(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateAssessmentDto) {
    return this.assessments.updateAssessment(actor, id, dto);
  }

  @Post("assessments/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveAssessment(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.assessments.archiveAssessment(actor, id);
  }

  @Get("assessment-mappings/clo")
  @RequireRoles(...OBE_READ_ROLES)
  listAssessmentCloMappings(@Query("assessmentId") assessmentId?: string, @Query("cloId") cloId?: string) {
    return this.assessments.listAssessmentCloMappings(assessmentId, cloId);
  }

  @Post("assessment-mappings/clo")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createAssessmentCloMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateAssessmentCloMappingDto) {
    return this.assessments.createAssessmentCloMapping(actor, dto);
  }

  @Patch("assessment-mappings/clo/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateAssessmentCloMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateAssessmentCloMappingDto
  ) {
    return this.assessments.updateAssessmentCloMapping(actor, id, dto);
  }

  @Post("assessment-mappings/clo/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveAssessmentCloMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.assessments.archiveAssessmentCloMapping(actor, id);
  }

  @Get("assessment-mappings/pi")
  @RequireRoles(...OBE_READ_ROLES)
  listAssessmentPiMappings(@Query("assessmentId") assessmentId?: string, @Query("piId") piId?: string) {
    return this.assessments.listAssessmentPiMappings(assessmentId, piId);
  }

  @Post("assessment-mappings/pi")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createAssessmentPiMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateAssessmentPiMappingDto) {
    return this.assessments.createAssessmentPiMapping(actor, dto);
  }

  @Patch("assessment-mappings/pi/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateAssessmentPiMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateAssessmentPiMappingDto
  ) {
    return this.assessments.updateAssessmentPiMapping(actor, id, dto);
  }

  @Post("assessment-mappings/pi/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveAssessmentPiMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.assessments.archiveAssessmentPiMapping(actor, id);
  }
}
