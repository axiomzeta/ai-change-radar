import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ChangeItem, ChangeKind, ChangeSeverity } from "../lib/radar";
import type { SourceCheck } from "../lib/sources";
import type { QueueEntry, QueueOrigin } from "../lib/pipeline-types";

const USER_AGENT = "AIChangeRadar/1.0 (+https://aichangeradar.com)";
const FETCH_TIMEOUT_MS = 25_000;
const SNAPSHOT_TEXT_CAP = 120_000;

export interface Snapshot {
  url: string;
  fetchedAt: string;
  httpStatus: number;
  title: string;
  hash: string;
  lines: string[];
}

export interface FetchResult {
  ok: boolean;
  status: number;
  title: string;
  lines: string[];
  error?: string;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)));
}

/** Lightweight HTML → text: block tags become line breaks, rest stripped. */
export function htmlToLines(html: string): string[] {
  const noScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const withBreaks = noScripts
    .replace(/<\/(h1|h2|h3|h4|li|p|div|tr|section|article)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n");
  const text = decodeEntities(withBreaks.replace(/<[^>]+>/g, " "));
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (line.length >= 12 && line.length <= 320 && !seen.has(line)) {
      seen.add(line);
      lines.push(line);
    }
  }
  return lines;
}

export function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";
}

