import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { RubricController } from "./rubric.controller";
import { RubricService } from "./rubric.service";

@Module({
  imports: [AuditModule],
  controllers: [RubricController],
  providers: [RubricService],
  exports: [RubricService]
})
export class RubricModule {}
