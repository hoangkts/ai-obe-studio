import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase6-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase6-test-program"
};

const teacherHeaders = {
  "x-aiobe-role": "TEACHER",
  "x-aiobe-user-id": "phase6-test-teacher",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase6-test-course-version"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": "phase6-test-student",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase6-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  advisoryNotice?: string;
  structuredResponse?: {
    advisoryNotice?: string;
    strengths?: string[];
    risks?: string[];
    suggestedNextSteps?: string[];
  };
  evidenceId?: string;
  usageLogId?: string;
  citations?: unknown[];
  noReliableSource?: boolean;
  usageType?: string;
};

type TestIds = {
  aiUsageDeclaration: string[];
  evidence: string[];
  aiFeedback: string[];
  aiUsageLog: string[];
  knowledgeChunk: string[];
  knowledgeSource: string[];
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

describe("AI Critique and Tutor Phase 6", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    aiUsageDeclaration: [],
    evidence: [],
    aiFeedback: [],
    aiUsageLog: [],
    knowledgeChunk: [],
    knowledgeSource: [],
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

  it("keeps AI critique advisory, traceable, cited, and separate from official grading", async () => {
    const prefix = `P6${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);
    const studio = await createStudioSubmission(hierarchy);

    await request(app.getHttpServer())
      .post("/api/knowledge-sources")
      .set(studentHeaders)
      .send({ courseVersionId: hierarchy.courseVersion.id, title: "Unauthorized source" })
      .expect(403);

    const source = await post<CreatedRecord>(
      "/api/knowledge-sources",
      {
        courseVersionId: hierarchy.courseVersion.id,
        title: "Studio evidence guide",
        uri: "kb://studio/evidence-guide",
        description: "Course guidance for evidence-backed site analysis."
      },
      teacherHeaders
    );
    ids.knowledgeSource.push(source.id);

    const chunk = await post<CreatedRecord>(
      "/api/knowledge-chunks",
      {
        knowledgeSourceId: source.id,
        sectionLabel: "Evidence trace",
        content:
          "Site evidence should connect climate data, circulation observations, and design decisions to CLO1 and PI2.1."
      },
      teacherHeaders
    );
    ids.knowledgeChunk.push(chunk.id);

    await request(app.getHttpServer())
      .post("/api/ai/critique")
      .set(studentHeaders)
      .send({
        submissionId: studio.submission.id,
        prompt: "Please critique my evidence trace.",
        focus: "CLO1",
        officialScore: 100
      })
      .expect(400);

    const critique = await post<CreatedRecord>(
      "/api/ai/critique",
      {
        submissionId: studio.submission.id,
        prompt: "Please critique my evidence trace.",
        focus: "CLO1"
      },
      studentHeaders
    );
    ids.aiFeedback.push(critique.id);
    ids.evidence.push(critique.evidenceId ?? "");
    ids.aiUsageLog.push(critique.usageLogId ?? "");

    expect(critique.advisoryNotice).toContain("advisory");
    expect(critique.structuredResponse?.advisoryNotice).toContain("Teacher feedback and official grading");
    expect(critique.structuredResponse?.strengths?.length).toBeGreaterThan(0);
    expect(JSON.stringify(critique.structuredResponse)).not.toContain("officialScore");

    const generatedEvidence = await prisma.evidence.findUnique({
      where: { id: critique.evidenceId },
      include: { outcomeSnapshots: true }
    });
    expect(generatedEvidence?.sourceType).toBe("AI_FEEDBACK");
    expect(generatedEvidence?.aiFeedbackId).toBe(critique.id);
    expect(generatedEvidence?.outcomeSnapshots.map((snapshot) => snapshot.outcomeType)).toEqual(
      expect.arrayContaining(["CLO", "PI", "PLO"])
    );

    await request(app.getHttpServer())
      .post("/api/ai/tutor")
      .set(studentHeaders)
      .send({
        courseVersionId: hierarchy.courseVersion.id,
        submissionId: studio.submission.id,
        question: "How should site evidence connect climate data to design decisions?"
      })
      .expect(201)
      .then((response) => {
        const body = response.body as CreatedRecord;
        ids.aiUsageLog.push(body.usageLogId ?? "");
        expect(body.citations?.length).toBeGreaterThan(0);
        expect(body.noReliableSource).toBe(false);
      });

    await request(app.getHttpServer())
      .post("/api/ai/tutor")
      .set(studentHeaders)
      .send({
        courseVersionId: hierarchy.courseVersion.id,
        question: "What is the cafeteria menu tomorrow?"
      })
      .expect(201)
      .then((response) => {
        const body = response.body as CreatedRecord;
        ids.aiUsageLog.push(body.usageLogId ?? "");
        expect(body.noReliableSource).toBe(true);
      });

    const declaration = await post<CreatedRecord>(
      "/api/ai-usage-declarations",
      {
        submissionId: studio.submission.id,
        usageType: "CRITIQUE",
        description: "Used AI critique to identify weak evidence links before final revision."
      },
      studentHeaders
    );
    ids.aiUsageDeclaration.push(declaration.id);
    expect(declaration.usageType).toBe("CRITIQUE");

    const [teacherFeedbackCount, rubricScoreCount, usageLogCount] = await Promise.all([
      prisma.teacherFeedback.count({ where: { submissionId: studio.submission.id } }),
      prisma.rubricScore.count({ where: { submissionId: studio.submission.id } }),
      prisma.aIUsageLog.count({ where: { submissionId: studio.submission.id } })
    ]);
    expect(teacherFeedbackCount).toBe(0);
    expect(rubricScoreCount).toBe(0);
    expect(usageLogCount).toBeGreaterThanOrEqual(2);

    const auditActions = await prisma.auditLog.findMany({
      where: {
        actorUserId: { in: [teacherHeaders["x-aiobe-user-id"], studentHeaders["x-aiobe-user-id"]] },
        action: { in: ["AIFeedback.created", "AIUsageLog.created", "Evidence.created", "AIUsageDeclaration.created"] }
      },
      select: { action: true }
    });
    expect(auditActions.map((audit) => audit.action)).toEqual(
      expect.arrayContaining(["AIFeedback.created", "AIUsageLog.created", "Evidence.created", "AIUsageDeclaration.created"])
    );
  });

  async function createStudioSubmission(hierarchy: { courseVersion: CreatedRecord; clo: CreatedRecord; pi: CreatedRecord }) {
    const studioProject = await post<CreatedRecord>(
      "/api/studio-projects",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "SP1",
        title: "AI-supported studio project"
      },
      teacherHeaders
    );
    ids.studioProject.push(studioProject.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Prepare evidence for AI critique",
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
        title: "Draft evidence-backed design claim",
        kind: "DESIGN",
        position: 1
      },
      teacherHeaders
    );
    ids.challenge.push(challenge.id);

    const challengeCloMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/clo",
      { challengeId: challenge.id, cloId: hierarchy.clo.id, weight: 1 },
      teacherHeaders
    );
    ids.challengeCloMapping.push(challengeCloMapping.id);

    const challengePiMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/pi",
      { challengeId: challenge.id, piId: hierarchy.pi.id, weight: 1 },
      teacherHeaders
    );
    ids.challengePiMapping.push(challengePiMapping.id);

    const submission = await post<CreatedRecord>(
      "/api/submissions",
      {
        courseVersionId: hierarchy.courseVersion.id,
        missionId: mission.id,
        challengeId: challenge.id,
        title: "Climate evidence draft",
        content: "The site evidence uses climate data and circulation analysis to support the design decision."
      },
      studentHeaders
    );
    ids.submission.push(submission.id);

    return { studioProject, mission, challenge, submission };
  }

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 6 University" },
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
    teacherHeaders["x-aiobe-scope-id"] = courseVersion.id;
    studentHeaders["x-aiobe-scope-id"] = courseVersion.id;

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

    return { courseVersion, plo, pi, clo };
  }

  async function post<T>(path: string, body: Record<string, unknown>, headers: Record<string, string>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(headers).send(body).expect(201);
    return response.body as T;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        actorUserId: {
          in: [teacherHeaders["x-aiobe-user-id"], managerHeaders["x-aiobe-user-id"], studentHeaders["x-aiobe-user-id"]]
        }
      }
    });
    await prisma.evidenceOutcomeSnapshot.deleteMany({
      where: { OR: [{ evidenceId: { in: ids.evidence } }, { evidence: { studentUserId: studentHeaders["x-aiobe-user-id"] } }] }
    });
    await prisma.evidence.deleteMany({
      where: { OR: [{ id: { in: ids.evidence } }, { studentUserId: studentHeaders["x-aiobe-user-id"] }] }
    });
    await prisma.aIFeedback.deleteMany({
      where: { OR: [{ id: { in: ids.aiFeedback } }, { requestedByUserId: studentHeaders["x-aiobe-user-id"] }] }
    });
    await prisma.aIUsageLog.deleteMany({
      where: {
        OR: [
          { id: { in: ids.aiUsageLog } },
          { userId: { in: [studentHeaders["x-aiobe-user-id"], teacherHeaders["x-aiobe-user-id"]] } }
        ]
      }
    });
    await prisma.aIUsageDeclaration.deleteMany({
      where: { OR: [{ id: { in: ids.aiUsageDeclaration } }, { studentUserId: studentHeaders["x-aiobe-user-id"] }] }
    });
    await prisma.knowledgeChunk.deleteMany({ where: { id: { in: ids.knowledgeChunk } } });
    await prisma.knowledgeSource.deleteMany({ where: { id: { in: ids.knowledgeSource } } });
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
