import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { AIModule } from "./ai/ai.module";
import { AssessmentModule } from "./assessment/assessment.module";
import { AttainmentModule } from "./attainment/attainment.module";
import { PolicyGuard } from "./authz/policy.guard";
import { ChallengeModule } from "./challenge/challenge.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { EvidenceModule } from "./evidence/evidence.module";
import { GradingModule } from "./grading/grading.module";
import { HealthModule } from "./health/health.module";
import { KnowledgeBaseModule } from "./knowledge-base/knowledge-base.module";
import { NotificationModule } from "./notification/notification.module";
import { ObeModule } from "./obe/obe.module";
import { OperationsModule } from "./operations/operations.module";
import { PortfolioModule } from "./portfolio/portfolio.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RubricModule } from "./rubric/rubric.module";
import { StudioModule } from "./studio/studio.module";
import { SubmissionModule } from "./submission/submission.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    PrismaModule,
    HealthModule,
    ObeModule,
    AssessmentModule,
    RubricModule,
    StudioModule,
    ChallengeModule,
    SubmissionModule,
    EvidenceModule,
    GradingModule,
    AttainmentModule,
    KnowledgeBaseModule,
    AIModule,
    PortfolioModule,
    DashboardModule,
    OperationsModule,
    NotificationModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: PolicyGuard
    }
  ]
})
export class AppModule {}
