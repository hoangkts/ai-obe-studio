import Link from "next/link";
import { citationPreviews, evidenceTagSuggestions, knowledgeSignals, knowledgeSources } from "@/lib/knowledge-data";

const signalClass = {
  neutral: "neutral",
  attention: "attention",
  good: "good"
} as const;

const ingestionClass = {
  REGISTERED: "pending",
  INGESTED: "accepted",
  FAILED: "revision"
} as const;

const suggestionClass = {
  Pending: "pending",
  Approved: "accepted",
  Rejected: "revision"
} as const;

export default function KnowledgePage() {
  return (
    <main className="app-shell knowledge-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Knowledge Base / AI Evidence</p>
          <h1>Retrieval and Tag Review</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/ai">
            AI Tutor
          </Link>
          <Link className="status-pill nav-pill secondary" href="/evidence">
            Evidence Bank
          </Link>
          <Link className="status-pill nav-pill secondary" href="/attainment">
            Attainment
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

      <section className="knowledge-signal-grid" aria-label="Knowledge base signals">
        {knowledgeSignals.map((signal) => (
          <article className={`signal-tile ${signalClass[signal.tone]}`} key={signal.label}>
            <p>{signal.label}</p>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </section>

      <section className="knowledge-layout" aria-label="Knowledge source administration">
        <div className="knowledge-table">
          <div className="knowledge-row header-row">
            <span>Source</span>
            <span>Scope</span>
            <span>Ingestion</span>
            <span>Embedding</span>
          </div>
          {knowledgeSources.map((source) => (
            <article className="knowledge-row" key={source.uri}>
              <div>
                <strong>{source.title}</strong>
                <p>{source.uri}</p>
              </div>
              <span>{source.course}</span>
              <span className={`review-badge ${ingestionClass[source.ingestionStatus]}`}>
                {source.ingestionStatus.replaceAll("_", " ")} · {source.chunkCount}
              </span>
              <span>{source.embeddingModel}</span>
            </article>
          ))}
        </div>

        <aside className="knowledge-side-panel" aria-label="Source citation view">
          <p className="section-label">Citations</p>
          <h2>Retrieval logs with source documents</h2>
          <div className="citation-list">
            {citationPreviews.map((citation) => (
              <article className="citation-item" key={`${citation.query}-${citation.source}`}>
                <strong>{citation.source}</strong>
                <p>{citation.query}</p>
                <div className="citation-meta">
                  <span>{citation.chunk}</span>
                  <span>{citation.scope}</span>
                  <span>{Math.round(citation.score * 100)}%</span>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="knowledge-review-panel" aria-label="Evidence tag suggestion review">
        <div className="panel-heading">
          <p className="section-label">Evidence tags</p>
          <h2>AI suggestions awaiting human decision</h2>
        </div>
        <div className="tag-review-grid">
          {evidenceTagSuggestions.map((suggestion) => (
            <article className="tag-review-item" key={`${suggestion.evidence}-${suggestion.outcome}`}>
              <div>
                <strong>{suggestion.outcome}</strong>
                <p>{suggestion.evidence}</p>
              </div>
              <span>{Math.round(suggestion.confidence * 100)}%</span>
              <span className={`review-badge ${suggestionClass[suggestion.status]}`}>{suggestion.status}</span>
              <span>{suggestion.reviewer}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
