import { describe, expect, it } from "vitest";
import {
  portfolioEvidenceCandidates,
  portfolioProjects,
  portfolioVisibilityOptions,
  publishedPortfolioPreview
} from "../lib/portfolio-data";

describe("portfolio data", () => {
  it("builds portfolio projects from outcome-linked evidence", () => {
    expect(portfolioProjects.every((project) => project.outcomes.length > 0 && project.evidenceCount > 0)).toBe(true);
  });

  it("keeps pending evidence visible but not treated as accepted", () => {
    expect(portfolioEvidenceCandidates.some((candidate) => candidate.reviewStatus === "Pending")).toBe(true);
    expect(portfolioEvidenceCandidates.some((candidate) => candidate.reviewStatus === "Accepted")).toBe(true);
  });

  it("keeps visibility private by default and publication consent explicit", () => {
    expect(portfolioVisibilityOptions[0]?.label).toBe("Private");
    expect(portfolioVisibilityOptions[0]?.selected).toBe(true);
    expect(publishedPortfolioPreview.consent).toContain("consent");
  });
});
