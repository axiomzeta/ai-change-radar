# AI Change Radar

> **License: Proprietary — Axiom Zeta Innovations LLC. All rights reserved.** No license is granted to copy, modify, distribute, or use this software. See [LICENSE](LICENSE).

A low-touch subscription service that helps small and midsize companies stay
on top of changes in the AI tools they use.

Customers select their industry and AI vendors. AI Change Radar watches public
vendor sources (changelogs, pricing pages, security and policy docs) and
delivers a concise weekly brief: what changed, who it affects, and the
practical next step — with sources.

## Model

- **Product:** weekly digest, not consulting. Self-serve onboarding, recurring
  automated delivery, owner review before send.
- **Revenue:** subscription, tiered by how many vendors a customer tracks
  (working hypothesis — see `lib/pricing.ts`).
- **Roadmap (later, not initial offer):** urgent between-brief alerts, a
  readiness guide.

## Architecture

Headless Shopify: Shopify owns products, subscription selling plans,
checkout, and customer accounts. This Next.js app owns the marketing site,
onboarding, and brief delivery.

- `app/` — landing (`/`), sample brief (`/sample`), onboarding
  (`/onboarding`), owner review (`/owner`)
- `lib/vendors.ts` — vendor catalog + public source registry the radar
  pipeline watches
- `lib/radar.ts` — change-item model + sample items (the live pipeline emits
  this same shape)
- `lib/pricing.ts` — tier config (single source of truth for prices)
- `lib/commerce.ts` — commerce boundary. Checkout is wired: when Shopify is
  configured it redirects to the hosted checkout; until then submissions
  persist to localStorage as pending.
- `lib/shopify/` — runtime config + cart-permalink checkout builder. The
  deployed app needs no Admin token (Shopify hosts checkout); the one-time
  `scripts/shopify-setup.py` creates the tier products + monthly selling
  plans via the Admin API once the My Store 7 token is connected.
- `app/api/checkout` + `app/api/shopify/webhooks` — checkout hand-off route
  and the (HMAC-ready) webhook endpoint for subscription events.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Status

Front-end live at https://www.aichangeradar.com. Shopify connected
2026-10-03: Axiom Zeta Innovations store — the three tier products and the
monthly subscription selling plan were created by
`scripts/shopify-setup.py`, `SHOPIFY_STORE_DOMAIN` (= shop.aichangeradar.com)
and `SHOPIFY_TIER_MAP` are set in the Vercel project, and onboarding
redirects to branded Shopify hosted checkout (verified end-to-end).
The radar pipeline (`npm run radar`) fetches the public sources in
`lib/vendors.ts`, diffs them against snapshots, and writes candidate change
items to `data/pipeline/queue.json` + the draft brief at
`data/briefs/latest.json`; both render on the site (/brief, /owner).
Remaining: scheduled Monday delivery.
