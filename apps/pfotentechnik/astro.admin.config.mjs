import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import publicConfig from './astro.config.mjs';
import adminRoutes, { localAdminOutput } from './scripts/admin-privacy/routes.mjs';

// Explicit local alternative. No environment flag can turn the public build
// into this build; it uses a separate, ignored directory and loopback preview.
export default defineConfig({
  ...publicConfig,
  outDir: fileURLToPath(localAdminOutput),
  server: { ...publicConfig.server, host: '127.0.0.1' },
  integrations: [
    ...publicConfig.integrations.filter(item => item.name !== 'pfotentechnik-local-admin'),
    adminRoutes({ includeForBuild: true })
  ]
});
