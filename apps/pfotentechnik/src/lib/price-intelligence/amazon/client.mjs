const TOKEN_ENDPOINTS = { '3.1': 'https://api.amazon.com/auth/o2/token', '3.2': 'https://api.amazon.co.uk/auth/o2/token', '3.3': 'https://api.amazon.co.jp/auth/o2/token' };
export const AMAZON_MARKETPLACE = 'www.amazon.de';
export const CONTENT_TTL_MS = 24 * 60 * 60 * 1000;
const resources = ['itemInfo.title', 'itemInfo.byLineInfo', 'itemInfo.manufactureInfo', 'itemInfo.externalIds', 'itemInfo.productInfo', 'parentASIN', 'offersV2.listings.price', 'offersV2.listings.availability', 'offersV2.listings.merchantInfo', 'offersV2.listings.condition', 'offersV2.listings.isBuyBoxWinner', 'offersV2.listings.dealDetails', 'offersV2.listings.type', 'images.primary.small'];
export class AmazonError extends Error {
  constructor(code, { retryAfterSeconds = 0, retryable = false } = {}) {
    super('Amazon Creators API: ' + code); this.name = 'AmazonError'; this.code = code;
    this.retryAfterSeconds = retryAfterSeconds; this.retryable = retryable;
  }
}
export function classifyAmazonError(status, body = {}, retryAfter, now = Date.now()) {
  const reason = body.reason;
  const retry = Number(retryAfter ?? body.retryAfterSeconds);
  const seconds = Number.isFinite(retry) && retry >= 0 ? retry : Math.max(0, (Date.parse(retryAfter) - now) / 1000) || 0;
  const code = reason === 'TokenExpired' ? 'refresh-required' : reason === 'AssociateNotEligible' ? 'account-not-eligible'
    : ['InvalidAssociate', 'InvalidPartnerTag'].includes(reason) ? 'activation-or-tag-required'
    : status === 401 || ['invalid_client', 'unauthorized_client'].includes(body.error) ? 'invalid-credentials'
    : status === 429 ? 'rate-limited' : status >= 500 ? 'temporary-error'
    : status === 403 ? 'access-denied-unknown' : status === 404 ? 'not-found'
    : 'invalid-request';
  return new AmazonError(code, { retryAfterSeconds: seconds, retryable: reason === 'TokenExpired' || status === 429 || status >= 500 });
}
export function normalizeAmazonItem(item, requestedAsin, partnerTag, now) {
  if (!item || item.asin !== requestedAsin) throw new AmazonError('identity-mismatch');
  let link;
  try {
    link = new URL(item.detailPageURL);
    if (link.protocol !== 'https:' || link.hostname !== AMAZON_MARKETPLACE || link.username || link.password || link.port ||
      !new RegExp('/dp/' + requestedAsin + '(?:/|$)').test(link.pathname) || link.searchParams.getAll('tag').length !== 1 || link.searchParams.get('tag') !== partnerTag) throw Error();
  } catch { throw new AmazonError('affiliate-link-mismatch'); }
  const listings = (item.offersV2?.listings ?? []).filter(l => l.condition?.value === 'New' && !l.violatesMAP && !l.dealDetails?.accessType?.includes('PRIME') && !l.type);
  // A single selected buy box offer, never a computed cheapest/variant match.
  const selected = listings.find(l => l.isBuyBoxWinner === true) ?? (listings.length === 1 ? listings[0] : null);
  const money = selected?.price?.money;
  const price = money?.currency === 'EUR' && Number.isFinite(money.amount) && money.amount > 0 ? money.amount : null;
  const availabilityType = String(selected?.availability?.type ?? '').replaceAll('_', '');
  const availability = ['INSTOCK','INSTOCKSCARCE'].includes(availabilityType) ? 'available'
    : ['OUTOFSTOCK','UNAVAILABLE'].includes(availabilityType) ? 'out-of-stock' : 'unknown';
  const image = item.images?.primary?.small;
  let imageUrl = null;
  try { const u = new URL(image?.url); if (u.protocol === 'https:' && ['m.media-amazon.com','images-eu.ssl-images-amazon.com'].includes(u.hostname)) imageUrl = u.href; } catch {}
  const field = value => typeof value?.displayValue === 'string' ? value.displayValue.slice(0, 250) : null;
  const ids = value => Array.isArray(value?.displayValues) ? value.displayValues.filter(v => typeof v === 'string' && /^\d{8,14}$/.test(v)).slice(0, 20) : [];
  return { asin: requestedAsin, title: String(item.itemInfo?.title?.displayValue ?? '').slice(0, 500),
    identity: { brand:field(item.itemInfo?.byLineInfo?.brand), manufacturer:field(item.itemInfo?.byLineInfo?.manufacturer),
      model:field(item.itemInfo?.manufactureInfo?.model), partNumber:field(item.itemInfo?.manufactureInfo?.itemPartNumber),
      eans:ids(item.itemInfo?.externalIds?.eans), upcs:ids(item.itemInfo?.externalIds?.upcs),
      color:field(item.itemInfo?.productInfo?.color), size:field(item.itemInfo?.productInfo?.size) },
    parentAsin: item.parentASIN ?? null, current: price, currency: 'EUR', availability,
    merchant: selected?.merchantInfo?.name ?? null, affiliateUrl: item.detailPageURL, imageUrl,
    checkedAt: new Date(now).toISOString(), expiresAt: new Date(now + CONTENT_TTL_MS).toISOString(),
    source: 'amazon-creators-api', missingPrice: price == null };
}

