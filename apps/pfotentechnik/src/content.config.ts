// Page schema revision 36.8A: pending publication dates and explicit discovery control.
// Product schema revision 36.7: accessory identity added; preserve device requirements.
// Previous schema revision 35.8.1: retain decisionFacts, publication gates and reviewed alternatives.
// Astro hashes this entry file, so imported schema changes need a revision here
// to invalidate previously parsed collection records on incremental builds.
import {
  comparisonsCollection
} from "./content/schema/comparison";

import {
  manufacturersCollection
} from "./content/schema/manufacturer";

import {
  pagesCollection
} from "./content/schema/page";

import {
  productsCollection
} from "./content/schema/product";

export const collections = {
  pages:
    pagesCollection,

  products:
    productsCollection,

  manufacturers:
    manufacturersCollection,

  comparisons:
    comparisonsCollection
};
