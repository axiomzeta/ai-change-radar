import type { BriefFile, QueueEntry, RunSummary } from "./pipeline-types";
import queueJson from "../data/pipeline/queue.json";
import lastRunJson from "../data/pipeline/last-run.json";
import latestBriefJson from "../data/briefs/latest.json";

/**
 * Committed pipeline output (npm run radar → commit → redeploy). The app
 * reads these files; when they're empty the UI falls back to sample data.
 */
export const PIPELINE_QUEUE = queueJson as QueueEntry[];
export const LAST_RUN = lastRunJson as RunSummary;
export const LATEST_BRIEF = latestBriefJson as BriefFile;

export const PENDING_ITEMS = PIPELINE_QUEUE.filter((e) => e.status === "pending").map((e) => e.item);
export const HAS_LIVE_QUEUE = PENDING_ITEMS.length > 0;
