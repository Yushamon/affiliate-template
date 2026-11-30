import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPublicBuild, publicClientBoundary } from './public-build.mjs';

const app = fileURLToPath(new URL('../../', import.meta.url));
export const localAdminOutput = new URL('../../.admin-dist/', import.meta.url);

export function internalRoutes() {
  const directory = path.join(app, 'src/pages/_admin');
  const routes = fs.readdirSync(directory, { recursive: true })
    .filter(file => file.endsWith('.astro'))
    .sort()
    .map(file => ({
      pattern: '/admin/' + file.replaceAll(path.sep, '/').replace(/(?:\/index)?\.astro$/, ''),
      entrypoint: new URL('../../src/pages/_admin/' + file.replaceAll(path.sep, '/'), import.meta.url)
    }));
  routes.push({ pattern: '/foundation', entrypoint: new URL('../../src/pages/_foundation.astro', import.meta.url) });
  return routes;
}

// Underscore directories are excluded by Astro itself. Only these explicit local
// entry points reintroduce internal routes; the default production build cannot.
export default function adminRoutes({ includeForBuild = false } = {}) {
  let local = false;
  return {
    name: 'pfotentechnik-local-admin',
    hooks: {
      'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
        local = command === 'dev' || includeForBuild;
        if (local) for (const route of internalRoutes()) injectRoute(route);
        else updateConfig({ vite: { plugins: [publicClientBoundary()] } });
      },
      'astro:config:done': ({ config }) => {
        if (local && ![undefined, false, 'localhost', '127.0.0.1', '::1'].includes(config.server.host)) {
          throw new Error('Internal admin routes require a loopback-only server.');
        }
        if (includeForBuild && config.outDir.href !== localAdminOutput.href) {
          throw new Error('Local admin output must stay in .admin-dist; never publish this directory.');
        }
      },
      'astro:build:done': ({ dir, logger }) => {
        if (includeForBuild) fs.writeFileSync(new URL('.local-admin-build.json', localAdminOutput),
          JSON.stringify({ private: true, publish: false, purpose: 'Local admin only' }) + '\n');
        else {
          const result = assertPublicBuild(dir);
          logger.info(`Public privacy gate passed: ${result.files} files, ${result.textFiles} text artifacts.`);
        }
      }
    }
  };
}
