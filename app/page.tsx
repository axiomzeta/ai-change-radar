import Link from "next/link";
import { TIERS, NAVIGATOR_SUBSCRIPTION } from "@/lib/pricing";
import NavigatorSubscribe from "@/app/components/NavigatorSubscribe";
import TierSubscribe from "@/app/components/TierSubscribe";
import { VENDORS, VENDOR_CATEGORIES } from "@/lib/vendors";
import { SAMPLE_CHANGES, SEVERITY_LABEL, KIND_LABEL } from "@/lib/radar";

export default function HomePage() {
  const featured = SAMPLE_CHANGES.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">For SMBs running on AI vendors</p>
            <h1>
              Your AI tools changed again this week. <span className="hl">Know which changes matter.</span>
            </h1>
            <p className="lede">
              AI Change Radar watches the AI vendors your business depends on — product updates, pricing
              shifts, security and policy changes — and sends one concise weekly brief with sources and
              practical next steps.
            </p>
            <div className="hero-actions">
              <Link href="/onboarding" className="button-primary">
                Start tracking your stack
              </Link>
              <Link href="/sample" className="button-ghost">
                Read a sample brief
              </Link>
            </div>
            <p className="hero-proof">Self-serve setup in minutes. No consulting calls, no dashboards to babysit.</p>
          </div>

          <div className="radar-panel" aria-hidden="true">
            <div className="radar-scope">
              <span className="scope-sweep" />
              <span className="blip" style={{ left: "22%", top: "30%" }} />
              <span className="blip" style={{ left: "68%", top: "22%", animationDelay: "0.7s" }} />
              <span className="blip" style={{ left: "76%", top: "64%", animationDelay: "1.3s" }} />
              <span className="blip" style={{ left: "36%", top: "74%", animationDelay: "1.9s" }} />
            </div>
            <p className="radar-caption">
              <strong>{VENDORS.length} vendors on the radar</strong> — models, productivity, CRM, creative, dev tools.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="kicker">The problem</p>
          <h2>Vendor changes are scattered, constant, and easy to miss</h2>
          <p className="sub">
            A model gets retired. A pricing page quietly changes. A new admin control ships with the wrong
            default for your policy. Each vendor announces it somewhere different — and your team finds out
            when something breaks.
          </p>
          <div className="grid-3">
            <div className="card">
              <h3>Pricing moves</h3>
              <p>Per-seat and per-usage pricing changes alter your run-rate before finance ever sees an invoice.</p>
            </div>
            <div className="card">
              <h3>Deprecations &amp; product shifts</h3>
              <p>Retired models and renamed features break automations that were working last month.</p>
            </div>
            <div className="card">
              <h3>Security &amp; policy updates</h3>
              <p>Data-handling and retention changes can quietly put you out of step with your own commitments.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="kicker">How it works</p>
          <h2>Three steps, then it runs itself</h2>
          <p className="sub">Built for owners and ops leads who want signal, not another tool to manage.</p>
          <div className="grid-3">
            <div className="card">
              <span className="step-num">STEP 1</span>
              <h3>Pick your stack</h3>
              <p>Tell us your industry and select the AI vendors you actually use. That list drives everything.</p>
            </div>
            <div className="card">
              <span className="step-num">STEP 2</span>
              <h3>We watch the sources</h3>
              <p>Changelogs, pricing pages, security and policy docs — checked continuously, from public sources.</p>
            </div>
            <div className="card">
              <span className="step-num">STEP 3</span>
              <h3>Get the Monday brief</h3>
              <p>One email: what changed, who it affects, and the next step worth taking. Nothing else.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="kicker">From last week's radar</p>
          <h2>What a brief actually looks like</h2>
          <p className="sub">Short, sourced, and written to be acted on in minutes.</p>
          {featured.map((c) => (
            <article key={c.id} className="brief-item">
              <div className="brief-head">
                <span className={`badge ${c.severity}`}>{SEVERITY_LABEL[c.severity]}</span>
                <span className="badge">{KIND_LABEL[c.kind]}</span>
                <span className="badge">{c.vendorName}</span>
              </div>
              <h3>{c.headline}</h3>
              <p>{c.whatChanged}</p>
              <p className="next">
                <strong>Next step:</strong> {c.nextStep}
              </p>
              <a className="source-link" href={c.sourceUrl} target="_blank" rel="noreferrer">
                Source: {c.sourceLabel}
              </a>
            </article>
          ))}
          <Link href="/sample" className="button-ghost">
            Read the full sample brief
          </Link>
        </div>
      </section>

      <section className="section" id="coverage">
        <div className="container">
          <p className="kicker">Coverage</p>
          <h2>The vendors your business already runs on</h2>
          <p className="sub">Coverage grows with demand — subscribers can request new vendors from their brief.</p>
          <div className="coverage-grid">
            {VENDOR_CATEGORIES.map((cat) => (
              <div key={cat} className="card coverage-card">
                <h3>{cat}</h3>
                <div className="vendor-chips">
                  {VENDORS.filter((v) => v.category === cat).map((v) => (
                    <span key={v.id} className="chip">
                      {v.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="kicker">Premium action layer</p>
          <h2>Briefs tell you what changed. Navigator helps you act on it.</h2>
          <p className="sub">
            AZxAI Navigator is the premium companion to AI Change Radar: turn weekly vendor changes into
            tracked decisions, owners, and approved next actions.
          </p>
          <div className="grid-2">
            <div className="card">
              <h3>AI Change Radar</h3>
              <p>Know what changed, why it matters, and what to check first.</p>
            </div>
            <div className="card">
              <h3>AZxAI Navigator</h3>
              <p>Decide, assign, and track the response inside your AI operations.</p>
              <p style={{ marginTop: 14 }}>
                <a className="button-ghost" href="https://azxai-navigator-wyea.onrender.com" target="_blank" rel="noreferrer">
                  Open AZxAI Navigator →
                </a>
              </p>
            </div>
          </div>
          <div className="card price-card featured" id="navigator-subscribe" style={{ marginTop: 20, scrollMarginTop: 80 }}>
            <h3>{NAVIGATOR_SUBSCRIPTION.name} — ${NAVIGATOR_SUBSCRIPTION.monthlyUsd}<small> / month</small></h3>
            <p style={{ color: "var(--muted)" }}>{NAVIGATOR_SUBSCRIPTION.tagline} · paid subscription</p>
            <ul>
              {NAVIGATOR_SUBSCRIPTION.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <NavigatorSubscribe />
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="container">
          <p className="kicker">Plans</p>
          <h2>Priced to your stack</h2>
          <p className="sub">Every plan gets the full weekly brief for its vendors. Cancel anytime.</p>
          <div className="pricing-grid">
            {TIERS.map((tier) => (
              <div key={tier.id} className={`card price-card${tier.highlighted ? " featured" : ""}`}>
                <h3>{tier.name}</h3>
                <p style={{ color: "var(--muted)" }}>{tier.tagline}</p>
                <p className="price">
                  ${tier.monthlyUsd}<small> / month</small>
                </p>
                <ul>
                  {tier.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <TierSubscribe tierId={tier.id} monthlyUsd={tier.monthlyUsd} storageKey={`radar-pending-${tier.id}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="kicker">Questions</p>
          <h2>Before you ask</h2>
          <div className="grid-2">
            <div className="card">
              <h3>Where does the information come from?</h3>
              <p>Public vendor sources only — changelogs, pricing pages, trust and policy documentation. Every item in your brief links to its source.</p>
            </div>
            <div className="card">
              <h3>Is this consulting?</h3>
              <p>No. It's a monitoring brief, not bespoke advice. You get what changed and a sensible next step; decisions stay with you.</p>
            </div>
            <div className="card">
              <h3>How much of my time does it take?</h3>
              <p>Minutes to set up, minutes to read each week. The radar does the watching.</p>
            </div>
            <div className="card">
              <h3>Can I cancel anytime?</h3>
              <p>Yes. Subscriptions are self-serve and can be cancelled in a couple of clicks — no calls, no retention scripts.</p>
            </div>
          </div>
          <div className="hero-actions">
            <Link href="/onboarding" className="button-primary">
              Start tracking your stack
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
