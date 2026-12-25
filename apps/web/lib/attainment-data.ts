export type FormulaType =
  | "WEIGHTED_AVERAGE"
  | "FINAL_ASSESSMENT_ONLY"
  | "HIGHEST_ACHIEVED_LEVEL"
  | "LATEST_N_ATTEMPTS"
  | "THRESHOLD_PASS_FAIL";

export type AttainmentTargetType = "CLO" | "PI" | "PLO";

export type AttainmentRecordPreview = {
  targetType: AttainmentTargetType;
  code: string;
  title: string;
  normalizedScore: number;
  threshold: number;
  achieved: boolean;
  evidenceCount: number;
  reviewStatus: "Ready" | "Review" | "Override";
};

export type GradingQueueItem = {
  submission: string;
  student: string;
  rubric: string;
  scoredCriteria: number;
  totalCriteria: number;
  status: "Ready" | "In progress" | "Blocked";
};

export type CalculationRunPreview = {
  targetType: AttainmentTargetType;
  formula: FormulaType;
  recordsGenerated: number;
  completedAt: string;
  startedBy: string;
  status: "Completed" | "Needs review";
};

export type OverrideReviewItem = {
  target: string;
  reviewer: string;
  reason: string;
  reviewedAt: string;
};

export const formulaOptions: FormulaType[] = [
  "WEIGHTED_AVERAGE",
  "FINAL_ASSESSMENT_ONLY",
  "HIGHEST_ACHIEVED_LEVEL",
  "LATEST_N_ATTEMPTS",
  "THRESHOLD_PASS_FAIL"
];

export const attainmentSummary = [
  { label: "CLO attained", value: "82%", targetType: "CLO" },
  { label: "PI attained", value: "76%", targetType: "PI" },
  { label: "PLO attained", value: "71%", targetType: "PLO" },
  { label: "Manual reviews", value: "3", targetType: "Review" }
] as const;

export const gradingQueue: GradingQueueItem[] = [
  {
    submission: "Site evidence board for grading",
    student: "AOBE-ARCH-042",
    rubric: "Site evidence attainment rubric",
    scoredCriteria: 4,
    totalCriteria: 4,
    status: "Ready"
  },
  {
    submission: "Peer-informed design argument",
    student: "AOBE-ARCH-017",
    rubric: "Critique response rubric",
    scoredCriteria: 2,
    totalCriteria: 4,
    status: "In progress"
  },
  {
    submission: "Climate section study",
    student: "AOBE-ARCH-031",
    rubric: "Evidence trace rubric",
    scoredCriteria: 0,
    totalCriteria: 3,
    status: "Blocked"
  }
];

export const attainmentRecords: AttainmentRecordPreview[] = [
  {
    targetType: "CLO",
    code: "CLO1",
    title: "Analyze design brief, users, and site context.",
    normalizedScore: 80,
    threshold: 70,
    achieved: true,
    evidenceCount: 14,
    reviewStatus: "Ready"
  },
  {
    targetType: "PI",
    code: "PI2.1",
    title: "Collect and interpret site data.",
    normalizedScore: 76,
    threshold: 70,
    achieved: true,
    evidenceCount: 12,
    reviewStatus: "Review"
  },
  {
    targetType: "PLO",
    code: "PLO2",
    title: "Analyze natural, social, climate, and urban context.",
    normalizedScore: 68,
    threshold: 70,
    achieved: false,
    evidenceCount: 9,
    reviewStatus: "Override"
  }
];

export const calculationRuns: CalculationRunPreview[] = [
  {
    targetType: "CLO",
    formula: "WEIGHTED_AVERAGE",
    recordsGenerated: 28,
    completedAt: "2026-04-29 19:20",
    startedBy: "QA Admin",
    status: "Completed"
  },
  {
    targetType: "PI",
    formula: "LATEST_N_ATTEMPTS",
    recordsGenerated: 24,
    completedAt: "2026-04-29 19:26",
    startedBy: "Program Chair",
    status: "Needs review"
  },
  {
    targetType: "PLO",
    formula: "THRESHOLD_PASS_FAIL",
    recordsGenerated: 8,
    completedAt: "2026-04-29 19:31",
    startedBy: "QA Admin",
    status: "Completed"
  }
];

export const overrideReviews: OverrideReviewItem[] = [
  {
    target: "CLO1 / AOBE-ARCH-042",
    reviewer: "QA Admin",
    reason: "Reviewer adjusted the score after checking rubric score evidence.",
    reviewedAt: "2026-04-29 19:38"
  },
  {
    target: "PLO2 / AOBE-ARCH-031",
    reviewer: "Program Chair",
    reason: "Additional evidence was accepted after the mapped submission was reviewed.",
    reviewedAt: "2026-04-29 19:42"
  }
];
