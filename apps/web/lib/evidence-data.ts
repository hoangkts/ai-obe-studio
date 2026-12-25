export type EvidenceRecord = {
  source: "Submission file" | "Teacher feedback" | "Peer critique";
  title: string;
  student: string;
  course: string;
  reviewStatus: "Pending" | "Accepted" | "Needs revision";
  outcomes: string[];
  snapshotCount: number;
};

export const evidenceFilters = [
  "Program",
  "Course",
  "CLO",
  "PI",
  "PLO",
  "Student",
  "Assessment",
  "Date range"
] as const;

export const evidenceRecords: EvidenceRecord[] = [
  {
    source: "Submission file",
    title: "Site evidence board file",
    student: "AOBE-ARCH-042",
    course: "Architecture Studio 2026",
    reviewStatus: "Accepted",
    outcomes: ["CLO1", "PI2.1", "PLO2"],
    snapshotCount: 6
  },
  {
    source: "Teacher feedback",
    title: "Teacher feedback on site evidence",
    student: "AOBE-ARCH-042",
    course: "Architecture Studio 2026",
    reviewStatus: "Pending",
    outcomes: ["CLO1", "PI2.1", "PLO2"],
    snapshotCount: 5
  },
  {
    source: "Peer critique",
    title: "Peer critique on threshold diagram",
    student: "AOBE-ARCH-017",
    course: "Architecture Studio 2026",
    reviewStatus: "Needs revision",
    outcomes: ["CLO1", "PI2.1"],
    snapshotCount: 4
  }
];

export const evidenceWorkflow = [
  "Files are registered as object metadata; binary content stays outside PostgreSQL.",
  "Evidence records store mapping snapshots at creation time.",
  "QA/Admin review changes status without deleting academic records."
] as const;
