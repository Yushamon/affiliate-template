import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { canonicalInventory, experimentAssignment, inspectionUrl, PROPERTY } from '../src/lib/search/indexation/inventory.mjs';
import { normalizeInspection, statusChange, summarizeRows } from '../src/lib/search/indexation/model.mjs';
import { createIndexationStore } from '../src/lib/search/indexation/store.mjs';
import { runInspection, selectUrls } from '../src/lib/search/indexation/runner.mjs';
import { buildIndexationDashboard, historicalEvidence, performanceForUrl } from '../src/lib/search/indexation/dashboard.mjs';
import { SearchError } from '../src/lib/search/errors.mjs';
import { mapApiError } from '../src/lib/search/providers/google/client.mjs';

const origin = 'https://pfotentechnik.de';
const row = (route, extra = {}) => ({ url: origin + route, route, type: 'guide', title: route, experiment: null, ...extra });
const inventory = (routes = ['/a/', '/b/']) => { const rows = routes.map(r => typeof r === 'string' ? row(r) : r); return { version: 1, hash: createHash('sha256').update(JSON.stringify(rows)).digest('hex'), source: 'test-inventory', builtAt: '2026-11-24T00:00:00Z', rows }; };
const raw = (verdict = 'PASS', fields = {}) => ({ inspectionResult: { inspectionResultLink: 'https://search.google.com/search-console/inspect?resource_id=test', indexStatusResult: { verdict, coverageState: verdict === 'PASS' ? 'Submitted and indexed' : 'Crawled - currently not indexed', ...fields } } });
const normalized = (status, observedAt = '2026-11-24T00:00:00Z', fields = {}) => ({ ...normalizeInspection(raw(status === 'indexed' ? 'PASS' : 'NEUTRAL'), { url: origin + '/a/', property: PROPERTY, observedAt }), ...fields });
function setup(t, routes) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-inspection-test-')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const store = createIndexationStore(root); let clock = Date.parse('2026-11-24T10:00:00Z');
  const inv = inventory(routes);
  const client = { async listSites() { return [{ siteUrl: PROPERTY, permissionLevel: 'siteOwner' }]; }, async inspect() { return raw(); } };
  const deps = { store, inventory: () => inv, property: PROPERTY, clientFactory: async () => client, now: () => ++clock, wait: async (ms) => { clock += ms; }, limits: { intervalMs: 0, concurrency: 1 }, };
  const dashboard = (other = {}) => buildIndexationDashboard({ store, inventory: inv, historical: { exact: new Map(), aggregate: [] }, performance: null, connection: { state: 'ready-for-test' }, providerStatus: {}, experiment: { members: [] }, ...other });
  return { root, store, client, deps, inv, dashboard };
}

