import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { loadGoogleConfig, safeSearchConfig } from "../config.mjs";
import { SearchError, toPublicError } from "../errors.mjs";
import { createGoogleClient } from "../providers/google/client.mjs";
import { canonicalInventory, inspectionUrl, PROPERTY } from "./inventory.mjs";
import { normalizeInspection } from "./model.mjs";
import { createIndexationStore } from "./store.mjs";

export const INSPECTION_LIMITS = Object.freeze({ daily: 2000, intervalMs: 200, attempts: 3, concurrency: 8 });
const blockingErrors = new Set(["SEARCH_INSPECTION_QUOTA", "SEARCH_RATE_LIMITED", "SEARCH_TOKEN_REFRESH_FAILED", "SEARCH_PROPERTY_ACCESS_DENIED", "SEARCH_API_UNAVAILABLE"]);

export function localConnectionState() {
  const config = safeSearchConfig().google;
  return { ...config, state: !config.clientConfigured ? "client-missing" : !config.tokenPresent ? "token-missing" : "ready-for-test" };
}

export function selectUrls(inventory, { mode = "full", urls, group, historical = false } = {}, latest = new Map()) {
  if (mode === "full") return inventory.rows.map((r) => r.url);
  if (mode === "single") {
    if (!Array.isArray(urls) || urls.length !== 1) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
    const url = inspectionUrl(urls[0]);
    if (!historical && !inventory.rows.some((r) => r.url === url)) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
    return [url];
  }
  if (mode !== "selection") throw new SearchError("SEARCH_ACTION_NOT_ALLOWED");
  let rows = inventory.rows;
  if (group) rows = rows.filter((r) => group === "not-indexed" ? latest.get(r.url)?.normalized.status === "not-indexed" : group === "failed" ? Boolean(latest.get(r.url)?.normalized.error) : group === "experiment" ? Boolean(r.experiment) : ["treatment", "control"].includes(group) ? r.experiment === group : r.type === group);
  if (urls) {
    if (!Array.isArray(urls) || urls.length > inventory.rows.length) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
    const chosen = new Set(urls.map(inspectionUrl));
    if ([...chosen].some((url) => !inventory.rows.some((r) => r.url === url))) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
    rows = rows.filter((r) => chosen.has(r.url));
  }
  if (!group && !urls) throw new SearchError("SEARCH_ACTION_NOT_ALLOWED");
  return rows.map((r) => r.url);
}

