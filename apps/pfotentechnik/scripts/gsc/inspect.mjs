#!/usr/bin/env node
import { runInspection } from "../../src/lib/search/indexation/runner.mjs";
import { createIndexationStore } from "../../src/lib/search/indexation/store.mjs";
import { toPublicError } from "../../src/lib/search/errors.mjs";
import { buildIndexationDashboard } from "../../src/lib/search/indexation/dashboard.mjs";

const args = process.argv.slice(2);
const value = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const store = createIndexationStore();
const controller = new AbortController();
process.once("SIGINT", () => controller.abort());
process.once("SIGTERM", () => controller.abort());
try {
  if (args.some((a) => !["--status", "--weekly-due", "--retry-failed", "--historical", "--full"].includes(a) && !/^--(?:url|group|resume)=.+$/.test(a))) throw new Error("Unbekannte Option. Unterstützt: --url=…, --group=…, --resume=…, --retry-failed, --weekly-due, --status, --historical.");
  if (args.includes("--status")) {
    console.log(JSON.stringify(store.runs().map(({ id, mode, startedAt, finishedAt, planned, successful, failed, status }) => ({ id, mode, startedAt, finishedAt, planned, successful, failed, status })), null, 2));
  } else {
    const last = store.runs().filter((r) => r.mode === "full" && r.status === "complete").sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).at(-1);
    if (args.includes("--weekly-due") && last && Date.now() - Date.parse(last.finishedAt) < 7 * 86400_000) {
      console.log("Letzte vollständige Messung jünger als sieben Tage; keine API-Abfrage.");
    } else {
      const url = value("url"), group = args.includes("--retry-failed") ? "failed" : value("group");
      const payload = { mode: url ? "single" : group ? "selection" : "full", ...(url ? { urls: [url] } : {}), ...(group ? { group } : {}), historical: args.includes("--historical"), resumeRunId: value("resume") };
      const run = await runInspection(payload, { store, signal: controller.signal, onProgress: (p) => console.log(p.message) });
      store.cache(buildIndexationDashboard({ store }));
      console.log(JSON.stringify({ runId: run.id, status: run.status, planned: run.planned, successful: run.successful, failed: run.failed, error: run.error }, null, 2));
      if (run.status !== "complete") process.exitCode = 1;
    }
  }
} catch (error) { console.error(JSON.stringify(toPublicError(error))); process.exitCode = 1; }
