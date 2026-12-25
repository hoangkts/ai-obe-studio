import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AiobeRole =
  | "STUDENT"
  | "TEACHER"
  | "STUDIO_INSTRUCTOR"
  | "PROGRAM_CHAIR"
  | "FACULTY_ADMIN"
  | "QA_ADMIN"
  | "ACCREDITATION_REVIEWER"
  | "SYSTEM_ADMIN";

export type ScopeType = "ORGANIZATION" | "FACULTY" | "DEPARTMENT" | "PROGRAM" | "COURSE";

interface AuthState {
  role: AiobeRole;
  userId: string;
  scopeType: ScopeType;
  scopeId: string;
  displayName: string;
  setRole: (role: AiobeRole) => void;
  setAuth: (auth: Partial<Omit<AuthState, "setRole" | "setAuth">>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: "PROGRAM_CHAIR",
      userId: "dev-user-id",
      scopeType: "PROGRAM",
      scopeId: "dev-program-id",
      displayName: "Dev User",
      setRole: (role) => set({ role }),
      setAuth: (auth) => set(auth),
    }),
    { name: "aiobe-auth" }
  )
);

// Role metadata for display
export const ROLE_META: Record<AiobeRole, { label: string; color: string; defaultPath: string }> = {
  STUDENT:                { label: "Student",               color: "badge-blue",   defaultPath: "/studio" },
  TEACHER:                { label: "Teacher",               color: "badge-teal",   defaultPath: "/studio/board" },
  STUDIO_INSTRUCTOR:      { label: "Studio Instructor",     color: "badge-violet", defaultPath: "/studio/board" },
  PROGRAM_CHAIR:          { label: "Program Chair",         color: "badge-gold",   defaultPath: "/obe" },
  FACULTY_ADMIN:          { label: "Faculty Admin",         color: "badge-ink",    defaultPath: "/obe" },
  QA_ADMIN:               { label: "QA Admin",              color: "badge-rose",   defaultPath: "/quality" },
  ACCREDITATION_REVIEWER: { label: "Accreditation Reviewer",color: "badge-muted",  defaultPath: "/quality" },
  SYSTEM_ADMIN:           { label: "System Admin",          color: "badge-muted",  defaultPath: "/operations" },
};
