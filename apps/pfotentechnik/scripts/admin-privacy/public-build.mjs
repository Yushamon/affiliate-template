import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const privateRoute = /^(?:admin|_admin|foundation)(?:\/|\.|$)/i;
const privatePath = /^(?:\.admin-dist|\.search|\.gsc|\.git|src|research|reports)(?:\/|$)|(?:^|\/)(?:\.env(?:\..*)?|client[_-]secret[^/]*\.json|google-token\.json|[^/]+\.(?:pem|key))$/i;
const checks = [
  ['internal-admin-payload', /data-(?:amazon-api|search-json|indexation-monitoring|product-workspace-json|ops-records|finding-json|package-json|editorial-config|media-config)/],
  ['internal-admin-api', /\/api\/admin\/(?:amazon|search|prices|products|editorial|media)/],
  ['internal-search-property', /sc-domain:pfotentechnik\.de/],
  ['private-key', /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/],
  ['oauth-secret', /["'](?:client_secret|refresh_token|access_token)["']\s*:\s*["'][^"']+/],
  ['amazon-credential', /["']credential(?:Id|Secret)["']\s*:\s*["'][^"']+/],
  ['google-access-token', /ya29\.[A-Za-z0-9_-]{15,}/],
  ['google-api-key', /AIza[0-9A-Za-z_-]{30,}/],
  ['raw-content-graph', /["']taxonomyVersion["']\s*:\s*\d+[\s\S]{0,100}["']nodes["']\s*:/],
];

export function inspectPublicBuild(directory) {
  const dir = directory instanceof URL ? fileURLToPath(directory) : path.resolve(directory);
  const violations = []; let files = 0, textFiles = 0;
  if (!fs.existsSync(dir)) return { passed: false, files, textFiles, violations: [{ file: '.', rule: 'missing-build' }] };
  function visit(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const absolute = path.join(folder, entry.name), file = path.relative(dir, absolute).split(path.sep).join('/');
      if (entry.isSymbolicLink()) { violations.push({ file, rule: 'symlink-in-public-build' }); continue; }
      if (privateRoute.test(file) || privatePath.test(file) || file === '.local-admin-build.json') violations.push({ file, rule: 'private-path' });
      if (entry.isDirectory()) { visit(absolute); continue; }
      files++;
      if (!/\.(?:html?|m?js|cjs|json|map|csv|tsv|txt|md|ya?ml|toml|astro|tsx?|xml|css|svg)$/i.test(file)) continue;
      textFiles++;
      const text = fs.readFileSync(absolute, 'utf8');
      for (const [rule, pattern] of checks) if (pattern.test(text)) violations.push({ file, rule });
    }
  }
  visit(dir);
  // Only file names and rule IDs are returned. Never echo matched secret values.
  return { passed: violations.length === 0, files, textFiles, violations };
}

export function assertPublicBuild(directory) {
  const result = inspectPublicBuild(directory);
  if (!result.passed) throw new Error('Public build privacy check failed: ' + JSON.stringify(result.violations));
  return result;
}

export function publicClientBoundary() {
  return {
    name: 'pfotentechnik-public-client-privacy',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;
        const privateModule = Object.keys(output.modules).find(id => /\/src\/(?:pages\/_admin\/|components\/admin\/|data\/seo\/|generated\/content-graph\.json|lib\/search\/|lib\/price-intelligence\/amazon\/)/.test(id.replaceAll('\\', '/')));
        if (privateModule) this.error('Private admin/search module reached a public client chunk: ' + path.basename(privateModule));
      }
    }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = inspectPublicBuild(process.argv[2] || new URL('../../dist/', import.meta.url));
  console.log(JSON.stringify(result, null, 2));
  if (!result.passed) process.exitCode = 1;
}
