import fs from "node:fs";
import path from "node:path";
import { APP_ROOT, DATA_DIR, readJson } from "../config.mjs";
import { readSearchStatus } from "../status-store.mjs";
import { canonicalInventory, experimentAssignment, PROPERTY } from "./inventory.mjs";
import { statusChange, summarizeRows } from "./model.mjs";
import { localConnectionState } from "./runner.mjs";
import { createIndexationStore } from "./store.mjs";

export function parseCsv(text) {
  const rows = []; let row = [], value = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; }
    else if (c === "," && !quoted) { row.push(value); value = ""; }
    else if (c === "\n" && !quoted) { row.push(value.replace(/\r$/, "")); rows.push(row); row = []; value = ""; }
    else value += c;
  }
  if (value || row.length) { row.push(value.replace(/\r$/, "")); rows.push(row); }
  const [headers = [], ...data] = rows;
  return data.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(headers.map((h, i) => [h.replace(/^\uFEFF/, ""), r[i] ?? ""])));
}

export function historicalEvidence(appRoot = APP_ROOT) {
  const source = "reports/google-deindexation-forensics-35.7/historical-indexation.csv";
  const file = path.join(appRoot, source);
  const exact = new Map();
  if (fs.existsSync(file)) for (const row of parseCsv(fs.readFileSync(file, "utf8"))) {
    if (row.url_scope !== "current-canonical" || row.exact_url !== row.mapped_current_canonical) continue;
    const observations = [["2026-10-16", row.status_2026_10_16_export], ["2026-11-02", row.status_2026_11_02_export]].filter(([, status]) => ["indexed", "crawled-not-indexed", "discovered-not-indexed"].includes(status)).map(([observedAt, status]) => ({ observedAt, status: status === "indexed" ? "indexed" : "not-indexed", coverageState: status, source, sourceType: "historical-coverage-export" }));
    exact.set(row.exact_url, observations);
  }
  const aggregateFile = "reports/index-migration-forensics-35.3b/coverage-index-timeline.csv";
  const full = path.join(appRoot, aggregateFile);
  const aggregate = fs.existsSync(full) ? parseCsv(fs.readFileSync(full, "utf8")).filter((r) => r.Indexiert !== "" || r["Nicht indexiert"] !== "").map((r) => ({ date: r.Datum, indexed: r.Indexiert === "" ? null : Number(r.Indexiert), notIndexed: r["Nicht indexiert"] === "" ? null : Number(r["Nicht indexiert"]), source: aggregateFile })) : [];
  return { exact, aggregate };
}

export function performanceForUrl(url, payload) {
  const route = new URL(url).pathname;
  return Object.fromEntries(["7d", "28d", "3m"].map((key) => {
    const range = payload?.ranges?.[key];
    const find = (rows) => rows?.find((r) => r.page === route || r.page === url) || null;
    const current = find(range?.pages), previous = find(range?.previousPages), germany = find(range?.germanyPages);
    return [key, { startDate: range?.startDate || null, endDate: range?.endDate || null, current, previous, germany, previousGermany: find(range?.previousGermanyPages), comparisonStartDate: range?.comparisonStartDate || null, comparisonEndDate: range?.comparisonEndDate || null, impressionChange: current && previous ? current.impressions - previous.impressions : null }];
  }));
}

