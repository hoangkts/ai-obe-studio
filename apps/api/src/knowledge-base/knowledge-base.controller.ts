import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { ActorContext, KNOWLEDGE_AUTHOR_ROLES, KNOWLEDGE_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import {
  CreateKnowledgeChunkDto,
  CreateKnowledgeSourceDto,
  IngestKnowledgeSourceDto,
  RetrieveKnowledgeDto
} from "./knowledge-base.dto";
import { KnowledgeBaseService } from "./knowledge-base.service";

@Controller()
export class KnowledgeBaseController {
  constructor(@Inject(KnowledgeBaseService) private readonly knowledge: KnowledgeBaseService) {}

  @Get("knowledge-sources")
  @RequireRoles(...KNOWLEDGE_READ_ROLES)
  listSources(@CurrentActor() actor: ActorContext, @Query("courseVersionId") courseVersionId?: string) {
    return this.knowledge.listSources(actor, courseVersionId);
  }

  @Post("knowledge-sources")
  @RequireRoles(...KNOWLEDGE_AUTHOR_ROLES)
  createSource(@CurrentActor() actor: ActorContext, @Body() dto: CreateKnowledgeSourceDto) {
    return this.knowledge.createSource(actor, dto);
  }

  @Post("knowledge-sources/:id/archive")
  @RequireRoles(...KNOWLEDGE_AUTHOR_ROLES)
  archiveSource(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.knowledge.archiveSource(actor, id);
  }

  @Post("knowledge-sources/:id/ingest")
  @RequireRoles(...KNOWLEDGE_AUTHOR_ROLES)
  ingestSource(@CurrentActor() actor: ActorContext, @Param("id") id: string, @Body() dto: IngestKnowledgeSourceDto) {
    return this.knowledge.ingestSource(actor, id, dto);
  }

  @Get("knowledge-chunks")
  @RequireRoles(...KNOWLEDGE_READ_ROLES)
  listChunks(@CurrentActor() actor: ActorContext, @Query("knowledgeSourceId") knowledgeSourceId?: string) {
    return this.knowledge.listChunks(actor, knowledgeSourceId);
  }

  @Post("knowledge-chunks")
  @RequireRoles(...KNOWLEDGE_AUTHOR_ROLES)
  createChunk(@CurrentActor() actor: ActorContext, @Body() dto: CreateKnowledgeChunkDto) {
    return this.knowledge.createChunk(actor, dto);
  }

  @Post("knowledge/retrieve")
  @RequireRoles(...KNOWLEDGE_READ_ROLES)
  retrieve(@CurrentActor() actor: ActorContext, @Body() dto: RetrieveKnowledgeDto) {
    return this.knowledge.retrieve(actor, dto);
  }
}
