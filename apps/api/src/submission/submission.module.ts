import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { SubmissionController } from "./submission.controller";
import { SubmissionService } from "./submission.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [SubmissionController],
  providers: [SubmissionService]
})
export class SubmissionModule {}
