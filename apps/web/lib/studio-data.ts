export type StudioMission = {
  code: string;
  title: string;
  status: "open" | "critique" | "review";
  outcomeSignals: string[];
  challenges: {
    code: string;
    title: string;
    kind: "Design" | "Analysis" | "Reflection";
    conundrum: string;
  }[];
};

export type StudioSubmissionSignal = {
  label: string;
  value: string;
  tone: "neutral" | "attention" | "good";
};

export const activeStudioProject = {
  course: "Architecture Studio 2026",
  projectCode: "SP1",
  title: "Climate-responsive community library",
  brief:
    "Students translate site evidence into a design hypothesis, critique it with peers, and reflect before formal assessment.",
  mappedOutcomes: ["CLO1 Analyze design brief, users, and site context", "PI2.1 Collect and interpret site data"]
} as const;

export const studioMissions: StudioMission[] = [
  {
    code: "M1",
    title: "Read the site before drawing",
    status: "open",
    outcomeSignals: ["CLO1", "PI2.1"],
    challenges: [
      {
        code: "C1",
        title: "Frame the design tension",
        kind: "Design",
        conundrum: "How can the library stay open and civic while controlling heat gain?"
      },
      {
        code: "C2",
        title: "Evidence audit",
        kind: "Analysis",
        conundrum: "Which claim in the first board is not yet supported by site evidence?"
      }
    ]
  },
  {
    code: "M2",
    title: "Convert critique into design moves",
    status: "critique",
    outcomeSignals: ["CLO1", "PI2.1"],
    challenges: [
      {
        code: "C3",
        title: "Peer critique pass",
        kind: "Reflection",
        conundrum: "What changed in your design argument after peer critique?"
      }
    ]
  }
];

export const studioSignals: StudioSubmissionSignal[] = [
  { label: "Active submissions", value: "18", tone: "neutral" },
  { label: "Need reflection", value: "6", tone: "attention" },
  { label: "Peer critiques done", value: "12", tone: "good" }
];

export const critiqueWorkflow = [
  "Teacher schedules critique sessions against missions, not loose calendar notes.",
  "Peer critique is recorded separately from teacher feedback.",
  "Reflection prompts stay attached to submissions as learning artifacts."
] as const;
