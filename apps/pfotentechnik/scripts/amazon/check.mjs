import fs from 'node:fs';
import { listPriceDocuments } from '../../src/lib/price-intelligence/service.mjs';
import { amazonInventory } from '../../src/lib/price-intelligence/amazon/inventory.mjs';
import { amazonStatus, testAmazonConnection, prepareAmazonRefresh, credentialFile } from '../../src/lib/price-intelligence/amazon/runtime.mjs';
const documents = await listPriceDocuments();
const inventory = amazonInventory(documents);
let result = amazonStatus();
if (process.argv.includes('--test')) result = await testAmazonConnection(documents);
if (process.argv.includes('--read-all')) {
  try { await prepareAmazonRefresh(documents); result = amazonStatus(); }
  catch (error) { result = { ...amazonStatus(), readError: error.code ?? 'temporary-error' }; }
}
// Safe metadata only. No raw response, API content, token or credential value.
console.log(JSON.stringify({ ...result, coverage: { offers: inventory.offers, uniqueAsins: inventory.uniqueAsins,
  missingAsins: inventory.missingAsins, duplicateAsins: inventory.duplicateAsins.length, queryableAsins: inventory.eligibleAsins.length } }, null, 2));
if (process.argv.includes('--create-template') && !fs.existsSync(credentialFile)) {
  fs.mkdirSync(new URL('../../.search/', import.meta.url), { recursive: true });
  fs.writeFileSync(credentialFile, JSON.stringify({ credentialId:'', credentialSecret:'', version:'', partnerTag:'' }, null, 2)+'\n', { mode: 0o600, flag:'wx' });
  console.log('Leere lokale Konfigurationsvorlage angelegt; Werte lokal im Editor eintragen, niemals im Chat.');
}