export async function fetchPage(url: string): Promise<FetchResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: controller.signal,
    });
    const html = await res.text();
    if (!res.ok) {
      return { ok: false, status: res.status, title: "", lines: [], error: `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status, title: extractTitle(html), lines: htmlToLines(html) };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    return { ok: false, status: 0, title: "", lines: [], error: reason };
  } finally {
    clearTimeout(timer);
  }
}

export function hashLines(lines: string[]): string {
  return createHash("sha256").update(lines.join("\n")).digest("hex");
}

const snapshotDir = path.join(process.cwd(), "data", "pipeline", "snapshots");

function snapshotPath(check: SourceCheck): string {
  return path.join(snapshotDir, `${check.vendorId}-${check.kind}.json`);
}

export async function readSnapshot(check: SourceCheck): Promise<Snapshot | null> {
  try {
    const raw = await readFile(snapshotPath(check), "utf8");
    return JSON.parse(raw) as Snapshot;
  } catch {
    return null;
  }
}

export async function writeSnapshot(check: SourceCheck, result: FetchResult): Promise<Snapshot> {
  await mkdir(snapshotDir, { recursive: true });
  const text = result.lines.join("\n").slice(0, SNAPSHOT_TEXT_CAP);
  const snap: Snapshot = {
    url: check.url,
    fetchedAt: new Date().toISOString(),
    httpStatus: result.status,
    title: result.title,
    hash: hashLines(result.lines),
    lines: text.split("\n"),
  };
  await writeFile(snapshotPath(check), JSON.stringify(snap, null, 1) + "\n", "utf8");
  return snap;
}

const DATE_RE =
  /\b(20\d{2}-\d{2}-\d{2})\b|\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2}\b/;

const ACT_KEYWORDS =
  /\b(deprecat\w*|retir\w*|sunset|end of life|discontinu\w*|shutdown|price increase|pricing change|takes effect|action required|vulnerabilit\w*|CVE-\d{4}|breach|must upgrade|breaking change)\b/i;

export function escalate(kind: ChangeKind, text: string): { kind: ChangeKind; severity: ChangeSeverity } {
  const hit = ACT_KEYWORDS.test(text);
  let outKind = kind;
  if (/deprecat|retir|sunset/i.test(text) && kind === "product") outKind = "deprecation";
  if (/terms|privacy|retention|policy/i.test(text) && kind === "product") outKind = "policy";
  const severity: ChangeSeverity = hit ? "act" : kind === "product" ? "fyi" : "note";
  return { kind: outKind, severity };
}

const WHO: Record<ChangeKind, (vendor: string) => string> = {
  product: (v) => `Teams using ${v} day to day.`,
  pricing: (v) => `Anyone paying for ${v}, especially at renewal.`,
  security: (v) => `${v} admins and whoever owns security/compliance.`,
  policy: (v) => `${v} account owners and whoever owns vendor policy.`,
  deprecation: (v) => `Anyone pinned to older ${v} features, models, or API versions.`,
};

const NEXT: Record<ChangeKind, (vendor: string) => string> = {
  product: (v) => `Skim the ${v} change and decide whether it touches your workflows; ignore it if it doesn't.`,
  pricing: (v) => `Open the ${v} pricing page and re-check your current plan's cost before the next renewal.`,
  security: (v) => `Read the ${v} security note and confirm your settings still match your policy.`,
  policy: (v) => `Have whoever owns ${v} policy review the update against your current agreements.`,
  deprecation: (v) => `Find where you use the retiring ${v} item and schedule the switch before the cutoff date.`,
};

function trimHeadline(line: string): string {
  const clean = line.replace(/\s+/g, " ").trim();
  if (clean.length <= 140) return clean;
  const cut = clean.slice(0, 140);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd() + "…";
}

function makeItem(
  check: SourceCheck,
  headline: string,
  whatChanged: string,
  origin: QueueOrigin,
): QueueEntry {
  const { kind, severity } = escalate(check.kind, `${headline} ${whatChanged}`);
  const today = new Date().toISOString().slice(0, 10);
  const hash6 = createHash("sha256").update(headline).digest("hex").slice(0, 6);
  return {
    origin,
    status: "pending",
    item: {
      id: `chg-${today.replace(/-/g, "")}-${check.vendorId}-${check.kind}-${hash6}`,
      vendorId: check.vendorId,
      vendorName: check.vendorName,
      kind,
      severity,
      headline: trimHeadline(headline),
      whatChanged: whatChanged.slice(0, 480),
      whoIsAffected: WHO[kind](check.vendorName),
      nextStep: NEXT[kind](check.vendorName),
      sourceUrl: check.url,
      sourceLabel: check.label,
      detectedAt: today,
    },
  };
}

/** Diff mode: lines present now that weren't in the previous snapshot. */
export function candidateFromDiff(
  check: SourceCheck,
  previous: Snapshot,
  currentLines: string[],
): QueueEntry | null {
  const oldSet = new Set(previous.lines);
  const fresh = currentLines.filter((l) => !oldSet.has(l) && l.length >= 30);
  if (fresh.length === 0) return null;
  const headline = fresh.sort((a, b) => b.length - a.length)[0];
  const excerpt = fresh.filter((l) => l !== headline).slice(0, 2).join(" ");
  return makeItem(check, headline, excerpt || `${check.vendorName} updated its ${check.kind} page.`, "live-diff");
}

/** Initial-scan mode: freshest dated entry on a changelog-style page. */
export function candidateFromInitialScan(check: SourceCheck, lines: string[]): QueueEntry | null {
  // Sensible-change lines only: full-sentence length, dated, and in English
  // (localized "last updated" chrome lines make junk candidates).
  const dated = lines.filter(
    (l) => DATE_RE.test(l) && l.length >= 45 && !/^(Últim|Ultim|Letzte|Dernière|最終|最后|마지막)/.test(l),
  );
  if (dated.length === 0) return null;
  const headline = dated[0];
  const idx = lines.indexOf(headline);
  const excerpt = lines.slice(idx + 1, idx + 3).join(" ");
  return makeItem(check, headline, excerpt || `Latest entry detected on the ${check.label}.`, "initial-scan");
}

/** Shared queue/brief plumbing used by the runner, ingest, and polish. */

export const dataDir = path.join(process.cwd(), "data");
export const queuePath = path.join(dataDir, "pipeline", "queue.json");
export const briefPath = path.join(dataDir, "briefs", "latest.json");

export async function loadQueue(): Promise<QueueEntry[]> {
  try {
    return JSON.parse(await readFile(queuePath, "utf8")) as QueueEntry[];
  } catch {
    return [];
  }
}

export async function saveQueue(entries: QueueEntry[]): Promise<void> {
  await mkdir(path.dirname(queuePath), { recursive: true });
  await writeFile(queuePath, JSON.stringify(entries, null, 1) + "\n", "utf8");
}

export function mergeCandidates(existing: QueueEntry[], candidates: QueueEntry[]): QueueEntry[] {
  const seen = new Set(
    existing.map((e) => `${e.item.vendorId}|${e.item.kind}|${e.item.headline.toLowerCase()}`),
  );
  const fresh = candidates.filter((c) => {
    const key = `${c.item.vendorId}|${c.item.kind}|${c.item.headline.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...fresh, ...existing];
}

function mondayOf(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

export async function regenerateBrief(entries: QueueEntry[]): Promise<void> {
  const severityRank = { act: 0, note: 1, fyi: 2 } as const;
  const pending = entries
    .filter((e) => e.status === "pending")
    .map((e) => e.item)
    .sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
  const brief = {
    weekOf: mondayOf(new Date()),
    generatedAt: new Date().toISOString(),
    draft: true,
    items: pending,
  };
  await mkdir(path.dirname(briefPath), { recursive: true });
  await writeFile(briefPath, JSON.stringify(brief, null, 1) + "\n", "utf8");
}
