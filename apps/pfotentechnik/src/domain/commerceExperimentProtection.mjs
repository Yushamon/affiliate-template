// Keep the existing 35.5 link graph while Amazon prices are unavailable.
// Source: pre-change rendered product alternatives; no prices, scores or API content.
const alternatives = Object.freeze({
  "aqara-smart-pet-feeder-c1": [
    {
      "slug": "pawsync-smart-pet-feeder",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "petkit-yumshare-dual-hopper",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "petlibro-granary-camera-feeder",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "cat-mate-c300": [
    {
      "slug": "cat-mate-c200",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "petkit-yumshare-dual-hopper",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "petlibro-granary-camera-feeder",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "feelneedy-fn-w18-8l-katzenbrunnen": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "oneisall-3-5l-cordless-fountain": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-2l-cordless-fountain",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "oneisall-7l-dog-water-fountain": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "feelneedy-fn-w18-8l-katzenbrunnen",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "petkit-eversweet-3-pro-uvc": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "petkit-eversweet-solo-2-fountain": [
    {
      "slug": "cat-mate-335-pet-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "petkit-eversweet-ultra": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "petlibro-dockstream-2-smart-cordless": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Mehrtiereignung, getrennte Zugänge oder eine auf zwei Katzen ausgelegte Nutzung sind klarer belegt."
    }
  ],
  "petlibro-stainless-steel-fountain": [
    {
      "slug": "petkit-eversweet-solo-2-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "petsafe-streamside-trinkbrunnen": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    }
  ],
  "xiaomi-smart-pet-food-feeder-2": [
    {
      "slug": "pawsync-smart-pet-feeder",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "petlibro-granary-camera-feeder",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "petlibro-granary-dual-feeder",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "xiaomi-smart-pet-fountain-2": [
    {
      "slug": "petkit-eversweet-solo-2-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-2l-cordless-fountain",
      "reason": "Mehr Ausstattung oder ein höherer redaktioneller Score, wenn das Budget zweitrangig ist."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Die Produktdaten weisen dieses Modell ausdrücklich für große Hunde oder hohe Kapazität aus."
    }
  ],
  "philips-pet-series-paw3210-02": [
    {
      "slug": "xiaomi-smart-pet-fountain-2",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-7l-dog-water-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    },
    {
      "slug": "oneisall-3-5l-cordless-fountain",
      "reason": "Bestehendes Vergleichsmodell für diesen Einsatzzweck. Den aktuellen Händlerpreis vor dem Kauf prüfen."
    }
  ]
});

export function preserveExperimentCommerceLinks(data) {
  const existing = alternatives[data.slug];
  return existing && !data.reviewedAlternatives?.length ? {...data, reviewedAlternatives:existing} : data;
}


// Keep the existing two product accesses when a budget model becomes a neutral further option.
export const preserveExperimentComparisonTitleLink = (comparisonSlug, productSlug) =>
  comparisonSlug === "beste-futterautomaten-unter-100-euro" && productSlug === "cat-mate-c500";
