import {referenceDate} from "../../domain/buildClock.mjs";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getProducts } from "../../domain/content/registry";
import { mapProductToAdvisor, isFeederAdvisorProduct } from "../../domain/advisor";

export const GET: APIRoute = async () => {
  const products = (await getProducts())
    .filter(isFeederAdvisorProduct)
    .map(mapProductToAdvisor);

  return new Response(
    JSON.stringify({
      generatedAt: referenceDate().toISOString(),
      products
    }),
    {
      headers: {
        "Content-Type":
          "application/json; charset=utf-8",
        "Cache-Control":
          "public, max-age=3600"
      }
    }
  );
};
