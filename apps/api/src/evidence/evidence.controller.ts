import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { ActorContext, EVIDENCE_BANK_ROLES, EVIDENCE_READ_ROLES, EVIDENCE_REVIEW_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import { CreateEvidenceDto, EvidenceQueryDto, ReviewEvidenceDto, ReviewEvidenceTagSuggestionDto } from "./evidence.dto";
import { EvidenceService } from "./evidence.service";

@Controller("evidence")
export class EvidenceController {
  constructor(@Inject(EvidenceService) private readonly evidence: EvidenceService) {}

  @Get()
  @RequireRoles(...EVIDENCE_BANK_ROLES)
  listEvidence(@Query() query: EvidenceQueryDto) {
    return this.evidence.listEvidence(query);
  }

  @Post()
  @RequireRoles(...EVIDENCE_REVIEW_ROLES)
  createEvidence(@CurrentActor() actor: ActorContext, @Body() dto: CreateEvidenceDto) {
    return this.evidence.createEvidence(actor, dto);
  }

  @Get(":id")
  @RequireRoles(...EVIDENCE_READ_ROLES)
  getEvidence(@Param("id") id: string) {
    return this.evidence.getEvidence(id);
  }

  @Post(":id/review")
  @RequireRoles(...EVIDENCE_REVIEW_ROLES)
  reviewEvidence(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: ReviewEvidenceDto) {
    return this.evidence.reviewEvidence(actor, id, dto);
  }

  @Post(":id/archive")
  @RequireRoles(...EVIDENCE_REVIEW_ROLES)
  archiveEvidence(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.evidence.archiveEvidence(actor, id);
  }
}

@Controller()
export class EvidenceTagController {
  constructor(@Inject(EvidenceService) private readonly evidence: EvidenceService) {}

  @Get("evidence-tags")
  @RequireRoles(...EVIDENCE_READ_ROLES)
  listEvidenceTags(@Query("evidenceId") evidenceId?: string) {
    return this.evidence.listEvidenceTags(evidenceId);
  }

  @Get("evidence-tag-suggestions")
  @RequireRoles(...EVIDENCE_READ_ROLES)
  listEvidenceTagSuggestions(@Query("evidenceId") evidenceId?: string) {
    return this.evidence.listEvidenceTagSuggestions(evidenceId);
  }

  @Post("evidence-tag-suggestions/:id/approve")
  @RequireRoles(...EVIDENCE_REVIEW_ROLES)
  approveEvidenceTagSuggestion(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: ReviewEvidenceTagSuggestionDto
  ) {
    return this.evidence.approveEvidenceTagSuggestion(actor, id, dto);
  }

  @Post("evidence-tag-suggestions/:id/reject")
  @RequireRoles(...EVIDENCE_REVIEW_ROLES)
  rejectEvidenceTagSuggestion(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: ReviewEvidenceTagSuggestionDto
  ) {
    return this.evidence.rejectEvidenceTagSuggestion(actor, id, dto);
  }
}
