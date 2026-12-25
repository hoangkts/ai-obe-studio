import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";

describe("API scaffold", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("serves health status", async () => {
    await request(app.getHttpServer()).get("/api/health").expect(200).expect(({ body }) => {
      expect(body.status).toBe("ok");
      expect(body.service).toBe("ai-obe-api");
    });
  });

  it("exposes OBE foundation before AI-first features", async () => {
    await request(app.getHttpServer())
      .get("/api/obe/foundation")
      .expect(200)
      .expect(({ body }) => {
        expect(body.implementationPriority).toBe("OBE Core");
        expect(body.entities).toContain("PLO");
        expect(body.entities).toContain("Evidence");
        expect(body.rules.join(" ")).toContain("AI feedback is advisory");
      });
  });
});
