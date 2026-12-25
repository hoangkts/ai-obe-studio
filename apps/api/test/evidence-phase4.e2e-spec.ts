import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase4-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase4-test-program"
};

const teacherHeaders = {
  "x-aiobe-role": "TEACHER",
  "x-aiobe-user-id": "phase4-test-teacher",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase4-test-course-version"
};

const qaHeaders = {
  "x-aiobe-role": "QA_ADMIN",
  "x-aiobe-user-id": "phase4-test-qa",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase4-test-program"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": "phase4-test-student",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase4-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  reviewStatus?: string;
  objectKey?: string;
  studentUserId?: string;
  mappingSnapshot?: { outcomes?: unknown[] };
  outcomeSnapshots?: { outcomeType: string; outcomeId: string; code: string }[];
};

type TestIds = {
  evidence: string[];
  peerReview: string[];
  teacherFeedback: string[];
  submissionFile: string[];
  submission: string[];
  challengePiMapping: string[];
  challengeCloMapping: string[];
  challenge: string[];
  mission: string[];
  studioProjectPiMapping: string[];
  studioProjectCloMapping: string[];
  studioProject: string[];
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

describe("Evidence Bank Phase 4", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    evidence: [],
    peerReview: [],
    teacherFeedback: [],
    submissionFile: [],
    submission: [],
    challengePiMapping: [],
    challengeCloMapping: [],
    challenge: [],
    mission: [],
    studioProjectPiMapping: [],
    studioProjectCloMapping: [],
    studioProject: [],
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

  it("keeps teacher feedback and evidence creation behind academic roles", async () => {
    await request(app.getHttpServer())
      .post("/api/teacher-feedback")
      .set(studentHeaders)
      .send({ submissionId: "missing-submission", content: "Trying to write teacher feedback." })
      .expect(403);

    await request(app.getHttpServer())
      .post("/api/evidence")
      .set(studentHeaders)
      .send({ sourceType: "SUBMISSION", submissionId: "missing-submission", title: "Unauthorized Evidence" })
      .expect(403);
  });

  it("generates evidence from files and feedback with version-aware mapping snapshots", async () => {
    const prefix = `P4${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);

    const assessment = await post<CreatedRecord>(
      "/api/assessments",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "A1",
        title: "Evidence board review",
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

    const studioProject = await post<CreatedRecord>(
      "/api/studio-projects",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "SP1",
        title: "Evidence-driven studio project"
      },
      teacherHeaders
    );
    ids.studioProject.push(studioProject.id);

    const projectCloMapping = await post<CreatedRecord>(
      "/api/studio-project-mappings/clo",
      { studioProjectId: studioProject.id, cloId: hierarchy.clo.id, weight: 1 },
      teacherHeaders
    );
    ids.studioProjectCloMapping.push(projectCloMapping.id);

    const projectPiMapping = await post<CreatedRecord>(
      "/api/studio-project-mappings/pi",
      { studioProjectId: studioProject.id, piId: hierarchy.pi.id, weight: 1 },
      teacherHeaders
    );
    ids.studioProjectPiMapping.push(projectPiMapping.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Build traceable site evidence",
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
        title: "Submit evidence board",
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
        title: "Evidence board v1",
        content: "Board narrative references climate and access evidence."
      },
      studentHeaders
    );
    ids.submission.push(submission.id);

    const submissionFile = await post<CreatedRecord>(
      "/api/submission-files",
      {
        submissionId: submission.id,
        fileName: "site-evidence-board.pdf",
        mimeType: "application/pdf",
        sizeBytes: 128000,
        bucket: "aiobe-evidence",
        objectKey: `${prefix}/site-evidence-board.pdf`,
        checksumSha256: "phase4checksum"
      },
      studentHeaders
    );
    ids.submissionFile.push(submissionFile.id);
    expect(submissionFile.objectKey).toBe(`${prefix}/site-evidence-board.pdf`);
    expect(submissionFile).not.toHaveProperty("fileContent");

    const teacherFeedback = await post<CreatedRecord>(
      "/api/teacher-feedback",
      {
        submissionId: submission.id,
        content: "Strong climate evidence. Clarify how the circulation diagram supports the design claim."
      },
      teacherHeaders
    );
    ids.teacherFeedback.push(teacherFeedback.id);

    const peerReview = await post<CreatedRecord>(
      "/api/peer-reviews",
      {
        submissionId: submission.id,
        feedback: "The heat-gain evidence is convincing, but the threshold diagram needs labels."
      },
      studentHeaders
    );
    ids.peerReview.push(peerReview.id);

    const fileEvidence = await post<CreatedRecord>(
      "/api/evidence",
      {
        sourceType: "SUBMISSION_FILE",
        submissionFileId: submissionFile.id,
        assessmentId: assessment.id,
        title: "Site evidence board file",
        summary: "Submission file accepted as candidate evidence for site analysis outcomes."
      },
      teacherHeaders
    );
    ids.evidence.push(fileEvidence.id);

    expect(fileEvidence.reviewStatus).toBe("PENDING_REVIEW");
    expect(fileEvidence.outcomeSnapshots).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ outcomeType: "CLO", outcomeId: hierarchy.clo.id }),
        expect.objectContaining({ outcomeType: "PI", outcomeId: hierarchy.pi.id }),
        expect.objectContaining({ outcomeType: "PLO", outcomeId: hierarchy.plo.id })
      ])
    );
    expect(fileEvidence.mappingSnapshot?.outcomes?.length).toBeGreaterThanOrEqual(3);

    const feedbackEvidence = await post<CreatedRecord>(
      "/api/evidence",
      {
        sourceType: "TEACHER_FEEDBACK",
        teacherFeedbackId: teacherFeedback.id,
        title: "Teacher feedback on site evidence"
      },
      teacherHeaders
    );
    ids.evidence.push(feedbackEvidence.id);

    const peerEvidence = await post<CreatedRecord>(
      "/api/evidence",
      {
        sourceType: "PEER_REVIEW",
        peerReviewId: peerReview.id,
        title: "Peer critique on site evidence"
      },
      teacherHeaders
    );
    ids.evidence.push(peerEvidence.id);

    const filteredEvidence = await request(app.getHttpServer())
      .get(
        `/api/evidence?programId=${hierarchy.program.id}&courseId=${hierarchy.course.id}&courseVersionId=${hierarchy.courseVersion.id}&studentUserId=${studentHeaders["x-aiobe-user-id"]}&assessmentId=${assessment.id}&cloId=${hierarchy.clo.id}&piId=${hierarchy.pi.id}&ploId=${hierarchy.plo.id}&dateFrom=2026-01-01`
      )
      .set(qaHeaders)
      .expect(200)
      .then((response) => response.body as CreatedRecord[]);
    expect(filteredEvidence).toEqual(expect.arrayContaining([expect.objectContaining({ id: fileEvidence.id })]));

    const acceptedEvidence = await request(app.getHttpServer())
      .post(`/api/evidence/${fileEvidence.id}/review`)
      .set(qaHeaders)
      .send({ reviewStatus: "ACCEPTED", reviewNote: "Sufficient traceable evidence for accreditation review." })
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    expect(acceptedEvidence.reviewStatus).toBe("ACCEPTED");

    const archivedEvidence = await request(app.getHttpServer())
      .post(`/api/evidence/${feedbackEvidence.id}/archive`)
      .set(qaHeaders)
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    expect(archivedEvidence.status).toBe("ARCHIVED");

    const storedArchivedEvidence = await prisma.evidence.findUnique({
      where: { id: feedbackEvidence.id },
      select: { id: true, status: true }
    });
    expect(storedArchivedEvidence?.status).toBe("ARCHIVED");
  });

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 4 University" },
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
    await prisma.evidenceOutcomeSnapshot.deleteMany({ where: { evidenceId: { in: ids.evidence } } });
    await prisma.evidence.deleteMany({ where: { id: { in: ids.evidence } } });
    await prisma.peerReview.deleteMany({ where: { id: { in: ids.peerReview } } });
    await prisma.teacherFeedback.deleteMany({ where: { id: { in: ids.teacherFeedback } } });
    await prisma.submissionFile.deleteMany({ where: { id: { in: ids.submissionFile } } });
    await prisma.submission.deleteMany({ where: { id: { in: ids.submission } } });
    await prisma.challengePIMapping.deleteMany({ where: { id: { in: ids.challengePiMapping } } });
    await prisma.challengeCLOMapping.deleteMany({ where: { id: { in: ids.challengeCloMapping } } });
    await prisma.challenge.deleteMany({ where: { id: { in: ids.challenge } } });
    await prisma.mission.deleteMany({ where: { id: { in: ids.mission } } });
    await prisma.studioProjectPIMapping.deleteMany({ where: { id: { in: ids.studioProjectPiMapping } } });
    await prisma.studioProjectCLOMapping.deleteMany({ where: { id: { in: ids.studioProjectCloMapping } } });
    await prisma.studioProject.deleteMany({ where: { id: { in: ids.studioProject } } });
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
