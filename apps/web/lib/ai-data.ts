export type AICitation = {
  title: string;
  section: string;
  uri: string;
};

export type AICritiqueItem = {
  title: string;
  submission: string;
  advisoryNotice: string;
  strengths: string[];
  risks: string[];
};

export type AITutorThread = {
  question: string;
  answer: string;
  citations: AICitation[];
  noReliableSource: boolean;
};

export type AIUsageDeclarationPreview = {
  student: string;
  submission: string;
  usageType: "NO_AI_USED" | "BRAINSTORMING" | "LANGUAGE_REFINEMENT" | "CRITIQUE" | "PRECEDENT_SEARCH";
  description: string;
};

export const aiAdvisoryNotice =
  "AI-generated advisory feedback. Teacher feedback and official grading remain authoritative.";

export const aiTutorThreads: AITutorThread[] = [
  {
    question: "How should site evidence connect climate data to design decisions?",
    answer:
      "Start with the source-backed claim, then show the evidence and the design implication in the same paragraph.",
    citations: [
      {
        title: "Studio evidence guide",
        section: "Evidence trace",
        uri: "kb://studio/evidence-guide"
      }
    ],
    noReliableSource: false
  },
  {
    question: "What is the cafeteria menu tomorrow?",
    answer: "No reliable knowledge-base source was found for this question.",
    citations: [],
    noReliableSource: true
  }
];

export const aiCritiques: AICritiqueItem[] = [
  {
    title: "AI critique: Climate evidence draft",
    submission: "Climate evidence draft",
    advisoryNotice: aiAdvisoryNotice,
    strengths: [
      "The draft references evidence and can be reviewed against outcome mappings.",
      "The revision path can connect claim, evidence, and design implication."
    ],
    risks: [
      "Do not treat this AI critique as teacher feedback or an official grade.",
      "Unsupported design claims should be checked against source evidence."
    ]
  }
];

export const aiUsageDeclarations: AIUsageDeclarationPreview[] = [
  {
    student: "AOBE-ARCH-042",
    submission: "Climate evidence draft",
    usageType: "CRITIQUE",
    description: "Used AI critique to identify weak evidence links before final revision."
  },
  {
    student: "AOBE-ARCH-017",
    submission: "Peer-informed design argument",
    usageType: "LANGUAGE_REFINEMENT",
    description: "Used AI to refine language after the design decisions were already authored."
  }
];

export const aiUsageSignals = [
  { label: "AI critiques", value: "12", tone: "neutral" },
  { label: "Cited tutor answers", value: "9", tone: "good" },
  { label: "No-source answers", value: "2", tone: "attention" },
  { label: "Declarations", value: "18", tone: "neutral" }
] as const;
