const string = (value) => typeof value === "string" && value ? value : null;
const strings = (value) => Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];

export function normalizeInspection(raw, { url, property, observedAt }) {
  const result = raw?.inspectionResult || {};
  const index = result.indexStatusResult || {};
  const verdict = string(index.verdict);
  return {
    schemaVersion: 1, source: "google-url-inspection", url, property, observedAt, error: null,
    status: verdict === "PASS" ? "indexed" : ["FAIL", "NEUTRAL"].includes(verdict) ? "not-indexed" : "unknown",
    verdict, coverageState: string(index.coverageState), indexingState: string(index.indexingState),
    pageFetchState: string(index.pageFetchState), robotsState: string(index.robotsTxtState),
    googleCanonical: string(index.googleCanonical), userCanonical: string(index.userCanonical),
    lastCrawlTime: string(index.lastCrawlTime), sitemaps: strings(index.sitemap), referringUrls: strings(index.referringUrls),
    inspectionResultLink: string(result.inspectionResultLink),
    canonicalMismatch: Boolean(index.googleCanonical && index.googleCanonical !== url),
  };
}

export function statusChange(previous, current, earlier = []) {
  let kind = "first-inspected";
  if (current.error) kind = "inspection-failed";
  else if (current.status === "unknown" || previous?.status === "unknown") kind = "unknown";
  else if (previous) {
    if (previous.status === "indexed" && current.status === "not-indexed") kind = "deindexed";
    else if (previous.status === "not-indexed" && current.status === "indexed") kind = earlier.some((r) => !r.error && r.status === "indexed") ? "reindexed" : "newly-indexed";
    else kind = current.status === "indexed" ? "still-indexed" : "still-not-indexed";
  }
  return {
    kind, previousStatus: previous?.status || null, status: current.status,
    previousObservedAt: previous?.observedAt || null, observedAt: current.observedAt,
    previousGoogleCanonical: previous?.googleCanonical || null, googleCanonical: current.googleCanonical,
    lastKnownCrawl: current.lastCrawlTime || previous?.lastCrawlTime || null,
    previousCoverageState: previous?.coverageState || null, coverageState: current.coverageState,
    interval: previous ? [previous.observedAt, current.observedAt] : null,
  };
}

export function summarizeRows(rows) {
  const successful = rows.filter((r) => r.latest && !r.latest.error);
  const indexed = successful.filter((r) => r.latest.status === "indexed").length;
  const notIndexed = successful.filter((r) => r.latest.status === "not-indexed").length;
  return {
    total: rows.length, successful: successful.length, indexed, notIndexed,
    unknown: successful.length - indexed - notIndexed,
    uninspected: rows.filter((r) => !r.latest).length,
    failed: rows.filter((r) => r.latest?.error).length,
    newlyIndexed: rows.filter((r) => r.change?.kind === "newly-indexed").length,
    reindexed: rows.filter((r) => r.change?.kind === "reindexed").length,
    deindexed: rows.filter((r) => r.change?.kind === "deindexed").length,
    indexedRate: successful.length ? indexed / successful.length : null,
    partial: successful.length !== rows.length,
  };
}
