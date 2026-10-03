import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { SOURCE_CHECKS, type SourceCheck } from "../lib/sources";
import type { QueueEntry } from "../lib/pipeline-types";
import {
  candidateFromDiff,
  candidateFromInitialScan,
  extractTitle,
  hashLines,
  htmlToLines,
  loadQueue,
  mergeCandidates,
  readSnapshot,
  regenerateBrief,
  saveQueue,
  writeSnapshot,
  type FetchResult,
} from "./engine";

/**
 * Browser-assisted ingestion. Bot-walled sources (plain fetch gets 403)
 * are fetched with a real browser by an operator/agent, and the saved HTML
 * lands in data/pipeline/inbox/<vendorId>-<kind>.html. This step extracts
 * text, diffs against the stored snapshot, and queues candidates exactly
 * like a normal fetch. Modes mirror the runner: no snapshot → baseline +
 * initial-scan; changed snapshot → diff candidate.
 */
const inboxDir = path.join(process.cwd(), "data", "pipeline", "inbox");
const reportPath = path.join(process.cwd(), "data", "pipeline", "last-ingest.json");

function checkForFile(file: string): SourceCheck | null {
  const base = file.replace(/\.(html|txt)$/i, "");
  return SOURCE_CHECKS.find((c) => `${c.vendorId}-${c.kind}` === base) ?? null;
}

/** Browser-fetched plain text (one page section per line, already cleaned). */
function linesFromText(text: string): string[] {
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

async function main(): Promise<void> {
  let files: string[] = [];
  try {
    files = (await readdir(inboxDir)).filter((f) => f.endsWith(".html") || f.endsWith(".txt"));
  } catch {
    console.log("ingest: inbox does not exist yet — nothing to ingest.");
    return;
  }
  if (files.length === 0) {
    console.log("ingest: inbox empty — nothing to ingest.");
    return;
  }

  const existing = await loadQueue();
  const candidates: QueueEntry[] = [];
  const report: { file: string; vendorId: string; outcome: string }[] = [];

  for (const file of files) {
    const check = checkForFile(file);
    if (!check) {
      report.push({ file, vendorId: "?", outcome: "skipped: no matching source" });
      continue;
    }
    const raw = await readFile(path.join(inboxDir, file), "utf8");
    const isText = file.endsWith(".txt");
    const result: FetchResult = {
      ok: true,
      status: 200,
      title: isText ? "" : extractTitle(raw),
      lines: isText ? linesFromText(raw) : htmlToLines(raw),
    };
    const previous = await readSnapshot(check);
    if (!previous) {
      await writeSnapshot(check, result);
      const candidate = candidateFromInitialScan(check, result.lines);
      if (candidate) candidates.push(candidate);
      report.push({ file, vendorId: check.vendorId, outcome: candidate ? "baseline + initial-scan candidate" : "baseline" });
      continue;
    }
    if (hashLines(result.lines) !== previous.hash) {
      const candidate = candidateFromDiff(check, previous, result.lines);
      if (candidate) candidates.push(candidate);
      await writeSnapshot(check, result);
      report.push({ file, vendorId: check.vendorId, outcome: candidate ? "changed + candidate" : "changed, no candidate" });
    } else {
      report.push({ file, vendorId: check.vendorId, outcome: "unchanged" });
    }
  }

  const merged = mergeCandidates(existing, candidates);
  if (candidates.length > 0) {
    await saveQueue(merged);
    await regenerateBrief(merged);
  }
  await writeFile(reportPath, JSON.stringify({ ranAt: new Date().toISOString(), report }, null, 1) + "\n", "utf8");
  console.log(`ingest: ${files.length} file(s), ${candidates.length} new candidate(s).`);
  for (const r of report) console.log(`  ${r.file} (${r.vendorId}): ${r.outcome}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
