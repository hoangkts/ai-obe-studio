import { describe, expect, it } from "vitest";
import { previewAuditRetention, summarizeAIUsage, summarizeChecks } from "../src/operations/operations-checks";

describe("operations checks", () => {
  it("summarizes readiness checks by the most severe status", () => {
    expect(
      summarizeChecks([
        { key: "db", label: "Database", status: "PASS", detail: "ok" },
        { key: "queue", label: "Queue", status: "WARN", detail: "not configured" }
      ])
    ).toEqual({ status: "WARN", passed: 1, warnings: 1, failed: 0 });

    expect(
      summarizeChecks([
        { key: "db", label: "Database", status: "PASS", detail: "ok" },
        { key: "storage", label: "Storage", status: "FAIL", detail: "missing" }
      ]).status
    ).toBe("FAIL");
  });

  it("groups AI usage by task and model without calculating hidden costs", () => {
    const summary = summarizeAIUsage([
      { taskType: "CRITIQUE", model: "local-ollama", inputTokens: 100, outputTokens: 40 },
      { taskType: "CRITIQUE", model: "local-ollama", inputTokens: 30, outputTokens: 20 },
      { taskType: "TUTOR", model: "fallback", inputTokens: 10, outputTokens: 10 }
    ]);

    expect(summary[0]).toEqual({
      taskType: "CRITIQUE",
      model: "local-ollama",
      requestCount: 2,
      inputTokens: 130,
      outputTokens: 60,
      totalTokens: 190
    });
  });

  it("keeps audit retention as preview-only", () => {
    expect(previewAuditRetention(10, 4)).toMatchObject({
      totalCount: 10,
      candidateCount: 4,
      retainedCount: 6,
      deletionAllowed: false
    });
  });
});
