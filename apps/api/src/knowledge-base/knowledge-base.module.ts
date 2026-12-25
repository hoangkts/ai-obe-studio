import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { EmbeddingService } from "./embedding.service";
import { KnowledgeBaseController } from "./knowledge-base.controller";
import { KnowledgeBaseService } from "./knowledge-base.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [KnowledgeBaseController],
  providers: [KnowledgeBaseService, EmbeddingService],
  exports: [KnowledgeBaseService, EmbeddingService]
})
export class KnowledgeBaseModule {}
