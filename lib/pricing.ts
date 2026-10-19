/**
 * Plans are free and scale with how many vendors a company tracks.
 * Every surface (landing page, onboarding, owner view) reads from this file.
 */
export interface Tier {
  id: string;
  name: string;
  vendorLimit: number | null; // null = unlimited
  monthlyUsd: number;
  tagline: string;
  features: string[];
  highlighted?: boolean;
}

export const TIERS: Tier[] = [
  {
    id: "radar-5",
    name: "Radar 5",
    vendorLimit: 5,
    monthlyUsd: 29,
    tagline: "For a focused stack",
    features: [
      "Track up to 5 AI vendors",
      "Weekly brief every Monday",
      "Pricing, product & policy changes",
      "Practical next steps for each change",
    ],
  },
  {
    id: "radar-15",
    name: "Radar 15",
    vendorLimit: 15,
    monthlyUsd: 79,
    tagline: "For most SMB stacks",
    features: [
      "Track up to 15 AI vendors",
      "Everything in Radar 5",
      "Security & compliance change alerts",
      "Industry-tailored impact notes",
    ],
    highlighted: true,
  },
  {
    id: "radar-all",
    name: "Radar Unlimited",
    vendorLimit: null,
    monthlyUsd: 199,
    tagline: "For AI-heavy operations",
    features: [
      "Track every vendor we cover",
      "Everything in Radar 15",
      "Priority coverage requests",
      "Quarterly stack review summary",
    ],
  },
];

export function tierForVendorCount(count: number): Tier {
  for (const tier of TIERS) {
    if (tier.vendorLimit === null || count <= tier.vendorLimit) return tier;
  }
  return TIERS[TIERS.length - 1];
}

/**
 * AZxAI Navigator — the premium action-layer companion to AI Change Radar.
 * Sold as its own subscription (not a vendor-count tier): the checkout flow
 * is the same Shopify cart permalink keyed by tier id "navigator".
 */
export const NAVIGATOR_SUBSCRIPTION = {
  id: "navigator",
  name: "AZxAI Navigator",
  monthlyUsd: 149,
  tagline: "The premium action layer",
  features: [
    "My AI Operations: inventory + dependency map",
    "Exposure analysis per vendor change",
    "Decision Sandbox: deterministic versioned scenarios",
    "Action Workspace: plans, approvals, rehearsals",
    "Decision History: what worked, what's remembered",
  ],
};
