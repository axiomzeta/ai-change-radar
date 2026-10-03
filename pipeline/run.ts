import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { SOURCE_CHECKS } from "../lib/sources";
import type { BriefFile, QueueEntry, RunSummary } from "../lib/pipeline-types";
import {
  candidateFromDiff,
  candidateFromInitialScan,
  fetchPage,
  hashLines,
  readSnapshot,
  writeSnapshot,
} from "./engine";

const dataDir = path.join(process.cwd(), "data");
const queuePath = path.join(dataDir, "pipeline", "queue.json");
const lastRunPath = path.join(dataDir, "pipeline", "last-run.json");
const briefPath = path.join(dataDir, "briefs", "latest.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function mondayOf(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

async function main(): Promise<void> {
  const started = Date.now();
  const summary: RunSummary = {
    ranAt: new Date().toISOString(),
    durationMs: 0,
    sourcesChecked: SOURCE_CHECKS.length,
    sourcesOk: 0,
    sourcesFailed: [],
    pagesChanged: 0,
    newCandidates: 0,
    mode: "diff",
  };
  const candidates: QueueEntry[] = [];
  let sawBaseline = false;

  const queue = [...SOURCE_CHECKS];
  const workers = Array.from({ length: 4 }, async () => {
    for (;;) {
      const check = queue.shift();
      if (!check) return;
      const result = await fetchPage(check.url);
      if (!result.ok) {
        summary.sourcesFailed.push({ url: check.url, reason: result.error ?? `HTTP ${result.status}` });
        continue;
      }
      summary.sourcesOk += 1;
      const previous = await readSnapshot(check);
      if (!previous) {
        sawBaseline = true;
        await writeSnapshot(check, result);
        const candidate = candidateFromInitialScan(check, result.lines);
        if (candidate) candidates.push(candidate);
        continue;
      }
      if (hashLines(result.lines) !== previous.hash) {
        summary.pagesChanged += 1;
        const candidate = candidateFromDiff(check, previous, result.lines);
        if (candidate) candidates.push(candidate);
        await writeSnapshot(check, result);
      }
    }
  });
  await Promise.all(workers);

  if (sawBaseline) summary.mode = "initial";

  const existing = await readJson<QueueEntry[]>(queuePath, []);
  const seen = new Set(existing.map((e) => `${e.item.vendorId}|${e.item.kind}|${e.item.headline.toLowerCase()}`));
  const fresh = candidates.filter((c) => {
    const key = `${c.item.vendorId}|${c.item.kind}|${c.item.headline.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  summary.newCandidates = fresh.length;

  const merged = [...fresh, ...existing];
  await mkdir(path.dirname(queuePath), { recursive: true });
  await writeFile(queuePath, JSON.stringify(merged, null, 1) + "\n", "utf8");

  const severityRank = { act: 0, note: 1, fyi: 2 } as const;
  const pending = merged
    .filter((e) => e.status === "pending")
    .map((e) => e.item)
    .sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
  const brief: BriefFile = {
    weekOf: mondayOf(new Date()),
    generatedAt: summary.ranAt,
    draft: true,
    items: pending,
  };
  await mkdir(path.dirname(briefPath), { recursive: true });
  await writeFile(briefPath, JSON.stringify(brief, null, 1) + "\n", "utf8");

  summary.durationMs = Date.now() - started;
  await writeFile(lastRunPath, JSON.stringify(summary, null, 1) + "\n", "utf8");

  console.log(`Checked ${summary.sourcesChecked} sources: ${summary.sourcesOk} ok, ${summary.sourcesFailed.length} failed.`);
  console.log(`Pages changed: ${summary.pagesChanged}. New candidates queued: ${summary.newCandidates} (mode: ${summary.mode}).`);
  for (const f of summary.sourcesFailed) console.log(`  FAILED ${f.url} — ${f.reason}`);
  for (const c of fresh) console.log(`  + [${c.item.severity}] ${c.item.vendorName}: ${c.item.headline}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
