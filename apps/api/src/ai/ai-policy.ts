export const AI_ADVISORY_NOTICE =
  "AI-generated advisory feedback. Teacher feedback and official grading remain authoritative.";

export type StructuredAICritique = {
  advisoryNotice: string;
  summary: string;
  strengths: string[];
  risks: string[];
  questions: string[];
  suggestedNextSteps: string[];
  academicIntegrityReminder: string;
};

export type BuildCritiqueInput = {
  submissionTitle: string;
  submissionContent?: string | null;
  prompt: string;
  focus?: string;
};

export function buildStructuredCritique(input: BuildCritiqueInput): StructuredAICritique {
  const content = input.submissionContent?.trim() || "No submission content was provided.";
  const focusText = input.focus?.trim() || "the stated learning outcomes and studio evidence";
  const hasEvidenceLanguage = /evidence|site|data|analysis|mapping|source/i.test(content);

  return {
    advisoryNotice: AI_ADVISORY_NOTICE,
    summary: `Advisory critique for "${input.submissionTitle}" focused on ${focusText}.`,
    strengths: [
      hasEvidenceLanguage
        ? "The draft references evidence and can be reviewed against outcome mappings."
        : "The draft gives a starting point for discussion and revision.",
      "The response can be improved through clearer links between claims, evidence, and design decisions."
    ],
    risks: [
      "Do not treat this AI critique as teacher feedback or an official grade.",
      "Any unsupported design claim should be checked against source evidence before submission."
    ],
    questions: [
      "Which claim is most important for the intended CLO or PI?",
      "What evidence would let a teacher verify that claim independently?"
    ],
    suggestedNextSteps: [
      "Mark the strongest evidence beside the relevant design claim.",
      "Revise one paragraph so the claim, evidence, and implication are visible together."
    ],
    academicIntegrityReminder: "Declare AI use where required and do not submit AI text as final work without review."
  };
}

export function assertNoOfficialGradeShape(value: Record<string, unknown>) {
  const forbiddenKeys = ["score", "grade", "officialScore", "rubricScore", "attainment"];
  return forbiddenKeys.every((key) => !(key in value));
}
