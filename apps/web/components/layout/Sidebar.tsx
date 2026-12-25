"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Map, FileText, Layers,
  FlaskConical, BarChart3, Brain, FolderKanban,
  ShieldCheck, Settings, GraduationCap, Zap,
} from "lucide-react";
import { useAuthStore, type AiobeRole } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: AiobeRole[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV: NavSection[] = [
  {
    title: "Core",
    items: [
      { label: "Overview", href: "/", icon: LayoutDashboard },
      { label: "OBE Setup", href: "/obe", icon: BookOpen, roles: ["PROGRAM_CHAIR","FACULTY_ADMIN","QA_ADMIN","SYSTEM_ADMIN"] },
      { label: "Mapping Matrix", href: "/obe/mapping", icon: Map, roles: ["PROGRAM_CHAIR","FACULTY_ADMIN","QA_ADMIN","SYSTEM_ADMIN"] },
    ],
  },
  {
    title: "Learning",
    items: [
      { label: "Studio", href: "/studio", icon: Layers },
      { label: "Submissions", href: "/submissions", icon: FileText },
      { label: "Assessment & Rubric", href: "/assessment", icon: FlaskConical, roles: ["TEACHER","STUDIO_INSTRUCTOR","PROGRAM_CHAIR","QA_ADMIN","SYSTEM_ADMIN"] },
      { label: "Grading", href: "/grading", icon: GraduationCap, roles: ["TEACHER","STUDIO_INSTRUCTOR","SYSTEM_ADMIN"] },
    ],
  },
  {
    title: "Outcomes",
    items: [
      { label: "Evidence Bank", href: "/evidence", icon: FolderKanban },
      { label: "Attainment", href: "/attainment", icon: BarChart3 },
      { label: "AI Tutor", href: "/ai", icon: Brain },
      { label: "Knowledge Base", href: "/knowledge", icon: Zap, roles: ["TEACHER","PROGRAM_CHAIR","QA_ADMIN","SYSTEM_ADMIN"] },
    ],
  },
  {
    title: "Quality",
    items: [
      { label: "Portfolio", href: "/portfolio", icon: BookOpen },
      { label: "Quality Dashboard", href: "/quality", icon: ShieldCheck, roles: ["PROGRAM_CHAIR","QA_ADMIN","ACCREDITATION_REVIEWER","SYSTEM_ADMIN"] },
      { label: "Operations", href: "/operations", icon: Settings, roles: ["QA_ADMIN","SYSTEM_ADMIN"] },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { role, displayName } = useAuthStore();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-name">AI-OBE Studio</div>
        <div className="sidebar-logo-tag">Outcome-Based Learning Platform</div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV.map((section) => {
          const visible = section.items.filter(
            (item) => !item.roles || item.roles.includes(role)
          );
          if (visible.length === 0) return null;
          return (
            <div key={section.title}>
              <div className="sidebar-section">{section.title}</div>
              {visible.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn("sidebar-item", isActive && "active")}
                  >
                    <Icon className="sidebar-item-icon" size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-item" style={{ cursor: "default" }}>
          <div
            style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "hsl(168 47% 28% / 0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, color: "#4aded0", flexShrink: 0,
            }}
          >
            {displayName.charAt(0)}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "hsl(var(--sidebar-fg))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</div>
            <div style={{ fontSize: 11, color: "hsl(var(--sidebar-muted))" }}>{role.replace(/_/g, " ")}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
