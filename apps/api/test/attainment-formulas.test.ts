import { AttainmentFormulaType } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { calculateAttainment } from "../src/attainment/attainment-formulas";

const attempt = (normalizedScore: number, weight: number, day: number) => ({
  normalizedScore,
  weight,
  createdAt: new Date(`2026-04-${String(day).padStart(2, "0")}T00:00:00.000Z`)
});

describe("attainment formulas", () => {
  it("calculates weighted average with evidence weights", () => {
    const result = calculateAttainment({
      formula: AttainmentFormulaType.WEIGHTED_AVERAGE,
      attempts: [attempt(80, 2, 1), attempt(60, 1, 2)],
      threshold: 70
    });

    expect(result.rawScore).toBe(73.3333);
    expect(result.normalizedScore).toBe(73.3333);
    expect(result.achieved).toBe(true);
    expect(result.evidenceCount).toBe(2);
  });

  it("uses the latest score for final assessment only", () => {
    const result = calculateAttainment({
      formula: AttainmentFormulaType.FINAL_ASSESSMENT_ONLY,
      attempts: [attempt(45, 1, 1), attempt(82, 1, 3), attempt(71, 1, 2)],
      threshold: 70
    });

    expect(result.rawScore).toBe(82);
    expect(result.achieved).toBe(true);
  });

  it("uses the highest achieved level", () => {
    const result = calculateAttainment({
      formula: AttainmentFormulaType.HIGHEST_ACHIEVED_LEVEL,
      attempts: [attempt(45, 1, 1), attempt(68, 1, 2), attempt(92, 1, 3)],
      threshold: 80
    });

    expect(result.rawScore).toBe(92);
    expect(result.achieved).toBe(true);
  });

  it("averages the latest N attempts", () => {
    const result = calculateAttainment({
      formula: AttainmentFormulaType.LATEST_N_ATTEMPTS,
      attempts: [attempt(55, 1, 1), attempt(70, 1, 2), attempt(90, 1, 3)],
      threshold: 75,
      latestAttempts: 2
    });

    expect(result.rawScore).toBe(80);
    expect(result.normalizedScore).toBe(80);
    expect(result.achieved).toBe(true);
  });

  it("returns pass/fail normalized score while preserving raw average", () => {
    const result = calculateAttainment({
      formula: AttainmentFormulaType.THRESHOLD_PASS_FAIL,
      attempts: [attempt(65, 1, 1), attempt(75, 1, 2)],
      threshold: 80
    });

    expect(result.rawScore).toBe(70);
    expect(result.normalizedScore).toBe(0);
    expect(result.achieved).toBe(false);
  });
});
