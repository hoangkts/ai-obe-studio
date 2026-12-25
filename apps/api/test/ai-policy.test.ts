import { describe, expect, it } from "vitest";
import { AI_ADVISORY_NOTICE, assertNoOfficialGradeShape, buildStructuredCritique } from "../src/ai/ai-policy";

describe("AI policy output", () => {
  it("keeps critique structured and advisory", () => {
    const critique = buildStructuredCritique({
      submissionTitle: "Climate-responsive library",
      submissionContent: "The site evidence and climate analysis support the public frontage decision.",
      prompt: "Critique my evidence trace.",
      focus: "CLO1"
    });

    expect(critique.advisoryNotice).toBe(AI_ADVISORY_NOTICE);
    expect(critique.strengths.length).toBeGreaterThan(0);
    expect(critique.risks.join(" ")).toContain("official grade");
    expect(assertNoOfficialGradeShape(critique as unknown as Record<string, unknown>)).toBe(true);
  });

  it("detects shapes that try to include official grading fields", () => {
    expect(assertNoOfficialGradeShape({ feedback: "Helpful", officialScore: 92 })).toBe(false);
  });
});
