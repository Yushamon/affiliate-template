# CSS Architecture Audit

Erzeugt: 2026-12-01T07:18:28.105Z

## Zusammenfassung

- CSS-Dateien: 49
- Astro-Dateien mit Style-Block: 56
- Quell-CSS: 816155 Bytes
- Regeln: 8707
- !important-Deklarationen: 1233
- mehrfach definierte Selektoren: 1713
- identische Deklarationsblöcke: 1035
- Importkanten: 81
- kaputte CSS-Imports: 0
- nicht statisch importierte CSS-Dateien: 0
- sichere Löschkandidaten: 0

## Ownership

| Owner | Dateien | Bytes | Regeln | !important |
|---|---:|---:|---:|---:|
| design-system | 38 | 349304 | 4466 | 893 |
| editorial-content | 1 | 28810 | 172 | 255 |
| component-owner-unresolved | 31 | 200042 | 1812 | 28 |
| manufacturer-pages | 3 | 17222 | 197 | 27 |
| product-experience | 18 | 112794 | 964 | 14 |
| comparison-platform | 4 | 57229 | 535 | 10 |
| admin-seo-copilot | 8 | 37281 | 470 | 5 |
| navigation | 2 | 13473 | 91 | 1 |

## Größte Problemdateien

| Datei | Kategorie | Owner | Bytes | Regeln | !important | importiert von |
|---|---|---|---:|---:|---:|---:|
| `apps/pfotentechnik/src/styles/pfotentechnik-design-system.css` | global | design-system | 116080 | 2042 | 639 | 1 |
| `packages/affiliate-core/src/renderer/PremiumRenderer.astro` | component-inline | editorial-content | 28810 | 172 | 255 | 0 |
| `apps/pfotentechnik/src/styles/pfotentechnik-ui-system.css` | global | design-system | 18985 | 194 | 174 | 1 |
| `apps/pfotentechnik/src/styles/components/gift-guide.css` | global | design-system | 34752 | 481 | 40 | 1 |
| `apps/pfotentechnik/src/styles/pfotentechnik-foundation-contracts.css` | global | design-system | 11010 | 119 | 28 | 1 |
| `apps/pfotentechnik/src/pages/hersteller/index.astro` | manufacturer | manufacturer-pages | 6155 | 83 | 27 | 0 |
| `packages/affiliate-core/src/components/comparison/comparison-experience.css` | comparison | comparison-platform | 43052 | 352 | 9 | 2 |
| `packages/affiliate-core/src/components/product/ProductReview.astro` | product | product-experience | 14242 | 132 | 8 | 0 |
| `apps/pfotentechnik/src/components/DecisionNextSteps.astro` | component-inline | component-owner-unresolved | 10878 | 77 | 8 | 0 |
| `apps/pfotentechnik/src/components/market/premium-market.css` | component | component-owner-unresolved | 29765 | 298 | 7 | 1 |
| `packages/affiliate-core/src/components/product/AlternativeRecommendationCard.astro` | product | product-experience | 5977 | 34 | 6 | 0 |
| `apps/pfotentechnik/src/styles/pfotentechnik-product-mobile-premium.css` | global | design-system | 13890 | 136 | 5 | 2 |
| `apps/pfotentechnik/src/styles/pfotentechnik-home-hero.css` | global | design-system | 4453 | 33 | 5 | 1 |
| `apps/pfotentechnik/src/components/accessories/accessories.css` | component | component-owner-unresolved | 6851 | 97 | 3 | 3 |
| `apps/pfotentechnik/src/components/market/gps-premium.css` | component | component-owner-unresolved | 21770 | 179 | 2 | 1 |
| `apps/pfotentechnik/src/styles/pfotentechnik.css` | global | design-system | 15114 | 162 | 2 | 1 |
| `apps/pfotentechnik/src/pages/_admin/seo/prices.astro` | component-inline | admin-seo-copilot | 9096 | 103 | 2 | 0 |
| `apps/pfotentechnik/src/components/advisor/PetAdvisor.astro` | component-inline | component-owner-unresolved | 9016 | 84 | 2 | 0 |
| `apps/pfotentechnik/src/components/admin/SearchIntegrations.astro` | admin | admin-seo-copilot | 3222 | 39 | 2 | 0 |
| `apps/pfotentechnik/src/components/editorial/EditorialTool.astro` | component-inline | component-owner-unresolved | 1513 | 18 | 2 | 0 |
| `apps/pfotentechnik/src/components/market/MarketComparison.astro` | component-inline | component-owner-unresolved | 107 | 3 | 2 | 0 |
| `apps/pfotentechnik/src/pages/_admin/seo/media.astro` | component-inline | admin-seo-copilot | 7477 | 86 | 1 | 0 |
| `apps/pfotentechnik/src/components/advisor/DecisionJourney.astro` | component-inline | component-owner-unresolved | 4345 | 43 | 1 | 0 |
| `apps/pfotentechnik/src/styles/pfotentechnik-navigation.css` | global | navigation | 3004 | 28 | 1 | 1 |
| `packages/affiliate-core/src/components/comparison/ComparisonExplorer.astro` | comparison | comparison-platform | 203 | 6 | 1 | 0 |
| `apps/pfotentechnik/src/pages/zubehoer.astro` | component-inline | component-owner-unresolved | 49 | 1 | 1 | 0 |
| `packages/affiliate-core/src/styles/premium-page.css` | global | design-system | 34192 | 305 | 0 | 2 |
| `packages/affiliate-core/src/styles/product.css` | product | product-experience | 32993 | 265 | 0 | 2 |
| `apps/pfotentechnik/src/components/category/CategoryExperience.astro` | component-inline | component-owner-unresolved | 20591 | 162 | 0 | 0 |
| `packages/affiliate-core/src/components/home/home.css` | component | component-owner-unresolved | 19327 | 208 | 0 | 1 |
| `apps/pfotentechnik/src/styles/pfotentechnik-design-tokens.css` | global | design-system | 14435 | 14 | 0 | 1 |
| `packages/affiliate-core/src/styles/article.css` | global | design-system | 14434 | 143 | 0 | 2 |
| `apps/pfotentechnik/src/components/market/feeder-card.css` | component | component-owner-unresolved | 13384 | 116 | 0 | 1 |
| `apps/pfotentechnik/src/components/comparison/ComparisonProduction.astro` | comparison | comparison-platform | 12488 | 169 | 0 | 0 |
| `packages/affiliate-core/src/components/Header.astro` | component-inline | navigation | 10469 | 63 | 0 | 0 |
| `apps/pfotentechnik/src/styles/pfotentechnik-visual-density.css` | global | design-system | 10289 | 130 | 0 | 1 |
| `packages/affiliate-core/src/styles/misc.css` | global | design-system | 10054 | 112 | 0 | 2 |
| `apps/pfotentechnik/src/components/product-experience-2/ProductExperience2.astro` | product | product-experience | 9855 | 85 | 0 | 0 |
| `apps/pfotentechnik/src/components/product-experience-2/product-gallery-29.css` | product | product-experience | 9830 | 73 | 0 | 1 |
| `apps/pfotentechnik/src/components/manufacturer/ManufacturerExperience.astro` | manufacturer | manufacturer-pages | 7600 | 84 | 0 | 0 |

## Sichere Löschkandidaten

Keine automatisch sicher löschbaren Dateien gefunden.

## Sicherheitsgrenze

Nicht importiert bedeutet nicht automatisch ungenutzt. Dynamische Astro-Klassen, class:list, direkte Layout-Imports und bedingte Komponenten werden daher nur gemeldet.

