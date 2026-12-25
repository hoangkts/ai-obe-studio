export type PortfolioEvidenceCandidate = {
  title: string;
  source: "Submission" | "Rubric score" | "Teacher feedback";
  reviewStatus: "Accepted" | "Pending";
  outcomes: string[];
};

export type PortfolioProjectPreview = {
  title: string;
  description: string;
  reflection: string;
  evidenceCount: number;
  outcomes: string[];
};

export type PortfolioVisibilityOption = {
  label: "Private" | "Institution" | "Mentor and employer" | "Public";
  selected: boolean;
  requiresConsent: boolean;
};

export const portfolioSignals = [
  { label: "Projects", value: "3", tone: "neutral" },
  { label: "Accepted evidence", value: "8", tone: "good" },
  { label: "Pending links", value: "2", tone: "attention" },
  { label: "Published views", value: "1", tone: "neutral" }
] as const;

export const portfolioProjects: PortfolioProjectPreview[] = [
  {
    title: "Climate threshold project",
    description: "A studio project connecting climate data, circulation, and shaded public thresholds.",
    reflection: "The accepted evidence helped translate site analysis into a professional design argument.",
    evidenceCount: 3,
    outcomes: ["CLO1", "PI2.1", "PLO2"]
  },
  {
    title: "Civic frontage study",
    description: "A portfolio-ready summary of user flow and frontage decisions.",
    reflection: "Peer and teacher critique clarified which claims should remain visible in the portfolio.",
    evidenceCount: 2,
    outcomes: ["CLO1", "PI2.1"]
  }
];

export const portfolioEvidenceCandidates: PortfolioEvidenceCandidate[] = [
  {
    title: "Accepted site evidence board",
    source: "Submission",
    reviewStatus: "Accepted",
    outcomes: ["CLO1", "PI2.1", "PLO2"]
  },
  {
    title: "Rubric-scored evidence board",
    source: "Rubric score",
    reviewStatus: "Accepted",
    outcomes: ["CLO1", "PI2.1"]
  },
  {
    title: "Draft precedent reflection",
    source: "Teacher feedback",
    reviewStatus: "Pending",
    outcomes: ["CLO1"]
  }
];

export const portfolioVisibilityOptions: PortfolioVisibilityOption[] = [
  { label: "Private", selected: true, requiresConsent: false },
  { label: "Institution", selected: false, requiresConsent: true },
  { label: "Mentor and employer", selected: false, requiresConsent: true },
  { label: "Public", selected: false, requiresConsent: true }
];

export const publishedPortfolioPreview = {
  student: "AOBE-ARCH-042",
  title: "Studio portfolio",
  visibility: "Mentor and employer",
  consent: "Student consent recorded",
  publicationLog: "Portfolio.published"
};
