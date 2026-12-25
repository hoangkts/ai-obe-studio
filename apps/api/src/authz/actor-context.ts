export const MEMBERSHIP_ROLES = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "MENTOR",
  "EMPLOYER",
  "SYSTEM_ADMIN"
] as const;

export const MEMBERSHIP_SCOPE_TYPES = [
  "ORGANIZATION",
  "FACULTY",
  "DEPARTMENT",
  "PROGRAM",
  "COURSE",
  "COURSE_VERSION"
] as const;

export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];
export type MembershipScopeType = (typeof MEMBERSHIP_SCOPE_TYPES)[number];

export type ActorContext = {
  userId: string | null;
  role: MembershipRole;
  scopeType: MembershipScopeType | null;
  scopeId: string | null;
};

export const OBE_READ_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN"
];

export const OBE_MANAGEMENT_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const ASSESSMENT_AUTHOR_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const STUDIO_READ_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "MENTOR",
  "SYSTEM_ADMIN"
];

export const STUDIO_AUTHOR_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const STUDIO_PARTICIPANT_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "MENTOR",
  "PROGRAM_CHAIR",
  "SYSTEM_ADMIN"
];

export const EVIDENCE_READ_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "MENTOR",
  "SYSTEM_ADMIN"
];

export const EVIDENCE_REVIEW_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const EVIDENCE_BANK_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN"
];

export const GRADING_AUTHOR_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "SYSTEM_ADMIN"
];

export const ATTAINMENT_READ_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN"
];

export const ATTAINMENT_MANAGEMENT_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const AI_ASSISTANT_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "MENTOR",
  "PROGRAM_CHAIR",
  "SYSTEM_ADMIN"
];

export const KNOWLEDGE_READ_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "MENTOR",
  "SYSTEM_ADMIN"
];

export const KNOWLEDGE_AUTHOR_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const PORTFOLIO_READ_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "MENTOR",
  "EMPLOYER",
  "SYSTEM_ADMIN"
];

export const PORTFOLIO_AUTHOR_ROLES: readonly MembershipRole[] = ["STUDENT", "SYSTEM_ADMIN"];

export const PORTFOLIO_POLICY_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const DASHBOARD_READ_ROLES: readonly MembershipRole[] = [
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN"
];

export const CQI_MANAGEMENT_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const ACCREDITATION_EXPORT_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const OPERATIONS_READ_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const OPERATIONS_MANAGEMENT_ROLES: readonly MembershipRole[] = ["QA_ADMIN", "SYSTEM_ADMIN"];

export const PILOT_SUPPORT_ROLES: readonly MembershipRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];

export const PILOT_SUPPORT_MANAGEMENT_ROLES: readonly MembershipRole[] = [
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "SYSTEM_ADMIN"
];
