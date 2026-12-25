import Link from "next/link";
import {
  aiUsageCosts,
  auditRetentionPreview,
  backgroundFailures,
  hasBlockingOperationFailure,
  operationSignals,
  operationalDrills,
  pilotSupportQueue,
  readinessChecks,
  totalAITokens
} from "@/lib/operations-data";

const signalClass = {
  neutral: "neutral",
  attention: "attention",
  good: "good"
} as const;

const checkClass = {
  PASS: "accepted",
  WARN: "pending",
  FAIL: "revision"
} as const;

const supportClass = {
  LOW: "accepted",
  MEDIUM: "pending",
  HIGH: "review",
  CRITICAL: "revision"
} as const;

export default function OperationsPage() {
  return (
    <main className="app-shell operations-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Operations / Pilot Readiness</p>
          <h1>Hardening Console</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/quality">
            Quality
          </Link>
          <Link className="status-pill nav-pill secondary" href="/knowledge">
            Knowledge
          </Link>
          <Link className="status-pill nav-pill secondary" href="/portfolio">
            Portfolio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/attainment">
            Attainment
          </Link>
          <Link className="status-pill nav-pill secondary" href="/">
            OBE Core
          </Link>
        </div>
      </header>

      <section className="operations-signal-grid" aria-label="Operational signals">
        {operationSignals.map((signal) => (
          <article className={`signal-tile ${signalClass[signal.tone]}`} key={signal.label}>
            <p>{signal.label}</p>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </section>

      <section className="operations-layout" aria-label="Readiness and drills">
        <div className="operations-panel">
          <div className="panel-heading">
            <p className="section-label">Readiness</p>
            <h2>{hasBlockingOperationFailure(readinessChecks) ? "Blocking issue found" : "Pilot can continue with review"}</h2>
          </div>
          <div className="operations-check-list">
            {readinessChecks.map((check) => (
              <article className="operations-check" key={check.key}>
                <div>
                  <strong>{check.label}</strong>
                  <p>{check.detail}</p>
                </div>
                <span className={`review-badge ${checkClass[check.status]}`}>{check.status}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className="operations-panel" aria-label="Backup and deployment drill records">
          <div className="panel-heading">
            <p className="section-label">Runbook drills</p>
            <h2>Backup, restore, smoke, review</h2>
          </div>
          <div className="drill-list">
            {operationalDrills.map((drill) => (
              <article className="drill-item" key={`${drill.type}-${drill.title}`}>
                <div>
                  <strong>{drill.title}</strong>
                  <p>
                    {drill.type.replaceAll("_", " ")} · {drill.completedAt}
                  </p>
                </div>
                <span className={`review-badge ${checkClass[drill.status === "PASSED" ? "PASS" : drill.status === "FAILED" ? "FAIL" : "WARN"]}`}>
                  {drill.status}
                </span>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="operations-bottom-grid" aria-label="Cost, failure states, and pilot support">
        <div className="operations-panel">
          <div className="panel-heading">
            <p className="section-label">AI cost signals</p>
            <h2>{totalAITokens(aiUsageCosts).toLocaleString()} tracked tokens</h2>
          </div>
          <div className="ai-cost-list">
            {aiUsageCosts.map((row) => (
              <article className="ai-cost-item" key={`${row.taskType}-${row.model}`}>
                <span>{row.taskType.replaceAll("_", " ")}</span>
                <strong>{row.model}</strong>
                <p>
                  {row.requestCount} requests · {row.totalTokens.toLocaleString()} tokens
                </p>
              </article>
            ))}
          </div>
        </div>

        <aside className="operations-panel" aria-label="Background failure states">
          <div className="panel-heading">
            <p className="section-label">Failure states</p>
            <h2>Background monitoring</h2>
          </div>
          <div className="failure-list">
            {backgroundFailures.map((item) => (
              <article className="failure-item" key={item.label}>
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.count} records</p>
                </div>
                <span className={`review-badge ${checkClass[item.severity]}`}>{item.severity}</span>
              </article>
            ))}
          </div>
          <div className="audit-retention-box">
            <strong>Audit retention preview</strong>
            <p>
              {auditRetentionPreview.candidateCount} candidates · {auditRetentionPreview.retentionDays} days · deletion{" "}
              {auditRetentionPreview.deletionAllowed ? "enabled" : "disabled"}
            </p>
          </div>
        </aside>
      </section>

      <section className="operations-panel pilot-support-panel" aria-label="Pilot support workflow">
        <div className="panel-heading">
          <p className="section-label">Pilot support</p>
          <h2>Scoped request queue</h2>
        </div>
        <div className="pilot-support-list">
          {pilotSupportQueue.map((request) => (
            <article className="pilot-support-item" key={`${request.category}-${request.title}`}>
              <div>
                <strong>{request.title}</strong>
                <p>
                  {request.category} · {request.owner} · {request.status.replaceAll("_", " ")}
                </p>
              </div>
              <span className={`review-badge ${supportClass[request.priority]}`}>{request.priority}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
