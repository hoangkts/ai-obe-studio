import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import {
  ActorContext,
  PORTFOLIO_AUTHOR_ROLES,
  PORTFOLIO_POLICY_ROLES,
  PORTFOLIO_READ_ROLES
} from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreatePortfolioDto,
  CreatePortfolioEvidenceLinkDto,
  CreatePortfolioProjectDto,
  PortfolioQueryDto,
  PublishPortfolioDto,
  UpdatePortfolioDto,
  UpdatePortfolioProjectDto,
  UpdatePortfolioVisibilityPolicyDto
} from "./portfolio.dto";
import { PortfolioService } from "./portfolio.service";

@Controller()
export class PortfolioController {
  constructor(@Inject(PortfolioService) private readonly portfolio: PortfolioService) {}

  @Get("portfolios")
  @RequireRoles(...PORTFOLIO_READ_ROLES)
  listPortfolios(@CurrentActor() actor: ActorContext, @Query() query: PortfolioQueryDto) {
    return this.portfolio.listPortfolios(actor, query);
  }

  @Post("portfolios")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  createPortfolio(@CurrentActor() actor: ActorContext, @Body() dto: CreatePortfolioDto) {
    return this.portfolio.createPortfolio(actor, dto);
  }

  @Get("portfolios/:id")
  @RequireRoles(...PORTFOLIO_READ_ROLES)
  getPortfolio(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.portfolio.getPortfolio(actor, id);
  }

  @Patch("portfolios/:id")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  updatePortfolio(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdatePortfolioDto) {
    return this.portfolio.updatePortfolio(actor, id, dto);
  }

  @Post("portfolios/:id/archive")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  archivePortfolio(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.portfolio.archivePortfolio(actor, id);
  }

  @Post("portfolios/:id/visibility-policy")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES, ...PORTFOLIO_POLICY_ROLES)
  updateVisibilityPolicy(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdatePortfolioVisibilityPolicyDto
  ) {
    return this.portfolio.updateVisibilityPolicy(actor, id, dto);
  }

  @Post("portfolios/:id/publish")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES, ...PORTFOLIO_POLICY_ROLES)
  publishPortfolio(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: PublishPortfolioDto) {
    return this.portfolio.publishPortfolio(actor, id, dto);
  }

  @Get("published-portfolios/:id")
  @RequireRoles(...PORTFOLIO_READ_ROLES)
  getPublishedPortfolio(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.portfolio.getPublishedPortfolio(actor, id);
  }

  @Post("portfolio-projects")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  createProject(@CurrentActor() actor: ActorContext, @Body() dto: CreatePortfolioProjectDto) {
    return this.portfolio.createProject(actor, dto);
  }

  @Patch("portfolio-projects/:id")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  updateProject(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: UpdatePortfolioProjectDto) {
    return this.portfolio.updateProject(actor, id, dto);
  }

  @Post("portfolio-projects/:id/archive")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  archiveProject(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.portfolio.archiveProject(actor, id);
  }

  @Get("portfolio-evidence-links")
  @RequireRoles(...PORTFOLIO_READ_ROLES)
  listEvidenceLinks(@CurrentActor() actor: ActorContext, @Query("portfolioProjectId") portfolioProjectId?: string) {
    return this.portfolio.listEvidenceLinks(actor, portfolioProjectId);
  }

  @Post("portfolio-evidence-links")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  createEvidenceLink(@CurrentActor() actor: ActorContext, @Body() dto: CreatePortfolioEvidenceLinkDto) {
    return this.portfolio.createEvidenceLink(actor, dto);
  }

  @Post("portfolio-evidence-links/:id/archive")
  @RequireRoles(...PORTFOLIO_AUTHOR_ROLES)
  archiveEvidenceLink(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.portfolio.archiveEvidenceLink(actor, id);
  }
}
