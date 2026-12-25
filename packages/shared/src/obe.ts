export const OBE_PILLARS = [
  "OBE Core",
  "Studio Learning",
  "AI Assistance",
  "Portfolio",
  "Quality Dashboard / Accreditation"
] as const;

export const CORE_OBE_ENTITIES = [
  "Organization",
  "Faculty",
  "Department",
  "Program",
  "CurriculumVersion",
  "PLO",
  "PI",
  "Course",
  "CourseVersion",
  "CLO",
  "Rubric",
  "RubricCriterion",
  "Assessment",
  "Submission",
  "Evidence",
  "AttainmentRecord",
  "Portfolio"
] as const;

export const CRITICAL_OBE_RULES = [
  "Curriculum, outcomes, courses, rubrics, assessments, mappings, evidence, and attainment must be versioned or version-aware.",
  "Historical academic data must not be overwritten or hard-deleted.",
  "Every outcome-contributing assessment must map to CLO and/or PI.",
  "Evidence must be traceable to submission, feedback, rubric score, author, timestamp, course, and outcome mapping.",
  "AI feedback is advisory and must never replace teacher judgment or official grading."
] as const;

export const ROLE_WORKSPACES = [
  {
    role: "Student",
    focus: ["studio", "submissions", "AI tutor", "feedback", "skill map", "portfolio"]
  },
  {
    role: "Teacher",
    focus: ["course studio", "rubric", "review board", "class analytics"]
  },
  {
    role: "Program Chair",
    focus: ["PLO/CLO mapping", "attainment dashboard", "CQI"]
  },
  {
    role: "QA/Admin",
    focus: ["evidence bank", "accreditation export", "audit logs"]
  }
] as const;

export type ObEPillar = (typeof OBE_PILLARS)[number];
export type CoreObeEntity = (typeof CORE_OBE_ENTITIES)[number];
export type RoleWorkspace = (typeof ROLE_WORKSPACES)[number];

export function getObeFoundation() {
  return {
    pillars: OBE_PILLARS,
    entities: CORE_OBE_ENTITIES,
    rules: CRITICAL_OBE_RULES,
    roleWorkspaces: ROLE_WORKSPACES
  };
}
