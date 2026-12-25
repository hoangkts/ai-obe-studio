import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AssessmentController } from "./assessment.controller";
import { AssessmentService } from "./assessment.service";

@Module({
  imports: [AuditModule],
  controllers: [AssessmentController],
  providers: [AssessmentService],
  exports: [AssessmentService]
})
export class AssessmentModule {}
