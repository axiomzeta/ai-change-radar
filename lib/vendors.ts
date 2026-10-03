export type VendorCategory =
  | "Models & APIs"
  | "Productivity AI"
  | "CRM & Support"
  | "Creative AI"
  | "Developer Tools";

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  blurb: string;
  /** Public sources the radar pipeline watches for this vendor. */
  sources: {
    changelog: string;
    pricing?: string;
    security?: string;
    status?: string;
  };
}

export const VENDOR_CATEGORIES: VendorCategory[] = [
  "Models & APIs",
  "Productivity AI",
  "CRM & Support",
  "Creative AI",
  "Developer Tools",
];

export const VENDORS: Vendor[] = [
  // Models & APIs
  { id: "openai", name: "OpenAI", category: "Models & APIs", blurb: "ChatGPT, GPT models, and the OpenAI API.", sources: { changelog: "https://platform.openai.com/docs/changelog", pricing: "https://openai.com/api/pricing/", security: "https://trust.openai.com/", status: "https://status.openai.com/" } },
  { id: "anthropic", name: "Anthropic", category: "Models & APIs", blurb: "Claude models and API.", sources: { changelog: "https://docs.anthropic.com/en/release-notes/api", pricing: "https://www.anthropic.com/pricing", security: "https://trust.anthropic.com/", status: "https://status.anthropic.com/" } },
  { id: "google-gemini", name: "Google Gemini", category: "Models & APIs", blurb: "Gemini models, AI Studio, and Vertex AI.", sources: { changelog: "https://ai.google.dev/gemini-api/docs/changelog", pricing: "https://ai.google.dev/pricing", security: "https://cloud.google.com/trust-center", status: "https://status.cloud.google.com/" } },
  { id: "azure-openai", name: "Microsoft Azure OpenAI", category: "Models & APIs", blurb: "Azure-hosted OpenAI models and enterprise controls.", sources: { changelog: "https://learn.microsoft.com/en-us/azure/ai-services/openai/whats-new", pricing: "https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/", status: "https://azure.status.microsoft/" } },
  { id: "aws-bedrock", name: "AWS Bedrock", category: "Models & APIs", blurb: "Amazon's managed model platform.", sources: { changelog: "https://docs.aws.amazon.com/bedrock/latest/userguide/doc-history.html", pricing: "https://aws.amazon.com/bedrock/pricing/", status: "https://health.aws.amazon.com/health/status" } },
  { id: "mistral", name: "Mistral AI", category: "Models & APIs", blurb: "Mistral models and Le Chat.", sources: { changelog: "https://docs.mistral.ai/getting-started/changelog/", pricing: "https://mistral.ai/pricing", status: "https://status.mistral.ai/" } },
  { id: "cohere", name: "Cohere", category: "Models & APIs", blurb: "Command models and enterprise RAG.", sources: { changelog: "https://docs.cohere.com/changelog", pricing: "https://cohere.com/pricing" } },
  { id: "xai", name: "xAI", category: "Models & APIs", blurb: "Grok models and API.", sources: { changelog: "https://docs.x.ai/docs/release-notes", pricing: "https://x.ai/api" } },

  // Productivity AI
  { id: "ms365-copilot", name: "Microsoft 365 Copilot", category: "Productivity AI", blurb: "Copilot across Word, Excel, Outlook, and Teams.", sources: { changelog: "https://learn.microsoft.com/en-us/microsoft-365-copilot/release-notes", pricing: "https://www.microsoft.com/en-us/microsoft-365-copilot/pricing", security: "https://learn.microsoft.com/en-us/microsoft-365-copilot/microsoft-365-copilot-privacy" } },
  { id: "workspace-gemini", name: "Google Workspace Gemini", category: "Productivity AI", blurb: "Gemini in Gmail, Docs, Sheets, and Admin console.", sources: { changelog: "https://workspace.google.com/blog/product-announcements", pricing: "https://workspace.google.com/pricing", security: "https://support.google.com/a/answer/13970859" } },
  { id: "notion-ai", name: "Notion AI", category: "Productivity AI", blurb: "AI writing, search, and agents in Notion.", sources: { changelog: "https://www.notion.com/releases", pricing: "https://www.notion.com/pricing" } },
  { id: "slack-ai", name: "Slack AI", category: "Productivity AI", blurb: "Search, summaries, and agents in Slack.", sources: { changelog: "https://slack.com/release-notes", pricing: "https://slack.com/pricing" } },
  { id: "zoom-ai", name: "Zoom AI Companion", category: "Productivity AI", blurb: "Meeting summaries and Zoom Workplace AI.", sources: { changelog: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066313", pricing: "https://zoom.us/pricing" } },

  // CRM & Support
  { id: "salesforce-einstein", name: "Salesforce Einstein & Agentforce", category: "CRM & Support", blurb: "Einstein AI and Agentforce agents.", sources: { changelog: "https://help.salesforce.com/s/articleView?id=release-notes.rn_einstein.htm", pricing: "https://www.salesforce.com/agentforce/pricing/", security: "https://trust.salesforce.com/" } },
  { id: "hubspot-ai", name: "HubSpot Breeze AI", category: "CRM & Support", blurb: "Breeze agents and AI across HubSpot hubs.", sources: { changelog: "https://www.hubspot.com/product-updates", pricing: "https://www.hubspot.com/pricing" } },
  { id: "zendesk-ai", name: "Zendesk AI", category: "CRM & Support", blurb: "AI agents and copilot for support teams.", sources: { changelog: "https://support.zendesk.com/hc/en-us/sections/4405298877338-What-s-New-in-Zendesk/", pricing: "https://www.zendesk.com/pricing/" } },
  { id: "intercom-fin", name: "Intercom Fin", category: "CRM & Support", blurb: "Fin AI agent for customer service.", sources: { changelog: "https://www.intercom.com/changes", pricing: "https://www.intercom.com/pricing" } },

  // Creative AI
  { id: "adobe-firefly", name: "Adobe Firefly", category: "Creative AI", blurb: "Firefly generative AI in Creative Cloud.", sources: { changelog: "https://helpx.adobe.com/firefly/whats-new.html", pricing: "https://www.adobe.com/products/firefly/plans.html" } },
  { id: "canva-magic", name: "Canva Magic Studio", category: "Creative AI", blurb: "Canva's AI design suite.", sources: { changelog: "https://www.canva.com/newsroom/", pricing: "https://www.canva.com/pricing/" } },
  { id: "midjourney", name: "Midjourney", category: "Creative AI", blurb: "Image generation and editing.", sources: { changelog: "https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version", pricing: "https://www.midjourney.com/account/" } },
  { id: "runway", name: "Runway", category: "Creative AI", blurb: "Gen video models and editor.", sources: { changelog: "https://help.runwayml.com/hc/en-us/sections/16725724627219", pricing: "https://runwayml.com/pricing" } },

  // Developer Tools
  { id: "github-copilot", name: "GitHub Copilot", category: "Developer Tools", blurb: "AI pair programmer and agents.", sources: { changelog: "https://github.blog/changelog/label/copilot/", pricing: "https://github.com/features/copilot/plans", status: "https://www.githubstatus.com/" } },
  { id: "cursor", name: "Cursor", category: "Developer Tools", blurb: "AI code editor.", sources: { changelog: "https://cursor.com/changelog", pricing: "https://cursor.com/pricing" } },
  { id: "replit", name: "Replit", category: "Developer Tools", blurb: "Replit Agent and cloud dev.", sources: { changelog: "https://blog.replit.com/", pricing: "https://replit.com/pricing" } },
  { id: "vercel", name: "Vercel", category: "Developer Tools", blurb: "Frontend cloud and AI SDK.", sources: { changelog: "https://vercel.com/changelog", pricing: "https://vercel.com/pricing", status: "https://www.vercel-status.com/" } },
];

export const INDUSTRIES = [
  "Accounting & Finance",
  "Agencies & Marketing",
  "Construction & Trades",
  "E-commerce & Retail",
  "Healthcare (non-clinical)",
  "Hospitality & Food",
  "Legal Services",
  "Logistics & Transport",
  "Manufacturing",
  "Professional Services",
  "Real Estate",
  "SaaS & Technology",
  "Other",
] as const;

export type Industry = (typeof INDUSTRIES)[number];
