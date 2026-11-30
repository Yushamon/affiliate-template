import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parse } from "parse5";
import { APP_ROOT, readJson } from "../config.mjs";
import { SearchError } from "../errors.mjs";

export const PROPERTY = "sc-domain:pfotentechnik.de";
export const ORIGIN = "https://pfotentechnik.de";

export function inspectionUrl(value) {
  if (typeof value !== "string" || !value.trim()) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
  let url;
  try { url = new URL(value, ORIGIN); } catch { throw new SearchError("SEARCH_INSPECTION_INVALID_URL"); }
  if (url.origin !== ORIGIN || url.username || url.password || url.search || url.hash) throw new SearchError("SEARCH_INSPECTION_INVALID_URL");
  return url.href;
}

export function experimentAssignment(appRoot = APP_ROOT) {
  const source = "reports/indexation-gap-analysis-35.5/selection-lock.json";
  const lock = readJson(path.join(appRoot, source), false);
  const members = (lock?.pairs || []).flatMap((pair) => ["treatment", "control"].map((group) => ({ url: pair[group].canonical, route: pair[group].route, group, pair: pair.pair_id })));
  return { source, preparedAt: lock?.preparedAt || null, publishedAt: null, members };
}

function* walk(node) { yield node; for (const child of node.childNodes || []) yield* walk(child); }
const attributes = (node) => Object.fromEntries((node.attrs || []).map(({ name, value }) => [name, value]));

// Reuse the generated sitemap, rather than crawling or re-running an SEO audit.
// Verify just the identity/noindex signals needed for membership in this inventory.
export function canonicalInventory({ appRoot = APP_ROOT, dist = path.join(appRoot, "dist") } = {}) {
  if (!fs.existsSync(dist)) throw new SearchError("SEARCH_INSPECTION_INVENTORY");
  const files = fs.readdirSync(dist).filter((file) => /^sitemap.*\.xml$/.test(file)).sort();
  if (!files.length) throw new SearchError("SEARCH_INSPECTION_INVENTORY");
  const known = readJson(path.join(appRoot, "src/data/seo/indexation-dashboard.json"), false)?.rows || [];
  const knownByRoute = new Map(known.map((row) => [row.route, row]));
  const experiment = new Map(experimentAssignment(appRoot).members.map((member) => [member.url, member]));
  const urls = new Set(); let modified = 0;
  for (const file of files) {
    const full = path.join(dist, file); modified = Math.max(modified, fs.statSync(full).mtimeMs);
    for (const match of fs.readFileSync(full, "utf8").matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)) {
      const value = match[1].replaceAll("&amp;", "&");
      if (/\.xml$/.test(value)) continue;
      try { urls.add(inspectionUrl(value)); } catch { /* Foreign hosts are never inspected. */ }
    }
  }
  const rows = [];
  for (const url of [...urls].sort()) {
    const route = new URL(url).pathname;
    if (/^\/(admin|api|foundation)(\/|$)/.test(route) || /\.(?:xml|json|txt|html)$/.test(route)) continue;
    const file = path.resolve(dist, "." + route, "index.html");
    if (!file.startsWith(path.resolve(dist) + path.sep) || !fs.existsSync(file)) throw new SearchError("SEARCH_INSPECTION_INVENTORY");
    const nodes = [...walk(parse(fs.readFileSync(file, "utf8")))];
    const robots = nodes.filter((n) => n.tagName === "meta" && ["robots", "googlebot"].includes(attributes(n).name?.toLowerCase())).map((n) => attributes(n).content || "").join(",");
    const canonicals = nodes.filter((n) => n.tagName === "link" && attributes(n).rel?.split(/\s+/).includes("canonical")).map((n) => attributes(n).href);
    if (/\b(noindex|none)\b/i.test(robots) || canonicals.length !== 1 || canonicals[0] !== url) continue;
    const saved = knownByRoute.get(route);
    const type = saved?.type || (route.startsWith("/produkt/") ? "product" : route.startsWith("/vergleiche/") ? "comparison" : route.startsWith("/hersteller/") ? "manufacturer" : route === "/" ? "homepage" : "guide");
    rows.push({ url, route, type, title: saved?.title || route, experiment: experiment.get(url)?.group || null, pair: experiment.get(url)?.pair || null });
  }
  if (!rows.length) throw new SearchError("SEARCH_INSPECTION_INVENTORY");
  return { version: 1, source: "built-canonical-sitemap", builtAt: new Date(modified).toISOString(), hash: createHash("sha256").update(JSON.stringify(rows)).digest("hex"), rows };
}
