import { resolveCommerceOffers } from '../../../domain/commerceOffers.mjs';

export const isAmazonTarget = target => resolveCommerceOffers({slug:'source-probe',affiliate:{url:target}}).some(offer => !!offer.amazonLink);

// Reuse existing short-link resolution and offer mappings. No network redirects,
// name searches or automatic assignment of a different model/child ASIN.
export function amazonInventory(documents) {
  const rows = [];
  for (const document of documents) for (const offer of resolveCommerceOffers(document.data)) {
    if (!offer.amazonLink && offer.merchant !== 'amazon') continue;
    const asin = offer.amazonLink?.asin ?? null;
    let reason = !asin ? 'missing-asin' : offer.mappingStatus !== 'verified' ? 'unverified-mapping' : null;
    try {
      if (offer.amazonLink?.effectiveUrl && new URL(offer.amazonLink.effectiveUrl).hostname !== 'www.amazon.de') reason = 'unsupported-marketplace';
    } catch { reason = 'invalid-url'; }
    if (offer.variantId && offer.variantId.toUpperCase() !== asin) reason = 'variant-conflict';
    rows.push({ slug: document.slug, title: document.data.title, offerId: offer.id, asin, reason,
      exactUrl: offer.amazonLink?.effectiveUrl ?? null, legacy: !!offer.legacy,
      modelVerified: offer.legacy ? 'existing-exact-link; identity not reverified' : 'existing-verified-offer' });
  }
  const groups = new Map();
  for (const row of rows) if (row.asin) { const group = groups.get(row.asin) ?? []; group.push(row); groups.set(row.asin, group); }
  for (const group of groups.values()) if (new Set(group.map(r => r.slug)).size > 1)
    for (const row of group) row.reason ||= 'cross-product-asin-conflict';
  const eligibleAsins = [...new Set(rows.filter(r => !r.reason).map(r => r.asin))];
  return { offers: rows.length, uniqueAsins: groups.size, missingAsins: rows.filter(r => !r.asin).length,
    duplicateAsins: [...groups].filter(([, r]) => r.length > 1).map(([asin, r]) => ({ asin, offers: r.length, slugs: [...new Set(r.map(x => x.slug))] })),
    eligibleAsins, rows, limits: 'Exact links are not independent proof of correct model/region/generation. Cross-product conflicts are quarantined; no title-based reassignment.' };
}
