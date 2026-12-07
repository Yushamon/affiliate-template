import {referenceDate} from './buildClock.mjs';
export const SUBSCRIPTION_PRICE_STALE_DAYS = 120;

export type SubscriptionStatus =
  | "required-subscription"
  | "required-prepaid"
  | "optional-subscription"
  | "no-subscription"
  | "service-included"
  | "unknown";

export type SubscriptionPlan = {
  name: string;
  billingPeriod: "monthly" | "annual" | "term";
  commitmentMonths: number;
  billingMode: "recurring" | "upfront" | "prepaid";
  price: number | null;
  currency?: string;
  effectiveMonthlyPrice?: number | null;
  autoRenew: boolean | null;
  featured?: boolean;
  notes?: string;
  renewalPrice?: number | null;
  activationFee?: number | null;
  compatibleSlugs?: string[];
  features?: Record<string, boolean | null>;
};

/** Cash actually due differs from the pro-rata cost of using a prepaid term.
 * Renewal beyond the documented first term requires evidence or explicit consent
 * to a constant-current-price scenario. Never infer cancellation from billing. */
export function subscriptionPaymentSchedule(subscription: SubscriptionData | null | undefined, plan: SubscriptionPlan | undefined,
  months: number, { now = referenceDate(), assumeRenewal = false }: {now?: Date | string; assumeRenewal?: boolean} = {}) {
  const empty = { cash: null, initial: null, allocated: null, remaining: null, monthly: null, assumed: false, reason: 'Tarif nicht ausreichend belegt' };
  if (!Number.isInteger(months) || months < 1 || !subscription) return empty;
  if (subscription.status === 'no-subscription' || subscription.status === 'optional-subscription') return {cash:0,initial:0,allocated:0,remaining:0,monthly:0,assumed:false,reason:null};
  if (!['required-subscription','required-prepaid','service-included'].includes(subscription.status) || !subscription.source || isSubscriptionEvidenceStale(subscription,now)) return empty;
  const included = Math.max(0, subscription.includedServiceMonths ?? 0), billed = Math.max(0, months-included);
  if (!billed) return {cash:0,initial:0,allocated:0,remaining:0,monthly:0,assumed:false,reason:null};
  if (!plan || !subscription.source || isSubscriptionEvidenceStale(subscription,now) || (plan.currency ?? 'EUR') !== 'EUR' ||
      !Number.isFinite(plan.price) || plan.price == null || plan.price <= 0 || !Number.isInteger(plan.commitmentMonths) || plan.commitmentMonths < 1) return empty;
  if (plan.activationFee === null) return {...empty,reason:'Aktivierungsgebühr unbekannt'};
  const period = plan.billingPeriod === 'monthly' ? 1 : plan.billingPeriod === 'annual' ? 12 : plan.commitmentMonths;
  const paidPeriod = plan.billingMode === 'recurring' && plan.billingPeriod === 'monthly' ? 1 : period;
  const contractualMonths = Math.max(period,plan.commitmentMonths);
  const fee = plan.activationFee ?? 0; // No fee is added unless documented; scope is stated separately.
  const firstTerm = plan.price * Math.ceil(contractualMonths / paidPeriod);
  const firstCash = plan.price * Math.ceil(Math.min(billed,contractualMonths)/paidPeriod);
  const initial = included ? 0 : plan.price + fee;
  const remaining = Math.max(0,firstTerm-firstCash);
  const beyond = billed > contractualMonths;
  const renewalKnown = typeof plan.renewalPrice === 'number' && Number.isFinite(plan.renewalPrice) && plan.renewalPrice > 0;
  if (beyond && !renewalKnown && !assumeRenewal) return {...empty,initial,remaining,reason:'Verlängerungspreis nicht bestätigt'};
  const renewal = renewalKnown ? plan.renewalPrice! : plan.price;
  const extra = beyond ? renewal * Math.ceil((billed-contractualMonths)/paidPeriod) : 0;
  const cash = firstCash + extra + fee;
  const allocated = plan.price / paidPeriod * Math.min(billed,contractualMonths) + (beyond ? renewal/paidPeriod*(billed-contractualMonths) : 0) + fee;
  const round = (n:number) => Math.round((n+Number.EPSILON)*100)/100;
  return {cash:round(cash),initial:round(initial),allocated:round(allocated),remaining:round(remaining),monthly:round(cash/months),assumed:beyond&&!renewalKnown,reason:null};
}

