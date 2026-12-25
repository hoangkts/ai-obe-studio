import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import {
  ACCREDITATION_EXPORT_ROLES,
  ActorContext,
  CQI_MANAGEMENT_ROLES,
  DASHBOARD_READ_ROLES
} from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  AuditLogQueryDto,
  CQIActionQueryDto,
  CreateAccreditationExportDto,
  CreateCQIActionDto,
  DashboardFilterDto,
  UpdateCQIActionDto
} from "./dashboard.dto";
import { DashboardService } from "./dashboard.service";

@Controller()
export class DashboardController {
  constructor(@Inject(DashboardService) private readonly dashboard: DashboardService) {}

  @Get("dashboards/quality")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  getQualityDashboard(@Query() query: DashboardFilterDto) {
    return this.dashboard.getQualityDashboard(query);
  }

  @Get("dashboards/evidence-coverage")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  getEvidenceCoverage(@Query() query: DashboardFilterDto) {
    return this.dashboard.getEvidenceCoverage(query);
  }

  @Get("dashboards/audit-logs")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  listAuditLogs(@Query() query: AuditLogQueryDto) {
    return this.dashboard.listAuditLogs(query);
  }

  @Get("cqi-actions")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  listCqiActions(@Query() query: CQIActionQueryDto) {
    return this.dashboard.listCqiActions(query);
  }

  @Post("cqi-actions")
  @RequireRoles(...CQI_MANAGEMENT_ROLES)
  createCqiAction(@CurrentActor() actor: ActorContext, @Body() dto: CreateCQIActionDto) {
    return this.dashboard.createCqiAction(actor, dto);
  }

  @Patch("cqi-actions/:id")
  @RequireRoles(...CQI_MANAGEMENT_ROLES)
  updateCqiAction(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdateCQIActionDto) {
    return this.dashboard.updateCqiAction(actor, id, dto);
  }

  @Post("cqi-actions/:id/archive")
  @RequireRoles(...CQI_MANAGEMENT_ROLES)
  archiveCqiAction(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.dashboard.archiveCqiAction(actor, id);
  }

  @Get("accreditation-exports")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  listAccreditationExports(@Query() query: DashboardFilterDto) {
    return this.dashboard.listAccreditationExports(query);
  }

  @Post("accreditation-exports")
  @RequireRoles(...ACCREDITATION_EXPORT_ROLES)
  createAccreditationExport(@CurrentActor() actor: ActorContext, @Body() dto: CreateAccreditationExportDto) {
    return this.dashboard.createAccreditationExport(actor, dto);
  }

  @Get("accreditation-exports/:id")
  @RequireRoles(...DASHBOARD_READ_ROLES)
  getAccreditationExport(@Param("id") id: string) {
    return this.dashboard.getAccreditationExport(id);
  }

  @Post("accreditation-exports/:id/archive")
  @RequireRoles(...ACCREDITATION_EXPORT_ROLES)
  archiveAccreditationExport(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.dashboard.archiveAccreditationExport(actor, id);
  }
}
