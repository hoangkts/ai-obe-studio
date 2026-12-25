import { Body, Controller, Inject, Post } from "@nestjs/common";
import { ActorContext, AI_ASSISTANT_ROLES, KNOWLEDGE_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import { AIRetrieveDto, AskAITutorDto, CreateAICritiqueDto, SuggestEvidenceTagsDto } from "./ai.dto";
import { AIService } from "./ai.service";

@Controller("ai")
export class AIController {
  constructor(@Inject(AIService) private readonly ai: AIService) {}

  @Post("critique")
  @RequireRoles(...AI_ASSISTANT_ROLES)
  createCritique(@CurrentActor() actor: ActorContext, @Body() dto: CreateAICritiqueDto) {
    return this.ai.createCritique(actor, dto);
  }

  @Post("tutor")
  @RequireRoles(...AI_ASSISTANT_ROLES)
  answerTutorQuestion(@CurrentActor() actor: ActorContext, @Body() dto: AskAITutorDto) {
    return this.ai.answerTutorQuestion(actor, dto);
  }

  @Post("retrieve")
  @RequireRoles(...KNOWLEDGE_READ_ROLES)
  retrieveContext(@CurrentActor() actor: ActorContext, @Body() dto: AIRetrieveDto) {
    return this.ai.retrieveContext(actor, dto);
  }

  @Post("evidence-tag-suggestions")
  @RequireRoles(...AI_ASSISTANT_ROLES)
  suggestEvidenceTags(@CurrentActor() actor: ActorContext, @Body() dto: SuggestEvidenceTagsDto) {
    return this.ai.suggestEvidenceTags(actor, dto);
  }
}
