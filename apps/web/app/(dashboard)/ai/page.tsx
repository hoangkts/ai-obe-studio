import Link from "next/link";
import { aiCritiques, aiTutorThreads, aiUsageDeclarations, aiUsageSignals } from "@/lib/ai-data";

const signalClass = {
  neutral: "neutral",
  attention: "attention",
  good: "good"
} as const;

export default function AIPage() {
  return (
    <main className="app-shell ai-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Assistance</p>
          <h1>AI Critique and Tutor</h1>
        </div>
        <div className="nav-actions">
          <Link className="status-pill nav-pill" href="/studio">
            Studio
          </Link>
          <Link className="status-pill nav-pill secondary" href="/attainment">
            Attainment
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

      <section className="ai-signal-grid" aria-label="AI usage signals">
        {aiUsageSignals.map((signal) => (
          <article className={`signal-tile ${signalClass[signal.tone]}`} key={signal.label}>
            <p>{signal.label}</p>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </section>

      <section className="ai-layout" aria-label="AI assistance workspace">
        <div className="ai-panel tutor-panel">
          <div className="panel-heading">
            <p className="section-label">Tutor</p>
            <h2>Source-backed answers</h2>
          </div>
          <div className="tutor-thread-list">
            {aiTutorThreads.map((thread) => (
              <article className="tutor-thread" key={thread.question}>
                <p className="question">{thread.question}</p>
                <p>{thread.answer}</p>
                <div className="citation-strip">
                  {thread.citations.length > 0 ? (
                    thread.citations.map((citation) => (
                      <span key={`${citation.title}-${citation.section}`}>
                        {citation.title} · {citation.section}
                      </span>
                    ))
                  ) : (
                    <span className="empty-source">No reliable source</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="ai-panel critique-panel-ui" aria-label="AI critique review">
          <div className="panel-heading">
            <p className="section-label">Critique</p>
            <h2>Advisory feedback</h2>
          </div>
          {aiCritiques.map((critique) => (
            <article className="critique-card" key={critique.title}>
              <span className="ai-advisory">{critique.advisoryNotice}</span>
              <h3>{critique.submission}</h3>
              <div className="critique-columns">
                <div>
                  <p className="section-label">Strengths</p>
                  <ul>
                    {critique.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="section-label">Risks</p>
                  <ul>
                    {critique.risks.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </aside>
      </section>

      <section className="ai-panel declaration-panel" aria-label="AI usage declarations">
        <div className="panel-heading">
          <p className="section-label">Academic integrity</p>
          <h2>Student AI usage declarations</h2>
        </div>
        <div className="declaration-table">
          <div className="declaration-row header-row">
            <span>Student</span>
            <span>Submission</span>
            <span>Usage</span>
            <span>Declaration</span>
          </div>
          {aiUsageDeclarations.map((declaration) => (
            <article className="declaration-row" key={`${declaration.student}-${declaration.submission}`}>
              <span>{declaration.student}</span>
              <strong>{declaration.submission}</strong>
              <span className="review-badge review">{declaration.usageType.replaceAll("_", " ")}</span>
              <p>{declaration.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
