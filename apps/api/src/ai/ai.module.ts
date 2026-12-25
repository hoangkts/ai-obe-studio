import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { EvidenceModule } from "../evidence/evidence.module";
import { KnowledgeBaseModule } from "../knowledge-base/knowledge-base.module";
import { PrismaModule } from "../prisma/prisma.module";
import { AIController } from "./ai.controller";
import { AIService } from "./ai.service";

@Module({
  imports: [PrismaModule, AuditModule, EvidenceModule, KnowledgeBaseModule],
  controllers: [AIController],
  providers: [AIService]
})
export class AIModule {}
