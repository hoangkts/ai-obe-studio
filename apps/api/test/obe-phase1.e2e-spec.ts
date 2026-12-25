import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const managerHeaders = {
  "x-aiobe-role": "PROGRAM_CHAIR",
  "x-aiobe-user-id": "phase1-test-program-chair",
  "x-aiobe-scope-type": "PROGRAM",
  "x-aiobe-scope-id": "phase1-test-program"
};

type CreatedRecord = {
  id: string;
  status?: string;
};

type TestIds = {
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

describe("OBE Phase 1 CRUD", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const ids: TestIds = {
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

  it("requires an academic management role for writes", async () => {
    await request(app.getHttpServer())
      .post("/api/obe/organizations")
      .send({ code: "NOAUTH", name: "No Auth University" })
      .expect(403);
  });

  it("creates the version-aware OBE hierarchy and mappings", async () => {
    const prefix = `P1${Date.now()}`;

    const organization = await post<CreatedRecord>("/api/obe/organizations", {
      code: `${prefix}-ORG`,
      name: "Phase 1 University"
    });
    ids.organization.push(organization.id);

    const faculty = await post<CreatedRecord>("/api/obe/faculties", {
      organizationId: organization.id,
      code: `${prefix}-FAC`,
      name: "Faculty of Architecture"
    });
    ids.faculty.push(faculty.id);

    const department = await post<CreatedRecord>("/api/obe/departments", {
      facultyId: faculty.id,
      code: `${prefix}-DEP`,
      name: "Department of Architecture"
    });
    ids.department.push(department.id);

    const program = await post<CreatedRecord>("/api/obe/programs", {
      departmentId: department.id,
      code: `${prefix}-BARCH`,
      name: "Bachelor of Architecture"
    });
    ids.program.push(program.id);

    const curriculumVersion = await post<CreatedRecord>("/api/obe/curriculum-versions", {
      programId: program.id,
      versionLabel: `${prefix}-2026`,
      academicYear: "2026"
    });
    ids.curriculumVersion.push(curriculumVersion.id);

    const otherCurriculumVersion = await post<CreatedRecord>("/api/obe/curriculum-versions", {
      programId: program.id,
      versionLabel: `${prefix}-2027`,
      academicYear: "2027"
    });
    ids.curriculumVersion.push(otherCurriculumVersion.id);

    const plo = await post<CreatedRecord>("/api/obe/plos", {
      curriculumVersionId: curriculumVersion.id,
      code: "PLO2",
      title: "Analyze natural, social, climate, and urban context.",
      position: 1
    });
    ids.plo.push(plo.id);

    const otherPlo = await post<CreatedRecord>("/api/obe/plos", {
      curriculumVersionId: otherCurriculumVersion.id,
      code: "PLO-X",
      title: "Different curriculum outcome",
      position: 1
    });
    ids.plo.push(otherPlo.id);

    const pi = await post<CreatedRecord>("/api/obe/pis", {
      ploId: plo.id,
      code: "PI2.1",
      title: "Collect and interpret site data.",
      position: 1
    });
    ids.pi.push(pi.id);

    const course = await post<CreatedRecord>("/api/obe/courses", {
      organizationId: organization.id,
      code: `${prefix}-STUDIO`,
      title: "Architecture Studio"
    });
    ids.course.push(course.id);

    const courseVersion = await post<CreatedRecord>("/api/obe/course-versions", {
      courseId: course.id,
      curriculumVersionId: curriculumVersion.id,
      versionLabel: `${prefix}-SYL`,
      title: "Architecture Studio 2026"
    });
    ids.courseVersion.push(courseVersion.id);

    const clo = await post<CreatedRecord>("/api/obe/clos", {
      courseVersionId: courseVersion.id,
      code: "CLO1",
      statement: "Analyze design brief, users, and site context.",
      position: 1
    });
    ids.clo.push(clo.id);

    const cloPloMapping = await post<CreatedRecord>("/api/obe/mappings/clo-plo", {
      cloId: clo.id,
      ploId: plo.id,
      weight: 1
    });
    ids.cloPloMapping.push(cloPloMapping.id);

    const cloPiMapping = await post<CreatedRecord>("/api/obe/mappings/clo-pi", {
      cloId: clo.id,
      piId: pi.id,
      weight: 1
    });
    ids.cloPiMapping.push(cloPiMapping.id);

    await request(app.getHttpServer())
      .post("/api/obe/mappings/clo-plo")
      .set(managerHeaders)
      .send({ cloId: clo.id, ploId: otherPlo.id })
      .expect(400);

    const archived = await request(app.getHttpServer())
      .post(`/api/obe/plos/${plo.id}/archive`)
      .set(managerHeaders)
      .expect(201)
      .then((response) => response.body as CreatedRecord);

    expect(archived.status).toBe("ARCHIVED");

    const auditCount = await prisma.auditLog.count({
      where: { actorUserId: managerHeaders["x-aiobe-user-id"] }
    });
    expect(auditCount).toBeGreaterThanOrEqual(14);
  });

  async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    const response = await request(app.getHttpServer()).post(path).set(managerHeaders).send(body).expect(201);
    return response.body as T;
  }

  async function cleanup() {
    await prisma.auditLog.deleteMany({ where: { actorUserId: managerHeaders["x-aiobe-user-id"] } });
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
