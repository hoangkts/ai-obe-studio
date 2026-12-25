import { describe, expect, it } from "vitest";
import {
  aiUsageCosts,
  auditRetentionPreview,
  hasBlockingOperationFailure,
  readinessChecks,
  totalAITokens
} from "../lib/operations-data";

describe("operations dashboard data", () => {
  it("tracks AI token usage without exposing cost assumptions", () => {
    expect(totalAITokens(aiUsageCosts)).toBeGreaterThan(0);
    expect(aiUsageCosts.every((row) => row.model.length > 0)).toBe(true);
  });

  it("distinguishes warnings from blocking failures", () => {
    expect(hasBlockingOperationFailure(readinessChecks)).toBe(false);
    expect(hasBlockingOperationFailure([...readinessChecks, { key: "storage", label: "Storage", status: "FAIL", detail: "missing" }])).toBe(
      true
    );
  });

  it("keeps audit retention as a preview-only workflow", () => {
    expect(auditRetentionPreview.deletionAllowed).toBe(false);
    expect(auditRetentionPreview.policy).toContain("Preview only");
  });
});
