import { describe, expect, it } from "vitest";
import { CORE_OBE_ENTITIES, CRITICAL_OBE_RULES, getObeFoundation } from "../src";

describe("OBE foundation", () => {
  it("keeps evidence and attainment as core academic entities", () => {
    expect(CORE_OBE_ENTITIES).toContain("Evidence");
    expect(CORE_OBE_ENTITIES).toContain("AttainmentRecord");
  });

  it("preserves the rule that AI is advisory", () => {
    expect(CRITICAL_OBE_RULES.join(" ")).toContain("AI feedback is advisory");
  });

  it("exposes role-aware workspace guidance", () => {
    expect(getObeFoundation().roleWorkspaces).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ role: "Program Chair" }),
        expect.objectContaining({ role: "QA/Admin" })
      ])
    );
  });
});
