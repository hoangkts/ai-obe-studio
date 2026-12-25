import { PortfolioVisibility } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { canReadPortfolio } from "../src/portfolio/portfolio-visibility.policy";

describe("portfolio visibility policy", () => {
  const portfolio = {
    studentUserId: "student-1",
    visibility: PortfolioVisibility.PRIVATE,
    publishedAt: null
  };

  it("keeps private portfolios visible only to owner and academic reviewers", () => {
    expect(canReadPortfolio({ role: "STUDENT", userId: "student-1", scopeType: null, scopeId: null }, portfolio)).toBe(true);
    expect(canReadPortfolio({ role: "TEACHER", userId: "teacher-1", scopeType: null, scopeId: null }, portfolio)).toBe(true);
    expect(canReadPortfolio({ role: "EMPLOYER", userId: "employer-1", scopeType: null, scopeId: null }, portfolio)).toBe(false);
  });

  it("allows mentor and employer access only when published for that audience", () => {
    expect(
      canReadPortfolio(
        { role: "EMPLOYER", userId: "employer-1", scopeType: null, scopeId: null },
        { ...portfolio, visibility: PortfolioVisibility.MENTOR_EMPLOYER, publishedAt: new Date("2026-01-01") }
      )
    ).toBe(true);
    expect(
      canReadPortfolio(
        { role: "EMPLOYER", userId: "employer-1", scopeType: null, scopeId: null },
        { ...portfolio, visibility: PortfolioVisibility.INSTITUTION, publishedAt: new Date("2026-01-01") }
      )
    ).toBe(false);
  });
});