export function createAmazonClient({ config, fetchImpl = fetch, now = Date.now, sleep = ms => new Promise(r => setTimeout(r, ms)), onStatus = () => {} }) {
  let token = null, tokenUntil = 0, lastRequestAt = -Infinity, chain = Promise.resolve(), tokenFlight = null, fatal = null;
  const cache = new Map(); const timers = new Map();
  const state = { configured: !!(config.credentialId && config.credentialSecret && config.version && config.partnerTag), authenticated: false, authenticatedAt: null, connected: false,
    access: 'not-tested', lastSuccessfulAt: null, lastError: null, productsRead: 0, successfulProducts: 0, failedProducts: 0,
    requestsThisProcess: 0, quota: null, retryAt: null, publicationMode: 'read-only; no API content in static output' };
  const status = () => structuredClone(state);
  const update = () => onStatus(status());
  function remember(asin, value) {
    cache.set(asin, value); clearTimeout(timers.get(asin));
    const timer = setTimeout(() => { cache.delete(asin); timers.delete(asin); }, Math.max(0, Date.parse(value.expiresAt) - now()));
    timer.unref?.(); timers.set(asin, timer);
  }
  function configuration() {
    if (!state.configured) throw new AmazonError('credentials-missing');
    if (!TOKEN_ENDPOINTS[config.version] || config.marketplace && config.marketplace !== AMAZON_MARKETPLACE) throw new AmazonError('unsupported-marketplace-or-version');
    if (!/^[a-zA-Z0-9_-]+-\d+$/.test(config.partnerTag)) throw new AmazonError('activation-or-tag-required');
  }
  async function jsonRequest(url, options) {
    let response;
    try { response = await fetchImpl(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(15000) }); }
    catch { throw new AmazonError('temporary-error', { retryable: true }); }
    const text = await response.text();
    if (text.length > 2_000_000) throw new AmazonError('invalid-response');
    let body; try { body = JSON.parse(text); } catch { if (!response.ok) throw classifyAmazonError(response.status, {}, response.headers.get('retry-after'), now()); throw new AmazonError('invalid-response'); }
    if (!response.ok) throw classifyAmazonError(response.status, body, response.headers.get('retry-after'), now());
    return body;
  }
  async function auth() {
    if (token && tokenUntil > now() + 60000) return token;
    if (tokenFlight) return tokenFlight;
    tokenFlight = (async () => {
      const body = await jsonRequest(TOKEN_ENDPOINTS[config.version], { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ grant_type: 'client_credentials', client_id: config.credentialId, client_secret: config.credentialSecret, scope: 'creatorsapi::default' }) });
      if (typeof body.access_token !== 'string' || body.token_type?.toLowerCase() !== 'bearer' || !(body.expires_in > 0)) throw new AmazonError('invalid-response');
      token = body.access_token; tokenUntil = now() + Math.min(body.expires_in, 3600) * 1000;
      state.authenticated = true; state.authenticatedAt = new Date(now()).toISOString(); return token;
    })();
    try { return await tokenFlight; } finally { tokenFlight = null; }
  }
  async function batch(asins) {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        if (state.retryAt && Date.parse(state.retryAt) > now()) throw new AmazonError(state.retryReason || 'rate-limited', { retryAfterSeconds: (Date.parse(state.retryAt) - now()) / 1000 });
        const bearer = await auth();
        await sleep(Math.max(0, 1100 - (now() - lastRequestAt))); lastRequestAt = now();
        state.requestsThisProcess++;
        const body = await jsonRequest('https://creatorsapi.amazon/catalog/v1/getItems', { method: 'POST',
          headers: { authorization: 'Bearer ' + bearer, 'content-type': 'application/json', 'x-marketplace': AMAZON_MARKETPLACE },
          body: JSON.stringify({ itemIds: asins, partnerTag: config.partnerTag, condition: 'New', currencyOfPreference: 'EUR', resources }) });
        const accessError = body.errors?.find(e => ['AssociateNotEligible','AuthorizationFailed','InvalidPartnerTag','InvalidAssociate'].includes(e.reason));
        if (accessError) throw classifyAmazonError(accessError.reason === 'AssociateNotEligible' || accessError.reason === 'AuthorizationFailed' ? 403 : 400, accessError, null, now());
        const items = body.itemsResult?.items ?? body.itemResults?.items;
        if (!Array.isArray(items)) {
          const e = body.errors?.[0];
          if (e) throw classifyAmazonError(e.type === 'AccessDeniedException' ? 403 : 400, e, null, now());
          throw new AmazonError('invalid-response');
        }
        const unique = new Set();
        for (const item of items) {
          if (!asins.includes(item.asin) || unique.has(item.asin)) throw new AmazonError('identity-mismatch');
          unique.add(item.asin);
        }
        state.connected = true; state.access = 'available'; state.lastError = null; state.retryAt = null; state.retryReason = null;
        const results = asins.map(asin => {
          try {
            const item = items.find(i => i.asin === asin);
            if (!item) throw new AmazonError('product-not-returned');
            const value = normalizeAmazonItem(item, asin, config.partnerTag, now());
            state.productsRead++;
            // A returned product is real catalogue access even without a usable price.
            // Preserve a prior valid price in cache; this response is not a confirmation.
            if (value.current == null) {
              state.failedProducts++; state.lastError = 'missing-price';
              if (!cache.has(asin)) { value.expiresAt = new Date(now() + 5 * 60 * 1000).toISOString(); remember(asin,value); }
              return { asin, ok:false, productRead:true, value, error:'missing-price' };
            }
            remember(asin,value);
            state.successfulProducts++; return { asin, ok: true, productRead:true, value: structuredClone(value) };
          } catch (error) { state.failedProducts++; state.lastError = error.code ?? 'invalid-response'; return { asin, ok: false, error: state.lastError }; }
        });
        if (results.some(r => r.ok)) state.lastSuccessfulAt = new Date(now()).toISOString();
        return results;
      } catch (error) {
        lastError = error instanceof AmazonError ? error : new AmazonError('temporary-error');
        if (lastError.code === 'refresh-required') { token = null; tokenUntil = 0; }
        // Never sleep through a large Retry-After or automatically repeat bad auth.
        if (lastError.retryAfterSeconds > 0) { state.retryAt = new Date(now() + lastError.retryAfterSeconds * 1000).toISOString(); state.retryReason = lastError.code; }
        if (['account-not-eligible','invalid-credentials','activation-or-tag-required','access-denied-unknown'].includes(lastError.code)) { cache.clear(); }
        if (!lastError.retryable || attempt || lastError.retryAfterSeconds > 2) break;
        await sleep(Math.max(1000, lastError.retryAfterSeconds * 1000));
      }
    }
    if (lastError.retryable && (!state.retryAt || Date.parse(state.retryAt) <= now())) { state.retryAt = new Date(now() + 30000).toISOString(); state.retryReason = lastError.code; }
    throw lastError;
  }
  async function getItems(input, { force = false } = {}) {
    const operation = async () => {
      try {
        configuration();
        if (fatal && !force) throw fatal;
        if (force) fatal = null;
        const asins = [...new Set(input)];
        if (!asins.length || asins.some(a => !/^[A-Z0-9]{10}$/.test(a))) throw new AmazonError('invalid-asin');
        const results = [];
        for (let start = 0; start < asins.length; start += 10) {
          const group = asins.slice(start, start + 10), pending = group.filter(a => force || !cache.has(a) || Date.parse(cache.get(a).expiresAt) <= now());
          for (const a of group.filter(a => !pending.includes(a))) {
            const value = structuredClone(cache.get(a));
            results.push({ asin:a, ok:value.current != null, productRead:true, cached:true, value, ...(value.current == null ? {error:'missing-price'} : {}) });
          }
          if (pending.length) results.push(...await batch(pending));
        }
        update(); return results;
      } catch (error) {
        const safe = error instanceof AmazonError ? error : new AmazonError('temporary-error');
        state.lastError = safe.code; state.connected = false; state.access = safe.code;
        if (['invalid-credentials','account-not-eligible','activation-or-tag-required','access-denied-unknown'].includes(safe.code)) fatal = safe;
        update(); throw safe;
      }
    };
    const next = chain.then(operation, operation); chain = next.catch(() => {}); return next;
  }
  return { getItems, status, cached(asin) { const value = cache.get(asin); if (!value || Date.parse(value.expiresAt) <= now()) { cache.delete(asin); return null; } return structuredClone(value); },
    close() { for (const timer of timers.values()) clearTimeout(timer); timers.clear(); cache.clear(); token = null; tokenUntil = 0; } };
}
