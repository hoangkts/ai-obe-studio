import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, ASSESSMENT_AUTHOR_ROLES, OBE_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateRubricCriterionCloMappingDto,
  CreateRubricCriterionDto,
  CreateRubricCriterionPiMappingDto,
  CreateRubricDto,
  CreateRubricLevelDto,
  UpdateRubricCriterionCloMappingDto,
  UpdateRubricCriterionDto,
  UpdateRubricCriterionPiMappingDto,
  UpdateRubricDto,
  UpdateRubricLevelDto
} from "./rubric.dto";
import { RubricService } from "./rubric.service";

@Controller()
export class RubricController {
  constructor(@Inject(RubricService) private readonly rubrics: RubricService) {}

  @Get("rubrics")
  @RequireRoles(...OBE_READ_ROLES)
  listRubrics(@Query("assessmentId") assessmentId?: string) {
    return this.rubrics.listRubrics(assessmentId);
  }

  @Post("rubrics")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createRubric(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricDto) {
    return this.rubrics.createRubric(actor, dto);
  }

  @Get("rubrics/:id")
  @RequireRoles(...OBE_READ_ROLES)
  getRubric(@Param("id") id: string) {
    return this.rubrics.getRubric(id);
  }

  @Patch("rubrics/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateRubric(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateRubricDto) {
    return this.rubrics.updateRubric(actor, id, dto);
  }

  @Post("rubrics/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveRubric(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.archiveRubric(actor, id);
  }

  @Post("rubrics/:id/publish")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  publishRubric(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.publishRubric(actor, id);
  }

  @Get("rubric-criteria")
  @RequireRoles(...OBE_READ_ROLES)
  listCriteria(@Query("rubricId") rubricId?: string) {
    return this.rubrics.listCriteria(rubricId);
  }

  @Post("rubric-criteria")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createCriterion(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricCriterionDto) {
    return this.rubrics.createCriterion(actor, dto);
  }

  @Patch("rubric-criteria/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateCriterion(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateRubricCriterionDto
  ) {
    return this.rubrics.updateCriterion(actor, id, dto);
  }

  @Post("rubric-criteria/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveCriterion(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.archiveCriterion(actor, id);
  }

  @Get("rubric-levels")
  @RequireRoles(...OBE_READ_ROLES)
  listLevels(@Query("criterionId") criterionId?: string) {
    return this.rubrics.listLevels(criterionId);
  }

  @Post("rubric-levels")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createLevel(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricLevelDto) {
    return this.rubrics.createLevel(actor, dto);
  }

  @Patch("rubric-levels/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateLevel(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateRubricLevelDto) {
    return this.rubrics.updateLevel(actor, id, dto);
  }

  @Post("rubric-levels/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveLevel(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.archiveLevel(actor, id);
  }

  @Get("rubric-criterion-mappings/clo")
  @RequireRoles(...OBE_READ_ROLES)
  listCriterionCloMappings(@Query("criterionId") criterionId?: string, @Query("cloId") cloId?: string) {
    return this.rubrics.listCriterionCloMappings(criterionId, cloId);
  }

  @Post("rubric-criterion-mappings/clo")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createCriterionCloMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricCriterionCloMappingDto) {
    return this.rubrics.createCriterionCloMapping(actor, dto);
  }

  @Patch("rubric-criterion-mappings/clo/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateCriterionCloMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateRubricCriterionCloMappingDto
  ) {
    return this.rubrics.updateCriterionCloMapping(actor, id, dto);
  }

  @Post("rubric-criterion-mappings/clo/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveCriterionCloMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.archiveCriterionCloMapping(actor, id);
  }

  @Get("rubric-criterion-mappings/pi")
  @RequireRoles(...OBE_READ_ROLES)
  listCriterionPiMappings(@Query("criterionId") criterionId?: string, @Query("piId") piId?: string) {
    return this.rubrics.listCriterionPiMappings(criterionId, piId);
  }

  @Post("rubric-criterion-mappings/pi")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  createCriterionPiMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricCriterionPiMappingDto) {
    return this.rubrics.createCriterionPiMapping(actor, dto);
  }

  @Patch("rubric-criterion-mappings/pi/:id")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  updateCriterionPiMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateRubricCriterionPiMappingDto
  ) {
    return this.rubrics.updateCriterionPiMapping(actor, id, dto);
  }

  @Post("rubric-criterion-mappings/pi/:id/archive")
  @RequireRoles(...ASSESSMENT_AUTHOR_ROLES)
  archiveCriterionPiMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.rubrics.archiveCriterionPiMapping(actor, id);
  }
}
