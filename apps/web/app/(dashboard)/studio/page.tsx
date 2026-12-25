import type { Metadata } from "next";
import { activeStudioProject, critiqueWorkflow, studioMissions, studioSignals } from "@/lib/studio-data";

export const metadata: Metadata = { title: "Studio Workspace" };

const STATUS_COLOR: Record<string, string> = {
  open: "badge-teal",
  critique: "badge-violet",
  review: "badge-gold",
};

export default function StudioPage() {
  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-eyebrow">{activeStudioProject.course}</div>
        <h1 className="page-title">Studio Workspace</h1>
        <p className="page-subtitle">{activeStudioProject.brief}</p>
      </div>

      {/* Outcome strip */}
      <div className="outcome-strip" style={{ marginBottom: 24 }}>
        {activeStudioProject.mappedOutcomes.map((o) => (
          <span key={o} className="outcome-tag">{o}</span>
        ))}
      </div>

      {/* Signal tiles */}
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, minmax(180px,1fr))", marginBottom: 28 }}>
        {studioSignals.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Mission board */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(300px, 1fr))", gap: 16, marginBottom: 28 }}>
        {studioMissions.map((mission) => (
          <div key={mission.code} className="panel">
            <div className="panel-header">
              <div>
                <div className="section-label">{mission.code}</div>
                <div className="card-title">{mission.title}</div>
              </div>
              <span className={`badge ${STATUS_COLOR[mission.status]}`}>{mission.status}</span>
            </div>
            <div className="panel-body">
              <div className="outcome-strip" style={{ marginBottom: 14 }}>
                {mission.outcomeSignals.map((sig) => (
                  <span key={sig} className="outcome-tag clo">{sig}</span>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {mission.challenges.map((ch) => (
                  <div key={ch.code} style={{
                    background: "hsl(var(--muted) / 0.4)", borderRadius: 8,
                    padding: 14, border: "1px solid hsl(var(--border))"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>{ch.code}</span>
                      <span className="badge badge-violet">{ch.kind}</span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{ch.title}</div>
                    <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))" }}>{ch.conundrum}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Critique workflow */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="section-label">Critique & Reflection</div>
            <div className="card-title">Teacher authority, peer learning, and reflection stay separate</div>
          </div>
        </div>
        <div className="panel-body">
          <ol style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 }}>
            {critiqueWorkflow.map((item) => (
              <li key={item} style={{ fontSize: 13.5, color: "hsl(var(--foreground))", lineHeight: 1.5 }}>{item}</li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
