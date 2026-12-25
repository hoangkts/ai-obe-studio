import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import {
  AttainmentFormulaType,
  AttainmentTargetType,
  EvidenceReviewStatus,
  EvidenceSourceType,
  OutcomeSnapshotType
} from "@prisma/client";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const qaUserId = "phase9-test-qa";
const studentUserId = "phase9-test-student";

const qaHeaders = {
  "x-aiobe-role": "QA_ADMIN",
  "x-aiobe-user-id": qaUserId,
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase9-test-program"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": studentUserId,
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase9-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  targetCode?: string;
  evidenceCount?: number;
  attainmentRecordCount?: number;
  cqiActionCount?: number;
  packageSnapshot?: {
    evidence?: { id: string; mappingSnapshot?: unknown; outcomeSnapshots?: unknown[] }[];
    cqiActions?: { id: string }[];
  };
  courseAttainment?: { targetType: string; recordCount: number; achievedRate: number }[];
  evidenceCoverage?: { code: string; coverageStatus: string; acceptedEvidenceCount: number }[];
  exportReadiness?: { acceptedEvidenceCount: number; cqiActionCount: number; gapCount: number };
};

type TestIds = {
  accreditationExport: string[];
  cqiAction: string[];
  evidence: string[];
  attainmentRecord: string[];
  attainmentRun: string[];
  attainmentRule: string[];
  cloPiMapping: string[];
  cloPloMapping: string[];
  clo: string[];
  courseVersion: string[];
  course: string[];
  pi: string[];
  plo: string[];
  curriculumVersion: string[];
  program: string[];
  department: string[];
  faculty: string[];
  organization: string[];
};

