import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import adminRoutes, { internalRoutes, localAdminOutput } from '../scripts/admin-privacy/routes.mjs';
import { inspectPublicBuild, assertPublicBuild, publicClientBoundary } from '../scripts/admin-privacy/public-build.mjs';

function fixture(t, files) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'pt3512-fixture-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) { const target = path.join(directory, file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, text); }
  return directory;
}

test('privacy: normal public pages, structured product facts and the public advisor endpoint remain allowed', t => {
  const dir = fixture(t, { 'index.html': '<h1>Public</h1><script type="application/ld+json">{"@type":"Product","price":100}</script>',
    'api/advisor-products.json': '{"products":[{"slug":"example","price":100}]}', '_astro/public.js': 'export const filter = true;', 'robots.txt': 'User-agent: *' });
  assert.equal(assertPublicBuild(dir).passed, true);
});
for (const [file, text, rule] of [
  ['admin/seo/cockpit/index.html', 'noindex', 'private-path'],
  ['foundation/index.html', 'internal preview', 'private-path'],
  ['_astro/leaked.js', 'let x="data-search-json"', 'internal-admin-payload'],
  ['_astro/leaked.js.map', '{"sourcesContent":["data-ops-records"]}', 'internal-admin-payload'],
  ['data/analytics.json', '{"property":"sc-domain:pfotentechnik.de"}', 'internal-search-property'],
  ['data/graph.json', '{"taxonomyVersion":3,"nodes":[]}', 'raw-content-graph'],
  ['.local-admin-build.json', '{"private":true}', 'private-path'],
  ['client_secret_fixture.json', '{}', 'private-path'],
  ['_astro/internal.js', 'fetch("/api/admin/search/status")', 'internal-admin-api'],
  ['data/accidental.txt', '{"refresh_token":"SYNTHETIC-DO-NOT-PRINT"}', 'oauth-secret'],
  ['data/key.txt', '-----BEGIN PRIVATE KEY-----\nSYNTHETIC', 'private-key'],
]) test('privacy: rejects ' + rule + ' in ' + file, t => {
  const dir = fixture(t, { [file]: text }); const result = inspectPublicBuild(dir);
  assert.equal(result.passed, false); assert.ok(result.violations.some(v => v.rule === rule));
  assert.throws(() => assertPublicBuild(dir));
  assert.doesNotMatch(JSON.stringify(result), /SYNTHETIC-DO-NOT-PRINT/);
});
test('privacy: missing artifact and symlink cannot pass', t => {
  const dir = fixture(t, {}); assert.equal(inspectPublicBuild(path.join(dir, 'missing')).passed, false);
  fs.symlinkSync(os.tmpdir(), path.join(dir, 'external')); assert.equal(inspectPublicBuild(dir).passed, false);
});
test('routing: default production never injects internal routes; local dev and explicit admin build do', () => {
  for (const [command, includeForBuild, expected] of [['build', false, 0], ['preview', false, 0], ['dev', false, 13], ['build', true, 13]]) {
    const integration = adminRoutes({ includeForBuild }), routes = [], configs = [];
    integration.hooks['astro:config:setup']({ command, injectRoute: r => routes.push(r), updateConfig: c => configs.push(c) });
    assert.equal(routes.length, expected);
    if (!expected) assert.equal(configs.length, 1);
    else assert.ok(routes.some(r => r.pattern === '/admin/seo/products/[slug]/preview'));
  }
  assert.equal(internalRoutes().filter(r => r.pattern === '/admin/seo').length, 1);
});
test('routing: private build rejects a publishable output directory and a LAN host', () => {
  const integration = adminRoutes({ includeForBuild: true });
  integration.hooks['astro:config:setup']({ command: 'build', injectRoute() {} });
  const validate = config => integration.hooks['astro:config:done']({ config });
  validate({ server: { host: '127.0.0.1' }, outDir: localAdminOutput });
  assert.throws(() => validate({ server: { host: true }, outDir: localAdminOutput }), /loopback/);
  assert.throws(() => validate({ server: { host: '127.0.0.1' }, outDir: new URL('../dist/', localAdminOutput) }), /never publish/);
});
test('client boundary: rejects transitive internal data modules while preserving public comparison modules', () => {
  const plugin = publicClientBoundary(); const context = { error: message => { throw Error(message); } };
  const chunk = file => ({ a: { type: 'chunk', modules: { [file]: {} } } });
  plugin.generateBundle.call(context, {}, chunk('/src/domain/comparison/comparisonDataPlatform.ts'));
  for (const file of ['/src/data/seo/gsc-dashboard.json', '/src/generated/content-graph.json', '/src/components/admin/IndexationMonitoring.astro', '/src/lib/search/providers/google/auth.mjs'])
    assert.throws(() => plugin.generateBundle.call(context, {}, chunk(file)), /Private/);
});
