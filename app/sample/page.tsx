import Link from "next/link";
import { SAMPLE_CHANGES, SEVERITY_LABEL, KIND_LABEL } from "@/lib/radar";

export default function SampleBriefPage() {
  const act = SAMPLE_CHANGES.filter((c) => c.severity === "act").length;

  return (
    <section className="section" style={{ borderTop: "none" }}>
      <div className="container" style={{ maxWidth: 820 }}>
        <p className="kicker">Sample weekly brief</p>
        <h2>AI Change Radar — Week of September 28</h2>
        <p className="sub">
          Prepared for a sample subscriber tracking OpenAI, Microsoft 365 Copilot, Anthropic, Salesforce,
          Google Gemini, and GitHub Copilot. {SAMPLE_CHANGES.length} changes this week, {act} worth acting on.
        </p>

        {SAMPLE_CHANGES.map((c) => (
          <article key={c.id} className="brief-item">
            <div className="brief-head">
              <span className={`badge ${c.severity}`}>{SEVERITY_LABEL[c.severity]}</span>
              <span className="badge">{KIND_LABEL[c.kind]}</span>
              <span className="badge">{c.vendorName}</span>
            </div>
            <h3>{c.headline}</h3>
            <p>
              <strong style={{ color: "var(--text)" }}>What changed:</strong> {c.whatChanged}
            </p>
            <p>
              <strong style={{ color: "var(--text)" }}>Who's affected:</strong> {c.whoIsAffected}
            </p>
            <p className="next">
              <strong>Next step:</strong> {c.nextStep}
            </p>
            <a className="source-link" href={c.sourceUrl} target="_blank" rel="noreferrer">
              Source: {c.sourceLabel}
            </a>
          </article>
        ))}

        <div className="notice">
          This is a sample. Your real brief only includes the vendors you select, filtered for your
          industry. <Link href="/onboarding" style={{ textDecoration: "underline" }}>Set up your radar</Link>.
        </div>
      </div>
    </section>
  );
}
