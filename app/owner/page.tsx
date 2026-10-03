"use client";

import { useEffect, useMemo, useState } from "react";
import { SAMPLE_CHANGES, SEVERITY_LABEL, KIND_LABEL } from "@/lib/radar";
import { PENDING_ITEMS, HAS_LIVE_QUEUE, LAST_RUN } from "@/lib/pipeline-data";
import { SOURCE_CHECKS } from "@/lib/sources";
import { TIERS } from "@/lib/pricing";
import { loadLocalOnboardings, type OnboardingSubmission } from "@/lib/commerce";

const QUEUE = HAS_LIVE_QUEUE ? PENDING_ITEMS : SAMPLE_CHANGES;

interface DemoSub {
  company: string;
  industry: string;
  vendors: number;
  tierId: string;
  status: string;
  since: string;
}

const DEMO_SUBS: DemoSub[] = [
  { company: "Harbor & Finch Accounting", industry: "Accounting & Finance", vendors: 6, tierId: "radar-15", status: "active", since: "2026-08-17" },
  { company: "Bluepeak Logistics", industry: "Logistics & Transport", vendors: 4, tierId: "radar-5", status: "active", since: "2026-09-07" },
  { company: "Marigold Hospitality Group", industry: "Hospitality & Food", vendors: 9, tierId: "radar-15", status: "active", since: "2026-09-21" },
];

export default function OwnerPage() {
  const [included, setIncluded] = useState<Record<string, boolean>>(
    Object.fromEntries(QUEUE.map((c) => [c.id, true])),
  );
  const [queued, setQueued] = useState(false);
  const [localSubs, setLocalSubs] = useState<OnboardingSubmission[]>([]);

  useEffect(() => {
    setLocalSubs(loadLocalOnboardings());
  }, []);

  const includedCount = useMemo(
    () => QUEUE.filter((c) => included[c.id]).length,
    [included],
  );

  const mrr = useMemo(() => {
    const demo = DEMO_SUBS.reduce((sum, s) => {
      const t = TIERS.find((x) => x.id === s.tierId);
      return sum + (t ? t.monthlyUsd : 0);
    }, 0);
    return demo;
  }, []);

  return (
    <section className="section" style={{ borderTop: "none" }}>
      <div className="container">
        <p className="kicker">Owner review</p>
        <h2>This week's radar, before it ships</h2>
        <p className="sub">
          The low-oversight control room: review detected changes, approve the brief, and keep an eye on
          subscribers.{" "}
          {HAS_LIVE_QUEUE ? "Reviewing live pipeline items below." : "Demo data below until the first live run."}
        </p>

        <div className="owner-grid">
          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3>
                Detected changes — {HAS_LIVE_QUEUE ? "live pipeline queue" : "week of September 28"}
              </h3>
              <p style={{ color: "var(--muted)" }}>
                {includedCount} of {QUEUE.length} included in the next brief.
                {HAS_LIVE_QUEUE && " Items are pending your review."}
              </p>
              {QUEUE.map((c) => (
                <div key={c.id} className="brief-item" style={{ marginTop: 14 }}>
                  <div className="toggle-row">
                    <div className="brief-head" style={{ margin: 0 }}>
                      <span className={`badge ${c.severity}`}>{SEVERITY_LABEL[c.severity]}</span>
                      <span className="badge">{KIND_LABEL[c.kind]}</span>
                      <span className="badge">{c.vendorName}</span>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={!!included[c.id]}
                        onChange={(e) => setIncluded((prev) => ({ ...prev, [c.id]: e.target.checked }))}
                      />
                      Include
                    </label>
                  </div>
                  <h3 style={{ fontSize: "1.05rem" }}>{c.headline}</h3>
                  <p style={{ marginBottom: 4 }}>{c.whatChanged}</p>
                  <p className="next" style={{ margin: 0 }}>
                    <strong>Next step:</strong> {c.nextStep}
                  </p>
                </div>
              ))}
              <div className="form-actions">
                <span style={{ color: "var(--muted)" }}>
                  {queued ? "Brief approved — queued for Monday send." : "Brief is in draft."}
                </span>
                <button className="button-primary" onClick={() => setQueued(true)} disabled={queued}>
                  {queued ? "Queued ✓" : "Approve & queue send"}
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3>Subscribers</h3>
              <p style={{ color: "var(--muted)" }}>
                Demo MRR <strong style={{ color: "var(--text)" }}>${mrr}/mo</strong> across {DEMO_SUBS.length}{" "}
                active companies.
              </p>
              <table className="subs">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Vendors</th>
                    <th>Tier</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMO_SUBS.map((s) => (
                    <tr key={s.company}>
                      <td>{s.company}</td>
                      <td>{s.vendors}</td>
                      <td>{TIERS.find((t) => t.id === s.tierId)?.name ?? s.tierId}</td>
                      <td>{s.status}</td>
                    </tr>
                  ))}
                  {localSubs.map((s, i) => (
                    <tr key={`local-${i}`}>
                      <td>{s.company}</td>
                      <td>{s.vendorIds.length}</td>
                      <td>{TIERS.find((t) => t.id === s.tierId)?.name ?? s.tierId}</td>
                      <td>pending checkout</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {localSubs.length === 0 && (
                <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: 10 }}>
                  New sign-ups from the onboarding flow appear here as “pending checkout” until their Shopify
                  subscription activates.
                </p>
              )}
            </div>

            <div className="card">
              <h3>Pipeline state</h3>
              <table className="subs">
                <tbody>
                  <tr><th>Source registry</th><td>{SOURCE_CHECKS.length} public changelog / pricing / security sources</td></tr>
                  <tr>
                    <th>Detection</th>
                    <td>
                      {LAST_RUN.ranAt
                        ? `Last run ${new Date(LAST_RUN.ranAt).toLocaleDateString("en-US")} — ${LAST_RUN.sourcesOk}/${LAST_RUN.sourcesChecked} sources ok, ${LAST_RUN.newCandidates} new items`
                        : "Not run yet (demo items shown)"}
                    </td>
                  </tr>
                  <tr><th>Brief composer</th><td>Draft → owner review → send</td></tr>
                  <tr><th>Payments</th><td>Shopify — live (shop.aichangeradar.com)</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
