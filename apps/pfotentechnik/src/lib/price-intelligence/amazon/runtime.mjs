import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { APP_ROOT, SEARCH_DIR } from '../../search/config.mjs';
import { projectConfig } from '../../../project.config.ts';
import { createAmazonClient, AmazonError } from './client.mjs';
import { amazonInventory } from './inventory.mjs';

export const credentialFile = path.join(SEARCH_DIR, 'amazon-creators.json');
const statusFile = path.join(SEARCH_DIR, 'amazon-creators-status.json');
let client, signature, previous = {};
const isolatedTest = !!process.env.NODE_TEST_CONTEXT;
if (!isolatedTest) try { previous = JSON.parse(fs.readFileSync(statusFile, 'utf8')); } catch {}
export function loadAmazonConfig(env = process.env, file = credentialFile) {
  let local = {};
  if (fs.existsSync(file)) {
    try { local = JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch { throw new AmazonError('invalid-local-config'); }
  }
  return { credentialId: env.AMAZON_CREATORS_CREDENTIAL_ID || local.credentialId || '',
    credentialSecret: env.AMAZON_CREATORS_CREDENTIAL_SECRET || local.credentialSecret || '',
    version: env.AMAZON_CREATORS_CREDENTIAL_VERSION || local.version || '',
    partnerTag: env.AMAZON_PARTNER_TAG || local.partnerTag || projectConfig.affiliate.amazon.trackingId,
    marketplace: 'www.amazon.de' };
}
function persistStatus(status) {
  // Only enumerated status/counters/dates; never credentials, tokens, raw bodies,
  // prices, titles, images or API links in durable storage or audit logs.
  const safe = { configured: status.configured, authenticated: status.authenticated, authenticatedAt: status.authenticatedAt, connected: status.connected, access: status.access,
    lastSuccessfulAt: status.lastSuccessfulAt || previous.lastSuccessfulAt || null,
    lastError: status.lastError, productsRead: status.productsRead, successfulProducts: status.successfulProducts,
    failedProducts: status.failedProducts, requestsThisProcess: status.requestsThisProcess,
    quota: null, retryAt: status.retryAt, publicationMode: status.publicationMode };
  fs.mkdirSync(SEARCH_DIR, { recursive: true });
  const temporary = statusFile + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(safe) + '\n', { mode: 0o600 }); fs.renameSync(temporary, statusFile); previous = safe;
}
export function amazonClient() {
  // Unit tests must use injected clients/fixtures, never the laptop's live account.
  // The explicit live CLI and local admin run outside node --test.
  const config = isolatedTest ? {credentialId:'',credentialSecret:'',version:'',partnerTag:''} : loadAmazonConfig();
  const next = createHash('sha256').update(JSON.stringify(config)).digest('hex');
  if (!client || next !== signature) { client?.close(); signature = next; client = createAmazonClient({ config, onStatus: isolatedTest ? () => {} : persistStatus }); }
  return client;
}
export function amazonStatus() {
  try {
    const status = amazonClient().status();
    return { ...status, lastSuccessfulAt: status.lastSuccessfulAt || previous.lastSuccessfulAt || null,
      lastError: status.lastError || previous.lastError || null,
      access: !status.configured ? 'credentials-missing' : status.access,
      eligibility: status.access === 'available' ? 'confirmed-by-api' : status.access === 'account-not-eligible' ? 'not-eligible-confirmed-by-api' : 'unknown',
      lastProbe: previous.authenticatedAt ? { authenticated: previous.authenticated === true, authenticatedAt: previous.authenticatedAt, access: previous.access } : null,
      credentialLocation: '.search/amazon-creators.json', marketplace: 'www.amazon.de' };
  } catch { return { configured: false, connected: false, access: 'invalid-local-config', eligibility: 'unknown', lastError: 'invalid-local-config', quota: null }; }
}
export async function testAmazonConnection(documents) {
  const inventory = amazonInventory(documents);
  const asin = inventory.eligibleAsins[0];
  if (!asin) return { ...amazonStatus(), test: { ok: false, error: 'no-unambiguous-asin', apiProducts: 0 } };
  try {
    const result = await amazonClient().getItems([asin], { force: true });
    return { ...amazonStatus(), test: { ok: result[0]?.productRead === true || result[0]?.ok === true, asin, apiProducts: result.filter(r => r.productRead || r.ok).length, priceAvailable: result[0]?.value?.current != null, error: result[0]?.error ?? null } };
  } catch (error) { return { ...amazonStatus(), test: { ok: false, error: error.code ?? 'temporary-error', apiProducts: 0 } }; }
}
export async function prepareAmazonRefresh(documents) {
  assertAmazonRefreshAllowed();
  const inventory = amazonInventory(documents);
  if (!amazonStatus().configured || !inventory.eligibleAsins.length) return;
  const api = amazonClient();
  // Establish real access with one item before any larger request group.
  if (!api.status().connected) { const probe = await api.getItems(inventory.eligibleAsins.slice(0, 1)); if (!probe[0]?.ok && !probe[0]?.productRead) throw new AmazonError(probe[0]?.error ?? 'product-not-returned'); }
  await api.getItems(inventory.eligibleAsins);
}
export async function inspectAmazonOffer(document, offerId = 'legacy', documents = [document]) {
  assertAmazonRefreshAllowed();
  const mapping = amazonInventory(documents).rows.find(r => r.slug === document.slug && r.offerId === offerId);
  if (!mapping || mapping.reason) throw new AmazonError(mapping?.reason || 'missing-asin');
  const result = (await amazonClient().getItems([mapping.asin]))[0];
  if (!result?.ok) throw new AmazonError(result?.error || 'product-not-returned');
  if (result.value.current == null) throw new AmazonError('missing-price');
  return { checkedAt: result.value.checkedAt, method: 'amazon-creators-api', mode: 'read-only',
    apiContentPersisted: false, availabilityDetected: result.value.availability };
}

// A service restart is not evidence that Amazon has lifted its account block.
// Keep other merchants refreshable without repeatedly probing this account.
// The explicit connection test remains available after actual account activation.
export function assertAmazonRefreshAllowed(status = amazonStatus()) {
  if (status.access === 'account-not-eligible' ||
      (status.access === 'not-tested' && status.lastProbe?.access === 'account-not-eligible')) {
    throw new AmazonError('account-not-eligible');
  }
}
