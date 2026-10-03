import type { ChangeItem } from "./radar";

export type QueueStatus = "pending" | "approved" | "skipped";
export type QueueOrigin = "live-diff" | "initial-scan" | "manual";

export interface QueueEntry {
  item: ChangeItem;
  status: QueueStatus;
  origin: QueueOrigin;
  /** True once the AI polish pass has rewritten this item's text. */
  polished?: boolean;
}

export interface BriefFile {
  weekOf: string; // ISO date of the brief's Monday
  generatedAt: string; // ISO datetime
  draft: boolean;
  items: ChangeItem[];
}

export interface RunSummary {
  ranAt: string;
  durationMs: number;
  sourcesChecked: number;
  sourcesOk: number;
  sourcesFailed: { url: string; reason: string }[];
  pagesChanged: number;
  newCandidates: number;
  mode: "initial" | "diff";
}
