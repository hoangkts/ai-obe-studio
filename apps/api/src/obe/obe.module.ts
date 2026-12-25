import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { ObeController } from "./obe.controller";
import { ObeRecordsController } from "./obe-records.controller";
import { ObeRecordsService } from "./obe-records.service";
import { ObeService } from "./obe.service";

@Module({
  imports: [AuditModule],
  controllers: [ObeController, ObeRecordsController],
  providers: [ObeService, ObeRecordsService],
  exports: [ObeService, ObeRecordsService]
})
export class ObeModule {}
