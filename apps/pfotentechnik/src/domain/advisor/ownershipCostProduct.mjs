import {referenceDate} from '../buildClock.mjs';
import { selectCommercePrice } from '../commerceOffers.mjs';
import { calculateConsumableCost } from '../consumableCosts.mjs';

// Only existing public product facts enter the browser. Search/admin data does not.
export function ownershipCostProduct(product, foundation, now = referenceDate()) {
  const selection = selectCommercePrice(product, { now: +new Date(now) });
  const filters = (foundation?.data?.consumables ?? []).filter(item => item.type === 'filter');
  const filter = filters.length === 1 ? filters[0] : null;
  const filterCost = filter ? calculateConsumableCost({ product: foundation.data,
    consumableId: filter.id, offerId: foundation.representativeOfferIds?.[filter.id], now }) : null;
  return {
    slug: product.slug, title: product.title, route: `/produkt/${product.slug}/`,
    purchase: selection?.currency === 'EUR' ? selection.current : null,
    priceCheckedAt: selection?.checkedAt ?? null,
    subscription: product.subscription ?? null,
    filterAnnual: filterCost?.status === 'calculated' && filterCost.currency === 'EUR'
      ? { low: filterCost.annualCostLow, high: filterCost.annualCostHigh,
        checkedAt: filterCost.provenance.priceTimestamp } : null
  };
}

