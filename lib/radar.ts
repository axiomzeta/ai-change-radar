export type ChangeSeverity = "act" | "note" | "fyi";
export type ChangeKind = "product" | "pricing" | "security" | "policy" | "deprecation";

export interface ChangeItem {
  id: string;
  vendorId: string;
  vendorName: string;
  kind: ChangeKind;
  severity: ChangeSeverity;
  headline: string;
  whatChanged: string;
  whoIsAffected: string;
  nextStep: string;
  sourceUrl: string;
  sourceLabel: string;
  detectedAt: string; // ISO date
}

/**
 * Illustrative change items used by the sample brief and the owner review
 * queue. The production pipeline will generate these from the vendor source
 * registry in lib/vendors.ts; the shape stays the same.
 */
export const SAMPLE_CHANGES: ChangeItem[] = [
  {
    id: "chg-001",
    vendorId: "openai",
    vendorName: "OpenAI",
    kind: "deprecation",
    severity: "act",
    headline: "Two legacy GPT models retire in 90 days",
    whatChanged:
      "OpenAI published shutdown dates for two legacy chat models. API calls to those model names will start returning errors after the cutoff.",
    whoIsAffected: "Anyone whose apps or automations pin the retired model names.",
    nextStep: "Search your codebase and no-code tools for the retired model IDs and switch to a current model before the cutoff.",
    sourceUrl: "https://platform.openai.com/docs/deprecations",
    sourceLabel: "OpenAI deprecations page",
    detectedAt: "2026-09-28",
  },
  {
    id: "chg-002",
    vendorId: "ms365-copilot",
    vendorName: "Microsoft 365 Copilot",
    kind: "security",
    severity: "act",
    headline: "New admin control for Copilot web search grounding",
    whatChanged:
      "Admins can now disable web grounding for Copilot per user group. The setting ships off-by-default for new tenants and on for most existing ones.",
    whoIsAffected: "Microsoft 365 admins with data-handling or compliance requirements.",
    nextStep: "Decide whether web grounding fits your data policy, then set the policy explicitly instead of inheriting the default.",
    sourceUrl: "https://learn.microsoft.com/en-us/microsoft-365-copilot/microsoft-365-copilot-privacy",
    sourceLabel: "Microsoft Copilot data & privacy docs",
    detectedAt: "2026-09-29",
  },
  {
    id: "chg-003",
    vendorId: "anthropic",
    vendorName: "Anthropic",
    kind: "pricing",
    severity: "note",
    headline: "Batch API discount widened to more model tiers",
    whatChanged:
      "The 50% batch-processing discount now covers additional Claude models, lowering costs for overnight or non-urgent workloads.",
    whoIsAffected: "Teams running document processing, tagging, or summarization in bulk.",
    nextStep: "Move any delay-tolerant workloads to the Batch API and re-check your monthly run-rate.",
    sourceUrl: "https://www.anthropic.com/pricing",
    sourceLabel: "Anthropic pricing page",
    detectedAt: "2026-09-30",
  },
  {
    id: "chg-004",
    vendorId: "salesforce-einstein",
    vendorName: "Salesforce Einstein & Agentforce",
    kind: "pricing",
    severity: "note",
    headline: "Agentforce conversation metering clarified",
    whatChanged:
      "Salesforce clarified what counts as a billable Agentforce conversation, including how multi-turn and transferred sessions are metered.",
    whoIsAffected: "Orgs piloting Agentforce with usage-based pricing.",
    nextStep: "Re-forecast your pilot costs using the clarified metering before expanding seats.",
    sourceUrl: "https://www.salesforce.com/agentforce/pricing/",
    sourceLabel: "Agentforce pricing page",
    detectedAt: "2026-09-30",
  },
  {
    id: "chg-005",
    vendorId: "google-gemini",
    vendorName: "Google Gemini",
    kind: "product",
    severity: "fyi",
    headline: "Gemini API adds structured output controls",
    whatChanged:
      "New response-schema controls make it easier to force valid JSON from Gemini models without post-processing.",
    whoIsAffected: "Developers integrating Gemini into forms, extraction, or reporting flows.",
    nextStep: "No action needed. If you scrape or repair model JSON today, this can remove that step.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/changelog",
    sourceLabel: "Gemini API changelog",
    detectedAt: "2026-10-01",
  },
  {
    id: "chg-006",
    vendorId: "github-copilot",
    vendorName: "GitHub Copilot",
    kind: "policy",
    severity: "note",
    headline: "Copilot code review data-retention policy updated",
    whatChanged:
      "GitHub updated how long Copilot code-review prompts and suggestions are retained for business plans, with new admin visibility.",
    whoIsAffected: "GitHub Copilot Business and Enterprise customers with code-confidentiality policies.",
    nextStep: "Have whoever owns your SDLC policy skim the retention change and confirm it still matches your agreements.",
    sourceUrl: "https://github.blog/changelog/label/copilot/",
    sourceLabel: "GitHub Copilot changelog",
    detectedAt: "2026-10-01",
  },
];

export const SEVERITY_LABEL: Record<ChangeSeverity, string> = {
  act: "Act soon",
  note: "Worth noting",
  fyi: "FYI",
};

export const KIND_LABEL: Record<ChangeKind, string> = {
  product: "Product",
  pricing: "Pricing",
  security: "Security",
  policy: "Policy",
  deprecation: "Deprecation",
};
