import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { ChallengeController } from "./challenge.controller";
import { ChallengeService } from "./challenge.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [ChallengeController],
  providers: [ChallengeService]
})
export class ChallengeModule {}
