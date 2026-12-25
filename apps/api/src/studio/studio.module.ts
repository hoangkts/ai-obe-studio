import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { StudioController } from "./studio.controller";
import { StudioService } from "./studio.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [StudioController],
  providers: [StudioService]
})
export class StudioModule {}
