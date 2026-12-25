import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

process.env.AI_OBE_DISABLE_OLLAMA = "1";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase7-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase7-test-program"
};

const teacherUserId = "phase7-test-teacher";
const studentUserId = "phase7-test-student";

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

type CreatedRecord = {
  id: string;
  title?: string;
  status?: string;
  ingestionStatus?: string;
  chunkCount?: number;
  lastIngestedAt?: string;
  usageLogId?: string;
  citations?: { knowledgeSourceId: string; title: string }[];
  noReliableSource?: boolean;
  suggestions?: TagSuggestion[];
  officialTagsCreated?: number;
  tag?: { id: string; evidenceId: string; status: string };
  suggestion?: TagSuggestion;
};

type TagSuggestion = {
  id: string;
  evidenceId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "ARCHIVED";
};

type TestIds = {
  evidenceTag: string[];
  evidenceTagSuggestion: string[];
  evidence: string[];
  aiUsageLog: string[];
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

describe("Knowledge ingestion and evidence tagging Phase 7", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    evidenceTag: [],
    evidenceTagSuggestion: [],
    evidence: [],
    aiUsageLog: [],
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

  it("ingests sources, retrieves by permission scope, and requires human approval for AI evidence tags", async () => {
    const prefix = `P7${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);
    const teacherA = teacherHeaders(hierarchy.courseVersion.id);
    const studentA = studentHeaders(hierarchy.courseVersion.id);
    const teacherB = teacherHeaders(hierarchy.otherCourseVersion.id);
    const studio = await createStudioSubmission(hierarchy, teacherA, studentA);

    const sourceA = await post<CreatedRecord>(
      "/api/knowledge-sources",
      {
        courseVersionId: hierarchy.courseVersion.id,
        title: "Course A site evidence guide",
        uri: "kb://phase7/course-a-site-evidence",
        description: "Course-specific guidance for climate evidence."
      },
      teacherA
    );
    ids.knowledgeSource.push(sourceA.id);

    const ingestedA = await post<CreatedRecord>(
      `/api/knowledge-sources/${sourceA.id}/ingest`,
      {
        chunkSize: 80,
        content:
          "Climate data, wind exposure, shaded thresholds, and circulation observations should be connected directly to site design decisions. Evidence tags should remain traceable to CLO, PI, and PLO mappings."
      },
      teacherA
    );
    expect(ingestedA.ingestionStatus).toBe("INGESTED");
    expect(ingestedA.chunkCount).toBeGreaterThan(0);
    expect(ingestedA.lastIngestedAt).toBeTruthy();

    const sourceB = await post<CreatedRecord>(
      "/api/knowledge-sources",
      {
        courseVersionId: hierarchy.otherCourseVersion.id,
        title: "Course B climate guide",
        uri: "kb://phase7/course-b-climate"
      },
      teacherB
    );
    ids.knowledgeSource.push(sourceB.id);
    await post<CreatedRecord>(
      `/api/knowledge-sources/${sourceB.id}/ingest`,
      {
        chunkSize: 80,
        content: "This other course also discusses climate data, but it belongs to a different CourseVersion scope."
      },
      teacherB
    );

    const retrieval = await post<CreatedRecord>(
      "/api/knowledge/retrieve",
      {
        courseVersionId: hierarchy.courseVersion.id,
        query: "How should climate data connect to site design decisions?",
        limit: 5
      },
      studentA
    );
    ids.aiUsageLog.push(retrieval.usageLogId ?? "");
    expect(retrieval.noReliableSource).toBe(false);
    expect(retrieval.citations?.map((citation) => citation.knowledgeSourceId)).toContain(sourceA.id);
    expect(retrieval.citations?.map((citation) => citation.knowledgeSourceId)).not.toContain(sourceB.id);

    await request(app.getHttpServer())
      .post("/api/knowledge/retrieve")
      .set(studentA)
      .send({
        courseVersionId: hierarchy.otherCourseVersion.id,
        query: "climate data"
      })
      .expect(400);

    const aiRetrieval = await post<CreatedRecord>(
      "/api/ai/retrieve",
      {
        courseVersionId: hierarchy.courseVersion.id,
        query: "climate data site decisions",
        limit: 3
      },
      studentA
    );
    ids.aiUsageLog.push(aiRetrieval.usageLogId ?? "");
    const usageLog = await prisma.aIUsageLog.findUnique({
      where: { id: aiRetrieval.usageLogId },
      select: { sourceDocuments: true }
    });
    expect(JSON.stringify(usageLog?.sourceDocuments)).toContain(sourceA.id);

    const evidence = await post<CreatedRecord>(
      "/api/evidence",
      {
        sourceType: "SUBMISSION",
        submissionId: studio.submission.id,
        title: "Phase 7 evidence for AI tag review"
      },
      teacherA
    );
    ids.evidence.push(evidence.id);

    await request(app.getHttpServer()).get(`/api/evidence-tags?evidenceId=${evidence.id}`).set(teacherA).expect(200, []);

    const tagSuggestionResponse = await post<CreatedRecord>(
      "/api/ai/evidence-tag-suggestions",
      { evidenceId: evidence.id },
      studentA
    );
    ids.aiUsageLog.push(tagSuggestionResponse.usageLogId ?? "");
    ids.evidenceTagSuggestion.push(...(tagSuggestionResponse.suggestions ?? []).map((suggestion) => suggestion.id));
    expect(tagSuggestionResponse.officialTagsCreated).toBe(0);
    expect(tagSuggestionResponse.suggestions?.length).toBeGreaterThan(1);

    const firstSuggestion = tagSuggestionResponse.suggestions?.[0];
    if (!firstSuggestion) {
      throw new Error("Expected at least one AI evidence tag suggestion.");
    }

    await request(app.getHttpServer())
      .post(`/api/evidence-tag-suggestions/${firstSuggestion.id}/approve`)
      .set(studentA)
      .send({ reviewNote: "Students cannot approve official evidence tags." })
      .expect(403);

    const approval = await post<CreatedRecord>(
      `/api/evidence-tag-suggestions/${firstSuggestion.id}/approve`,
      { reviewNote: "Human reviewer confirmed the AI-suggested evidence tag." },
      teacherA
    );
    ids.evidenceTag.push(approval.tag?.id ?? "");
    expect(approval.suggestion?.status).toBe("APPROVED");
    expect(approval.tag?.evidenceId).toBe(evidence.id);

    const secondSuggestion = tagSuggestionResponse.suggestions?.[1];
    if (secondSuggestion) {
      await post<TagSuggestion>(
        `/api/evidence-tag-suggestions/${secondSuggestion.id}/reject`,
        { reviewNote: "Reviewer rejected this tag for the evidence record." },
        teacherA
      );
    }

    await request(app.getHttpServer())
      .get(`/api/evidence-tags?evidenceId=${evidence.id}`)
      .set(teacherA)
      .expect(200)
      .then((response) => {
        expect(response.body).toHaveLength(1);
        expect(response.body[0].id).toBe(approval.tag?.id);
      });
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
        title: "Phase 7 studio project"
      },
      teacher
    );
    ids.studioProject.push(studioProject.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Prepare evidence for tag suggestions",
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
        title: "Build a traceable site evidence claim",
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

    const submission = await post<CreatedRecord>(
      "/api/submissions",
      {
        courseVersionId: hierarchy.courseVersion.id,
        missionId: mission.id,
        challengeId: challenge.id,
        title: "Phase 7 climate evidence draft",
        content: "The evidence links climate data and circulation to a design decision."
      },
      student
    );
    ids.submission.push(submission.id);

    return { studioProject, mission, challenge, submission };
  }

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 7 University" },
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
        versionLabel: `${prefix}-SYL-A`,
        title: "Architecture Studio 2026"
      },
      managerHeaders
    );
    ids.courseVersion.push(courseVersion.id);

    const otherCourse = await post<CreatedRecord>(
      "/api/obe/courses",
      { organizationId: organization.id, code: `${prefix}-OTHER`, title: "Environmental Systems" },
      managerHeaders
    );
    ids.course.push(otherCourse.id);

    const otherCourseVersion = await post<CreatedRecord>(
      "/api/obe/course-versions",
      {
        courseId: otherCourse.id,
        curriculumVersionId: curriculumVersion.id,
        versionLabel: `${prefix}-SYL-B`,
        title: "Environmental Systems 2026"
      },
      managerHeaders
    );
    ids.courseVersion.push(otherCourseVersion.id);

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

    return { organization, program, curriculumVersion, courseVersion, otherCourseVersion, plo, pi, clo };
  }

  async function post<T>(path: string, body: Record<string, unknown>, headers: Record<string, string>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(headers).send(body).expect(201);
    return response.body as T;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({
      where: {
        actorUserId: {
          in: [teacherUserId, managerHeaders["x-aiobe-user-id"], studentUserId]
        }
      }
    });
    await prisma.evidenceTag.deleteMany({
      where: { OR: [{ id: { in: ids.evidenceTag } }, { evidenceId: { in: ids.evidence } }] }
    });
    await prisma.evidenceTagSuggestion.deleteMany({
      where: { OR: [{ id: { in: ids.evidenceTagSuggestion } }, { evidenceId: { in: ids.evidence } }] }
    });
    await prisma.evidenceOutcomeSnapshot.deleteMany({ where: { evidenceId: { in: ids.evidence } } });
    await prisma.evidence.deleteMany({
      where: { OR: [{ id: { in: ids.evidence } }, { studentUserId }] }
    });
    await prisma.aIUsageLog.deleteMany({
      where: {
        OR: [{ id: { in: ids.aiUsageLog } }, { userId: { in: [studentUserId, teacherUserId] } }]
      }
    });
    await prisma.knowledgeChunk.deleteMany({ where: { knowledgeSourceId: { in: ids.knowledgeSource } } });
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
