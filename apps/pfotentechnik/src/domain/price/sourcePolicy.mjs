import {referenceTime} from '../buildClock.mjs';
// Price provenance is independent from the destination of an affiliate link.
// Existing independent editorial/manufacturer amounts are references, never
// automatically relabelled as current Amazon offers or confirmed UVPs.
export function independentPriceReference(price, now=referenceTime()) {
  const source=price?.source, name=String(source?.label??'').trim();
  const provenance=[source?.id,name,source?.url].filter(Boolean).join(' ');
  if (!['manual','editorial'].includes(source?.type) || !name || /\bamazon\b|amzn\.to/i.test(provenance)) return null;
  const at=new Date(price.checkedAt).getTime();
  if (!(Number.isFinite(price.current)&&price.current>0) || price.currency!=='EUR' || !Number.isFinite(at) || at>Number(now)) return null;
  return {amount:price.current,currency:price.currency,checkedAt:price.checkedAt,source:{...source},kind:'editorial-reference'};
}