describe("Quality dashboard and accreditation export Phase 9", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    accreditationExport: [],
    cqiAction: [],
    evidence: [],
    attainmentRecord: [],
    attainmentRun: [],
    attainmentRule: [],
    cloPiMapping: [],
    cloPloMapping: [],
    clo: [],
    courseVersion: [],
    course: [],
    pi: [],
    plo: [],
    curriculumVersion: [],
    program: [],
    department: [],
    faculty: [],
    organization: []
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

  it("summarizes attainment, tracks CQI actions, exports evidence packages, and blocks students", async () => {
    const hierarchy = await createDashboardFixture(`P9${Date.now()}`);

    await request(app.getHttpServer())
      .get("/api/dashboards/quality")
      .query({ courseVersionId: hierarchy.courseVersion.id })
      .set(studentHeaders)
      .expect(403);

    const dashboard = await request(app.getHttpServer())
      .get("/api/dashboards/quality")
      .query({ courseVersionId: hierarchy.courseVersion.id })
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as CreatedRecord);

    expect(dashboard.courseAttainment?.find((item) => item.targetType === "CLO")?.recordCount).toBe(1);
    expect(dashboard.evidenceCoverage?.find((item) => item.code === "CLO1")?.coverageStatus).toBe("COVERED");
    expect(dashboard.exportReadiness?.acceptedEvidenceCount).toBe(1);
    expect(dashboard.exportReadiness?.gapCount).toBeGreaterThan(0);

    const cqiAction = await request(app.getHttpServer())
      .post("/api/cqi-actions")
      .set(qaHeaders)
      .send({
        attainmentRecordId: hierarchy.attainmentRecord.id,
        title: "Close CLO1 evidence interpretation gap",
        rootCause: "Students cite site observations but do not explain design consequences.",
        plannedAction: "Add a critique checkpoint for climate evidence interpretation.",
        ownerUserId: "phase9-test-program-chair",
        dueAt: "2026-06-30T00:00:00.000Z"
      })
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    ids.cqiAction.push(cqiAction.id);
    expect(cqiAction.targetCode).toBe("CLO1");
    expect(cqiAction.status).toBe("OPEN");

    const updatedCqiAction = await request(app.getHttpServer())
      .patch(`/api/cqi-actions/${cqiAction.id}`)
      .set(qaHeaders)
      .send({ status: "IN_PROGRESS" })
      .expect(200)
      .then((response) => response.body as CreatedRecord);
    expect(updatedCqiAction.status).toBe("IN_PROGRESS");

    const exportRecord = await request(app.getHttpServer())
      .post("/api/accreditation-exports")
      .set(qaHeaders)
      .send({
        title: "Architecture Studio Phase 9 package",
        courseVersionId: hierarchy.courseVersion.id,
        academicTerm: "2026-S1"
      })
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    ids.accreditationExport.push(exportRecord.id);

    expect(exportRecord.evidenceCount).toBe(1);
    expect(exportRecord.attainmentRecordCount).toBe(3);
    expect(exportRecord.cqiActionCount).toBe(1);
    expect(exportRecord.packageSnapshot?.evidence?.[0]?.mappingSnapshot).toBeTruthy();
    expect(exportRecord.packageSnapshot?.evidence?.[0]?.outcomeSnapshots?.length).toBe(3);
    expect(exportRecord.packageSnapshot?.cqiActions?.[0]?.id).toBe(cqiAction.id);

    await request(app.getHttpServer())
      .get("/api/dashboards/audit-logs")
      .query({ entityType: "AccreditationExportRecord", entityId: exportRecord.id })
      .set(qaHeaders)
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].action).toBe("AccreditationExportRecord.created");
      });
  });

  async function createDashboardFixture(prefix: string) {
    const organization = await prisma.organization.create({
      data: { code: `${prefix}-ORG`, name: "Phase 9 University" }
    });
    ids.organization.push(organization.id);
    const faculty = await prisma.faculty.create({
      data: { organizationId: organization.id, code: `${prefix}-FAC`, name: "Faculty of Architecture" }
    });
    ids.faculty.push(faculty.id);
    const department = await prisma.department.create({
      data: { facultyId: faculty.id, code: `${prefix}-DEP`, name: "Department of Architecture" }
    });
    ids.department.push(department.id);
    const program = await prisma.program.create({
      data: { departmentId: department.id, code: `${prefix}-BARCH`, name: "Bachelor of Architecture" }
    });
    ids.program.push(program.id);
    const curriculumVersion = await prisma.curriculumVersion.create({
      data: { programId: program.id, versionLabel: `${prefix}-2026`, academicYear: "2026" }
    });
    ids.curriculumVersion.push(curriculumVersion.id);
    const plo = await prisma.pLO.create({
      data: {
        curriculumVersionId: curriculumVersion.id,
        code: "PLO2",
        title: "Analyze natural, social, climate, and urban context.",
        position: 1
      }
    });
    ids.plo.push(plo.id);
    const pi = await prisma.pI.create({
      data: { ploId: plo.id, code: "PI2.1", title: "Collect and interpret site data.", position: 1 }
    });
    ids.pi.push(pi.id);
    const course = await prisma.course.create({
      data: { organizationId: organization.id, code: `${prefix}-STUDIO`, title: "Architecture Studio" }
    });
    ids.course.push(course.id);
    const courseVersion = await prisma.courseVersion.create({
      data: {
        courseId: course.id,
        curriculumVersionId: curriculumVersion.id,
        versionLabel: `${prefix}-SYL`,
        title: "Architecture Studio 2026"
      }
    });
    ids.courseVersion.push(courseVersion.id);
    const clo = await prisma.cLO.create({
      data: {
        courseVersionId: courseVersion.id,
        code: "CLO1",
        statement: "Analyze design brief, users, and site context.",
        position: 1
      }
    });
    ids.clo.push(clo.id);
    const cloPloMapping = await prisma.cLOPLOMapping.create({ data: { cloId: clo.id, ploId: plo.id, weight: 1 } });
    ids.cloPloMapping.push(cloPloMapping.id);
    const cloPiMapping = await prisma.cLOPIMapping.create({ data: { cloId: clo.id, piId: pi.id, weight: 1 } });
    ids.cloPiMapping.push(cloPiMapping.id);

    const attainmentRecord = await createAttainmentRecord(courseVersion.id, clo.id, "CLO1", clo.statement);
    await createAttainmentRecord(courseVersion.id, pi.id, "PI2.1", pi.title, AttainmentTargetType.PI, true);
    await createAttainmentRecord(courseVersion.id, plo.id, "PLO2", plo.title, AttainmentTargetType.PLO, true);

    const evidence = await prisma.evidence.create({
      data: {
        programId: program.id,
        courseId: course.id,
        courseVersionId: courseVersion.id,
        studentUserId,
        sourceType: EvidenceSourceType.SUBMISSION,
        title: "Accepted evidence package for quality dashboard",
        summary: "Evidence links climate observations to design decisions.",
        mappingSnapshot: {
          courseVersionId: courseVersion.id,
          sourceType: "SUBMISSION",
          preservedForAccreditation: true
        },
        reviewStatus: EvidenceReviewStatus.ACCEPTED,
        outcomeSnapshots: {
          create: [
            {
              outcomeType: OutcomeSnapshotType.CLO,
              outcomeId: clo.id,
              code: "CLO1",
              title: clo.statement,
              source: "phase9-fixture"
            },
            {
              outcomeType: OutcomeSnapshotType.PI,
              outcomeId: pi.id,
              code: "PI2.1",
              title: pi.title,
              parentOutcomeId: plo.id,
              parentOutcomeCode: "PLO2",
              source: "phase9-fixture"
            },
            {
              outcomeType: OutcomeSnapshotType.PLO,
              outcomeId: plo.id,
              code: "PLO2",
              title: plo.title,
              source: "phase9-fixture"
            }
          ]
        }
      }
    });
    ids.evidence.push(evidence.id);

    return { courseVersion, attainmentRecord };
  }

  async function createAttainmentRecord(
    courseVersionId: string,
    targetId: string,
    targetCode: string,
    targetTitle: string,
    targetType: AttainmentTargetType = AttainmentTargetType.CLO,
    achieved = false
  ) {
    const rule = await prisma.attainmentRule.create({
      data: {
        courseVersionId,
        targetType,
        formula: AttainmentFormulaType.WEIGHTED_AVERAGE,
        threshold: 70
      }
    });
    ids.attainmentRule.push(rule.id);
    const run = await prisma.attainmentCalculationRun.create({
      data: {
        courseVersionId,
        ruleId: rule.id,
        startedByUserId: qaUserId,
        completedAt: new Date()
      }
    });
    ids.attainmentRun.push(run.id);
    const record = await prisma.attainmentRecord.create({
      data: {
        runId: run.id,
        ruleId: rule.id,
        courseVersionId,
        studentUserId,
        targetType,
        targetId,
        targetCode,
        targetTitle,
        formula: rule.formula,
        rawScore: achieved ? 82 : 64,
        normalizedScore: achieved ? 82 : 64,
        achieved,
        evidenceCount: 1
      }
    });
    ids.attainmentRecord.push(record.id);
    return record;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorUserId: { in: [qaUserId, studentUserId] } },
          { entityId: { in: [...ids.accreditationExport, ...ids.cqiAction] } }
        ]
      }
    });
    await prisma.accreditationExportRecord.deleteMany({ where: { id: { in: ids.accreditationExport } } });
    await prisma.cQIAction.deleteMany({ where: { id: { in: ids.cqiAction } } });
    await prisma.evidenceOutcomeSnapshot.deleteMany({ where: { evidenceId: { in: ids.evidence } } });
    await prisma.evidence.deleteMany({ where: { id: { in: ids.evidence } } });
    await prisma.attainmentRecord.deleteMany({ where: { id: { in: ids.attainmentRecord } } });
    await prisma.attainmentCalculationRun.deleteMany({ where: { id: { in: ids.attainmentRun } } });
    await prisma.attainmentRule.deleteMany({ where: { id: { in: ids.attainmentRule } } });
    await prisma.cLOPIMapping.deleteMany({ where: { id: { in: ids.cloPiMapping } } });
    await prisma.cLOPLOMapping.deleteMany({ where: { id: { in: ids.cloPloMapping } } });
    await prisma.cLO.deleteMany({ where: { id: { in: ids.clo } } });
    await prisma.courseVersion.deleteMany({ where: { id: { in: ids.courseVersion } } });
    await prisma.course.deleteMany({ where: { id: { in: ids.course } } });
    await prisma.pI.deleteMany({ where: { id: { in: ids.pi } } });
    await prisma.pLO.deleteMany({ where: { id: { in: ids.plo } } });
    await prisma.curriculumVersion.deleteMany({ where: { id: { in: ids.curriculumVersion } } });
    await prisma.program.deleteMany({ where: { id: { in: ids.program } } });
    await prisma.department.deleteMany({ where: { id: { in: ids.department } } });
    await prisma.faculty.deleteMany({ where: { id: { in: ids.faculty } } });
    await prisma.organization.deleteMany({ where: { id: { in: ids.organization } } });
  }
});
