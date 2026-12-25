"use client";
import { usePathname } from "next/navigation";
import { Moon, Sun, Bell } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuthStore, ROLE_META } from "@/lib/stores/authStore";

const PATH_TITLES: Record<string, string[]> = {
  "/":            ["AI-OBE Studio", "Overview"],
  "/obe":         ["OBE Setup", "Programs & Curriculum"],
  "/obe/mapping": ["OBE Setup", "Mapping Matrix"],
  "/studio":      ["Learning", "Studio Workspace"],
  "/submissions": ["Learning", "Submissions"],
  "/assessment":  ["Learning", "Assessment & Rubric"],
  "/grading":     ["Learning", "Grading Board"],
  "/evidence":    ["Outcomes", "Evidence Bank"],
  "/attainment":  ["Outcomes", "Attainment Dashboard"],
  "/ai":          ["Outcomes", "AI Tutor"],
  "/knowledge":   ["Outcomes", "Knowledge Base"],
  "/portfolio":   ["Quality", "Portfolio"],
  "/quality":     ["Quality", "Quality Dashboard"],
  "/operations":  ["Quality", "Operations"],
};

export function Topbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { role } = useAuthStore();

  const key = Object.keys(PATH_TITLES)
    .filter((k) => pathname.startsWith(k) && k !== "/")
    .sort((a, b) => b.length - a.length)[0] ?? "/";
  const [section, title] = PATH_TITLES[key] ?? ["AI-OBE Studio", "Overview"];
  const roleMeta = ROLE_META[role];

  return (
    <header className="topbar-fixed">
      {/* Breadcrumb */}
      <div className="topbar-breadcrumb">
        <span>{section}</span>
        <span className="topbar-breadcrumb-sep">/</span>
        <span className="topbar-breadcrumb-current">{title}</span>
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Role badge */}
        <span className={`badge ${roleMeta.color}`}>
          {roleMeta.label}
        </span>

        {/* Notifications */}
        <button className="btn btn-ghost btn-icon" title="Notifications" aria-label="Notifications">
          <Bell size={16} />
        </button>

        {/* Theme toggle */}
        <button
          className="btn btn-ghost btn-icon"
          title="Toggle theme"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
