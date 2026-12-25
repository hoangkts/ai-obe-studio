export type KnowledgeSourcePreview = {
  title: string;
  course: string;
  uri: string;
  ingestionStatus: "REGISTERED" | "INGESTED" | "FAILED";
  chunkCount: number;
  embeddingModel: string;
};

export type CitationPreview = {
  query: string;
  source: string;
  chunk: string;
  score: number;
  scope: string;
};

export type EvidenceTagSuggestionPreview = {
  evidence: string;
  outcome: string;
  confidence: number;
  status: "Pending" | "Approved" | "Rejected";
  reviewer: string;
};

export const knowledgeSources: KnowledgeSourcePreview[] = [
  {
    title: "Course A site evidence guide",
    course: "Architecture Studio 2026",
    uri: "kb://phase7/course-a-site-evidence",
    ingestionStatus: "INGESTED",
    chunkCount: 4,
    embeddingModel: "nomic-embed-text"
  },
  {
    title: "Program accreditation handbook",
    course: "Institutional",
    uri: "kb://program/accreditation-handbook",
    ingestionStatus: "INGESTED",
    chunkCount: 9,
    embeddingModel: "hashing-32 fallback"
  },
  {
    title: "Legacy portfolio notes",
    course: "Architecture Studio 2026",
    uri: "kb://legacy/portfolio-notes",
    ingestionStatus: "FAILED",
    chunkCount: 0,
    embeddingModel: "pending"
  }
];

export const citationPreviews: CitationPreview[] = [
  {
    query: "How should climate data connect to site design decisions?",
    source: "Course A site evidence guide",
    chunk: "Chunk 1",
    score: 0.91,
    scope: "COURSE_VERSION"
  },
  {
    query: "What evidence supports CLO1 and PI2.1?",
    source: "Program accreditation handbook",
    chunk: "Chunk 6",
    score: 0.78,
    scope: "GLOBAL"
  }
];

export const evidenceTagSuggestions: EvidenceTagSuggestionPreview[] = [
  {
    evidence: "Phase 7 evidence for AI tag review",
    outcome: "CLO1",
    confidence: 0.85,
    status: "Pending",
    reviewer: "Awaiting teacher"
  },
  {
    evidence: "Phase 7 evidence for AI tag review",
    outcome: "PI2.1",
    confidence: 0.85,
    status: "Approved",
    reviewer: "Studio teacher"
  },
  {
    evidence: "Phase 7 evidence for AI tag review",
    outcome: "PLO2",
    confidence: 0.85,
    status: "Rejected",
    reviewer: "QA reviewer"
  }
];

export const knowledgeSignals = [
  { label: "Ingested sources", value: "13", tone: "good" },
  { label: "Indexed chunks", value: "126", tone: "neutral" },
  { label: "Scoped retrievals", value: "41", tone: "neutral" },
  { label: "Pending tag reviews", value: "7", tone: "attention" }
] as const;
