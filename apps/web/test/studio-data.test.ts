import { describe, expect, it } from "vitest";
import { activeStudioProject, critiqueWorkflow, studioMissions } from "../lib/studio-data";

describe("studio workspace data", () => {
  it("keeps studio work connected to OBE outcomes", () => {
    expect(activeStudioProject.mappedOutcomes.join(" ")).toContain("CLO1");
    expect(activeStudioProject.mappedOutcomes.join(" ")).toContain("PI2.1");
    expect(studioMissions.every((mission) => mission.outcomeSignals.length > 0)).toBe(true);
  });

  it("keeps peer critique separate from teacher feedback", () => {
    expect(critiqueWorkflow.join(" ")).toContain("Peer critique");
    expect(critiqueWorkflow.join(" ")).toContain("teacher feedback");
  });
});