export function buildIndexationDashboard({ store = createIndexationStore(), inventory = canonicalInventory(), historical = historicalEvidence(), performance = readJson(path.join(DATA_DIR, "gsc-dashboard-ranges.json"), false), connection = localConnectionState(), providerStatus = readSearchStatus().google, experiment = experimentAssignment() } = {}) {
  const runs = store.runs().filter((r) => r.property === PROPERTY);
  const history = new Map(); const successful = new Map(); const latest = new Map();
  const trend = [];
  const records = runs.flatMap((run) => store.results(run.id)).sort((a, b) => a.normalized.observedAt.localeCompare(b.normalized.observedAt) || a.sequence - b.sequence);
  for (const record of records) {
      const current = record.normalized;
      const earlier = history.get(current.url) || [];
      const change = statusChange(successful.get(current.url), current, earlier);
      const point = { ...current, runId: record.runId, change };
      earlier.push(point); history.set(current.url, earlier); latest.set(current.url, point);
      if (!current.error) successful.set(current.url, point);
  }
  for (const run of runs) {
    if (run.mode === "full") {
      const rows = run.inventory.rows.map((r) => {
        const point = (history.get(r.url) || []).filter((p) => !run.finishedAt || p.observedAt <= run.finishedAt).at(-1);
        return { ...r, latest: point || null, change: point?.runId === run.id ? point.change : null };
      });
      trend.push({ runId: run.id, observedAt: run.finishedAt || run.startedAt, status: run.status, ...summarizeRows(rows) });
    }
  }
  const previousInventory = [...runs].reverse().find((r) => r.mode === "full")?.inventory;
  // New/removal membership compares consecutive full inventories, including the
  // current in-progress full run, independently from Google's index verdict.
  const currentMatchesLast = previousInventory?.hash === inventory.hash;
  const reference = currentMatchesLast ? [...runs].reverse().filter((r) => r.mode === "full")[1]?.inventory : previousInventory;
  const referenceUrls = new Set(reference?.rows.map((r) => r.url) || []);
  const rows = inventory.rows.map((row) => {
    const result = latest.get(row.url) || null;
    const old = historical.exact.get(row.url) || [];
    const comparable = old.at(-1);
    const measured = successful.get(row.url);
    const comparison = !measured || measured.status === "unknown" || !comparable ? "no-comparable-baseline" : comparable.status === "indexed" && measured.status === "not-indexed" ? "historically-indexed-now-not-indexed" : comparable.status === "not-indexed" && measured.status === "indexed" ? "historically-not-indexed-now-indexed" : "unchanged-at-observed-endpoints";
    return { ...row, latest: result, lastSuccessful: measured || null, change: result?.change || null, inventoryChange: reference && !referenceUrls.has(row.url) ? "new-in-inventory" : "present", history: history.get(row.url) || [], historical: old, historicalComparison: comparison, performance: performanceForUrl(row.url, performance) };
  });
  const currentUrls = new Set(rows.map((r) => r.url));
  const removed = (reference?.rows || []).filter((r) => !currentUrls.has(r.url)).map((r) => ({ ...r, inventoryChange: "removed-from-inventory" }));
  const activeLock = store.lockActive();
  const runSummaries = runs.map(({ inventory: inv, urls, ...run }) => ({ ...run, inventoryHash: inv.hash, inventoryCount: inv.rows.length, status: run.status === "running" && !activeLock ? "interrupted" : run.status })).sort((a, b) => (a.finishedAt || a.startedAt).localeCompare(b.finishedAt || b.startedAt));
  const fullComplete = runs.filter((r) => r.mode === "full" && r.status === "complete").sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).at(-1);
  const countHistory = (groupRows) => ({ ...summarizeRows(groupRows), firstObservedAt: groupRows.flatMap((r) => r.history).map((r) => r.observedAt).sort()[0] || null, lastObservedAt: groupRows.flatMap((r) => r.history).map((r) => r.observedAt).sort().at(-1) || null });
  return {
    schemaVersion: 1, property: PROPERTY, generatedAt: new Date().toISOString(), inventory: { ...inventory, rows: undefined },
    sourceNotice: "URL Inspection zeigt Googles gespeicherten Indexierungsbefund, keinen Live-Test der aktuell ausgelieferten Website. Statuswechsel liegen zwischen den Messzeitpunkten.",
    connection: { ...connection, lastTestAt: providerStatus.lastTestAt, lastSuccessfulSyncAt: providerStatus.lastSuccessfulSyncAt, lastError: providerStatus.lastError },
    summary: { ...summarizeRows(rows), lastCompleteAt: fullComplete?.finishedAt || null, lastCompleteMatchesInventory: fullComplete?.inventory.hash === inventory.hash },
    rows, removed, runs: runSummaries.reverse(), trend: trend.sort((a, b) => a.observedAt.localeCompare(b.observedAt)), aggregateCoverage: historical.aggregate,
    manualHistory: [...history].filter(([url]) => !currentUrls.has(url)).map(([url, observations]) => ({ url, history: observations })),
    experiment: { ...experiment, publicationNotice: "Veröffentlichung laut 35.7 durch Nutzerangabe belegt; genaues T0 nicht belegt. Keine rekonstruierte Release-Baseline.", groups: ["treatment", "control"].map((group) => ({ group, expected: experiment.members.filter((m) => m.group === group).length, ...countHistory(rows.filter((r) => r.experiment === group)) })) },
    events: [{ kind: "experiment-publication", occurredAt: null, source: "reports/google-deindexation-forensics-35.7/monitoring-plan.md", note: "35.5 veröffentlicht laut Nutzerangabe; Zeitpunkt unbekannt." }, { kind: "commerce-authorization", occurredAt: "2026-11-23", source: "reports/google-deindexation-forensics-35.7/monitoring-plan.md", note: "Commerce-Lauf autorisiert; kein belegter Deployment-Zeitpunkt." }],
    performanceSource: { generatedAt: performance?.generatedAt || null, sourceType: performance?.sourceType || "search-analytics", note: "Fehlende Seitenzeilen sind unbekannt, nicht null Impressionen. Zeitfenster sind von Inspection-Zeitpunkten unabhängig." },
  };
}
