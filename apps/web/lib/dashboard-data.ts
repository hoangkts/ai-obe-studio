export const firstBacklogItems = [
  "Bootstrap API, web, and shared domain package",
  "Implement Organization, Faculty, Department, and Program",
  "Implement CurriculumVersion, PLO, PI, CourseVersion, CLO, and mappings",
  "Add assessment/rubric publication guardrails",
  "Implement StudioProject, Mission, Challenge, Submission, Reflection, and PeerReview foundation",
  "Add audit log and scoped authorization foundation"
] as const;

export type QualitySignal = {
  label: string;
  value: string;
  tone: "neutral" | "attention" | "good";
};

export type CourseAttainmentMetric = {
  targetType: "CLO" | "PI" | "PLO";
  code: string;
  title: string;
  averageScore: number;
  achievedRate: number;
  evidenceCount: number;
};

export type EvidenceCoverageItem = {
  outcome: string;
  title: string;
  totalEvidence: number;
  acceptedEvidence: number;
  status: "Covered" | "Needs review" | "No evidence";
};

export type CQIActionPreview = {
  target: string;
  title: string;
  rootCause: string;
  plannedAction: string;
  owner: string;
  dueAt: string;
  status: "Open" | "In progress" | "Completed";
};

export type AccreditationExportPreview = {
  title: string;
  evidenceCount: number;
  attainmentRecordCount: number;
  cqiActionCount: number;
  auditLogCount: number;
  generatedAt: string;
};

export type AuditTrailItem = {
  action: string;
  entity: string;
  actor: string;
  createdAt: string;
};

export const qualitySignals: QualitySignal[] = [
  { label: "Accepted evidence", value: "86", tone: "good" },
  { label: "Outcome gaps", value: "7", tone: "attention" },
  { label: "CQI actions", value: "12", tone: "neutral" },
  { label: "Export readiness", value: "92%", tone: "good" }
];

export const courseAttainmentMetrics: CourseAttainmentMetric[] = [
  {
    targetType: "CLO",
    code: "CLO1",
    title: "Analyze design brief, users, and site context.",
    averageScore: 78,
    achievedRate: 82,
    evidenceCount: 28
  },
  {
    targetType: "PI",
    code: "PI2.1",
    title: "Collect and interpret site data.",
    averageScore: 74,
    achievedRate: 76,
    evidenceCount: 24
  },
  {
    targetType: "PLO",
    code: "PLO2",
    title: "Analyze natural, social, climate, and urban context.",
    averageScore: 69,
    achievedRate: 64,
    evidenceCount: 18
  }
];

export const evidenceCoverageItems: EvidenceCoverageItem[] = [
  {
    outcome: "CLO1",
    title: "Analyze design brief, users, and site context.",
    totalEvidence: 31,
    acceptedEvidence: 28,
    status: "Covered"
  },
  {
    outcome: "PI2.1",
    title: "Collect and interpret site data.",
    totalEvidence: 27,
    acceptedEvidence: 21,
    status: "Needs review"
  },
  {
    outcome: "PI2.4",
    title: "Translate site analysis into design decisions.",
    totalEvidence: 8,
    acceptedEvidence: 0,
    status: "No evidence"
  }
];

export const cqiActionBoard: CQIActionPreview[] = [
  {
    target: "PLO2 / PI2.4",
    title: "Strengthen design-decision evidence",
    rootCause: "Students collect site data but do not connect it explicitly to design decisions.",
    plannedAction: "Add a mid-project critique checkpoint focused on evidence-to-decision traceability.",
    owner: "Program Chair",
    dueAt: "2026-06-30",
    status: "In progress"
  },
  {
    target: "CLO1",
    title: "Normalize evidence review criteria",
    rootCause: "Teacher feedback uses inconsistent language for context analysis evidence.",
    plannedAction: "Publish a shared rubric annotation guide for studio instructors.",
    owner: "QA Admin",
    dueAt: "2026-07-15",
    status: "Open"
  },
  {
    target: "PI2.1",
    title: "Close missing citation trail",
    rootCause: "Some accepted evidence lacks source-document references.",
    plannedAction: "Review evidence snapshots before accreditation package generation.",
    owner: "Evidence Reviewer",
    dueAt: "2026-05-20",
    status: "Completed"
  }
];

export const accreditationExportPreview: AccreditationExportPreview = {
  title: "Architecture Studio 2026 accreditation package",
  evidenceCount: 86,
  attainmentRecordCount: 144,
  cqiActionCount: 12,
  auditLogCount: 58,
  generatedAt: "2026-04-29 21:40"
};

export const auditTrailPreview: AuditTrailItem[] = [
  {
    action: "AccreditationExportRecord.created",
    entity: "Architecture Studio package",
    actor: "QA Admin",
    createdAt: "2026-04-29 21:40"
  },
  {
    action: "CQIAction.updated",
    entity: "Strengthen design-decision evidence",
    actor: "Program Chair",
    createdAt: "2026-04-29 21:35"
  },
  {
    action: "AttainmentRecord.overridden",
    entity: "PLO2 / AOBE-ARCH-031",
    actor: "QA Admin",
    createdAt: "2026-04-29 21:28"
  }
];

export function calculateExportReadiness(preview: AccreditationExportPreview) {
  const requiredSignals = [
    preview.evidenceCount > 0,
    preview.attainmentRecordCount > 0,
    preview.cqiActionCount > 0,
    preview.auditLogCount > 0
  ];
  return Math.round((requiredSignals.filter(Boolean).length / requiredSignals.length) * 100);
}
