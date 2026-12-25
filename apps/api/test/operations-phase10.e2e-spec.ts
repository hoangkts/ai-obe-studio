import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const qaUserId = "phase10-test-qa";
const studentUserId = "phase10-test-student";
const otherStudentUserId = "phase10-test-other-student";

const qaHeaders = {
  "x-aiobe-role": "QA_ADMIN",
  "x-aiobe-user-id": qaUserId,
  "x-aiobe-scope-type": "ORGANIZATION",
  "x-aiobe-scope-id": "phase10-test-org"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": studentUserId,
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase10-test-course-version"
};

type OperationResponse = {
  summary?: { status: string; failed: number };
  checks?: { key: string; status: string; detail: string }[];
  requestCount?: number;
  byTaskAndModel?: { taskType: string; model: string; totalTokens: number }[];
  deletionAllowed?: boolean;
  candidateCount?: number;
  failureStates?: { knowledgeSources: { status: string; count: number }[] };
};

type CreatedRecord = {
  id: string;
  status?: string;
  reporterUserId?: string;
  ownerUserId?: string;
  resolvedAt?: string | null;
};

describe("Operations hardening Phase 10", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids = {
    auditLog: [] as string[],
    aiUsageLog: [] as string[],
    knowledgeSource: [] as string[],
    operationalDrillRecord: [] as string[],
    pilotSupportRequest: [] as string[]
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true
      })
    );
    await app.init();
    prisma = app.get(PrismaService);
    await prisma.$queryRaw`SELECT 1`;
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it("exposes operational readiness to admins, hides it from students, and avoids leaking secrets", async () => {
    await seedOperationalSignals();

    await request(app.getHttpServer()).get("/api/operations/readiness").set(studentHeaders).expect(403);

    const readiness = await request(app.getHttpServer())
      .get("/api/operations/readiness")
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as OperationResponse);
    expect(readiness.checks?.map((check) => check.key)).toContain("database");
    expect(["PASS", "WARN", "FAIL"]).toContain(readiness.summary?.status);

    const securityReview = await request(app.getHttpServer())
      .get("/api/operations/security-review")
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as OperationResponse);
    expect(securityReview.checks?.map((check) => check.key)).toContain("database-url");
    expect(JSON.stringify(securityReview)).not.toContain("postgresql://");
  });

  it("shows AI usage, background failure states, and preview-only audit retention", async () => {
    const aiUsage = await request(app.getHttpServer())
      .get("/api/operations/ai-usage-cost")
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as OperationResponse);
    expect(aiUsage.requestCount).toBeGreaterThan(0);
    expect(aiUsage.byTaskAndModel?.some((row) => row.taskType === "CRITIQUE" && row.totalTokens > 0)).toBe(true);

    const backgroundJobs = await request(app.getHttpServer())
      .get("/api/operations/background-jobs")
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as OperationResponse);
    expect(backgroundJobs.failureStates?.knowledgeSources.some((row) => row.status === "FAILED" && row.count > 0)).toBe(true);

    const retention = await request(app.getHttpServer())
      .get("/api/operations/audit-retention/preview")
      .query({ retentionDays: 30 })
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as OperationResponse);
    expect(retention.deletionAllowed).toBe(false);
    expect(retention.candidateCount).toBeGreaterThan(0);
  });

  it("records backup drill rehearsal and pilot support workflow with scoped visibility", async () => {
    const drill = await request(app.getHttpServer())
      .post("/api/operations/drills")
      .set(qaHeaders)
      .send({
        drillType: "BACKUP_RESTORE",
        status: "PASSED",
        title: "Phase 10 backup restore rehearsal",
        summary: "Validated backup and restore commands in the pilot runbook.",
        evidenceUri: "ops://phase10/backup-restore-rehearsal",
        startedAt: "2026-04-29T14:00:00.000Z",
        completedAt: "2026-04-29T14:10:00.000Z"
      })
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    ids.operationalDrillRecord.push(drill.id);
    expect(drill.status).toBe("PASSED");

    const studentRequest = await request(app.getHttpServer())
      .post("/api/pilot-support-requests")
      .set(studentHeaders)
      .send({
        title: "Cannot see my portfolio evidence",
        description: "The accepted evidence does not appear in the portfolio picker during pilot.",
        category: "portfolio",
        priority: "HIGH",
        entityType: "Portfolio",
        entityId: "phase10-portfolio"
      })
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    ids.pilotSupportRequest.push(studentRequest.id);
    expect(studentRequest.reporterUserId).toBe(studentUserId);

    const otherRequest = await prisma.pilotSupportRequest.create({
      data: {
        title: "Other student request",
        description: "Should not be visible to a different student.",
        category: "privacy",
        priority: "MEDIUM",
        reporterUserId: otherStudentUserId
      }
    });
    ids.pilotSupportRequest.push(otherRequest.id);

    await request(app.getHttpServer())
      .get("/api/pilot-support-requests")
      .set(studentHeaders)
      .expect(200)
      .expect(({ body }) => {
        const rows = body as CreatedRecord[];
        expect(rows.map((row) => row.id)).toContain(studentRequest.id);
        expect(rows.map((row) => row.id)).not.toContain(otherRequest.id);
      });

    await request(app.getHttpServer())
      .patch(`/api/pilot-support-requests/${studentRequest.id}`)
      .set(studentHeaders)
      .send({ status: "TRIAGED" })
      .expect(403);

    const triaged = await request(app.getHttpServer())
      .patch(`/api/pilot-support-requests/${studentRequest.id}`)
      .set(qaHeaders)
      .send({ status: "TRIAGED", ownerUserId: qaUserId })
      .expect(200)
      .then((response) => response.body as CreatedRecord);
    expect(triaged.status).toBe("TRIAGED");
    expect(triaged.ownerUserId).toBe(qaUserId);
  });

  async function seedOperationalSignals() {
    const existing = await prisma.aIUsageLog.findFirst({ where: { userId: qaUserId } });
    if (!existing) {
      const aiUsageLog = await prisma.aIUsageLog.create({
        data: {
          userId: qaUserId,
          taskType: "CRITIQUE",
          promptMetadata: { source: "phase10-test" },
          model: "local-ollama",
          inputTokens: 120,
          outputTokens: 80,
          outputType: "json"
        }
      });
      ids.aiUsageLog.push(aiUsageLog.id);
    }

    const failedSource = await prisma.knowledgeSource.create({
      data: {
        title: "Phase 10 failed ingestion source",
        uri: "kb://phase10/failed-ingestion",
        ingestionStatus: "FAILED",
        ingestionError: "Synthetic failure for operations visibility."
      }
    });
    ids.knowledgeSource.push(failedSource.id);

    const oldAudit = await prisma.auditLog.create({
      data: {
        actorUserId: qaUserId,
        action: "Phase10.oldAudit",
        entityType: "OperationalDrillRecord",
        entityId: "phase10-old-audit",
        createdAt: new Date("2024-01-01T00:00:00.000Z")
      }
    });
    ids.auditLog.push(oldAudit.id);
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { id: { in: ids.auditLog } },
          { actorUserId: { in: [qaUserId, studentUserId] } },
          { entityId: { in: [...ids.operationalDrillRecord, ...ids.pilotSupportRequest] } }
        ]
      }
    });
    await prisma.pilotSupportRequest.deleteMany({ where: { id: { in: ids.pilotSupportRequest } } });
    await prisma.operationalDrillRecord.deleteMany({ where: { id: { in: ids.operationalDrillRecord } } });
    await prisma.knowledgeSource.deleteMany({ where: { id: { in: ids.knowledgeSource } } });
    await prisma.aIUsageLog.deleteMany({ where: { id: { in: ids.aiUsageLog } } });
  }
});
