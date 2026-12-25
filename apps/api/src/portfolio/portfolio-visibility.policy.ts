import { PortfolioVisibility } from "@prisma/client";
import { ActorContext } from "../authz/actor-context";

const academicPortfolioReaderRoles = new Set([
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN"
]);

export function isPortfolioOwner(actor: ActorContext, studentUserId: string) {
  return actor.role === "STUDENT" && actor.userId === studentUserId;
}

export function canReadPortfolio(
  actor: ActorContext,
  portfolio: { studentUserId: string; visibility: PortfolioVisibility; publishedAt: Date | null }
) {
  if (isPortfolioOwner(actor, portfolio.studentUserId) || academicPortfolioReaderRoles.has(actor.role)) {
    return true;
  }

  if (!portfolio.publishedAt) {
    return false;
  }

  if (portfolio.visibility === PortfolioVisibility.PUBLIC) {
    return true;
  }

  if (portfolio.visibility === PortfolioVisibility.MENTOR_EMPLOYER) {
    return actor.role === "MENTOR" || actor.role === "EMPLOYER";
  }

  return false;
}

export function canMutatePortfolio(actor: ActorContext, portfolio: { studentUserId: string }) {
  return isPortfolioOwner(actor, portfolio.studentUserId) || actor.role === "SYSTEM_ADMIN";
}

export function canUseInstitutionPolicy(actor: ActorContext) {
  return ["PROGRAM_CHAIR", "FACULTY_ADMIN", "QA_ADMIN", "SYSTEM_ADMIN"].includes(actor.role);
}