test('Inspection: vollständige Felder, Rohdaten unverändert, Canonical-Abweichung', () => {
  const source = raw('PASS', { googleCanonical: origin + '/other/', userCanonical: origin + '/a/', lastCrawlTime: '2026-11-23T01:00:00Z', indexingState: 'INDEXING_ALLOWED', pageFetchState: 'SUCCESSFUL', robotsTxtState: 'ALLOWED', sitemap: [origin + '/sitemap-0.xml'], referringUrls: [origin + '/'] });
  const saved = JSON.stringify(source); const result = normalizeInspection(source, { url: origin + '/a/', property: PROPERTY, observedAt: '2026-11-24' });
  assert.equal(result.status, 'indexed'); assert.equal(result.canonicalMismatch, true); assert.equal(result.robotsState, 'ALLOWED'); assert.equal(result.sitemaps.length, 1); assert.equal(result.referringUrls.length, 1); assert.equal(JSON.stringify(source), saved);
});
test('Indexiert, nicht indexiert und fehlende Felder werden konservativ getrennt', () => {
  for (const verdict of ['FAIL', 'NEUTRAL']) assert.equal(normalizeInspection(raw(verdict), {}).status, 'not-indexed');
  const result = normalizeInspection({}, {}); assert.equal(result.status, 'unknown'); assert.equal(result.lastCrawlTime, null); assert.deepEqual(result.sitemaps, []); assert.equal(normalizeInspection(raw('PARTIAL'), {}).status, 'unknown');
});
test('Statuswechsel: Aufnahme, Wiederaufnahme und Intervall; keine falschen Vorzustände', () => {
  const positive = normalized('indexed', '2026-11-20'), negative = normalized('not-indexed', '2026-11-22'), current = normalized('indexed', '2026-11-24');
  assert.equal(statusChange(null, current).kind, 'first-inspected');
  assert.equal(statusChange(negative, current).kind, 'newly-indexed');
  assert.equal(statusChange(negative, current, [positive, negative]).kind, 'reindexed');
  assert.deepEqual(statusChange(positive, negative).interval, ['2026-11-20', '2026-11-22']);
  assert.equal(statusChange(positive, negative).kind, 'deindexed');
  assert.equal(statusChange(positive, current).kind, 'still-indexed');
  assert.equal(statusChange(negative, normalized('not-indexed')).kind, 'still-not-indexed');
  assert.equal(statusChange(positive, { ...negative, error: { code: 'SEARCH_RATE_LIMITED' } }).kind, 'inspection-failed');
});
test('Fehlende/ungültige Tokens und Clients erzeugen keine erfundenen Messungen', async (t) => {
  const { store, deps } = setup(t);
  for (const code of ['SEARCH_CLIENT_CREDENTIALS_MISSING', 'SEARCH_TOKEN_MISSING', 'SEARCH_TOKEN_REFRESH_FAILED']) {
    await assert.rejects(runInspection({}, { ...deps, clientFactory: async () => { throw new SearchError(code); } }), e => e.code === code);
    assert.equal(store.runs().length, 0);
  }
});
test('Property-Zugriff und abweichende Property werden abgewiesen', async (t) => {
  const { client, deps, store } = setup(t); client.listSites = async () => [];
  await assert.rejects(runInspection({}, deps), e => e.code === 'SEARCH_PROPERTY_ACCESS_DENIED');
  await assert.rejects(runInspection({}, { ...deps, property: 'sc-domain:other.de' }), e => e.code === 'SEARCH_PROPERTY_ACCESS_DENIED'); assert.equal(store.runs().length, 0);
});
test('API-Fehlertypen unterscheiden Token, Property, Rate Limit, Tagesquota und temporäre Fehler', () => {
  assert.equal(mapApiError({ code: 401 }).code, 'SEARCH_TOKEN_REFRESH_FAILED'); assert.equal(mapApiError({ code: 403 }).code, 'SEARCH_PROPERTY_ACCESS_DENIED');
  assert.equal(mapApiError({ code: 429 }).retryable, true); assert.equal(mapApiError({ code: 503 }).retryable, true); assert.equal(mapApiError({ code: 'ETIMEDOUT' }).retryable, true);
  assert.equal(mapApiError({ code: 400 }).retryable, false);
  assert.equal(mapApiError({ response: { status: 403, data: { error: { errors: [{ reason: 'dailyLimitExceeded' }] } } } }, { inspection: true }).code, 'SEARCH_INSPECTION_QUOTA');
  assert.equal(mapApiError({ code: 400 }, { inspection: true }).code, 'SEARCH_INSPECTION_REQUEST_FAILED');
  assert.equal(mapApiError({ code: 400 }).code, 'SEARCH_API_UNAVAILABLE');
});
test('Vollständiges dynamisches Inventar wird dauerhaft und unveränderlich gespeichert', async (t) => {
  const { store, deps, root, dashboard } = setup(t);
  const run = await runInspection({}, deps); assert.equal(run.status, 'complete'); assert.equal(run.successful, 2); assert.equal(store.results(run.id).length, 2);
  const fresh = createIndexationStore(root); assert.equal(fresh.readRun(run.id).planned, 2); assert.equal(fresh.results(run.id)[0].normalized.property, PROPERTY);
  assert.throws(() => fresh.saveRun(run), e => e.code === 'SEARCH_INSPECTION_RUN_INVALID');
  await assert.rejects(runInspection({ resumeRunId: run.id }, deps));
  const view = dashboard(); assert.equal(view.summary.indexedRate, 1); assert.equal(view.summary.partial, false); assert.equal(view.summary.lastCompleteAt, run.finishedAt); assert.equal(JSON.stringify(view).includes('"raw"'), false);
  assert.equal(fs.statSync(path.join(root, 'runs', run.id, 'run.json')).mode & 0o777, 0o600);
});
test('Rate Limit und temporäre Fehler: begrenzte Retries, jeder HTTP-Versuch zählt', async (t) => {
  const { deps, client, store } = setup(t, ['/a/']); let attempts = 0; const waits = [];
  client.inspect = async () => { if (++attempts < 3) throw new SearchError(attempts === 1 ? 'SEARCH_RATE_LIMITED' : 'SEARCH_API_UNAVAILABLE', { retryable: true }); return raw(); };
  const run = await runInspection({}, { ...deps, wait: async (ms) => { waits.push(ms); await deps.wait(ms); } });
  assert.equal(run.status, 'complete'); assert.equal(attempts, 3); assert.equal(Object.values(store.quota().days)[0], 3); assert.deepEqual(waits, [1000, 2000]);
});
test('Erschöpfte Quota stoppt frühzeitig und bewahrt die Erfolge', async (t) => {
  const { deps, store, dashboard } = setup(t);
  const run = await runInspection({}, { ...deps, limits: { daily: 1, intervalMs: 0 } });
  assert.equal(run.status, 'paused'); assert.equal(run.successful, 1); assert.equal(run.error.code, 'SEARCH_INSPECTION_QUOTA');
  const view = dashboard(); assert.equal(view.summary.failed, 1); assert.equal(view.summary.indexedRate, 1); assert.equal(view.summary.partial, true); assert.equal(view.summary.deindexed, 0);
  assert.equal(store.results(run.id).length, 2);
});
test('Dauerhaftes URL-Problem: Teillauf, andere URLs werden geprüft', async (t) => {
  const { deps, client, store, dashboard } = setup(t);
  client.inspect = async (_, url) => { if (url.endsWith('/b/')) throw new SearchError('SEARCH_INSPECTION_REQUEST_FAILED'); return raw(); };
  const run = await runInspection({}, deps); assert.equal(run.status, 'partial'); assert.equal(run.failed, 1); assert.equal(run.successful, 1); assert.equal(store.results(run.id).length, 2); assert.equal(dashboard().summary.deindexed, 0);
});
test('Abbruch und Fortsetzung behalten Erfolge und dasselbe eingefrorene Inventar', async (t) => {
  const { deps, client, store } = setup(t); const controller = new AbortController(); let calls = 0;
  client.inspect = async () => { calls++; queueMicrotask(() => controller.abort()); return raw(); };
  // Abort during the next spacing wait, after the first response has been persisted.
  let waits = 0; client.inspect = async () => { calls++; return raw(); };
  const run = await runInspection({}, { ...deps, signal: controller.signal, limits: { intervalMs: 200 }, wait: async () => { if (++waits === 1) controller.abort(); } });
  assert.equal(run.status, 'interrupted'); assert.equal(run.successful, 1); assert.equal(store.results(run.id).length, 1);
  const resumed = await runInspection({ resumeRunId: run.id }, { ...deps, inventory: () => { throw Error('must use frozen inventory'); } });
  assert.equal(resumed.status, 'complete'); assert.equal(resumed.id, run.id); assert.equal(calls, 2); assert.equal(store.results(run.id).length, 2);
});
test('Fehlgeschlagene Befunde überschreiben keinen früheren Erfolg; Retry erzeugt neue Datei', async (t) => {
  const { deps, client, store, dashboard } = setup(t, ['/a/']);
  const first = await runInspection({}, deps); const original = JSON.stringify(store.results(first.id));
  client.inspect = async () => { throw new SearchError('SEARCH_INSPECTION_REQUEST_FAILED', { cause: { access_token: 'private-test-token' } }); };
  await runInspection({}, deps); const d = dashboard(); assert.equal(d.rows[0].latest.status, 'unknown'); assert.equal(d.rows[0].lastSuccessful.status, 'indexed'); assert.equal(d.rows[0].change.kind, 'inspection-failed'); assert.equal(d.summary.deindexed, 0); assert.equal(JSON.stringify(d).includes('private-test-token'), false);
  client.inspect = async () => raw('NEUTRAL'); const next = await runInspection({ mode: 'selection', group: 'failed' }, deps); assert.equal(next.successful, 1); assert.equal(dashboard().rows[0].change.kind, 'deindexed'); assert.equal(JSON.stringify(store.results(first.id)), original);
});
test('Fortsetzung eines Teillaufs behält alte Fehler als separate Beobachtungen', async (t) => {
  const { deps, client, store } = setup(t, ['/a/']); client.inspect = async () => { throw new SearchError('SEARCH_INSPECTION_REQUEST_FAILED'); };
  const run = await runInspection({}, deps); client.inspect = async () => raw();
  const resumed = await runInspection({ resumeRunId: run.id }, deps); assert.equal(resumed.status, 'complete'); assert.equal(store.results(run.id).length, 2); assert.equal(resumed.failed, 0);
});
test('Neue/entfernte Canonicals sind Inventarereignisse, keine Deindexierung', async (t) => {
  const { deps, dashboard } = setup(t); await runInspection({}, deps);
  const current = inventory(['/a/', '/new/']); const d = dashboard({ inventory: current });
  assert.equal(d.rows.find(r => r.route === '/new/').inventoryChange, 'new-in-inventory'); assert.equal(d.rows.find(r => r.route === '/new/').latest, null); assert.equal(d.removed[0].route, '/b/'); assert.equal(d.summary.deindexed, 0); assert.equal(d.summary.indexedRate, 1); assert.equal(d.summary.partial, true);
  const next = await runInspection({}, { ...deps, inventory: () => current }); assert.equal(next.planned, 2); assert.equal(dashboard({ inventory: current }).summary.total, 2);
});
test('Globale Sperre verhindert doppelte Läufe zwischen UI und CLI', async (t) => {
  const { deps, store } = setup(t);
  await store.locked(async () => { await assert.rejects(runInspection({}, deps), e => e.code === 'SEARCH_SYNC_ALREADY_RUNNING'); });
  assert.equal(store.lockActive(), false);
});
test('Langer Retry-After wird nicht ignoriert; Run bleibt fortsetzbar', async (t) => {
  const { deps, client } = setup(t); let calls = 0;
  client.inspect = async () => { calls++; const error = new SearchError('SEARCH_RATE_LIMITED', { retryable: true }); error.retryAfterMs = 120000; throw error; };
  const run = await runInspection({}, deps); assert.equal(run.status, 'paused'); assert.equal(calls, 1);
});
test('Einzel-, Gruppen- und explizite historische Prüfungen bleiben getrennt', () => {
  const inv = inventory([row('/a/', { type: 'product', experiment: 'treatment' }), row('/b/', { type: 'comparison', experiment: 'control' })]);
  assert.deepEqual(selectUrls(inv, { mode: 'selection', group: 'product' }), [origin + '/a/']);
  assert.equal(selectUrls(inv, { mode: 'selection', group: 'experiment' }).length, 2);
  assert.throws(() => selectUrls(inv, { mode: 'single', urls: ['/legacy/'] }));
  assert.deepEqual(selectUrls(inv, { mode: 'single', urls: ['/legacy/'], historical: true }), [origin + '/legacy/']);
  for (const url of ['https://evil.example/', 'https://pfotentechnik.de.evil.example/', 'http://pfotentechnik.de/', 'https://user:pass@pfotentechnik.de/', '/?key=secret', '']) assert.throws(() => inspectionUrl(url));
});
test('Sitemap-Inventar ist dynamisch und schließt Noindex, Admin, Alternativen aus', (t) => {
  const { root } = setup(t); const dist = path.join(root, 'dist'); fs.mkdirSync(dist);
  const write = (route, html) => { const dir = path.join(dist, route); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html); };
  write('a', `<link rel="canonical" href="${origin}/a/">`); write('blocked', `<link rel="canonical" href="${origin}/blocked/"><meta name="googlebot" content="noindex">`); write('alias', `<link rel="canonical" href="${origin}/a/">`);
  const sitemap = routes => fs.writeFileSync(path.join(dist, 'sitemap-0.xml'), '<urlset>' + routes.map(r => `<url><loc>${origin}${r}</loc></url>`).join('') + '</urlset>');
  sitemap(['/a/', '/blocked/', '/alias/', '/admin/', '/foundation/']); assert.equal(canonicalInventory({ appRoot: root, dist }).rows.length, 1);
  write('new', `<link rel="canonical" href="${origin}/new/">`); sitemap(['/a/', '/new/']); assert.equal(canonicalInventory({ appRoot: root, dist }).rows.length, 2);
});
test('Experiment 35.5 übernimmt unverändert zehn gepaarte Mitglieder pro Gruppe', () => {
  const assignment = experimentAssignment(); assert.equal(assignment.members.filter(r => r.group === 'treatment').length, 10); assert.equal(assignment.members.filter(r => r.group === 'control').length, 10); assert.equal(new Set(assignment.members.map(r => r.url)).size, 20); assert.equal(assignment.publishedAt, null);
});
test('Historische CSV-Befunde bleiben separate Quellen, keine rekonstruierten Inspections', async (t) => {
  const { deps, dashboard } = setup(t, ['/a/']); await runInspection({}, deps);
  const old = { exact: new Map([[origin + '/a/', [{ status: 'not-indexed', observedAt: '2026-11-02', source: 'historical-test-export' }]]]), aggregate: [{ date: '2026-11-02', indexed: 500 }] };
  const d = dashboard({ historical: old }); assert.equal(d.rows[0].historicalComparison, 'historically-not-indexed-now-indexed'); assert.equal(d.rows[0].history.length, 1); assert.equal(d.summary.indexed, 1); assert.equal(d.aggregateCoverage[0].indexed, 500);
  assert.ok(historicalEvidence().exact.size > 0);
});
test('Fehlende Performance-Zeilen bleiben unbekannt; Deutschland und Vorperiode getrennt', () => {
  const d = performanceForUrl(origin + '/a/', { ranges: { '7d': { pages: [{ page: '/a/', impressions: 5 }], previousPages: [{ page: '/a/', impressions: 3 }], germanyPages: [{ page: '/a/', impressions: 2 }] } } });
  assert.equal(d['7d'].impressionChange, 2); assert.equal(d['7d'].germany.impressions, 2); assert.equal(d['28d'].current, null); assert.equal(d['3m'].impressionChange, null);
});
test('Indexierungsquote bezieht sich nur auf erfolgreich abgefragte aktuelle URLs', () => {
  const s = summarizeRows([{ latest: normalized('indexed') }, { latest: normalized('not-indexed') }, { latest: null }, { latest: { error: { code: 'failed' } } }]); assert.equal(s.indexedRate, .5); assert.equal(s.successful, 2); assert.equal(s.partial, true); assert.equal(s.failed, 1); assert.equal(s.uninspected, 1);
});
test('Private Speicher und Credential-Pfade sind ignoriert; UI importiert keine lokalen Rohdaten', () => {
  const app = new URL('../', import.meta.url).pathname, repo = path.resolve(app, '../..');
  const files = ['apps/pfotentechnik/.search/indexation/runs/private.json', 'apps/pfotentechnik/.search/google-token.json', 'apps/pfotentechnik/.gsc/token.json', 'apps/pfotentechnik/.env.local'];
  const ignored = execFileSync('git', ['check-ignore', ...files], { cwd: repo, encoding: 'utf8' }); files.forEach(f => assert.ok(ignored.includes(f)));
  const ui = fs.readFileSync(path.join(app, 'src/components/admin/IndexationMonitoring.astro'), 'utf8'); assert.doesNotMatch(ui, /buildIndexationDashboard|google-token|readFileSync/);
});


