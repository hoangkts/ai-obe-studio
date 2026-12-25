"use client";

const PILLARS = [
  { id: "01", label: "OBE Core", desc: "Programs, PLOs, PIs, CLOs, Curriculum Mapping", color: "badge-teal", href: "/obe" },
  { id: "02", label: "Studio Learning", desc: "Missions, Challenges, Critique, Reflection", color: "badge-blue", href: "/studio" },
  { id: "03", label: "AI Assistance", desc: "Tutor, Critique, Evidence Tagging, RAG", color: "badge-violet", href: "/ai" },
  { id: "04", label: "Portfolio", desc: "Evidence-backed professional portfolio", color: "badge-gold", href: "/portfolio" },
  { id: "05", label: "Quality Dashboard", desc: "Attainment, CQI, Accreditation Export", color: "badge-green", href: "/quality" },
];

const QUICK_LINKS = [
  { label: "Evidence Bank", href: "/evidence", icon: "🗂" },
  { label: "Attainment", href: "/attainment", icon: "📊" },
  { label: "Knowledge Base", href: "/knowledge", icon: "⚡" },
  { label: "Operations", href: "/operations", icon: "⚙️" },
];

const RULES = [
  "Curriculum, PLO, PI, CLO, and Rubric must be versioned.",
  "Never overwrite historical curriculum data.",
  "Never hard-delete academic evidence records — use archive/soft-delete.",
  "Every outcome-contributing assessment must map to CLO and/or PI.",
  "AI feedback is advisory only — teachers retain grading authority.",
  "Portfolio visibility is private by default.",
];

const WORKSPACES = [
  { role: "Student",       path: "/studio",      desc: "Missions, Submissions, AI Tutor, Portfolio" },
  { role: "Teacher",       path: "/studio/board", desc: "Studio Board, Rubrics, Grading, Analytics" },
  { role: "Program Chair", path: "/obe",          desc: "PLO/CLO Mapping, Attainment, CQI" },
  { role: "QA / Admin",   path: "/quality",      desc: "Evidence Bank, Accreditation, Audit Logs" },
];

export default function OverviewPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-eyebrow">AI-OBE Studio Platform</div>
        <h1 className="page-title">OBE Core Command Center</h1>
        <p className="page-subtitle">
          Outcome-based, studio-driven, AI-assisted higher education platform.
          Every feature strengthens at least one of the five core pillars.
        </p>
      </div>

      {/* 5 Pillars */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(180px,1fr))", gap: 14, marginBottom: 32 }}>
        {PILLARS.map((p) => (
          <a key={p.id} href={p.href} style={{ textDecoration: "none" }}>
            <div className="stat-card" style={{ height: "100%", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className={`badge ${p.color}`}>{p.id}</span>
              </div>
              <div className="card-title" style={{ marginTop: 8 }}>{p.label}</div>
              <div className="text-sm text-muted" style={{ marginTop: 4 }}>{p.desc}</div>
            </div>
          </a>
        ))}
      </div>

      {/* Bottom grid */}
      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="section-label">Domain Rules</div>
              <div className="card-title">Non-negotiable Academic Rules</div>
            </div>
          </div>
          <div className="panel-body">
            <ul style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10 }}>
              {RULES.map((rule) => (
                <li key={rule} style={{ fontSize: 13, lineHeight: 1.55 }}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="panel">
            <div className="panel-header">
              <div className="card-title">Quick Navigation</div>
            </div>
            <div className="panel-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {QUICK_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="btn btn-secondary"
                  style={{ justifyContent: "flex-start", gap: 8 }}>
                  <span>{link.icon}</span> {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div className="card-title">Role Workspaces</div>
            </div>
            <div className="panel-body" style={{ display: "flex", flexDirection: "column" }}>
              {WORKSPACES.map((ws, i) => (
                <a key={ws.role} href={ws.path} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "10px 0", textDecoration: "none", color: "inherit",
                  borderBottom: i < WORKSPACES.length - 1 ? "1px solid hsl(var(--border))" : "none",
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{ws.role}</div>
                    <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}>{ws.desc}</div>
                  </div>
                  <span style={{ fontSize: 12, color: "hsl(var(--primary))", fontWeight: 700 }}>→</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
