import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { ActorContext, GRADING_AUTHOR_ROLES, STUDIO_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import { CreateRubricScoreDto, UpdateRubricScoreDto } from "./grading.dto";
import { GradingService } from "./grading.service";

@Controller("rubric-scores")
export class GradingController {
  constructor(@Inject(GradingService) private readonly grading: GradingService) {}

  @Get()
  @RequireRoles(...STUDIO_READ_ROLES)
  listRubricScores(
    @Query("submissionId") submissionId?: string,
    @Query("rubricId") rubricId?: string,
    @Query("criterionId") criterionId?: string,
    @Query("scoredByUserId") scoredByUserId?: string
  ) {
    return this.grading.listRubricScores(submissionId, rubricId, criterionId, scoredByUserId);
  }

  @Post()
  @RequireRoles(...GRADING_AUTHOR_ROLES)
  createRubricScore(@CurrentActor() actor: ActorContext, @Body() dto: CreateRubricScoreDto) {
    return this.grading.createRubricScore(actor, dto);
  }

  @Get(":id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getRubricScore(@Param("id") id: string) {
    return this.grading.getRubricScore(id);
  }

  @Patch(":id")
  @RequireRoles(...GRADING_AUTHOR_ROLES)
  updateRubricScore(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateRubricScoreDto) {
    return this.grading.updateRubricScore(actor, id, dto);
  }

  @Post(":id/archive")
  @RequireRoles(...GRADING_AUTHOR_ROLES)
  archiveRubricScore(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.grading.archiveRubricScore(actor, id);
  }
}
