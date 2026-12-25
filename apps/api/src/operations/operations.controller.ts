import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import {
  ActorContext,
  OPERATIONS_MANAGEMENT_ROLES,
  OPERATIONS_READ_ROLES,
  PILOT_SUPPORT_MANAGEMENT_ROLES,
  PILOT_SUPPORT_ROLES
} from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  AuditRetentionPreviewQueryDto,
  CreateOperationalDrillDto,
  CreatePilotSupportRequestDto,
  OperationalDrillQueryDto,
  OperationWindowQueryDto,
  PilotSupportQueryDto,
  UpdateOperationalDrillDto,
  UpdatePilotSupportRequestDto
} from "./operations.dto";
import { OperationsService } from "./operations.service";

@Controller()
export class OperationsController {
  constructor(@Inject(OperationsService) private readonly operations: OperationsService) {}

  @Get("operations/readiness")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  getReadiness() {
    return this.operations.getReadiness();
  }

  @Get("operations/security-review")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  getSecurityReview() {
    return this.operations.getSecurityReview();
  }

  @Get("operations/privacy-review")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  getPrivacyReview() {
    return this.operations.getPrivacyReview();
  }

  @Get("operations/ai-usage-cost")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  getAIUsageCost(@Query() query: OperationWindowQueryDto) {
    return this.operations.getAIUsageCost(query);
  }

  @Get("operations/background-jobs")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  getBackgroundJobs() {
    return this.operations.getBackgroundJobs();
  }

  @Get("operations/audit-retention/preview")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  previewAuditRetention(@Query() query: AuditRetentionPreviewQueryDto) {
    return this.operations.previewAuditRetention(query);
  }

  @Get("operations/drills")
  @RequireRoles(...OPERATIONS_READ_ROLES)
  listDrills(@Query() query: OperationalDrillQueryDto) {
    return this.operations.listDrills(query);
  }

  @Post("operations/drills")
  @RequireRoles(...OPERATIONS_MANAGEMENT_ROLES)
  createDrill(@CurrentActor() actor: ActorContext, @Body() dto: CreateOperationalDrillDto) {
    return this.operations.createDrill(actor, dto);
  }

  @Patch("operations/drills/:id")
  @RequireRoles(...OPERATIONS_MANAGEMENT_ROLES)
  updateDrill(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateOperationalDrillDto) {
    return this.operations.updateDrill(actor, id, dto);
  }

  @Post("operations/drills/:id/archive")
  @RequireRoles(...OPERATIONS_MANAGEMENT_ROLES)
  archiveDrill(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.operations.archiveDrill(actor, id);
  }

  @Get("pilot-support-requests")
  @RequireRoles(...PILOT_SUPPORT_ROLES)
  listPilotSupport(@CurrentActor() actor: ActorContext, @Query() query: PilotSupportQueryDto) {
    return this.operations.listPilotSupport(actor, query);
  }

  @Post("pilot-support-requests")
  @RequireRoles(...PILOT_SUPPORT_ROLES)
  createPilotSupport(@CurrentActor() actor: ActorContext, @Body() dto: CreatePilotSupportRequestDto) {
    return this.operations.createPilotSupport(actor, dto);
  }

  @Patch("pilot-support-requests/:id")
  @RequireRoles(...PILOT_SUPPORT_MANAGEMENT_ROLES)
  updatePilotSupport(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdatePilotSupportRequestDto
  ) {
    return this.operations.updatePilotSupport(actor, id, dto);
  }

  @Post("pilot-support-requests/:id/archive")
  @RequireRoles(...PILOT_SUPPORT_MANAGEMENT_ROLES)
  archivePilotSupport(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.operations.archivePilotSupport(actor, id);
  }
}
