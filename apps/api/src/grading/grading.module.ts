import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { GradingController } from "./grading.controller";
import { GradingService } from "./grading.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [GradingController],
  providers: [GradingService]
})
export class GradingModule {}
