import { describe, expect, it } from "vitest";
import { buildEvidenceCoverage, summarizeAttainment } from "../src/dashboard/dashboard-metrics";

describe("dashboard metrics", () => {
  it("summarizes attainment by target type without mixing CLO, PI, and PLO records", () => {
    const summary = summarizeAttainment([
      { targetType: "CLO", normalizedScore: 80, achieved: true, evidenceCount: 2 },
      { targetType: "CLO", normalizedScore: 60, achieved: false, evidenceCount: 1 },
      { targetType: "PLO", normalizedScore: 90, achieved: true, evidenceCount: 3 }
    ]);

    expect(summary).toContainEqual({
      targetType: "CLO",
      recordCount: 2,
      achievedCount: 1,
      achievedRate: 50,
      averageScore: 70,
      evidenceCount: 3
    });
    expect(summary).toContainEqual({
      targetType: "PLO",
      recordCount: 1,
      achievedCount: 1,
      achievedRate: 100,
      averageScore: 90,
      evidenceCount: 3
    });
  });

  it("keeps evidence coverage separate for accepted, pending, and missing outcomes", () => {
    const coverage = buildEvidenceCoverage(
      [
        { outcomeType: "CLO", outcomeId: "clo-1", code: "CLO1", title: "Analyze site context." },
        { outcomeType: "PI", outcomeId: "pi-1", code: "PI2.1", title: "Collect site data." },
        { outcomeType: "PLO", outcomeId: "plo-1", code: "PLO2", title: "Analyze context." }
      ],
      [
        { outcomeType: "CLO", outcomeId: "clo-1", reviewStatus: "ACCEPTED" },
        { outcomeType: "PI", outcomeId: "pi-1", reviewStatus: "PENDING_REVIEW" }
      ]
    );

    expect(coverage.find((item) => item.code === "CLO1")?.coverageStatus).toBe("COVERED");
    expect(coverage.find((item) => item.code === "PI2.1")?.coverageStatus).toBe("NEEDS_REVIEW");
    expect(coverage.find((item) => item.code === "PLO2")?.coverageStatus).toBe("NO_EVIDENCE");
  });
});
