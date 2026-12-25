type FoundationStatusProps = {
  rules: readonly string[];
  backlog: readonly string[];
};

export function FoundationStatus({ rules, backlog }: FoundationStatusProps) {
  return (
    <aside className="foundation-panel">
      <section className="panel">
        <p className="section-label">Domain guardrails</p>
        <h2>OBE correctness first</h2>
        <ul className="rule-list">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <p className="section-label">First implementation backlog</p>
        <h2>Build order</h2>
        <ol className="backlog-list">
          {backlog.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
