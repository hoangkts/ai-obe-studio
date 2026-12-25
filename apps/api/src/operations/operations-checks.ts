export type OperationCheckStatus = "PASS" | "WARN" | "FAIL";

export type OperationCheck = {
  key: string;
  label: string;
  status: OperationCheckStatus;
  detail: string;
};

export type AIUsageCostInput = {
  taskType: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
};

export type AIUsageCostSummary = {
  taskType: string;
  model: string;
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

export function summarizeChecks(checks: OperationCheck[]) {
  const failed = checks.filter((check) => check.status === "FAIL").length;
  const warnings = checks.filter((check) => check.status === "WARN").length;
  return {
    status: failed > 0 ? ("FAIL" as const) : warnings > 0 ? ("WARN" as const) : ("PASS" as const),
    passed: checks.filter((check) => check.status === "PASS").length,
    warnings,
    failed
  };
}

export function summarizeAIUsage(records: AIUsageCostInput[]): AIUsageCostSummary[] {
  const grouped = new Map<string, AIUsageCostSummary>();
  for (const record of records) {
    const key = `${record.taskType}:${record.model}`;
    const summary =
      grouped.get(key) ??
      {
        taskType: record.taskType,
        model: record.model,
        requestCount: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0
      };
    summary.requestCount += 1;
    summary.inputTokens += record.inputTokens;
    summary.outputTokens += record.outputTokens;
    summary.totalTokens += record.inputTokens + record.outputTokens;
    grouped.set(key, summary);
  }
  return [...grouped.values()].sort((left, right) => right.totalTokens - left.totalTokens);
}

export function previewAuditRetention(totalCount: number, candidateCount: number) {
  return {
    totalCount,
    candidateCount,
    retainedCount: totalCount - candidateCount,
    deletionAllowed: false,
    policy: "Preview only. Retention deletion requires a future reviewed maintenance workflow."
  };
}
