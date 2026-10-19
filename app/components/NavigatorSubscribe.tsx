"use client";

import { useState } from "react";

/**
 * Minimal subscribe form for the AZxAI Navigator subscription.
 * POSTs { tierId: "navigator", email } to /api/checkout; redirects to the
 * Shopify hosted checkout when configured, otherwise records a pending
 * subscription locally (same graceful degradation as the Radar tiers).
 */
export default function NavigatorSubscribe() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "pending" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/.+@.+\..+/.test(email)) {
      setState("error");
      return;
    }
    setState("busy");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId: "navigator", email }),
      });
      const data = (await res.json()) as { checkoutUrl?: string | null };
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        const pending = JSON.parse(localStorage.getItem("navigator-pending") || "[]");
        pending.push({ email, at: new Date().toISOString(), status: "pending-shopify" });
        localStorage.setItem("navigator-pending", JSON.stringify(pending));
        setState("pending");
      }
    } catch {
      setState("error");
    }
  }

  if (state === "pending") {
    return (
      <p style={{ color: "var(--muted)" }}>
        You&apos;re on the list — we&apos;ll open your Navigator workspace as soon as checkout is live.
      </p>
    );
  }

  return (
    <form onSubmit={subscribe} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
      <input
        type="email"
        required
        placeholder="you@company.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (state === "error") setState("idle");
        }}
        aria-label="Work email"
        style={{ flex: "1 1 200px", padding: "10px 12px", borderRadius: 8 }}
      />
      <button type="submit" className="button-primary" disabled={state === "busy"}>
        {state === "busy" ? "…" : "Subscribe — $149/mo"}
      </button>
      {state === "error" && (
        <p style={{ width: "100%", color: "#e5484d", fontSize: ".85rem" }}>
          Something didn&apos;t go through — check the email and try again.
        </p>
      )}
    </form>
  );
}
