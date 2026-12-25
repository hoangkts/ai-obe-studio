import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { EvidenceController, EvidenceTagController } from "./evidence.controller";
import { EvidenceService } from "./evidence.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [EvidenceController, EvidenceTagController],
  providers: [EvidenceService],
  exports: [EvidenceService]
})
export class EvidenceModule {}
