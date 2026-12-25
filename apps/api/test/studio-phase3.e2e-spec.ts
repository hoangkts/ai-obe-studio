import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase3-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase3-test-program"
};

const teacherHeaders = {
  "x-aiobe-role": "TEACHER",
  "x-aiobe-user-id": "phase3-test-teacher",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase3-test-course-version"
};

const studentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": "phase3-test-student",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase3-test-course-version"
};

const peerStudentHeaders = {
  "x-aiobe-role": "STUDENT",
  "x-aiobe-user-id": "phase3-test-peer",
  "x-aiobe-scope-type": "COURSE_VERSION",
  "x-aiobe-scope-id": "phase3-test-course-version"
};

type CreatedRecord = {
  id: string;
  status?: string;
  studentUserId?: string;
  readAt?: string | null;
};

type TestIds = {
  notification: string[];
  peerReview: string[];
  reflection: string[];
  submission: string[];
  conundrum: string[];
  challengePiMapping: string[];
  challengeCloMapping: string[];
  challenge: string[];
  critiqueSession: string[];
  milestone: string[];
  mission: string[];
  studioProjectPiMapping: string[];
  studioProjectCloMapping: string[];
  studioProject: string[];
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

describe("Studio Learning Phase 3", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
    notification: [],
    peerReview: [],
    reflection: [],
    submission: [],
    conundrum: [],
    challengePiMapping: [],
    challengeCloMapping: [],
    challenge: [],
    critiqueSession: [],
    milestone: [],
    mission: [],
    studioProjectPiMapping: [],
    studioProjectCloMapping: [],
    studioProject: [],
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

  it("protects studio authoring from student writes", async () => {
    await request(app.getHttpServer())
      .post("/api/studio-projects")
      .set(studentHeaders)
      .send({
        courseVersionId: "missing-course-version",
        code: "S0",
        title: "Unauthorized Studio"
      })
      .expect(403);
  });

  it("creates studio missions, critique, submission, reflection, and peer review artifacts", async () => {
    const prefix = `P3${Date.now()}`;
    const hierarchy = await createObeHierarchy(prefix);

    const studioProject = await post<CreatedRecord>(
      "/api/studio-projects",
      {
        courseVersionId: hierarchy.courseVersion.id,
        code: "SP1",
        title: "Climate-responsive community library",
        brief: "Students investigate site forces, frame a design conundrum, and justify early spatial decisions."
      },
      teacherHeaders
    );
    ids.studioProject.push(studioProject.id);

    const projectCloMapping = await post<CreatedRecord>(
      "/api/studio-project-mappings/clo",
      {
        studioProjectId: studioProject.id,
        cloId: hierarchy.clo.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.studioProjectCloMapping.push(projectCloMapping.id);

    await request(app.getHttpServer())
      .post("/api/studio-project-mappings/pi")
      .set(teacherHeaders)
      .send({ studioProjectId: studioProject.id, piId: hierarchy.otherPi.id })
      .expect(400);

    const projectPiMapping = await post<CreatedRecord>(
      "/api/studio-project-mappings/pi",
      {
        studioProjectId: studioProject.id,
        piId: hierarchy.pi.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.studioProjectPiMapping.push(projectPiMapping.id);

    const mission = await post<CreatedRecord>(
      "/api/missions",
      {
        studioProjectId: studioProject.id,
        code: "M1",
        title: "Read the site before drawing",
        brief: "Build evidence around users, climate, access, and context.",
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
        title: "Frame the design tension",
        brief: "Translate site evidence into a testable spatial hypothesis.",
        kind: "DESIGN",
        position: 1
      },
      teacherHeaders
    );
    ids.challenge.push(challenge.id);

    const challengeCloMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/clo",
      {
        challengeId: challenge.id,
        cloId: hierarchy.clo.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.challengeCloMapping.push(challengeCloMapping.id);

    const challengePiMapping = await post<CreatedRecord>(
      "/api/challenge-mappings/pi",
      {
        challengeId: challenge.id,
        piId: hierarchy.pi.id,
        weight: 1
      },
      teacherHeaders
    );
    ids.challengePiMapping.push(challengePiMapping.id);

    const conundrum = await post<CreatedRecord>(
      "/api/conundrums",
      {
        challengeId: challenge.id,
        prompt: "How can the library stay open and civic while controlling heat gain?",
        context: "Students must cite site evidence before proposing form.",
        position: 1
      },
      teacherHeaders
    );
    ids.conundrum.push(conundrum.id);

    const milestone = await post<CreatedRecord>(
      "/api/studio-milestones",
      {
        studioProjectId: studioProject.id,
        missionId: mission.id,
        title: "Pin-up site evidence board",
        position: 1
      },
      teacherHeaders
    );
    ids.milestone.push(milestone.id);

    const critiqueSession = await post<CreatedRecord>(
      "/api/critique-sessions",
      {
        studioProjectId: studioProject.id,
        missionId: mission.id,
        title: "Desk critique: evidence to hypothesis",
        mode: "studio pin-up"
      },
      teacherHeaders
    );
    ids.critiqueSession.push(critiqueSession.id);

    const studentMissions = await request(app.getHttpServer())
      .get(`/api/missions?studioProjectId=${studioProject.id}`)
      .set(studentHeaders)
      .expect(200)
      .then((response) => response.body as CreatedRecord[]);
    expect(studentMissions).toEqual(expect.arrayContaining([expect.objectContaining({ id: mission.id })]));

    const studentChallenges = await request(app.getHttpServer())
      .get(`/api/challenges?missionId=${mission.id}`)
      .set(studentHeaders)
      .expect(200)
      .then((response) => response.body as CreatedRecord[]);
    expect(studentChallenges).toEqual(expect.arrayContaining([expect.objectContaining({ id: challenge.id })]));

    const submission = await post<CreatedRecord>(
      "/api/submissions",
      {
        courseVersionId: hierarchy.courseVersion.id,
        missionId: mission.id,
        challengeId: challenge.id,
        title: "Site evidence board v1",
        content: "Context diagrams, wind notes, and first design tension."
      },
      studentHeaders
    );
    ids.submission.push(submission.id);
    expect(submission.studentUserId).toBe(studentHeaders["x-aiobe-user-id"]);
    expect(submission.status).toBe("SUBMITTED");

    const reflection = await post<CreatedRecord>(
      "/api/reflections",
      {
        submissionId: submission.id,
        prompt: "What changed in your design argument after critique?",
        content: "I need to separate public access from shaded outdoor waiting without losing civic visibility."
      },
      studentHeaders
    );
    ids.reflection.push(reflection.id);

    const peerReview = await post<CreatedRecord>(
      "/api/peer-reviews",
      {
        submissionId: submission.id,
        feedback: "The climate evidence is strong, but the user circulation claim needs a diagram."
      },
      peerStudentHeaders
    );
    ids.peerReview.push(peerReview.id);

    const completedCritique = await request(app.getHttpServer())
      .patch(`/api/critique-sessions/${critiqueSession.id}`)
      .set(teacherHeaders)
      .send({ status: "COMPLETED" })
      .expect(200)
      .then((response) => response.body as CreatedRecord);
    expect(completedCritique.status).toBe("COMPLETED");

    const notification = await post<CreatedRecord>(
      "/api/notifications",
      {
        recipientUserId: studentHeaders["x-aiobe-user-id"],
        title: "Critique reflection due",
        message: "Add your reflection after the desk critique.",
        entityType: "Submission",
        entityId: submission.id
      },
      teacherHeaders
    );
    ids.notification.push(notification.id);

    const readNotification = await request(app.getHttpServer())
      .post(`/api/notifications/${notification.id}/read`)
      .set(studentHeaders)
      .expect(201)
      .then((response) => response.body as CreatedRecord);
    expect(readNotification.status).toBe("READ");
    expect(readNotification.readAt).toEqual(expect.any(String));

    const auditCount = await prisma.auditLog.count({
      where: {
        actorUserId: {
          in: [
            teacherHeaders["x-aiobe-user-id"],
            managerHeaders["x-aiobe-user-id"],
            studentHeaders["x-aiobe-user-id"],
            peerStudentHeaders["x-aiobe-user-id"]
          ]
        }
      }
    });
    expect(auditCount).toBeGreaterThanOrEqual(26);
  });

  async function createObeHierarchy(prefix: string) {
    const organization = await post<CreatedRecord>(
      "/api/obe/organizations",
      { code: `${prefix}-ORG`, name: "Phase 3 University" },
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

    return { courseVersion, clo, pi, otherPi };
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
            studentHeaders["x-aiobe-user-id"],
            peerStudentHeaders["x-aiobe-user-id"]
          ]
        }
      }
    });
    await prisma.notification.deleteMany({ where: { id: { in: ids.notification } } });
    await prisma.peerReview.deleteMany({ where: { id: { in: ids.peerReview } } });
    await prisma.reflection.deleteMany({ where: { id: { in: ids.reflection } } });
    await prisma.submission.deleteMany({ where: { id: { in: ids.submission } } });
    await prisma.conundrum.deleteMany({ where: { id: { in: ids.conundrum } } });
    await prisma.challengePIMapping.deleteMany({ where: { id: { in: ids.challengePiMapping } } });
    await prisma.challengeCLOMapping.deleteMany({ where: { id: { in: ids.challengeCloMapping } } });
    await prisma.challenge.deleteMany({ where: { id: { in: ids.challenge } } });
    await prisma.critiqueSession.deleteMany({ where: { id: { in: ids.critiqueSession } } });
    await prisma.studioMilestone.deleteMany({ where: { id: { in: ids.milestone } } });
    await prisma.mission.deleteMany({ where: { id: { in: ids.mission } } });
    await prisma.studioProjectPIMapping.deleteMany({ where: { id: { in: ids.studioProjectPiMapping } } });
    await prisma.studioProjectCLOMapping.deleteMany({ where: { id: { in: ids.studioProjectCloMapping } } });
    await prisma.studioProject.deleteMany({ where: { id: { in: ids.studioProject } } });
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