test('Parallelität bleibt begrenzt, alle Worker teilen die persistierte Quota', async (t) => {
  const { deps, client, store } = setup(t, ['/a/', '/b/', '/c/', '/d/', '/e/']); let active = 0, peak = 0;
  client.inspect = async () => { peak = Math.max(peak, ++active); await new Promise(resolve => setTimeout(resolve, 5)); active--; return raw(); };
  const run = await runInspection({}, { ...deps, limits: { intervalMs: 0, concurrency: 3 } });
  assert.equal(run.status, 'complete'); assert.equal(peak, 3); assert.equal(store.results(run.id).length, 5); assert.equal(Object.values(store.quota().days)[0], 5);
});

test('Abgeschlossene Läufe nehmen auch über die Speicher-API keine Anhänge an', async (t) => {
 const {deps,store}=setup(t,['/a/']);const run=await runInspection({},deps);const before=JSON.stringify(store.results(run.id));
 assert.throws(()=>store.appendResult(run.id,{sequence:2,normalized:normalized('not-indexed')}),e=>e.code==='SEARCH_INSPECTION_RUN_INVALID');
 assert.equal(JSON.stringify(store.results(run.id)),before);
 assert.throws(()=>store.appendResult(randomUUID(),{sequence:1}),e=>e.code==='SEARCH_INSPECTION_RUN_INVALID');
});

test('Ein während des Wartens gesetztes Retry-After wird vor dem nächsten Request erneut geprüft', async (t) => {
 const {deps,store}=setup(t,['/a/','/b/']);let extended=false,requests=0;const originalWait=deps.wait;
 const result=await runInspection({}, {...deps,limits:{intervalMs:200,concurrency:1},wait:async(ms)=>{
  await originalWait(ms);
  if(!extended){extended=true;const q=store.quota();q.notBefore=deps.now()+5000;store.saveQuota(q);}
 },clientFactory:async()=>({listSites:async()=>[{siteUrl:PROPERTY}],inspect:async()=>{requests++;if(requests===2)assert.ok(deps.now()>=store.quota().notBefore);return raw();}})});
 assert.equal(result.status,'complete');assert.equal(requests,2);
});
