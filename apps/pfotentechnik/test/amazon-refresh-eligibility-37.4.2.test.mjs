import test from 'node:test';
import assert from 'node:assert/strict';
import { assertAmazonRefreshAllowed } from '../src/lib/price-intelligence/amazon/runtime.mjs';

test('ordinary commerce refresh respects a known account block across service restarts', () => {
  for (const status of [
    {access:'account-not-eligible'},
    {access:'not-tested', lastProbe:{access:'account-not-eligible', authenticated:true}}
  ]) assert.throws(() => assertAmazonRefreshAllowed(status), error => error.code === 'account-not-eligible');
});

test('a later successful explicit connection test permits ordinary refresh again', () => {
  assert.doesNotThrow(() => assertAmazonRefreshAllowed({access:'available',lastProbe:{access:'account-not-eligible'}}));
  assert.doesNotThrow(() => assertAmazonRefreshAllowed({access:'not-tested',lastProbe:null}));
});
