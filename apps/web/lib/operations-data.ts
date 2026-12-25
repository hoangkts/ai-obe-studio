export type OperationTone = "neutral" | "attention" | "good";

export type OperationSignal = {
  label: string;
  value: string;
  tone: OperationTone;
};

export type ReadinessCheck = {
  key: string;
  label: string;
  status: "PASS" | "WARN" | "FAIL";
  detail: string;
};

export type OperationalDrillPreview = {
  type: "BACKUP_RESTORE" | "DEPLOYMENT_SMOKE" | "SECURITY_REVIEW" | "PRIVACY_REVIEW";
  title: string;
  status: "PLANNED" | "PASSED" | "FAILED";
  completedAt: string;
  evidenceUri: string;
};

export type AIUsageCostPreview = {
  taskType: "CRITIQUE" | "TUTOR" | "RAG_RETRIEVAL" | "EVIDENCE_TAGGING";
  model: string;
  requestCount: number;
  totalTokens: number;
};

export type BackgroundFailurePreview = {
  label: string;
  count: number;
  severity: "PASS" | "WARN" | "FAIL";
};

export type PilotSupportPreview = {
  title: string;
  category: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "TRIAGED" | "IN_PROGRESS" | "RESOLVED";
  owner: string;
};

export const operationSignals: OperationSignal[] = [
  { label: "Readiness", value: "WARN", tone: "attention" },
  { label: "Backup drills", value: "2", tone: "good" },
  { label: "AI tokens", value: "18.4k", tone: "neutral" },
  { label: "Pilot requests", value: "5", tone: "attention" }
];

export const readinessChecks: ReadinessCheck[] = [
  {
    key: "database",
    label: "Database connectivity",
    status: "PASS",
    detail: "PostgreSQL responded and Prisma queries are available."
  },
  {
    key: "knowledge-ingestion",
    label: "Knowledge ingestion",
    status: "WARN",
    detail: "One active source is in failed ingestion state and needs admin review."
  },
  {
    key: "portfolio-privacy",
    label: "Portfolio privacy",
    status: "PASS",
    detail: "Published portfolios still require consent or institution policy."
  }
];

export const operationalDrills: OperationalDrillPreview[] = [
  {
    type: "BACKUP_RESTORE",
    title: "Pilot backup restore rehearsal",
    status: "PASSED",
    completedAt: "2026-04-29 21:55",
    evidenceUri: "ops://phase10/backup-restore"
  },
  {
    type: "DEPLOYMENT_SMOKE",
    title: "API/Web smoke after migration",
    status: "PASSED",
    completedAt: "2026-04-29 22:05",
    evidenceUri: "ops://phase10/smoke"
  },
  {
    type: "PRIVACY_REVIEW",
    title: "Portfolio visibility review",
    status: "PLANNED",
    completedAt: "Scheduled",
    evidenceUri: "ops://phase10/privacy-review"
  }
];

export const aiUsageCosts: AIUsageCostPreview[] = [
  { taskType: "CRITIQUE", model: "local-ollama", requestCount: 32, totalTokens: 9400 },
  { taskType: "TUTOR", model: "local-ollama", requestCount: 41, totalTokens: 7200 },
  { taskType: "EVIDENCE_TAGGING", model: "deterministic-fallback", requestCount: 18, totalTokens: 1800 }
];

export const backgroundFailures: BackgroundFailurePreview[] = [
  { label: "Failed knowledge sources", count: 1, severity: "WARN" },
  { label: "Pending AI tag reviews", count: 14, severity: "WARN" },
  { label: "Failed attainment runs", count: 0, severity: "PASS" }
];

export const pilotSupportQueue: PilotSupportPreview[] = [
  {
    title: "Portfolio evidence picker missing accepted evidence",
    category: "portfolio",
    priority: "HIGH",
    status: "TRIAGED",
    owner: "QA Admin"
  },
  {
    title: "Teacher cannot find rubric publication history",
    category: "grading",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    owner: "Program Chair"
  },
  {
    title: "Student asks for AI usage declaration correction",
    category: "academic-integrity",
    priority: "LOW",
    status: "OPEN",
    owner: "Unassigned"
  }
];

export const auditRetentionPreview = {
  retentionDays: 365,
  candidateCount: 0,
  deletionAllowed: false,
  policy: "Preview only; deletion requires a reviewed maintenance workflow."
} as const;

export function totalAITokens(rows: AIUsageCostPreview[]) {
  return rows.reduce((total, row) => total + row.totalTokens, 0);
}

export function hasBlockingOperationFailure(checks: ReadinessCheck[]) {
  return checks.some((check) => check.status === "FAIL");
}
