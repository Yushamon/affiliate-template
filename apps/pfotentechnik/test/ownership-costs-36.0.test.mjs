import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ownershipCostScenarios } from '../src/domain/ownershipCosts.mjs';
import { subscriptionServiceCost } from '../src/domain/subscriptionCosts.ts';
import { ownershipCostProduct } from '../src/domain/advisor/ownershipCostProduct.mjs';

const now = '2026-11-30T12:00:00Z';
const subscription = (changes = {}) => ({ status: 'required-subscription', researchedAt: '2026-11-28',
  plans: [{ name: '24 Monate', billingPeriod: 'term', commitmentMonths: 24, price: 120, currency: 'EUR', featured: true }], ...changes });
const inputs = { purchase: '80', filters: '0', batteries: '4', parts: '0', watts: '2', hoursPerDay: '24', electricityRate: '0.30' };

test('1/3/5 Jahre enthalten ganze vorausbezahlte Laufzeiten und einmalige Anschaffung', () => {
  const rows = ownershipCostScenarios({ subscription: subscription() }, inputs, now);
  assert.deepEqual(rows.map(r => r.items.find(i => i.label.startsWith('Abo')).low), [120, 240, 360]);
  assert.deepEqual(rows.map(r => r.years), [1, 3, 5]);
  rows.forEach((r, index) => {
    assert.equal(r.complete, true);
    assert.ok(Math.abs(r.subtotal.low - (80 + [120, 240, 360][index] + 9.256 * r.years)) < 1e-8);
  });
});
test('enthaltene Dienstmonate werden nicht erneut bezahlt; 36/60 Monate bleiben korrekt', () => {
  const sub = subscription({ includedServiceMonths: 12 });
  assert.deepEqual([12, 36, 60].map(m => subscriptionServiceCost(sub, m, now)), [0, 120, 240]);
});
test('fehlende Kosten bleiben offen, explizite Null schließt einen Posten', () => {
  const p = { subscription: { status: 'no-subscription' } };
  const row = ownershipCostScenarios(p, {}, now)[0];
  assert.equal(row.complete, false);
  assert.equal(row.subtotal.low, 0);
  assert.equal(row.missing.length, 5);
  assert.equal(ownershipCostScenarios(p, { ...inputs, batteries: '' }, now)[0].missing.includes('Batterien'), true);
  assert.equal(ownershipCostScenarios(p, { ...inputs, batteries: '0' }, now)[0].complete, true);
});
test('optionaler unbekannter Dienst ist nur bei bewusster Auswahl ein fehlender Kostenposten', () => {
  const p = { subscription: subscription({ status: 'optional-subscription', plans: [] }) };
  assert.equal(ownershipCostScenarios(p, inputs, now)[0].complete, true);
  assert.equal(ownershipCostScenarios(p, { ...inputs, includeOptional: true }, now)[0].complete, false);
  assert.equal(ownershipCostScenarios(p, { ...inputs, includeOptional: true, serviceAnnual: '20' }, now)[2].items[1].low, 100);
});
test('abgelaufene und fremdwährungsbezogene Tarife werden nicht still als EUR übernommen', () => {
  assert.equal(ownershipCostScenarios({ subscription: subscription({ researchedAt: '2025-01-01' }) }, inputs, now)[0].complete, false);
  const sub = subscription(); sub.plans[0].currency = 'USD';
  assert.equal(ownershipCostScenarios({ subscription: sub }, inputs, now)[0].complete, false);
});
test('Filterspanne wird übernommen, aber eigene Annahme überschreibt sie', () => {
  const p = { subscription: { status: 'no-subscription' }, filterAnnual: { low: 10, high: 20 } };
  const row = ownershipCostScenarios(p, { ...inputs, filters: '', useDocumentedFilter: true }, now)[2];
  assert.equal(row.items[2].low, 50); assert.equal(row.items[2].high, 100);
  assert.equal(ownershipCostScenarios(p, { ...inputs, filters: '0', useDocumentedFilter: true }, now)[2].items[2].high, 0);
});
test('ungültige Stunden, negative Werte und Überlauf ergeben keine vollständige Summe', () => {
  const p = { subscription: { status: 'no-subscription' } };
  assert.equal(ownershipCostScenarios(p, { ...inputs, hoursPerDay: '25' }, now)[0].complete, false);
  assert.equal(ownershipCostScenarios(p, { ...inputs, purchase: '-1' }, now)[0].complete, false);
  assert.equal(ownershipCostScenarios(p, { ...inputs, parts: '1e308' }, now)[2].subtotal, null);
});
test('öffentlicher DTO veröffentlicht ohne frische zugeordnete Belege keinen Filterpreis und keine internen Felder', () => {
  const dto = ownershipCostProduct({ slug: 'x', title: 'X', privateToken: 'must-not-appear' }, null, now);
  assert.equal(dto.purchase, null); assert.equal(dto.filterAnnual, null);
  assert.equal(dto.route, '/produkt/x/');
  assert.doesNotMatch(JSON.stringify(dto), /privateToken|must-not-appear/);
});
test('Filter-DTO fordert frischen EUR-Preis und genaue Modellkompatibilität', () => {
  const store = JSON.parse(fs.readFileSync(new URL('../research/fountain-cost-35.0b.json', import.meta.url)));
  const foundation = store.products.find(p => p.data.consumables?.filter(c => c.type === 'filter').length === 1);
  assert.ok(foundation);
  const f = structuredClone(foundation), filter = f.data.consumables.find(c => c.type === 'filter');
  const offer = filter.offers.find(o => o.id === f.representativeOfferIds[filter.id]);
  assert.ok(offer);
  offer.price.checkedAt = now; offer.priceState = 'available'; offer.availability = 'available';
  const product = { slug: f.slug, title: 'Test fixture' };
  assert.ok(ownershipCostProduct(product, f, now).filterAnnual);
  offer.price.currency = 'USD';
  assert.equal(ownershipCostProduct(product, f, now).filterAnnual, null);
  offer.price.currency = 'EUR'; offer.price.checkedAt = '2025-01-01';
  assert.equal(ownershipCostProduct(product, f, now).filterAnnual, null);
  offer.price.checkedAt = now; filter.compatibility = { status: 'known', value: ['other-model'] };
  assert.equal(ownershipCostProduct(product, f, now).filterAnnual, null);
});
