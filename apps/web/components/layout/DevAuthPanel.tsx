"use client";
import { useState } from "react";
import { useAuthStore, ROLE_META, type AiobeRole } from "@/lib/stores/authStore";

const ALL_ROLES: AiobeRole[] = [
  "STUDENT",
  "TEACHER",
  "STUDIO_INSTRUCTOR",
  "PROGRAM_CHAIR",
  "FACULTY_ADMIN",
  "QA_ADMIN",
  "ACCREDITATION_REVIEWER",
  "SYSTEM_ADMIN",
];

export function DevAuthPanel() {
  const { role, setRole, setAuth } = useAuthStore();
  const [open, setOpen] = useState(false);

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="dev-panel">
      <div className="dev-panel-title" onClick={() => setOpen(!open)} style={{ cursor: "pointer" }}>
        🛠 Dev Role Switcher {open ? "▲" : "▼"}
      </div>
      {open && (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {ALL_ROLES.map((r) => (
            <button
              key={r}
              className={`dev-role-btn ${role === r ? "active" : ""}`}
              onClick={() => {
                setAuth({
                  role: r,
                  userId: `dev-${r.toLowerCase().replace(/_/g, "-")}-id`,
                  scopeType: r === "STUDENT" || r === "TEACHER" ? "COURSE" : "PROGRAM",
                  scopeId: `dev-scope-id`,
                  displayName: ROLE_META[r].label,
                });
              }}
            >
              {ROLE_META[r].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
