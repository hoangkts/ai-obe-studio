import Link from "next/link";
import {
  accreditationExportPreview,
  auditTrailPreview,
  calculateExportReadiness,
  courseAttainmentMetrics,
  cqiActionBoard,
  evidenceCoverageItems,
  qualitySignals
} from "@/lib/dashboard-data";

const signalClass = {
  neutral: "neutral",
  attention: "attention",
  good: "good"
} as const;

const coverageClass = {
  Covered: "accepted",
  "Needs review": "pending",
  "No evidence": "revision"
} as const;

const cqiClass = {
  Open: "pending",
  "In progress": "review",
  Completed: "accepted"
} as const;

export default function QualityPage() {
  return (
    <main className="app-shell quality-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Quality Dashboard / Accreditation</p>
          <h1>Quality and CQI Workspace</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/attainment">
            Attainment
          </Link>
          <Link className="status-pill nav-pill secondary" href="/evidence">
            Evidence Bank
          </Link>
          <Link className="status-pill nav-pill secondary" href="/portfolio">
            Portfolio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/knowledge">
            Knowledge
          </Link>
          <Link className="status-pill nav-pill secondary" href="/operations">
            Operations
          </Link>
          <Link className="status-pill nav-pill secondary" href="/">
            OBE Core
          </Link>
        </div>
      </header>

      <section className="quality-signal-grid" aria-label="Quality signals">
        {qualitySignals.map((signal) => (
          <article className={`signal-tile ${signalClass[signal.tone]}`} key={signal.label}>
            <p>{signal.label}</p>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </section>

      <section className="quality-layout" aria-label="Quality dashboard">
        <div className="quality-panel">
          <div className="panel-heading">
            <p className="section-label">Course and program attainment</p>
            <h2>CLO / PI / PLO quality signals</h2>
          </div>
          <div className="quality-record-list">
            {courseAttainmentMetrics.map((metric) => (
              <article className="quality-record" key={metric.code}>
                <div className="record-main">
                  <span>{metric.targetType}</span>
                  <div>
                    <h3>{metric.code}</h3>
                    <p>{metric.title}</p>
                  </div>
                </div>
                <div className="score-meter" aria-label={`${metric.code} achieved rate`}>
                  <span style={{ width: `${metric.achievedRate}%` }} />
                </div>
                <div className="record-footer">
                  <strong>{metric.averageScore}% avg</strong>
                  <span>{metric.achievedRate}% achieved</span>
                  <span>{metric.evidenceCount} evidence</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="quality-panel coverage-panel" aria-label="Evidence coverage dashboard">
          <div className="panel-heading">
            <p className="section-label">Evidence coverage</p>
            <h2>Coverage by mapped outcome</h2>
          </div>
          <div className="coverage-list">
            {evidenceCoverageItems.map((item) => (
              <article className="coverage-item" key={item.outcome}>
                <div>
                  <strong>{item.outcome}</strong>
                  <p>{item.title}</p>
                </div>
                <span className={`review-badge ${coverageClass[item.status]}`}>{item.status}</span>
                <div className="coverage-counts">
                  <span>{item.acceptedEvidence} accepted</span>
                  <span>{item.totalEvidence} total</span>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="quality-bottom-grid" aria-label="CQI and accreditation export">
        <div className="quality-panel cqi-panel">
          <div className="panel-heading">
            <p className="section-label">Continuous quality improvement</p>
            <h2>CQI action board</h2>
          </div>
          <div className="cqi-list">
            {cqiActionBoard.map((action) => (
              <article className="cqi-item" key={`${action.target}-${action.title}`}>
                <div>
                  <span>{action.target}</span>
                  <h3>{action.title}</h3>
                  <p>{action.rootCause}</p>
                </div>
                <p>{action.plannedAction}</p>
                <div className="cqi-footer">
                  <span>{action.owner}</span>
                  <span>{action.dueAt}</span>
                  <span className={`review-badge ${cqiClass[action.status]}`}>{action.status}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="quality-panel export-panel" aria-label="Accreditation export wizard">
          <div className="panel-heading">
            <p className="section-label">Accreditation export</p>
            <h2>{accreditationExportPreview.title}</h2>
          </div>
          <dl>
            <div>
              <dt>Readiness</dt>
              <dd>{calculateExportReadiness(accreditationExportPreview)}%</dd>
            </div>
            <div>
              <dt>Evidence</dt>
              <dd>{accreditationExportPreview.evidenceCount}</dd>
            </div>
            <div>
              <dt>Attainment</dt>
              <dd>{accreditationExportPreview.attainmentRecordCount}</dd>
            </div>
            <div>
              <dt>CQI</dt>
              <dd>{accreditationExportPreview.cqiActionCount}</dd>
            </div>
          </dl>
          <div className="audit-trail-list">
            {auditTrailPreview.map((item) => (
              <article className="audit-trail-item" key={`${item.action}-${item.createdAt}`}>
                <strong>{item.action}</strong>
                <p>
                  {item.entity} · {item.actor}
                </p>
                <span>{item.createdAt}</span>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}
