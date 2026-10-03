import { SOURCE_CHECKS } from "../lib/sources";
import type { QueueEntry } from "../lib/pipeline-types";
import { loadQueue, regenerateBrief, saveQueue } from "./engine";

/**
 * AI polish pass — rewrites extractive candidate text (headline,
 * whatChanged, nextStep) into plain-English brief copy, grounded only in
 * the extracted text. Runs when an LLM API key is present:
 *   ANTHROPIC_API_KEY (preferred) or OPENAI_API_KEY.
 * Model override: RADAR_LLM_MODEL. Without a key it is a no-op and says so.
 */

interface PolishOut {
  id: string;
  headline: string;
  whatChanged: string;
  nextStep: string;
}

const SYSTEM = `You edit short vendor-change summaries for small-business owners who use these AI tools.
Rules:
- Use ONLY facts present in the item and source excerpt. Never invent dates, prices, model names, or deadlines.
- Headline: one clear sentence fragment (max 110 chars), concrete, no marketing fluff.
- What changed: 1-2 plain sentences (max 320 chars), what actually changed and from when.
- Next step: one practical imperative sentence (max 200 chars); if no action is needed, say so briefly.
- Keep the vendor's own product/model names verbatim.
Return ONLY a JSON array of {"id","headline","whatChanged","nextStep"} objects, one per input item, same ids.`;

function clamp(s: string, max: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

async function callAnthropic(key: string, model: string, items: object[]): Promise<PolishOut[]> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: 3000,
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(items) }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { content: { type: string; text?: string }[] };
  const text = data.content.find((c) => c.type === "text")?.text ?? "";
  return JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1)) as PolishOut[];
}

async function callOpenAI(key: string, model: string, items: object[]): Promise<PolishOut[]> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM + '\nWrap the array as {"items": [...]}.' },
        { role: "user", content: JSON.stringify(items) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { choices: { message: { content: string } }[] };
  const parsed = JSON.parse(data.choices[0].message.content) as { items: PolishOut[] };
  return parsed.items;
}

export async function polishQueue(entries: QueueEntry[]): Promise<number> {
  const targets = entries.filter((e) => e.status === "pending" && !e.polished);
  if (targets.length === 0) return 0;

  const anthropic = process.env.ANTHROPIC_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  if (!anthropic && !openai) {
    console.log("polish: no ANTHROPIC_API_KEY / OPENAI_API_KEY in env — skipping (items stay extractive).");
    return 0;
  }
  const model =
    process.env.RADAR_LLM_MODEL ?? (anthropic ? "claude-sonnet-5" : "gpt-4o-mini");

  const payload = targets.map((e) => ({
    id: e.item.id,
    vendor: e.item.vendorName,
    kind: e.item.kind,
    headline: e.item.headline,
    whatChanged: e.item.whatChanged,
    nextStep: e.item.nextStep,
    sourceLabel: e.item.sourceLabel,
  }));

  const out = anthropic
    ? await callAnthropic(anthropic, model, payload)
    : await callOpenAI(openai as string, model, payload);
  const byId = new Map(out.map((o) => [o.id, o]));

  let changed = 0;
  for (const entry of entries) {
    const o = byId.get(entry.item.id);
    if (!o) continue;
    entry.item.headline = clamp(o.headline, 140);
    entry.item.whatChanged = clamp(o.whatChanged, 380);
    entry.item.nextStep = clamp(o.nextStep, 240);
    entry.polished = true;
    changed += 1;
  }
  return changed;
}

async function main(): Promise<void> {
  void SOURCE_CHECKS;
  const entries = await loadQueue();
  const changed = await polishQueue(entries);
  if (changed > 0) {
    await saveQueue(entries);
    await regenerateBrief(entries);
  }
  console.log(`polish: ${changed} item(s) rewritten.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
