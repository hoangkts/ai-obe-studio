import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase8-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase8-test-program"
};

const teacherUserId = "phase8-test-teacher";
const studentUserId = "phase8-test-student";
const employerUserId = "phase8-test-employer";

function teacherHeaders(courseVersionId: string) {
  return {
    "x-aiobe-role": "TEACHER",
    "x-aiobe-user-id": teacherUserId,
    "x-aiobe-scope-type": "COURSE_VERSION",
    "x-aiobe-scope-id": courseVersionId
  };
}

function studentHeaders(courseVersionId: string) {
  return {
    "x-aiobe-role": "STUDENT",
    "x-aiobe-user-id": studentUserId,
    "x-aiobe-scope-type": "COURSE_VERSION",
    "x-aiobe-scope-id": courseVersionId
  };
}

const employerHeaders = {
  "x-aiobe-role": "EMPLOYER",
  "x-aiobe-user-id": employerUserId,
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase8-test-program"
};

type CreatedRecord = {
  id: string;
  status?: string;
  reviewStatus?: string;
  visibility?: string;
  publishedAt?: string | null;
  publicationConsentAt?: string | null;
  evidenceSnapshot?: { evidenceId?: string; reviewStatus?: string; outcomeSnapshots?: unknown[] };
  visibilityPolicy?: { id?: string; visibility?: string; studentConsentedAt?: string | null };
  projects?: { id: string; evidenceLinks: CreatedRecord[] }[];
};

