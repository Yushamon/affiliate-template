import {referenceDate} from './buildClock.mjs';
import { subscriptionServiceCost } from './subscriptionCosts.ts';

const amount = value => value === '' || value == null ? null
  : Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;

/** Partial sums remain partial. A blank input is unknown, never a free item. */
export function ownershipCostScenarios(product, inputs = {}, now = referenceDate()) {
  const purchase = amount(inputs.purchase);
  const recurring = [['filters', 'Filter'], ['batteries', 'Batterien'], ['parts', 'Regelmäßige Ersatzteile']];
  return [1, 3, 5].map(years => {
    const items = [], missing = [], assumptions = [];
    const add = (label, range) => {
      if (!range) missing.push(label);
      else items.push({ label, low: range.low, high: range.high });
    };
    add('Anschaffung', purchase == null ? null : { low: purchase, high: purchase });
    let service = amount(inputs.serviceAnnual);
    if (service != null) { service *= years; assumptions.push('Eigene jährliche Dienstkosten'); }
    else if (product?.subscription?.status === 'optional-subscription' && !inputs.includeOptional) {
      service = 0; assumptions.push('Ohne optionalen Dienst');
    } else {
      const sub = product?.subscription;
      const planIndex = Number(inputs.planIndex ?? -1);
      const plan = sub?.plans?.[planIndex];
      const selected = plan ? { ...sub, plans: [plan] } : sub;
      const currency = plan?.currency ?? sub?.plans?.find(p => p.featured)?.currency ?? sub?.plans?.[0]?.currency ?? 'EUR';
      service = currency === 'EUR' ? subscriptionServiceCost(selected, years * 12, now) : null;
    }
    add('Abo / digitaler Dienst', service == null ? null : { low: service, high: service });
    for (const [key, label] of recurring) {
      const value = amount(inputs[key]);
      const auto = key === 'filters' && inputs.useDocumentedFilter ? product?.filterAnnual : null;
      add(label, value != null ? { low: value * years, high: value * years }
        : auto ? { low: auto.low * years, high: auto.high * years } : null);
      if (value != null) assumptions.push(`Eigene Jahresannahme: ${label}`);
    }
    const watts = amount(inputs.watts), rate = amount(inputs.electricityRate), hours = amount(inputs.hoursPerDay);
    const power = watts != null && rate != null && hours != null && hours <= 24
      ? watts / 1000 * rate * hours * 365 * years : null;
    add('Strom', power == null ? null : { low: power, high: power });
    const sum = items.length ? { low: items.reduce((s, p) => s + p.low, 0), high: items.reduce((s, p) => s + p.high, 0) } : null;
    const valid = !sum || Number.isFinite(sum.low) && Number.isFinite(sum.high) && sum.low <= 1e12 && sum.high <= 1e12;
    return { years, items, missing, assumptions, complete: valid && missing.length === 0,
      subtotal: valid ? sum : null, invalid: !valid };
  });
}
