import Link from "next/link";
import {
  attainmentRecords,
  attainmentSummary,
  calculationRuns,
  formulaOptions,
  gradingQueue,
  overrideReviews
} from "@/lib/attainment-data";

const recordClass = {
  Ready: "ready",
  Review: "review",
  Override: "override"
} as const;

const queueClass = {
  Ready: "ready",
  "In progress": "review",
  Blocked: "override"
} as const;

export default function AttainmentPage() {
  return (
    <main className="app-shell attainment-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Assessment / Attainment</p>
          <h1>Attainment Dashboard</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/evidence">
            Evidence Bank
          </Link>
          <Link className="status-pill nav-pill secondary" href="/studio">
            Studio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/ai">
            AI Tutor
          </Link>
          <Link className="status-pill nav-pill secondary" href="/knowledge">
            Knowledge
          </Link>
          <Link className="status-pill nav-pill secondary" href="/portfolio">
            Portfolio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/quality">
            Quality
          </Link>
          <Link className="status-pill nav-pill secondary" href="/operations">
            Operations
          </Link>
          <Link className="status-pill nav-pill secondary" href="/">
            OBE Core
          </Link>
        </div>
      </header>

      <section className="attainment-toolbar" aria-label="Attainment controls">
        <div className="segmented-control" aria-label="Target type">
          <button type="button">CLO</button>
          <button type="button">PI</button>
          <button type="button">PLO</button>
        </div>
        <div className="formula-strip" aria-label="Formula options">
          {formulaOptions.map((formula) => (
            <span key={formula}>{formula.replaceAll("_", " ")}</span>
          ))}
        </div>
      </section>

      <section className="attainment-summary-grid" aria-label="Attainment summary">
        {attainmentSummary.map((item) => (
          <article className="attainment-summary" key={item.label}>
            <span>{item.targetType}</span>
            <p>{item.label}</p>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <section className="attainment-layout" aria-label="Grading and attainment workspace">
        <div className="attainment-panel grading-panel">
          <div className="panel-heading">
            <p className="section-label">Teacher grading</p>
            <h2>Rubric score queue</h2>
          </div>
          <div className="attainment-table grading-table">
            <div className="attainment-row header-row">
              <span>Submission</span>
              <span>Rubric</span>
              <span>Criteria</span>
              <span>Status</span>
            </div>
            {gradingQueue.map((item) => (
              <article className="attainment-row" key={`${item.student}-${item.submission}`}>
                <div>
                  <strong>{item.submission}</strong>
                  <p>{item.student}</p>
                </div>
                <span>{item.rubric}</span>
                <span>
                  {item.scoredCriteria}/{item.totalCriteria}
                </span>
                <span className={`review-badge ${queueClass[item.status]}`}>{item.status}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="attainment-panel records-panel">
          <div className="panel-heading">
            <p className="section-label">CLO / PI / PLO</p>
            <h2>Calculated records</h2>
          </div>
          <div className="attainment-record-list">
            {attainmentRecords.map((record) => (
              <article className="attainment-record" key={record.code}>
                <div className="record-main">
                  <span>{record.targetType}</span>
                  <div>
                    <h3>{record.code}</h3>
                    <p>{record.title}</p>
                  </div>
                </div>
                <div className="score-meter" aria-label={`${record.code} score`}>
                  <span style={{ width: `${record.normalizedScore}%` }} />
                </div>
                <div className="record-footer">
                  <strong>{record.normalizedScore}%</strong>
                  <span>{record.evidenceCount} evidence</span>
                  <span className={`review-badge ${recordClass[record.reviewStatus]}`}>{record.reviewStatus}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="attainment-bottom-grid" aria-label="Run history and overrides">
        <div className="attainment-panel run-panel">
          <div className="panel-heading">
            <p className="section-label">Calculation runs</p>
            <h2>Run history</h2>
          </div>
          <div className="run-list">
            {calculationRuns.map((run) => (
              <article className="run-row" key={`${run.targetType}-${run.completedAt}`}>
                <span>{run.targetType}</span>
                <div>
                  <strong>{run.formula.replaceAll("_", " ")}</strong>
                  <p>
                    {run.recordsGenerated} records · {run.completedAt} · {run.startedBy}
                  </p>
                </div>
                <span className={`review-badge ${run.status === "Completed" ? "ready" : "review"}`}>{run.status}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className="attainment-panel override-panel" aria-label="Manual override review">
          <div className="panel-heading">
            <p className="section-label">Override review</p>
            <h2>Reviewer reason log</h2>
          </div>
          <ol>
            {overrideReviews.map((review) => (
              <li key={`${review.target}-${review.reviewedAt}`}>
                <strong>{review.target}</strong>
                <p>{review.reason}</p>
                <span>
                  {review.reviewer} · {review.reviewedAt}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </section>
    </main>
  );
}
