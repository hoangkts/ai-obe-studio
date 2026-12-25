import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase2-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase2-test-program"
};

const teacherHeaders = {
  "x-aiobe-role": "TEACHER",
  "x-aiobe-user-id": "phase2-test-teacher",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase2-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  publishedAt?: string | null;
};

type TestIds = {
  rubricCriterionPiMapping: string[];
  rubricCriterionCloMapping: string[];
  rubricLevel: string[];
  rubricCriterion: string[];
  rubric: string[];
  assessmentPiMapping: string[];
  assessmentCloMapping: string[];
  assessment: string[];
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

describe("Assessment and Rubric Phase 2", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    rubricCriterionPiMapping: [],
    rubricCriterionCloMapping: [],
    rubricLevel: [],
    rubricCriterion: [],
    rubric: [],
    assessmentPiMapping: [],
    assessmentCloMapping: [],
    assessment: [],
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

  it("requires an academic author role for assessment writes", async () => {
    await request(app.getHttpServer())
      .post("/api/assessments")
      .set("x-aiobe-role", "STUDENT")
      .send({
        courseVersionId: "missing-course-version",
        code: "A0",
        title: "Unauthorized Assessment",
        assessmentType: "ASSIGNMENT",
        outcomeContributing: true
      })
      .expect(403);
  });

  it("creates assessment/rubric mappings and preserves published rubric versions", async () => {
    const prefix = `P2${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);

    const assessment = await post<CreatedRecord>(
      "/api/assessments",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "A1",
        title: "Site analysis board review",
        description: "Studio assessment for site analysis evidence.",
        assessmentType: "STUDIO_REVIEW",
        outcomeContributing: true
      },
      teacherHeaders
    );
    ids.assessment.push(assessment.id);

    const rubric = await post<CreatedRecord>(
      "/api/rubrics",
      {
        assessmentId: assessment.id,
        versionLabel: "v1",
        title: "Site Analysis Rubric"
      },
      teacherHeaders
    );
    ids.rubric.push(rubric.id);

    const criterion = await post<CreatedRecord>(
      "/api/rubric-criteria",
      {
        rubricId: rubric.id,
        code: "RC1",
        title: "Context analysis quality",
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
        description: "Evidence uses relevant site data and translates it into design insight.",
        score: 4,
        position: 1
      },
      teacherHeaders
    );
    ids.rubricLevel.push(level.id);

    await request(app.getHttpServer()).post(`/api/rubrics/${rubric.id}/publish`).set(teacherHeaders).expect(400);

    const criterionMapping = await post<CreatedRecord>(
      "/api/rubric-criterion-mappings/clo",
      {
        criterionId: criterion.id,
        cloId: hierarchy.clo.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.rubricCriterionCloMapping.push(criterionMapping.id);

    await request(app.getHttpServer()).post(`/api/rubrics/${rubric.id}/publish`).set(teacherHeaders).expect(400);

    const assessmentMapping = await post<CreatedRecord>(
      "/api/assessment-mappings/clo",
      {
        assessmentId: assessment.id,
        cloId: hierarchy.clo.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.assessmentCloMapping.push(assessmentMapping.id);

    await request(app.getHttpServer())
      .post("/api/assessment-mappings/pi")
      .set(teacherHeaders)
      .send({ assessmentId: assessment.id, piId: hierarchy.otherPi.id })
      .expect(400);

    const published = await request(app.getHttpServer())
      .post(`/api/rubrics/${rubric.id}/publish`)
      .set(teacherHeaders)
      .expect(201)
      .then((response) => response.body as CreatedRecord);

    expect(published.publishedAt).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .patch(`/api/rubric-criteria/${criterion.id}`)
      .set(teacherHeaders)
      .send({ title: "Trying to mutate published rubric" })
      .expect(400);

    const auditCount = await prisma.auditLog.count({
      where: { actorUserId: { in: [teacherHeaders["x-aiobe-user-id"], managerHeaders["x-aiobe-user-id"]] } }
    });
    expect(auditCount).toBeGreaterThanOrEqual(19);
  });

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 2 University" },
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

    const otherCurriculumVersion = await post<CreatedRecord>(
      "/api/obe/curriculum-versions",
      { programId: program.id, versionLabel: `${prefix}-2027`, academicYear: "2027" },
      managerHeaders
    );
    ids.curriculumVersion.push(otherCurriculumVersion.id);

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

    const otherPlo = await post<CreatedRecord>(
      "/api/obe/plos",
      {
        curriculumVersionId: otherCurriculumVersion.id,
        code: "PLOX",
        title: "Other curriculum outcome.",
        position: 1
      },
      managerHeaders
    );
    ids.plo.push(otherPlo.id);

    const pi = await post<CreatedRecord>(
      "/api/obe/pis",
      { ploId: plo.id, code: "PI2.1", title: "Collect and interpret site data.", position: 1 },
      managerHeaders
    );
    ids.pi.push(pi.id);

    const otherPi = await post<CreatedRecord>(
      "/api/obe/pis",
      { ploId: otherPlo.id, code: "PIX", title: "Different curriculum indicator.", position: 1 },
      managerHeaders
    );
    ids.pi.push(otherPi.id);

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

    return { courseVersion, clo, otherPi };
  }

  async function post<T>(path: string, body: Record<string, unknown>, headers: Record<string, string>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(headers).send(body).expect(201);
    return response.body as T;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: { actorUserId: { in: [teacherHeaders["x-aiobe-user-id"], managerHeaders["x-aiobe-user-id"]] } }
    });
    await prisma.rubricCriterionPIMapping.deleteMany({ where: { id: { in: ids.rubricCriterionPiMapping } } });
    await prisma.rubricCriterionCLOMapping.deleteMany({ where: { id: { in: ids.rubricCriterionCloMapping } } });
    await prisma.rubricLevel.deleteMany({ where: { id: { in: ids.rubricLevel } } });
    await prisma.rubricCriterion.deleteMany({ where: { id: { in: ids.rubricCriterion } } });
    await prisma.rubric.deleteMany({ where: { id: { in: ids.rubric } } });
    await prisma.assessmentPIMapping.deleteMany({ where: { id: { in: ids.assessmentPiMapping } } });
    await prisma.assessmentCLOMapping.deleteMany({ where: { id: { in: ids.assessmentCloMapping } } });
    await prisma.assessment.deleteMany({ where: { id: { in: ids.assessment } } });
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
