import { describe, expect, it } from "vitest";
import {
  accreditationExportPreview,
  calculateExportReadiness,
  courseAttainmentMetrics,
  cqiActionBoard,
  evidenceCoverageItems,
  firstBacklogItems
} from "../lib/dashboard-data";

describe("dashboard backlog", () => {
  it("keeps OBE setup ahead of AI features", () => {
    expect(firstBacklogItems.join(" ")).toContain("CurriculumVersion");
    expect(firstBacklogItems.join(" ")).not.toContain("chatbot");
  });

  it("shows quality metrics across CLO, PI, and PLO", () => {
    expect(courseAttainmentMetrics.map((metric) => metric.targetType).sort()).toEqual(["CLO", "PI", "PLO"]);
    expect(courseAttainmentMetrics.every((metric) => metric.evidenceCount > 0)).toBe(true);
  });

  it("keeps CQI actions tied to evidence coverage gaps", () => {
    expect(evidenceCoverageItems.some((item) => item.status === "No evidence")).toBe(true);
    expect(cqiActionBoard.every((action) => action.target.length > 0 && action.plannedAction.length > 0)).toBe(true);
  });

  it("requires evidence, attainment, CQI, and audit signals before export readiness is complete", () => {
    expect(calculateExportReadiness(accreditationExportPreview)).toBe(100);
    expect(calculateExportReadiness({ ...accreditationExportPreview, auditLogCount: 0 })).toBe(75);
  });
});
