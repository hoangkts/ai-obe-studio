import { describe, expect, it } from "vitest";
import { attainmentRecords, formulaOptions, overrideReviews } from "../lib/attainment-data";

describe("attainment dashboard data", () => {
  it("keeps the five configured attainment formulas visible", () => {
    expect(formulaOptions).toEqual([
      "WEIGHTED_AVERAGE",
      "FINAL_ASSESSMENT_ONLY",
      "HIGHEST_ACHIEVED_LEVEL",
      "LATEST_N_ATTEMPTS",
      "THRESHOLD_PASS_FAIL"
    ]);
  });

  it("covers CLO, PI, and PLO records with evidence counts", () => {
    expect(attainmentRecords.map((record) => record.targetType).sort()).toEqual(["CLO", "PI", "PLO"]);
    expect(attainmentRecords.every((record) => record.evidenceCount > 0)).toBe(true);
  });

  it("keeps manual override reviews tied to reviewer reasons", () => {
    expect(overrideReviews.every((review) => review.reviewer.length > 0 && review.reason.length > 0)).toBe(true);
  });
});
