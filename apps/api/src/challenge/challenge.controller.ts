import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, STUDIO_AUTHOR_ROLES, STUDIO_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateChallengeCloMappingDto,
  CreateChallengeDto,
  CreateChallengePiMappingDto,
  CreateConundrumDto,
  UpdateChallengeCloMappingDto,
  UpdateChallengeDto,
  UpdateChallengePiMappingDto,
  UpdateConundrumDto
} from "./challenge.dto";
import { ChallengeService } from "./challenge.service";

@Controller()
export class ChallengeController {
  constructor(@Inject(ChallengeService) private readonly challenges: ChallengeService) {}

  @Get("challenges")
  @RequireRoles(...STUDIO_READ_ROLES)
  listChallenges(@Query("missionId") missionId?: string) {
    return this.challenges.listChallenges(missionId);
  }

  @Post("challenges")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createChallenge(@CurrentActor() actor: ActorContext, @Body() dto: CreateChallengeDto) {
    return this.challenges.createChallenge(actor, dto);
  }

  @Get("challenges/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getChallenge(@Param("id") id: string) {
    return this.challenges.getChallenge(id);
  }

  @Patch("challenges/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateChallenge(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateChallengeDto) {
    return this.challenges.updateChallenge(actor, id, dto);
  }

  @Post("challenges/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveChallenge(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.challenges.archiveChallenge(actor, id);
  }

  @Get("conundrums")
  @RequireRoles(...STUDIO_READ_ROLES)
  listConundrums(@Query("challengeId") challengeId?: string) {
    return this.challenges.listConundrums(challengeId);
  }

  @Post("conundrums")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createConundrum(@CurrentActor() actor: ActorContext, @Body() dto: CreateConundrumDto) {
    return this.challenges.createConundrum(actor, dto);
  }

  @Get("conundrums/:id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getConundrum(@Param("id") id: string) {
    return this.challenges.getConundrum(id);
  }

  @Patch("conundrums/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateConundrum(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateConundrumDto) {
    return this.challenges.updateConundrum(actor, id, dto);
  }

  @Post("conundrums/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveConundrum(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.challenges.archiveConundrum(actor, id);
  }

  @Get("challenge-mappings/clo")
  @RequireRoles(...STUDIO_READ_ROLES)
  listChallengeCloMappings(@Query("challengeId") challengeId?: string, @Query("cloId") cloId?: string) {
    return this.challenges.listChallengeCloMappings(challengeId, cloId);
  }

  @Post("challenge-mappings/clo")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createChallengeCloMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateChallengeCloMappingDto) {
    return this.challenges.createChallengeCloMapping(actor, dto);
  }

  @Patch("challenge-mappings/clo/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateChallengeCloMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateChallengeCloMappingDto
  ) {
    return this.challenges.updateChallengeCloMapping(actor, id, dto);
  }

  @Post("challenge-mappings/clo/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveChallengeCloMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.challenges.archiveChallengeCloMapping(actor, id);
  }

  @Get("challenge-mappings/pi")
  @RequireRoles(...STUDIO_READ_ROLES)
  listChallengePiMappings(@Query("challengeId") challengeId?: string, @Query("piId") piId?: string) {
    return this.challenges.listChallengePiMappings(challengeId, piId);
  }

  @Post("challenge-mappings/pi")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createChallengePiMapping(@CurrentActor() actor: ActorContext, @Body() dto: CreateChallengePiMappingDto) {
    return this.challenges.createChallengePiMapping(actor, dto);
  }

  @Patch("challenge-mappings/pi/:id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateChallengePiMapping(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateChallengePiMappingDto
  ) {
    return this.challenges.updateChallengePiMapping(actor, id, dto);
  }

  @Post("challenge-mappings/pi/:id/archive")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  archiveChallengePiMapping(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.challenges.archiveChallengePiMapping(actor, id);
  }
}
