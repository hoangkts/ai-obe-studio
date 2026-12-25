import Link from "next/link";
import {
  portfolioEvidenceCandidates,
  portfolioProjects,
  portfolioSignals,
  portfolioVisibilityOptions,
  publishedPortfolioPreview
} from "@/lib/portfolio-data";

const signalClass = {
  neutral: "neutral",
  attention: "attention",
  good: "good"
} as const;

const reviewClass = {
  Accepted: "accepted",
  Pending: "pending"
} as const;

export default function PortfolioPage() {
  return (
    <main className="app-shell portfolio-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h1>Student Portfolio Builder</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/evidence">
            Evidence Bank
          </Link>
          <Link className="status-pill nav-pill secondary" href="/studio">
            Studio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/knowledge">
            Knowledge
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

      <section className="portfolio-signal-grid" aria-label="Portfolio signals">
        {portfolioSignals.map((signal) => (
          <article className={`signal-tile ${signalClass[signal.tone]}`} key={signal.label}>
            <p>{signal.label}</p>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </section>

      <section className="portfolio-layout" aria-label="Portfolio builder">
        <div className="portfolio-builder">
          <div className="panel-heading">
            <p className="section-label">Projects</p>
            <h2>Professional stories from validated evidence</h2>
          </div>
          <div className="portfolio-project-list">
            {portfolioProjects.map((project) => (
              <article className="portfolio-project" key={project.title}>
                <div className="project-title-row">
                  <h3>{project.title}</h3>
                  <span>{project.evidenceCount} evidence</span>
                </div>
                <p>{project.description}</p>
                <blockquote>{project.reflection}</blockquote>
                <div className="outcome-strip compact">
                  {project.outcomes.map((outcome) => (
                    <span key={outcome}>{outcome}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="portfolio-evidence-picker" aria-label="Evidence picker">
          <p className="section-label">Evidence picker</p>
          <h2>Accepted evidence can be linked</h2>
          <div className="candidate-list">
            {portfolioEvidenceCandidates.map((candidate) => (
              <article className="candidate-item" key={candidate.title}>
                <div>
                  <strong>{candidate.title}</strong>
                  <p>{candidate.source}</p>
                </div>
                <span className={`review-badge ${reviewClass[candidate.reviewStatus]}`}>{candidate.reviewStatus}</span>
                <div className="outcome-strip compact">
                  {candidate.outcomes.map((outcome) => (
                    <span key={outcome}>{outcome}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="portfolio-bottom-grid" aria-label="Portfolio publication controls">
        <div className="portfolio-visibility">
          <div className="panel-heading">
            <p className="section-label">Visibility</p>
            <h2>Private first, publication by consent</h2>
          </div>
          <div className="visibility-list">
            {portfolioVisibilityOptions.map((option) => (
              <article className={option.selected ? "visibility-option selected" : "visibility-option"} key={option.label}>
                <span>{option.label}</span>
                <strong>{option.requiresConsent ? "Consent required" : "Default"}</strong>
              </article>
            ))}
          </div>
        </div>

        <aside className="published-preview" aria-label="Published portfolio preview">
          <p className="section-label">Published view</p>
          <h2>{publishedPortfolioPreview.title}</h2>
          <dl>
            <div>
              <dt>Student</dt>
              <dd>{publishedPortfolioPreview.student}</dd>
            </div>
            <div>
              <dt>Visibility</dt>
              <dd>{publishedPortfolioPreview.visibility}</dd>
            </div>
            <div>
              <dt>Consent</dt>
              <dd>{publishedPortfolioPreview.consent}</dd>
            </div>
            <div>
              <dt>Audit</dt>
              <dd>{publishedPortfolioPreview.publicationLog}</dd>
            </div>
          </dl>
        </aside>
      </section>
    </main>
  );
}