export type SubscriptionData = {
  status: SubscriptionStatus;
  requiredForCoreFunction: boolean | null;
  serviceType: string;
  serviceModel: string;
  provider: string;
  includedServiceMonths?: number;
  researchedAt: Date | string;
  checkedAt?: Date | string;
  source: string;
  freeFunctions?: string[];
  paidFunctions?: string[];
  additionalCostNote?: string;
  plans?: SubscriptionPlan[];
};

const money = (value: number, currency = "EUR") => new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(value);

const dateValue = (value: Date | string | undefined): number | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.valueOf()) ? null : date.valueOf();
};

export const isSubscriptionEvidenceStale = (
  subscription: SubscriptionData,
  now: Date | string = referenceDate(),
  staleDays = SUBSCRIPTION_PRICE_STALE_DAYS
): boolean => {
  const researched = dateValue(subscription.checkedAt ?? subscription.researchedAt);
  const current = dateValue(now);
  if (researched === null || current === null) return true;
  return researched > current + 60_000 || current - researched > staleDays * 86_400_000;
};

const planCostForMonths = (plan: SubscriptionPlan, months: number): number | null => {
  if (!(typeof plan.price === "number" && plan.price > 0)) return null;
  if (plan.billingPeriod === "monthly") return plan.price * months;
  const periodMonths = plan.billingPeriod === "annual" ? 12 : plan.commitmentMonths;
  return plan.price * Math.ceil(months / periodMonths);
};

export const subscriptionServiceCost = (
  subscription: SubscriptionData | null | undefined,
  months: number,
  now: Date | string = referenceDate()
): number | null => {
  if (!subscription || !Number.isInteger(months) || months < 0) return null;
  if (subscription.status === "unknown") return null;
  if (subscription.status === "no-subscription") return 0;
  const plans = subscription.plans ?? [];
  const plan = plans.find(p => p.featured) ?? plans.find(p => typeof p.price === "number") ?? plans[0];
  if (!plan || isSubscriptionEvidenceStale(subscription, now)) return null;
  return planCostForMonths(plan, Math.max(0, months - (subscription.includedServiceMonths ?? 0)));
};

const paymentLabel = (plan: SubscriptionPlan): string => {
  if (plan.billingPeriod === "monthly") return `${money(plan.price ?? 0, plan.currency)} / Monat`;
  if (plan.billingPeriod === "annual") return `${money(plan.price ?? 0, plan.currency)} / Jahr`;
  return `${money(plan.price ?? 0, plan.currency)} für ${plan.commitmentMonths} Monate`;
};

const billingLabel = (plan: SubscriptionPlan): string => {
  if (plan.billingMode === "prepaid") return `${plan.commitmentMonths} Monate im Voraus · keine automatische Verlängerung`;
  if (plan.billingPeriod === "annual") return "jährliche Zahlung";
  if (plan.billingPeriod === "term") return `${plan.commitmentMonths} Monate im Voraus`;
  if (plan.commitmentMonths > 1) return `${plan.commitmentMonths} Monate Mindestlaufzeit · monatliche Zahlung`;
  return plan.autoRenew === false ? "keine automatische Verlängerung" : "monatliche Zahlung";
};

const statusCopy = (subscription: SubscriptionData) => {
  switch (subscription.status) {
    case "required-subscription": return { symbol: "↻", label: subscription.serviceModel === "subscription-or-prepaid" ? "Abo oder Prepaid-Service erforderlich" : "Abo erforderlich", tone: "required" };
    case "required-prepaid": return { symbol: "↻", label: "Prepaid-Service erforderlich", tone: "required" };
    case "optional-subscription": return { symbol: "○", label: "Optionales Abo", tone: "optional" };
    case "no-subscription": return { symbol: "✓", label: "Kein verpflichtendes Abo", tone: "none" };
    case "service-included": return { symbol: "✓", label: "Service zunächst enthalten", tone: "included" };
    default: return { symbol: "!", label: "Zusatzkosten noch nicht geklärt", tone: "unknown" };
  }
};