type TestIds = {
  portfolioPublication: string[];
  portfolioVisibilityPolicy: string[];
  portfolioEvidenceLink: string[];
  portfolioProject: string[];
  portfolio: string[];
  evidence: string[];
  submission: string[];
  challengePiMapping: string[];
  challengeCloMapping: string[];
  challenge: string[];
  mission: string[];
  studioProject: string[];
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

describe("Portfolio Phase 8", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    portfolioPublication: [],
    portfolioVisibilityPolicy: [],
    portfolioEvidenceLink: [],
    portfolioProject: [],
    portfolio: [],
    evidence: [],
    submission: [],
    challengePiMapping: [],
    challengeCloMapping: [],
    challenge: [],
    mission: [],
    studioProject: [],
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

  it("lets a student build and publish a portfolio from accepted evidence only", async () => {
    const prefix = `P8${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);
    const teacher = teacherHeaders(hierarchy.courseVersion.id);
    const student = studentHeaders(hierarchy.courseVersion.id);
    const submission = await createStudioSubmission(hierarchy, teacher, student);

    const pendingEvidence = await post<CreatedRecord>(
      "/api/evidence",
      {
        sourceType: "SUBMISSION",
        submissionId: submission.id,
        title: "Pending portfolio evidence"
      },
      teacher
    );
    ids.evidence.push(pendingEvidence.id);

    const portfolio = await post<CreatedRecord>(
      "/api/portfolios",
      {
        programId: hierarchy.program.id,
        title: "Studio portfolio",
        professionalSummary: "Evidence-backed design portfolio."
      },
      student
    );
    ids.portfolio.push(portfolio.id);
    ids.portfolioVisibilityPolicy.push(portfolio.visibilityPolicy?.id ?? "");
    expect(portfolio.visibility).toBe("PRIVATE");
    expect(portfolio.publishedAt).toBeNull();

    await request(app.getHttpServer()).get(`/api/portfolios/${portfolio.id}`).set(employerHeaders).expect(403);

    const project = await post<CreatedRecord>(
      "/api/portfolio-projects",
      {
        portfolioId: portfolio.id,
        title: "Climate threshold project",
        description: "Professional portfolio project from studio evidence.",
        reflection: "The evidence helped connect climate data to a design decision.",
        position: 1
      },
      student
    );
    ids.portfolioProject.push(project.id);

    await request(app.getHttpServer())
      .post("/api/portfolio-evidence-links")
      .set(student)
      .send({
        portfolioProjectId: project.id,
        evidenceId: pendingEvidence.id,
        rationale: "Pending evidence should not enter portfolio."
      })
      .expect(400);

    const acceptedEvidence = await post<CreatedRecord>(
      `/api/evidence/${pendingEvidence.id}/review`,
      {
        reviewStatus: "ACCEPTED",
        reviewNote: "Validated for portfolio use."
      },
      teacher
    );
    expect(acceptedEvidence.reviewStatus).toBe("ACCEPTED");

    const link = await post<CreatedRecord>(
      "/api/portfolio-evidence-links",
      {
        portfolioProjectId: project.id,
        evidenceId: pendingEvidence.id,
        rationale: "Validated site evidence for professional portfolio.",
        position: 1
      },
      student
    );
    ids.portfolioEvidenceLink.push(link.id);
    expect(link.evidenceSnapshot?.evidenceId).toBe(pendingEvidence.id);
    expect(link.evidenceSnapshot?.reviewStatus).toBe("ACCEPTED");
    expect(link.evidenceSnapshot?.outcomeSnapshots?.length).toBeGreaterThan(0);

    await request(app.getHttpServer())
      .post(`/api/portfolios/${portfolio.id}/publish`)
      .set(student)
      .send({ visibility: "MENTOR_EMPLOYER" })
      .expect(400);

    const published = await post<CreatedRecord>(
      `/api/portfolios/${portfolio.id}/publish`,
      { visibility: "MENTOR_EMPLOYER", studentConsent: true },
      student
    );
    ids.portfolioPublication.push(...(await publicationIds(portfolio.id)));
    expect(published.visibility).toBe("MENTOR_EMPLOYER");
    expect(published.publishedAt).toBeTruthy();
    expect(published.publicationConsentAt).toBeTruthy();

    await request(app.getHttpServer())
      .get(`/api/published-portfolios/${portfolio.id}`)
      .set(employerHeaders)
      .expect(200)
      .then((response) => {
        const body = response.body as CreatedRecord;
        expect(body.projects?.[0]?.evidenceLinks).toHaveLength(1);
      });

    const auditCount = await prisma.auditLog.count({
      where: {
        actorUserId: studentUserId,
        action: "Portfolio.published",
        entityId: portfolio.id
      }
    });
    expect(auditCount).toBe(1);
  });

  async function createStudioSubmission(
    hierarchy: { courseVersion: CreatedRecord; clo: CreatedRecord; pi: CreatedRecord },
    teacher: Record<string, string>,
    student: Record<string, string>
  ) {
    const studioProject = await post<CreatedRecord>(
      "/api/studio-projects",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "SP1",
        title: "Phase 8 portfolio studio"
      },
      teacher
    );
    ids.studioProject.push(studioProject.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Build portfolio-ready evidence",
        position: 1
      },
      teacher
    );
    ids.mission.push(mission.id);

    const challenge = await post<CreatedRecord>(
      "/api/challenges",
      {
        missionId: mission.id,
        code: "C1",
        title: "Portfolio evidence challenge",
        kind: "DESIGN",
        position: 1
      },
      teacher
    );
    ids.challenge.push(challenge.id);

    const challengeCloMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/clo",
      { challengeId: challenge.id, cloId: hierarchy.clo.id, weight: 1 },
      teacher
    );
    ids.challengeCloMapping.push(challengeCloMapping.id);

    const challengePiMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/pi",
      { challengeId: challenge.id, piId: hierarchy.pi.id, weight: 1 },
      teacher
    );
    ids.challengePiMapping.push(challengePiMapping.id);

    const record = await post<CreatedRecord>(
      "/api/submissions",
      {
        courseVersionId: hierarchy.courseVersion.id,
        missionId: mission.id,
        challengeId: challenge.id,
        title: "Portfolio evidence draft",
        content: "Climate and circulation evidence are synthesized into a design decision."
      },
      student
    );
    ids.submission.push(record.id);
    return record;
  }

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 8 University" },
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

    return { program, courseVersion, plo, pi, clo };
  }

  async function post<T>(path: string, body: Record<string, unknown>, headers: Record<string, string>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(headers).send(body).expect(201);
    return response.body as T;
  }

  async function publicationIds(portfolioId: string) {
    const rows = await prisma.portfolioPublication.findMany({ where: { portfolioId }, select: { id: true } });
    return rows.map((row) => row.id);
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        actorUserId: {
          in: [teacherUserId, managerHeaders["x-aiobe-user-id"], studentUserId, employerUserId]
        }
      }
    });
    await prisma.portfolioPublication.deleteMany({
      where: { OR: [{ id: { in: ids.portfolioPublication } }, { portfolioId: { in: ids.portfolio } }] }
    });
    await prisma.portfolioVisibilityPolicy.deleteMany({
      where: { OR: [{ id: { in: ids.portfolioVisibilityPolicy } }, { portfolioId: { in: ids.portfolio } }] }
    });
    await prisma.portfolioEvidenceLink.deleteMany({
      where: { OR: [{ id: { in: ids.portfolioEvidenceLink } }, { portfolioProjectId: { in: ids.portfolioProject } }] }
    });
    await prisma.portfolioProject.deleteMany({ where: { id: { in: ids.portfolioProject } } });
    await prisma.portfolio.deleteMany({
      where: { OR: [{ id: { in: ids.portfolio } }, { studentUserId }] }
    });
    await prisma.evidenceOutcomeSnapshot.deleteMany({ where: { evidenceId: { in: ids.evidence } } });
    await prisma.evidence.deleteMany({ where: { id: { in: ids.evidence } } });
    await prisma.submission.deleteMany({ where: { id: { in: ids.submission } } });
    await prisma.challengePIMapping.deleteMany({ where: { id: { in: ids.challengePiMapping } } });
    await prisma.challengeCLOMapping.deleteMany({ where: { id: { in: ids.challengeCloMapping } } });
    await prisma.challenge.deleteMany({ where: { id: { in: ids.challenge } } });
    await prisma.mission.deleteMany({ where: { id: { in: ids.mission } } });
    await prisma.studioProject.deleteMany({ where: { id: { in: ids.studioProject } } });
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
