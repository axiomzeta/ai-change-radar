/**
 * Pricing is a working hypothesis (per the business plan): tiers scale with
 * how many vendors a customer tracks. Edit prices here only — every surface
 * (landing page, onboarding, owner view) reads from this file.
 */
export interface Tier {
  id: string;
  name: string;
  monthlyUsd: number;
  vendorLimit: number | null; // null = unlimited
  tagline: string;
  features: string[];
  highlighted?: boolean;
}

export const TIERS: Tier[] = [
  {
    id: "radar-5",
    name: "Radar 5",
    monthlyUsd: 29,
    vendorLimit: 5,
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
    monthlyUsd: 79,
    vendorLimit: 15,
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
    monthlyUsd: 199,
    vendorLimit: null,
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
