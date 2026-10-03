"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { INDUSTRIES, VENDORS, VENDOR_CATEGORIES } from "@/lib/vendors";
import { TIERS, tierForVendorCount } from "@/lib/pricing";
import { beginCheckout, type OnboardingSubmission } from "@/lib/commerce";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0]);
  const [selected, setSelected] = useState<string[]>(["openai", "ms365-copilot"]);
  const [deliveryDay, setDeliveryDay] = useState("Monday");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const tier = useMemo(() => tierForVendorCount(selected.length), [selected.length]);

  function toggleVendor(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  }

  const step1Valid = company.trim().length > 1 && /.+@.+\..+/.test(email);
  const step2Valid = selected.length > 0;

  async function submit() {
    setSaving(true);
    const sub: OnboardingSubmission = {
      company,
      email,
      industry,
      vendorIds: selected,
      deliveryDay,
      tierId: tier.id,
      createdAt: new Date().toISOString(),
      status: "pending-shopify",
    };
    await beginCheckout(sub);
    setSaving(false);
    setDone(true);
  }

  if (done) {
    return (
      <section className="section" style={{ borderTop: "none" }}>
        <div className="container" style={{ maxWidth: 720 }}>
          <p className="kicker">You're on the radar</p>
          <h2>Your stack is saved, {company}.</h2>
          <p className="sub">
            We've recorded your {selected.length} vendor{selected.length === 1 ? "" : "s"} on the{" "}
            <strong style={{ color: "var(--text)" }}>{tier.name}</strong> tier (${tier.monthlyUsd}/month) with
            delivery every {deliveryDay}. Checkout opens the moment payments are connected — your first brief
            follows the next {deliveryDay} after that.
          </p>
          <div className="hero-actions">
            <Link href="/sample" className="button-primary">
              Preview your first brief
            </Link>
            <Link href="/" className="button-ghost">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section" style={{ borderTop: "none" }}>
      <div className="container" style={{ maxWidth: 820 }}>
        <p className="kicker">Self-serve onboarding</p>
        <h2>Set up your radar in minutes</h2>
        <p className="sub">Four quick steps. No sales call, no implementation project.</p>

        <div className="progress" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={step >= n ? "on" : ""} />
          ))}
        </div>

        <div className="form-card">
          {step === 1 && (
            <>
              <h3 style={{ marginTop: 0 }}>1 — Your company</h3>
              <div className="field">
                <label htmlFor="company">Company name</label>
                <input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Manufacturing Co." />
              </div>
              <div className="field">
                <label htmlFor="email">Work email for the brief</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ops@acme.example" />
              </div>
              <div className="field">
                <label htmlFor="industry">Industry</label>
                <select id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 style={{ marginTop: 0 }}>2 — The AI vendors you use</h3>
              <p style={{ color: "var(--muted)" }}>
                Selected: <strong style={{ color: "var(--text)" }}>{selected.length}</strong> →{" "}
                <strong style={{ color: "var(--text)" }}>{tier.name}</strong> (${tier.monthlyUsd}/month
                {tier.vendorLimit ? `, up to ${tier.vendorLimit} vendors` : ", unlimited vendors"})
              </p>
              {VENDOR_CATEGORIES.map((cat) => (
                <div key={cat} style={{ marginBottom: 22 }}>
                  <p className="kicker" style={{ marginBottom: 10 }}>{cat}</p>
                  <div className="vendor-picker">
                    {VENDORS.filter((v) => v.category === cat).map((v) => {
                      const isOn = selected.includes(v.id);
                      return (
                        <label key={v.id} className={`vendor-option${isOn ? " selected" : ""}`}>
                          <input type="checkbox" checked={isOn} onChange={() => toggleVendor(v.id)} />
                          <span>
                            <span className="v-name">{v.name}</span>
                            <br />
                            <span className="v-blurb">{v.blurb}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <h3 style={{ marginTop: 0 }}>3 — Delivery preferences</h3>
              <div className="field">
                <label htmlFor="day">Brief delivery day</label>
                <select id="day" value={deliveryDay} onChange={(e) => setDeliveryDay(e.target.value)}>
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <p style={{ color: "var(--muted)" }}>
                Briefs go to <strong style={{ color: "var(--text)" }}>{email || "your email"}</strong>. Urgent
                between-brief alerts arrive later as an add-on — the weekly brief is the whole product today.
              </p>
            </>
          )}

          {step === 4 && (
            <>
              <h3 style={{ marginTop: 0 }}>4 — Review &amp; start</h3>
              <table className="subs">
                <tbody>
                  <tr><th>Company</th><td>{company}</td></tr>
                  <tr><th>Brief email</th><td>{email}</td></tr>
                  <tr><th>Industry</th><td>{industry}</td></tr>
                  <tr><th>Vendors tracked</th><td>{selected.length} — {selected.map((id) => VENDORS.find((v) => v.id === id)?.name).filter(Boolean).join(", ")}</td></tr>
                  <tr><th>Delivery</th><td>Every {deliveryDay}</td></tr>
                  <tr><th>Tier</th><td>{tier.name} — ${tier.monthlyUsd}/month</td></tr>
                </tbody>
              </table>
              <div className="notice">
                Checkout is handled securely by our commerce backend. Subscriptions can be cancelled
                anytime from the customer portal.
              </div>
            </>
          )}

          <div className="form-actions">
            <button
              className="button-ghost"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              style={{ opacity: step === 1 ? 0.4 : 1 }}
            >
              Back
            </button>
            {step < 4 ? (
              <button
                className="button-primary"
                onClick={() => setStep((s) => s + 1)}
                disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid)}
                style={{ opacity: (step === 1 && !step1Valid) || (step === 2 && !step2Valid) ? 0.45 : 1 }}
              >
                Continue
              </button>
            ) : (
              <button className="button-primary" onClick={submit} disabled={saving}>
                {saving ? "Saving…" : `Continue to checkout — ${tier.name}`}
              </button>
            )}
          </div>
        </div>

        <p style={{ color: "var(--muted)", marginTop: 16, fontSize: "0.9rem" }}>
          Tiers scale with vendor count: {TIERS.map((t) => `${t.name} $${t.monthlyUsd}`).join(" · ")}. Switch
          tiers anytime as your stack grows.
        </p>
      </div>
    </section>
  );
}