export async function runInspection(payload = {}, dependencies = {}) {
  const store = dependencies.store || createIndexationStore();
  const now = dependencies.now || (() => Date.now());
  const wait = dependencies.wait || ((ms, signal) => delay(ms, undefined, { signal }));
  const limits = { ...INSPECTION_LIMITS, ...dependencies.limits };
  const clientFactory = dependencies.clientFactory || createGoogleClient;
  const getInventory = dependencies.inventory || canonicalInventory;
  const signal = dependencies.signal;
  const progress = dependencies.onProgress;
  return store.locked(async () => {
    const config = dependencies.property || loadGoogleConfig(false)?.property || PROPERTY;
    if (config !== PROPERTY) throw new SearchError("SEARCH_PROPERTY_ACCESS_DENIED");
    // No setup, consent, simulated result, or destructive reset on any error.
    const client = await clientFactory();
    const sites = await client.listSites();
    if (!sites.some((site) => site.siteUrl === PROPERTY && site.permissionLevel !== "siteUnverifiedUser")) throw new SearchError("SEARCH_PROPERTY_ACCESS_DENIED");
    let run;
    if (payload.resumeRunId) {
      run = store.readRun(payload.resumeRunId);
      if (!run || run.property !== PROPERTY || run.status === "complete") throw new SearchError("SEARCH_INSPECTION_RUN_INVALID");
    } else {
      const inventory = await getInventory();
      const latest = new Map();
      for (const past of store.runs()) if (past.property === PROPERTY) for (const item of store.results(past.id)) {
        if (!latest.has(item.normalized.url) || item.normalized.observedAt >= latest.get(item.normalized.url).normalized.observedAt) latest.set(item.normalized.url, item);
      }
      const urls = selectUrls(inventory, payload, latest);
      if (!urls.length) throw new SearchError("SEARCH_NO_DATA");
      run = { schemaVersion: 1, dataSourceVersion: "google-searchconsole-v1/urlInspection.index.inspect", id: randomUUID(), property: PROPERTY, mode: payload.mode || "full", group: payload.group || null, historical: payload.historical === true, startedAt: new Date(now()).toISOString(), finishedAt: null, inventory, urls, planned: urls.length, successful: 0, failed: 0, completed: 0, status: "running", error: null };
    }
    run.status = "running"; run.finishedAt = null; run.error = null;
    store.saveRun(run);
    const previous = store.results(run.id);
    const latest = new Map(previous.map((r) => [r.normalized.url, r]));
    let sequence = previous.reduce((max, r) => Math.max(max, r.sequence), 0);
    const publish = () => {
      run.successful = [...latest.values()].filter((r) => !r.normalized.error).length;
      run.failed = [...latest.values()].filter((r) => r.normalized.error).length;
      run.completed = latest.size;
      run.elapsedMs = now() - Date.parse(run.startedAt);
      store.saveRun(run);
      progress?.({ runId: run.id, status: run.status, total: run.planned, current: run.completed, successful: run.successful, failed: run.failed, elapsedMs: run.elapsedMs, percent: Math.round(run.completed / run.planned * 100), message: `${run.completed}/${run.planned} geprüft · ${run.successful} erfolgreich · ${run.failed} Fehler` });
    };
    // Requests may be in flight concurrently, but their quota reservations and
    // start times are serialized across all workers, including every retry.
    let reservation = Promise.resolve();
    const reserve = async () => {
      const previousReservation = reservation;
      let release;
      reservation = new Promise((resolve) => { release = resolve; });
      await previousReservation;
      try {
        if (signal?.aborted || run.status !== "running") return false;
        let quota;
        for (;;) {
          quota = store.quota();
          const spacing = Math.max(0, limits.intervalMs - (now() - quota.lastRequestAt), (quota.notBefore || 0) - now());
          if (!spacing) break;
          if (spacing > 60_000) throw new SearchError("SEARCH_RATE_LIMITED");
          await wait(spacing, signal);
          if (signal?.aborted || run.status !== "running") return false;
        }
        if (signal?.aborted || run.status !== "running") return false;
        // Google resets the per-site daily quota at Pacific midnight.
        const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now()));
        quota = store.quota();
        if ((quota.days[day] || 0) >= limits.daily) throw new SearchError("SEARCH_INSPECTION_QUOTA");
        quota.days[day] = (quota.days[day] || 0) + 1;
        quota.lastRequestAt = now(); store.saveQuota(quota);
        return true;
      } finally { release(); }
    };
    let cursor = 0;
    const worker = async () => {
      while (cursor < run.urls.length && !signal?.aborted && run.status === "running") {
        const url = run.urls[cursor++];
        if (latest.has(url) && !latest.get(url).normalized.error) continue;
        let raw = null; let error = null;
        for (let attempt = 0; attempt < limits.attempts; attempt++) {
          try {
            if (!await reserve()) break;
            raw = await client.inspect(PROPERTY, url, { signal }); error = null; break;
          } catch (cause) {
            if (signal?.aborted) break;
            error = toPublicError(cause);
            if (!cause.retryable || attempt + 1 >= limits.attempts) break;
            const backoff = Math.max(1000 * 2 ** attempt, cause.retryAfterMs || 0);
            if (cause.code === "SEARCH_RATE_LIMITED" || cause.retryAfterMs) {
              const quota = store.quota();
              quota.notBefore = Math.max(quota.notBefore || 0, now() + backoff);
              store.saveQuota(quota);
            }
            if (backoff > 60_000) break;
            await wait(backoff, signal);
          }
        }
        // Preserve every received success, even if cancellation arrived between
        // response and persistence; an unattempted URL is never an API failure.
        if (!raw && !error) return;
        const normalized = normalizeInspection(raw, { url, property: PROPERTY, observedAt: new Date(now()).toISOString() });
        if (error) { normalized.error = error; normalized.status = "unknown"; }
        const record = { schemaVersion: 1, runId: run.id, sequence: ++sequence, raw, normalized };
        store.appendResult(run.id, record); latest.set(url, record);
        if (error && blockingErrors.has(error.code)) { run.status = "paused"; run.error = error; }
        publish();
      }
    };
    const outcomes = await Promise.allSettled(Array.from({ length: Math.max(1, Math.min(limits.concurrency, run.urls.length)) }, worker));
    const rejected = outcomes.find((o) => o.status === "rejected");
    if (signal?.aborted) run.status = "interrupted";
    else if (rejected) { run.status = "paused"; run.error = toPublicError(rejected.reason); }
    else if (run.status === "running") run.status = run.successful === run.planned ? "complete" : "partial";
    run.finishedAt = new Date(now()).toISOString(); publish();
    return run;
  });
}
