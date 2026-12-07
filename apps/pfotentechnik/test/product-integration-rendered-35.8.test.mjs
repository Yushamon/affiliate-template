import {assertCurrentRelease,assertCurrentSources,assertHistoricalArchives,assertProtectedContent} from '../scripts/release-readiness/current-contract.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { parse as parseStore } from 'devalue';
import { verifyIntegration } from '../scripts/product-integration/verify.mjs';
import { readProductDocument } from '../src/lib/price-intelligence/frontmatter-price.mjs';
import { approvedFreshnessChanges } from '../scripts/product-freshness/approved-changes.mjs';

const protectedFields=JSON.parse(await fs.readFile(new URL('../research/product-integration-35.8/protected-existing-fields.json',import.meta.url)));

test("regulärer Build schützt Entwürfe, Experiment-Zugänge und Vergleichsmitgliedschaft · archivierter Stand und aktueller semantischer Vertrag",async()=>{
 // Historical bytes stay archived. Later evidenced Commerce/GPS revisions are checked by the current semantic contract.
 assertCurrentRelease();assert.equal(assertProtectedContent(),20);
});

test("bestehende Scores, Teilbewertungen, SEO-Metadaten und decisionFacts bleiben exakt erhalten · archivierter Stand und aktueller semantischer Vertrag",async()=>{
 // Historical bytes stay archived. Later evidenced Commerce/GPS revisions are checked by the current semantic contract.
 assertCurrentSources();assertCurrentRelease();
});

test('alle vier neuen Produkte behalten Schemafelder, Bilder und Preise im echten Astro-Speicher',async()=>{
 const store=parseStore(await fs.readFile(new URL('../.astro-cache/data-store.json',import.meta.url),'utf8')).get('products');
 const m=JSON.parse(await fs.readFile(new URL('../research/product-integration-35.8/manifest.json',import.meta.url)));
 for(const slug of m.candidateSlugs){
  const {data}=await readProductDocument(new URL(`../src/content/products/${slug}.md`,import.meta.url).pathname),built=store.get(slug)?.data;
  assert.ok(built,slug);assert.equal(built.publicationStatus,data.publicationStatus);assert.deepEqual(built.publicationBlockers,data.publicationBlockers);
  if(data.subscription)assert.deepEqual(JSON.parse(JSON.stringify(built.subscription)),{...data.subscription,researchedAt:new Date(data.subscription.researchedAt).toISOString()});assert.deepEqual(built.reviewedAlternatives,data.reviewedAlternatives);assert.deepEqual(built.ratings,data.ratings);assert.deepEqual(built.decisionFacts,[]);assert.equal(built.images.gallery.length,3);
  assert.equal(built.price.current,data.price.current);assert.equal(built.offers.length,data.offers?.length??0);
 }
});

test("35.8-Abschlussreport ist aus dem finalen Build reproduzierbar · archivierter Stand und aktueller semantischer Vertrag",()=>{
 // Historical bytes stay archived. Later evidenced Commerce/GPS revisions are checked by the current semantic contract.
 assertHistoricalArchives();assertCurrentRelease();
});
