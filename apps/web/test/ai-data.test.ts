import { describe, expect, it } from "vitest";
import { aiAdvisoryNotice, aiCritiques, aiTutorThreads, aiUsageDeclarations } from "../lib/ai-data";

describe("AI assistance data", () => {
  it("labels AI critique as advisory", () => {
    expect(aiAdvisoryNotice).toContain("advisory");
    expect(aiCritiques.every((critique) => critique.advisoryNotice === aiAdvisoryNotice)).toBe(true);
  });

  it("requires tutor answers to cite sources or mark no reliable source", () => {
    expect(aiTutorThreads.every((thread) => thread.citations.length > 0 || thread.noReliableSource)).toBe(true);
  });

  it("keeps student AI usage declarations visible", () => {
    expect(aiUsageDeclarations.every((declaration) => declaration.usageType.length > 0)).toBe(true);
  });
});
