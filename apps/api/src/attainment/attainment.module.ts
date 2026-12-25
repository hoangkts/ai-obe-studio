import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { AttainmentController } from "./attainment.controller";
import { AttainmentService } from "./attainment.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [AttainmentController],
  providers: [AttainmentService]
})
export class AttainmentModule {}
