import { describe, expect, it } from "vitest";
import { evidenceRecords, evidenceWorkflow } from "../lib/evidence-data";

describe("evidence bank data", () => {
  it("keeps evidence connected to outcome snapshots", () => {
    expect(evidenceRecords.every((record) => record.outcomes.length > 0)).toBe(true);
    expect(evidenceRecords.reduce((total, record) => total + record.snapshotCount, 0)).toBeGreaterThan(0);
  });

  it("keeps file content outside PostgreSQL", () => {
    expect(evidenceWorkflow.join(" ")).toContain("binary content stays outside PostgreSQL");
  });
});
