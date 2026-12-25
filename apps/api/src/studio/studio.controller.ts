import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, STUDIO_AUTHOR_ROLES, STUDIO_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateCritiqueSessionDto,
  CreateMissionDto,
  CreateStudioMilestoneDto,
  CreateStudioProjectCloMappingDto,
  CreateStudioProjectDto,
  CreateStudioProjectPiMappingDto,
  UpdateCritiqueSessionDto,
  UpdateMissionDto,
  UpdateStudioMilestoneDto,
  UpdateStudioProjectCloMappingDto,
  UpdateStudioProjectDto,
  UpdateStudioProjectPiMappingDto
} from "./studio.dto";
import { StudioService } from "./studio.service";

@Controller()
export class StudioController {
  constructor(@Inject(StudioService) private readonly studio: StudioService) {}

  @Get("studio-projects")
  @RequireRoles(...STUDIO_READ_ROLES)
  listStudioProjects(@Query("courseVersionId") courseVersionId?: string) {
    return this.studio.listStudioProjects(courseVersionId);
  }

  @Post("studio-projects")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createStudioProject(@CurrentActor() actor: ActorContext, @Body() dto: CreateStudioProjectDto) {
    return this.studio.createStudioProject(actor, dto);
  }

  @Get("studio-projects/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getStudioProject(@Param("id") id: string) {
    return this.studio.getStudioProject(id);
  }

  @Patch("studio-projects/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateStudioProject(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateStudioProjectDto
  ) {
    return this.studio.updateStudioProject(actor, id, dto);
  }

  @Post("studio-projects/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveStudioProject(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveStudioProject(actor, id);
  }

  @Get("studio-project-mappings/clo")
  @RequireRoles(...STUDIO_READ_ROLES)
  listStudioProjectCloMappings(@Query("studioProjectId") studioProjectId?: string, @Query("cloId") cloId?: string) {
    return this.studio.listStudioProjectCloMappings(studioProjectId, cloId);
  }

  @Post("studio-project-mappings/clo")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createStudioProjectCloMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateStudioProjectCloMappingDto) {
    return this.studio.createStudioProjectCloMapping(actor, dto);
  }

  @Patch("studio-project-mappings/clo/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateStudioProjectCloMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateStudioProjectCloMappingDto
  ) {
    return this.studio.updateStudioProjectCloMapping(actor, id, dto);
  }

  @Post("studio-project-mappings/clo/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveStudioProjectCloMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveStudioProjectCloMapping(actor, id);
  }

  @Get("studio-project-mappings/pi")
  @RequireRoles(...STUDIO_READ_ROLES)
  listStudioProjectPiMappings(@Query("studioProjectId") studioProjectId?: string, @Query("piId") piId?: string) {
    return this.studio.listStudioProjectPiMappings(studioProjectId, piId);
  }

  @Post("studio-project-mappings/pi")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createStudioProjectPiMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateStudioProjectPiMappingDto) {
    return this.studio.createStudioProjectPiMapping(actor, dto);
  }

  @Patch("studio-project-mappings/pi/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateStudioProjectPiMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateStudioProjectPiMappingDto
  ) {
    return this.studio.updateStudioProjectPiMapping(actor, id, dto);
  }

  @Post("studio-project-mappings/pi/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveStudioProjectPiMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveStudioProjectPiMapping(actor, id);
  }

  @Get("missions")
  @RequireRoles(...STUDIO_READ_ROLES)
  listMissions(@Query("studioProjectId") studioProjectId?: string) {
    return this.studio.listMissions(studioProjectId);
  }

  @Post("missions")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createMission(@CurrentActor() actor: ActorContext, @Body() dto: CreateMissionDto) {
    return this.studio.createMission(actor, dto);
  }

  @Get("missions/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getMission(@Param("id") id: string) {
    return this.studio.getMission(id);
  }

  @Patch("missions/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateMission(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateMissionDto) {
    return this.studio.updateMission(actor, id, dto);
  }

  @Post("missions/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveMission(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveMission(actor, id);
  }

  @Get("studio-milestones")
  @RequireRoles(...STUDIO_READ_ROLES)
  listMilestones(@Query("studioProjectId") studioProjectId?: string, @Query("missionId") missionId?: string) {
    return this.studio.listMilestones(studioProjectId, missionId);
  }

  @Post("studio-milestones")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createMilestone(@CurrentActor() actor: ActorContext, @Body() dto: CreateStudioMilestoneDto) {
    return this.studio.createMilestone(actor, dto);
  }

  @Patch("studio-milestones/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateMilestone(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateStudioMilestoneDto
  ) {
    return this.studio.updateMilestone(actor, id, dto);
  }

  @Post("studio-milestones/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveMilestone(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveMilestone(actor, id);
  }

  @Get("critique-sessions")
  @RequireRoles(...STUDIO_READ_ROLES)
  listCritiqueSessions(@Query("studioProjectId") studioProjectId?: string, @Query("missionId") missionId?: string) {
    return this.studio.listCritiqueSessions(studioProjectId, missionId);
  }

  @Post("critique-sessions")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createCritiqueSession(@CurrentActor() actor: ActorContext, @Body() dto: CreateCritiqueSessionDto) {
    return this.studio.createCritiqueSession(actor, dto);
  }

  @Get("critique-sessions/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getCritiqueSession(@Param("id") id: string) {
    return this.studio.getCritiqueSession(id);
  }

  @Patch("critique-sessions/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateCritiqueSession(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateCritiqueSessionDto
  ) {
    return this.studio.updateCritiqueSession(actor, id, dto);
  }

  @Post("critique-sessions/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveCritiqueSession(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.studio.archiveCritiqueSession(actor, id);
  }
}