export const buildSubscriptionCostModel = ({
  subscription,
  devicePrice,
  deviceCurrency = "EUR",
  now = referenceDate()
}: {
  subscription?: SubscriptionData | null;
  devicePrice?: number | null;
  deviceCurrency?: string;
  now?: Date | string;
}) => {
  if (!subscription) return null;
  const status = statusCopy(subscription);
  const stale = isSubscriptionEvidenceStale(subscription, now);
  const plans = subscription.plans ?? [];
  const featuredPlan = plans.find((plan) => plan.featured) ?? plans.find((plan) => typeof plan.price === "number") ?? plans[0] ?? null;
  const planPriceCurrent = Boolean(featuredPlan && typeof featuredPlan.price === "number" && !stale);
  const requiresPayment = ["required-subscription", "required-prepaid"].includes(subscription.status);
  const optional = subscription.status === "optional-subscription";
  const noSubscription = subscription.status === "no-subscription";
  const serviceIncluded = subscription.status === "service-included";
  const runningCostLabel = noSubscription
    ? "Keine verpflichtenden digitalen Servicekosten"
    : serviceIncluded
      ? `${subscription.includedServiceMonths ?? 0} Monate enthalten`
      : planPriceCurrent && featuredPlan
        ? paymentLabel(featuredPlan)
        : requiresPayment
          ? "Zusatzkosten erforderlich – aktuellen Tarif prüfen"
          : optional
            ? "Preis des optionalen Dienstes aktuell prüfen"
            : "Kostenstatus aktuell prüfen";
  const total = (months: number) => {
    if (!(typeof devicePrice === "number" && devicePrice > 0)) return null;
    if (noSubscription) return devicePrice;
    if (!(planPriceCurrent && featuredPlan)) return null;
    const service = subscriptionServiceCost(subscription, months, now);
    return service === null ? null : devicePrice + service;
  };
  const tco12 = total(12);
  const tco24 = total(24);
  const tco36 = total(36);
  const tco60 = total(60);

  return {
    ...status,
    status: subscription.status,
    provider: subscription.provider,
    serviceType: subscription.serviceType,
    serviceModel: subscription.serviceModel,
    requiredForCoreFunction: subscription.requiredForCoreFunction,
    researchedAt: subscription.researchedAt,
    source: subscription.source,
    stale,
    requiresPayment,
    optional,
    runningCostLabel,
    billingLabel: planPriceCurrent && featuredPlan ? billingLabel(featuredPlan) : null,
    featuredPlan: featuredPlan ? {
      ...featuredPlan,
      current: planPriceCurrent,
      paymentLabel: planPriceCurrent ? paymentLabel(featuredPlan) : "Preis aktuell prüfen",
      billingLabel: planPriceCurrent ? billingLabel(featuredPlan) : null,
      monthlyEquivalentLabel: planPriceCurrent && featuredPlan.effectiveMonthlyPrice
        ? `entspricht ${money(featuredPlan.effectiveMonthlyPrice, featuredPlan.currency)} / Monat`
        : null
    } : null,
    plans: plans.map((plan) => ({
      ...plan,
      current: typeof plan.price === "number" && !stale,
      paymentLabel: typeof plan.price === "number" && !stale ? paymentLabel(plan) : "Preis aktuell prüfen",
      billingLabel: typeof plan.price === "number" && !stale ? billingLabel(plan) : null,
      monthlyEquivalentLabel: typeof plan.price === "number" && !stale && plan.effectiveMonthlyPrice
        ? `entspricht ${money(plan.effectiveMonthlyPrice, plan.currency)} / Monat`
        : null
    })),
    freeFunctions: subscription.freeFunctions ?? [],
    paidFunctions: subscription.paidFunctions ?? [],
    additionalCostNote: subscription.additionalCostNote,
    devicePriceKnown: typeof devicePrice === "number" && devicePrice > 0,
    devicePriceLabel: typeof devicePrice === "number" && devicePrice > 0 ? money(devicePrice, deviceCurrency) : "Preis beim Händler prüfen",
    totals: {
      months12: tco12 === null ? null : { value: tco12, label: money(tco12, deviceCurrency) },
      months24: tco24 === null ? null : { value: tco24, label: money(tco24, deviceCurrency) },
      months36: tco36 === null ? null : { value: tco36, label: money(tco36, deviceCurrency) },
      months60: tco60 === null ? null : { value: tco60, label: money(tco60, deviceCurrency) }
    },
    totalScenarioLabel: optional ? "mit optionalem Dienst" : "mit dem gezeigten Tarif",
    totalDisclaimer: "Rechenbeispiel auf Basis der aktuell recherchierten Tarife; künftige Tarifänderungen sind nicht eingerechnet."
  };
};

export const formatSubscriptionComparison = (subscription: SubscriptionData | undefined, devicePrice?: number | null, now: Date | string = referenceDate()): string | undefined => {
  const model = buildSubscriptionCostModel({ subscription, devicePrice, now });
  if (!model) return undefined;
  const total = model.totals.months24;
  if (total) return `${model.label} · ${model.runningCostLabel} · 2 Jahre ${total.label} ${model.totalScenarioLabel}`;
  return `${model.label} · ${model.runningCostLabel}`;
};

export type SubscriptionCostModel = ReturnType<typeof buildSubscriptionCostModel>;
