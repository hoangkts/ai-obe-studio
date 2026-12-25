import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { AttainmentTargetType } from "@prisma/client";
import { ActorContext, ATTAINMENT_MANAGEMENT_ROLES, ATTAINMENT_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateAttainmentRuleDto,
  CreateAttainmentRunDto,
  OverrideAttainmentRecordDto,
  UpdateAttainmentRuleDto
} from "./attainment.dto";
import { AttainmentService } from "./attainment.service";

@Controller()
export class AttainmentController {
  constructor(@Inject(AttainmentService) private readonly attainment: AttainmentService) {}

  @Get("attainment-rules")
  @RequireRoles(...ATTAINMENT_READ_ROLES)
  listRules(@Query("courseVersionId") courseVersionId?: string, @Query("targetType") targetType?: AttainmentTargetType) {
    return this.attainment.listRules(courseVersionId, targetType);
  }

  @Post("attainment-rules")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  createRule(@CurrentActor() actor: ActorContext, @Body() dto: CreateAttainmentRuleDto) {
    return this.attainment.createRule(actor, dto);
  }

  @Patch("attainment-rules/:id")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  updateRule(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateAttainmentRuleDto) {
    return this.attainment.updateRule(actor, id, dto);
  }

  @Post("attainment-rules/:id/archive")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  archiveRule(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.attainment.archiveRule(actor, id);
  }

  @Get("attainment-runs")
  @RequireRoles(...ATTAINMENT_READ_ROLES)
  listRuns(@Query("courseVersionId") courseVersionId?: string, @Query("ruleId") ruleId?: string) {
    return this.attainment.listRuns(courseVersionId, ruleId);
  }

  @Post("attainment-runs")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  createRun(@CurrentActor() actor: ActorContext, @Body() dto: CreateAttainmentRunDto) {
    return this.attainment.createRun(actor, dto);
  }

  @Get("attainment-runs/:id")
  @RequireRoles(...ATTAINMENT_READ_ROLES)
  getRun(@Param("id") id: string) {
    return this.attainment.getRun(id);
  }

  @Get("attainment-records")
  @RequireRoles(...ATTAINMENT_READ_ROLES)
  listRecords(
    @Query("runId") runId?: string,
    @Query("courseVersionId") courseVersionId?: string,
    @Query("studentUserId") studentUserId?: string,
    @Query("targetType") targetType?: AttainmentTargetType,
    @Query("targetId") targetId?: string
  ) {
    return this.attainment.listRecords(runId, courseVersionId, studentUserId, targetType, targetId);
  }

  @Post("attainment-records/:id/override")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  overrideRecord(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: OverrideAttainmentRecordDto) {
    return this.attainment.overrideRecord(actor, id, dto);
  }

  @Post("attainment-records/:id/archive")
  @RequireRoles(...ATTAINMENT_MANAGEMENT_ROLES)
  archiveRecord(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.attainment.archiveRecord(actor, id);
  }
}
