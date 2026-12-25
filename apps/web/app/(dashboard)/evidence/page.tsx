import Link from "next/link";
import { evidenceFilters, evidenceRecords, evidenceWorkflow } from "@/lib/evidence-data";

const statusClass = {
  Accepted: "accepted",
  Pending: "pending",
  "Needs revision": "revision"
} as const;

export default function EvidencePage() {
  return (
    <main className="app-shell evidence-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Quality Dashboard / Accreditation</p>
          <h1>Evidence Bank</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/studio">
            Studio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/attainment">
            Attainment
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

      <section className="evidence-toolbar" aria-label="Evidence filters">
        {evidenceFilters.map((filter) => (
          <button type="button" key={filter}>
            {filter}
          </button>
        ))}
      </section>

      <section className="evidence-layout" aria-label="Evidence review workspace">
        <div className="evidence-table">
          <div className="evidence-row header-row">
            <span>Source</span>
            <span>Evidence</span>
            <span>Outcomes</span>
            <span>Status</span>
          </div>
          {evidenceRecords.map((record) => (
            <article className="evidence-row" key={`${record.source}-${record.title}`}>
              <span>{record.source}</span>
              <div>
                <strong>{record.title}</strong>
                <p>
                  {record.student} · {record.course}
                </p>
              </div>
              <div className="outcome-strip compact">
                {record.outcomes.map((outcome) => (
                  <span key={outcome}>{outcome}</span>
                ))}
              </div>
              <span className={`review-badge ${statusClass[record.reviewStatus]}`}>{record.reviewStatus}</span>
            </article>
          ))}
        </div>

        <aside className="evidence-detail" aria-label="Evidence mapping snapshot">
          <p className="section-label">Snapshot</p>
          <h2>Mapping frozen at evidence creation</h2>
          <dl>
            <div>
              <dt>Records</dt>
              <dd>{evidenceRecords.length}</dd>
            </div>
            <div>
              <dt>Outcome snapshots</dt>
              <dd>{evidenceRecords.reduce((total, record) => total + record.snapshotCount, 0)}</dd>
            </div>
          </dl>
          <ol>
            {evidenceWorkflow.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </aside>
      </section>
    </main>
  );
}
