import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase5-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase5-test-program"
};

const teacherHeaders = {
  "x-aiobe-role": "TEACHER",
  "x-aiobe-user-id": "phase5-test-teacher",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase5-test-course-version"
};

const qaHeaders = {
  "x-aiobe-role": "QA_ADMIN",
  "x-aiobe-user-id": "phase5-test-qa",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase5-test-program"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": "phase5-test-student",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase5-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  publishedAt?: string | null;
  score?: string | number;
  rawScore?: string | number;
  normalizedScore?: string | number;
  achieved?: boolean;
  evidenceCount?: number;
  targetType?: string;
  targetId?: string;
  isManualOverride?: boolean;
  reviewedByUserId?: string | null;
  reviewedAt?: string | null;
};

type TestIds = {
  attainmentRecord: string[];
  attainmentRun: string[];
  attainmentRule: string[];
  evidence: string[];
  rubricScore: string[];
  submission: string[];
  challenge: string[];
  mission: string[];
  studioProject: string[];
  rubricCriterionPiMapping: string[];
  rubricCriterionCloMapping: string[];
  rubricLevel: string[];
  rubricCriterion: string[];
  rubric: string[];
  assessmentPiMapping: string[];
  assessmentCloMapping: string[];
  assessment: string[];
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

describe("Grading and Attainment Phase 5", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    attainmentRecord: [],
    attainmentRun: [],
    attainmentRule: [],
    evidence: [],
    rubricScore: [],
    submission: [],
    challenge: [],
    mission: [],
    studioProject: [],
    rubricCriterionPiMapping: [],
    rubricCriterionCloMapping: [],
    rubricLevel: [],
    rubricCriterion: [],
    rubric: [],
    assessmentPiMapping: [],
    assessmentCloMapping: [],
    assessment: [],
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

  it("grades with a published rubric, generates evidence, calculates attainment, and audits override", async () => {
    const prefix = `P5${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);

    const assessment = await post<CreatedRecord>(
      "/api/assessments",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "A1",
        title: "Rubric-scored evidence board",
        assessmentType: "STUDIO_REVIEW",
        outcomeContributing: true
      },
      teacherHeaders
    );
    ids.assessment.push(assessment.id);

    const assessmentCloMapping = await post<CreatedRecord>(
      "/api/assessment-mappings/clo",
      { assessmentId: assessment.id, cloId: hierarchy.clo.id, weight: 1 },
      teacherHeaders
    );
    ids.assessmentCloMapping.push(assessmentCloMapping.id);

    const assessmentPiMapping = await post<CreatedRecord>(
      "/api/assessment-mappings/pi",
      { assessmentId: assessment.id, piId: hierarchy.pi.id, weight: 1 },
      teacherHeaders
    );
    ids.assessmentPiMapping.push(assessmentPiMapping.id);

    const rubric = await post<CreatedRecord>(
      "/api/rubrics",
      {
        assessmentId: assessment.id,
        versionLabel: "v1",
        title: "Site evidence attainment rubric"
      },
      teacherHeaders
    );
    ids.rubric.push(rubric.id);

    const criterion = await post<CreatedRecord>(
      "/api/rubric-criteria",
      {
        rubricId: rubric.id,
        code: "RC1",
        title: "Evidence-backed site analysis",
        position: 1,
        maxScore: 4
      },
      teacherHeaders
    );
    ids.rubricCriterion.push(criterion.id);

    const level = await post<CreatedRecord>(
      "/api/rubric-levels",
      {
        criterionId: criterion.id,
        label: "Proficient",
        description: "Evidence is traceable and clearly supports the design claim.",
        score: 4,
        position: 1
      },
      teacherHeaders
    );
    ids.rubricLevel.push(level.id);

    const rubricCloMapping = await post<CreatedRecord>(
      "/api/rubric-criterion-mappings/clo",
      { criterionId: criterion.id, cloId: hierarchy.clo.id, weight: 1 },
      teacherHeaders
    );
    ids.rubricCriterionCloMapping.push(rubricCloMapping.id);

    const rubricPiMapping = await post<CreatedRecord>(
      "/api/rubric-criterion-mappings/pi",
      { criterionId: criterion.id, piId: hierarchy.pi.id, weight: 1 },
      teacherHeaders
    );
    ids.rubricCriterionPiMapping.push(rubricPiMapping.id);

    const publishedRubric = await request(app.getHttpServer())
      .post(`/api/rubrics/${rubric.id}/publish`)
      .set(teacherHeaders)
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    expect(publishedRubric.publishedAt).toEqual(expect.any(String));

    const studioProject = await post<CreatedRecord>(
      "/api/studio-projects",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "SP1",
        title: "Attainment-ready studio project"
      },
      teacherHeaders
    );
    ids.studioProject.push(studioProject.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Prepare assessed evidence",
        position: 1
      },
      teacherHeaders
    );
    ids.mission.push(mission.id);

    const challenge = await post<CreatedRecord>(
      "/api/challenges",
      {
        missionId: mission.id,
        code: "C1",
        title: "Submit site evidence board",
        kind: "DESIGN",
        position: 1
      },
      teacherHeaders
    );
    ids.challenge.push(challenge.id);

    const submission = await post<CreatedRecord>(
      "/api/submissions",
      {
        courseVersionId: hierarchy.courseVersion.id,
        missionId: mission.id,
        challengeId: challenge.id,
        title: "Site evidence board for grading",
        content: "Climate, circulation, and public-frontage evidence are traced to the design hypothesis."
      },
      studentHeaders
    );
    ids.submission.push(submission.id);

    await request(app.getHttpServer())
      .post("/api/rubric-scores")
      .set(studentHeaders)
      .send({
        submissionId: submission.id,
        rubricId: rubric.id,
        criterionId: criterion.id,
        score: 3.2
      })
      .expect(403);

    const rubricScore = await post<CreatedRecord>(
      "/api/rubric-scores",
      {
        submissionId: submission.id,
        rubricId: rubric.id,
        criterionId: criterion.id,
        score: 3.2,
        feedback: "Evidence is traceable to site conditions and design implications."
      },
      teacherHeaders
    );
    ids.rubricScore.push(rubricScore.id);
    expect(Number(rubricScore.score)).toBe(3.2);

    const generatedEvidence = await prisma.evidence.findFirst({
      where: { rubricScoreId: rubricScore.id, sourceType: "RUBRIC_SCORE" },
      include: { outcomeSnapshots: true }
    });
    expect(generatedEvidence).toBeTruthy();
    ids.evidence.push(generatedEvidence?.id ?? "");
    expect(generatedEvidence?.outcomeSnapshots.map((snapshot) => snapshot.outcomeType)).toEqual(
      expect.arrayContaining(["CLO", "PI", "PLO"])
    );

    const cloRecord = await createRuleRunAndExpect("CLO", hierarchy.courseVersion.id, hierarchy.clo.id);
    const piRecord = await createRuleRunAndExpect("PI", hierarchy.courseVersion.id, hierarchy.pi.id);
    const ploRecord = await createRuleRunAndExpect("PLO", hierarchy.courseVersion.id, hierarchy.plo.id);

    expect(cloRecord.targetType).toBe("CLO");
    expect(piRecord.targetType).toBe("PI");
    expect(ploRecord.targetType).toBe("PLO");

    await request(app.getHttpServer())
      .post(`/api/attainment-records/${cloRecord.id}/override`)
      .set(studentHeaders)
      .send({ normalizedScore: 75, achieved: true, overrideReason: "Trying to override without authority." })
      .expect(403);

    await request(app.getHttpServer())
      .post(`/api/attainment-records/${cloRecord.id}/override`)
      .set(qaHeaders)
      .send({ normalizedScore: 75, achieved: true, overrideReason: " " })
      .expect(400);

    const overridden = await request(app.getHttpServer())
      .post(`/api/attainment-records/${cloRecord.id}/override`)
      .set(qaHeaders)
      .send({
        normalizedScore: 75,
        achieved: true,
        overrideReason: "Reviewer adjusted the score after checking the rubric score evidence."
      })
      .expect(201)
      .then((response) => response.body as CreatedRecord);

    expect(Number(overridden.normalizedScore)).toBe(75);
    expect(overridden.isManualOverride).toBe(true);
    expect(overridden.reviewedByUserId).toBe(qaHeaders["x-aiobe-user-id"]);
    expect(overridden.reviewedAt).toEqual(expect.any(String));

    const auditActions = await prisma.auditLog.findMany({
      where: {
        actorUserId: { in: [teacherHeaders["x-aiobe-user-id"], qaHeaders["x-aiobe-user-id"]] },
        action: {
          in: [
            "RubricScore.created",
            "Evidence.created",
            "AttainmentCalculationRun.created",
            "AttainmentRecord.overridden"
          ]
        }
      },
      select: { action: true }
    });
    expect(auditActions.map((audit) => audit.action)).toEqual(
      expect.arrayContaining([
        "RubricScore.created",
        "Evidence.created",
        "AttainmentCalculationRun.created",
        "AttainmentRecord.overridden"
      ])
    );
  });

  async function createRuleRunAndExpect(
    targetType: "CLO" | "PI" | "PLO",
    courseVersionId: string,
    targetId: string
  ): Promise<CreatedRecord> {
    const rule = await post<CreatedRecord>(
      "/api/attainment-rules",
      {
        courseVersionId,
        targetType,
        formula: "WEIGHTED_AVERAGE",
        threshold: 70
      },
      qaHeaders
    );
    ids.attainmentRule.push(rule.id);

    const run = await post<CreatedRecord>("/api/attainment-runs", { ruleId: rule.id }, qaHeaders);
    ids.attainmentRun.push(run.id);

    const records = await request(app.getHttpServer())
      .get(`/api/attainment-records?runId=${run.id}&targetType=${targetType}&targetId=${targetId}`)
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as CreatedRecord[]);

    expect(records).toHaveLength(1);
    const record = records[0];
    if (!record) {
      throw new Error(`Expected one ${targetType} attainment record.`);
    }
    ids.attainmentRecord.push(record.id);
    expect(Number(record.rawScore)).toBe(80);
    expect(Number(record.normalizedScore)).toBe(80);
    expect(record.achieved).toBe(true);
    expect(record.evidenceCount).toBe(1);
    return record;
  }

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 5 University" },
      managerHeaders
    );
    ids.organization.push(organization.id);

    const faculty = await post<CreatedRecord>(
      "/api/obe/faculties",
      { organizationId: organization.id, code: `${prefix}-FAC`, name: "Faculty of Architecture" },
      managerHeaders
    );
    ids.faculty.push(faculty.id);

    const department = await post<CreatedRecord>(
      "/api/obe/departments",
      { facultyId: faculty.id, code: `${prefix}-DEP`, name: "Department of Architecture" },
      managerHeaders
    );
    ids.department.push(department.id);

    const program = await post<CreatedRecord>(
      "/api/obe/programs",
      { departmentId: department.id, code: `${prefix}-BARCH`, name: "Bachelor of Architecture" },
      managerHeaders
    );
    ids.program.push(program.id);

    const curriculumVersion = await post<CreatedRecord>(
      "/api/obe/curriculum-versions",
      { programId: program.id, versionLabel: `${prefix}-2026`, academicYear: "2026" },
      managerHeaders
    );
    ids.curriculumVersion.push(curriculumVersion.id);

    const plo = await post<CreatedRecord>(
      "/api/obe/plos",
      {
        curriculumVersionId: curriculumVersion.id,
        code: "PLO2",
        title: "Analyze natural, social, climate, and urban context.",
        position: 1
      },
      managerHeaders
    );
    ids.plo.push(plo.id);

    const pi = await post<CreatedRecord>(
      "/api/obe/pis",
      { ploId: plo.id, code: "PI2.1", title: "Collect and interpret site data.", position: 1 },
      managerHeaders
    );
    ids.pi.push(pi.id);

    const course = await post<CreatedRecord>(
      "/api/obe/courses",
      { organizationId: organization.id, code: `${prefix}-STUDIO`, title: "Architecture Studio" },
      managerHeaders
    );
    ids.course.push(course.id);

    const courseVersion = await post<CreatedRecord>(
      "/api/obe/course-versions",
      {
        courseId: course.id,
        curriculumVersionId: curriculumVersion.id,
        versionLabel: `${prefix}-SYL`,
        title: "Architecture Studio 2026"
      },
      managerHeaders
    );
    ids.courseVersion.push(courseVersion.id);

    const clo = await post<CreatedRecord>(
      "/api/obe/clos",
      {
        courseVersionId: courseVersion.id,
        code: "CLO1",
        statement: "Analyze design brief, users, and site context.",
        position: 1
      },
      managerHeaders
    );
    ids.clo.push(clo.id);

    const cloPloMapping = await post<CreatedRecord>(
      "/api/obe/mappings/clo-plo",
      { cloId: clo.id, ploId: plo.id, weight: 1 },
      managerHeaders
    );
    ids.cloPloMapping.push(cloPloMapping.id);

    const cloPiMapping = await post<CreatedRecord>(
      "/api/obe/mappings/clo-pi",
      { cloId: clo.id, piId: pi.id, weight: 1 },
      managerHeaders
    );
    ids.cloPiMapping.push(cloPiMapping.id);

    return { organization, program, course, courseVersion, plo, pi, clo };
  }

  async function post<T>(path: string, body: Record<string, unknown>, headers: Record<string, string>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(headers).send(body).expect(201);
    return response.body as T;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        actorUserId: {
          in: [
            teacherHeaders["x-aiobe-user-id"],
            managerHeaders["x-aiobe-user-id"],
            qaHeaders["x-aiobe-user-id"],
            studentHeaders["x-aiobe-user-id"]
          ]
        }
      }
    });
    await prisma.attainmentRecord.deleteMany({
      where: { OR: [{ id: { in: ids.attainmentRecord } }, { runId: { in: ids.attainmentRun } }] }
    });
    await prisma.attainmentCalculationRun.deleteMany({ where: { id: { in: ids.attainmentRun } } });
    await prisma.attainmentRule.deleteMany({ where: { id: { in: ids.attainmentRule } } });
    await prisma.evidenceOutcomeSnapshot.deleteMany({ where: { evidenceId: { in: ids.evidence } } });
    await prisma.evidence.deleteMany({ where: { id: { in: ids.evidence } } });
    await prisma.rubricScore.deleteMany({ where: { id: { in: ids.rubricScore } } });
    await prisma.submission.deleteMany({ where: { id: { in: ids.submission } } });
    await prisma.challenge.deleteMany({ where: { id: { in: ids.challenge } } });
    await prisma.mission.deleteMany({ where: { id: { in: ids.mission } } });
    await prisma.studioProject.deleteMany({ where: { id: { in: ids.studioProject } } });
    await prisma.rubricCriterionPIMapping.deleteMany({ where: { id: { in: ids.rubricCriterionPiMapping } } });
    await prisma.rubricCriterionCLOMapping.deleteMany({ where: { id: { in: ids.rubricCriterionCloMapping } } });
    await prisma.rubricLevel.deleteMany({ where: { id: { in: ids.rubricLevel } } });
    await prisma.rubricCriterion.deleteMany({ where: { id: { in: ids.rubricCriterion } } });
    await prisma.rubric.deleteMany({ where: { id: { in: ids.rubric } } });
    await prisma.assessmentPIMapping.deleteMany({ where: { id: { in: ids.assessmentPiMapping } } });
    await prisma.assessmentCLOMapping.deleteMany({ where: { id: { in: ids.assessmentCloMapping } } });
    await prisma.assessment.deleteMany({ where: { id: { in: ids.assessment } } });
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
