import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { isPublishedProduct } from "./src/domain/productPublication.mjs";
import adminRoutes from "./scripts/admin-privacy/routes.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const siteUrl = "https://pfotentechnik.de";
const fastBuild = process.env.PFOTENTECHNIK_FAST_BUILD === "1";

const normalizePath = (value) => {
  const pathname = value.startsWith("http")
    ? new URL(value).pathname
    : value;
  const withLeadingSlash = pathname.startsWith("/")
    ? pathname
    : `/${pathname}`;
  return withLeadingSlash === "/" || withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
};


const excludedSitemapPrefixes = [
  "/admin/",
  "/api/"
];

const excludedSitemapPaths = new Set([
  "/404/",
  "/500/",
  // Internal design preview; ProjectLayout emits noindex, so it must never
  // be advertised as an indexable production URL in the generated sitemap.
  "/foundation/"
]);

const shouldExcludeFromSitemap = (value) => {
  const pathname = normalizePath(value);
  return (
    excludedSitemapPaths.has(pathname) ||
    excludedSitemapPrefixes.some((prefix) => pathname.startsWith(prefix))
  );
};

const toLastmodDate = (value) => {
  if (!value) return undefined;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
    ? `${value}T00:00:00Z`
    : String(value);
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const readFrontmatter = (file) => {
  const source = readFileSync(file, "utf8").replace(/^\\uFEFF/, "");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? yaml.load(match[1]) : null;
};

const sitemapMetadata = new Map();

const addCollection = (collection, getPath) => {
  const directory = path.join(appRoot, "src", "content", collection);
  for (const file of readdirSync(directory, { withFileTypes: true })) {
    if (!file.isFile() || !/\.mdx?$/.test(file.name)) continue;
    const data = readFrontmatter(path.join(directory, file.name));
    if (!data?.slug) continue;
    sitemapMetadata.set(normalizePath(getPath(data)), {
      include: (collection !== "products" || isPublishedProduct(data)) && data.seo?.sitemap !== false && data.seo?.noindex !== true,
      lastmod: data.updatedAt ?? data.publishedAt,
      changefreq: data.seo?.changefreq,
      priority: data.seo?.priority
    });
  }
};

addCollection("pages", (data) => `/${data.slug}/`);
addCollection("products", (data) => data.productUrl ?? `/produkt/${data.slug}/`);
addCollection("manufacturers", (data) => `/hersteller/${data.slug}/`);
addCollection("comparisons", (data) => `/vergleiche/${data.slug}/`);

export default defineConfig({
  site: siteUrl,
  output: "static",
  outDir: "./dist",

  // Kleine CSS-Chunks bis 5,5 KB werden gezielt inline ausgegeben.
  // Dadurch wird EditorialScore in die Seite integriert, während
  // adapters.css und imageOptimization.css externe Shared-Chunks bleiben.
  build: {
    inlineStylesheets: "auto"
  },
  // Persistenter astro:assets-Cache außerhalb von node_modules.
  cacheDir: "./.astro-cache",

  image: {
    // Reduzierte responsive Stufen für automatisch verarbeitete
    // Markdown- und Standardbilder. Explizite widths an Image-Komponenten
    // bleiben davon unberührt.
    layout: "constrained",
    breakpoints: [480, 768, 960, 1200]
  },
  // Schneller lokaler Produktions-Build ohne Sitemap-Serialisierung.
  integrations: [adminRoutes(), ...(fastBuild ? [] : [
    sitemap({
      filter: (page) => {
        const normalized = normalizePath(page);
        if (shouldExcludeFromSitemap(normalized)) return false;
        return sitemapMetadata.get(normalized)?.include !== false;
      },
      serialize: (item) => {
        const metadata = sitemapMetadata.get(normalizePath(item.url));
        if (!metadata) return item;
        const lastmod = toLastmodDate(metadata.lastmod);
        return {
          ...item,
          ...(lastmod ? { lastmod } : {}),
          ...(metadata.changefreq
            ? { changefreq: metadata.changefreq }
            : {}),
          ...(metadata.priority !== undefined
            ? { priority: metadata.priority }
            : {})
        };
      }
    })
  ])],
  vite: {
    build: {
      // Astro verwendet diesen Grenzwert auch für inlineStylesheets: "auto".
      // 5,5 KB erfasst EditorialScore (~4,98 KB), aber nicht adapters (~6,47 KB).
      assetsInlineLimit: 5500
    },
    resolve: {
      alias: {
        "@affiliate-core": fileURLToPath(
          new URL("../../packages/affiliate-core/src", import.meta.url)
        ),
        "@app": fileURLToPath(new URL("./src", import.meta.url))
      }
    }
  }
});
