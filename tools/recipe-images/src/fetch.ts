/**
 * Fetches hero images via Unsplash (primary) or Pexels (fallback).
 * Set UNSPLASH_ACCESS_KEY and/or PEXELS_API_KEY in the environment (never commit keys).
 *
 * Bootstrap without keys: `--from-seed-urls` re-downloads each recipe’s current `imageUrl`
 * (e.g. existing Unsplash CDN links), converts to WebP, and writes minimal attribution rows.
 *
 * Usage: vp run recipe-images#fetch -- [--only=id1,id2] [--force] [--from-seed-urls]
 *   [--query id::search ...] [--seed-url id::https://... ...] [--lorem-picsum]
 *
 * `--seed-url` downloads a specific image URL for that recipe (no API key). Repeatable.
 * Useful when bundled `imageUrl` paths must stay `/recipes/*.webp` but assets need replacing.
 *
 * `--lorem-picsum` downloads a deterministic placeholder from picsum.photos per recipe id (no API key).
 */
import { constants } from "node:fs";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { RECIPES } from "@sipwise/recipes";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");
const PUBLIC_RECIPES = path.join(REPO_ROOT, "apps/website/public/recipes");
const ATTRIBUTIONS_PATH = path.join(
  REPO_ROOT,
  "packages/recipes/src/generated/recipe-image-attributions.json",
);

const MAX_WIDTH = 1200;
const WEBP_QUALITY = 85;
const SEARCH_PER_PAGE = 5;
const RATE_MS = 400;

type Attribution = {
  recipeId: string;
  provider: "unsplash" | "pexels";
  photoId: string;
  photographer: string;
  photographerUrl: string;
  photoPageUrl: string;
};

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function parseArgs(argv: string[]) {
  let only: string[] | null = null;
  let force = false;
  let fromSeedUrls = false;
  let loremPicsum = false;
  const queryOverrides: Record<string, string> = {};
  const seedUrlOverrides: Record<string, string> = {};

  function parseIdUrlSpec(spec: string, into: Record<string, string>) {
    const sep = spec.indexOf("::");
    if (sep > 0) {
      const id = spec.slice(0, sep).trim();
      const v = spec.slice(sep + 2).trim();
      if (id && v) into[id] = v;
    }
  }

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith("--only=")) {
      only = a
        .slice(7)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (a === "--only" && argv[i + 1]) {
      only = argv[++i]!.split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (a === "--force") {
      force = true;
    } else if (a === "--from-seed-urls") {
      fromSeedUrls = true;
    } else if (a === "--query" && argv[i + 1]) {
      const spec = argv[++i]!;
      const sep = spec.indexOf("::");
      if (sep > 0) {
        const id = spec.slice(0, sep).trim();
        const q = spec.slice(sep + 2).trim();
        if (id && q) queryOverrides[id] = q;
      }
    } else if (a.startsWith("--query=")) {
      const spec = a.slice(8);
      const sep = spec.indexOf("::");
      if (sep > 0) {
        const id = spec.slice(0, sep).trim();
        const q = spec.slice(sep + 2).trim();
        if (id && q) queryOverrides[id] = q;
      }
    } else if (a === "--seed-url" && argv[i + 1]) {
      parseIdUrlSpec(argv[++i]!, seedUrlOverrides);
    } else if (a.startsWith("--seed-url=")) {
      parseIdUrlSpec(a.slice(11), seedUrlOverrides);
    } else if (a === "--lorem-picsum") {
      loremPicsum = true;
    }
  }

  return { only, force, fromSeedUrls, loremPicsum, queryOverrides, seedUrlOverrides };
}

function defaultSearchQuery(recipeName: string, alcohol: boolean): string {
  return alcohol ? `${recipeName} cocktail` : `${recipeName} non-alcoholic drink`;
}

type UnsplashPhoto = {
  id: string;
  description: string | null;
  alt_description: string | null;
  width: number;
  height: number;
  urls: { regular: string; raw: string };
  links: { download_location: string; html: string };
  user: { name: string; links: { html: string } };
};

async function unsplashSearch(accessKey: string, query: string): Promise<UnsplashPhoto | null> {
  const u = new URL("https://api.unsplash.com/search/photos");
  u.searchParams.set("query", query);
  u.searchParams.set("per_page", String(SEARCH_PER_PAGE));
  u.searchParams.set("orientation", "landscape");
  u.searchParams.set("content_filter", "high");

  const res = await fetch(u, {
    headers: { Authorization: `Client-ID ${accessKey}` },
  });
  if (!res.ok) {
    console.error(`Unsplash search failed ${res.status}: ${await res.text()}`);
    return null;
  }
  const data = (await res.json()) as { results: UnsplashPhoto[] };
  const results = data.results ?? [];
  if (results.length === 0) return null;

  results.sort((a, b) => b.width / b.height - a.width / a.height);
  return results[0] ?? null;
}

async function unsplashTrackDownload(
  accessKey: string,
  downloadLocation: string,
): Promise<string | null> {
  const res = await fetch(downloadLocation, {
    headers: { Authorization: `Client-ID ${accessKey}` },
  });
  if (!res.ok) {
    console.error(`Unsplash download trigger failed ${res.status}: ${await res.text()}`);
    return null;
  }
  const body = (await res.json()) as { url?: string };
  return body.url ?? null;
}

async function fetchImageBytes(url: string): Promise<Buffer | null> {
  const res = await fetch(url, {
    headers: {
      Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
      "User-Agent":
        "Mozilla/5.0 (compatible; SIPWISE-recipe-images/1.0; +https://github.com/sipwise)",
    },
  });
  if (!res.ok) {
    console.error(`Image fetch failed ${res.status} for ${url.slice(0, 80)}…`);
    return null;
  }
  return Buffer.from(await res.arrayBuffer());
}

type PexelsPhoto = {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  src: { large2x: string; original: string };
};

async function pexelsSearch(apiKey: string, query: string): Promise<PexelsPhoto | null> {
  const u = new URL("https://api.pexels.com/v1/search");
  u.searchParams.set("query", query);
  u.searchParams.set("per_page", String(SEARCH_PER_PAGE));
  u.searchParams.set("orientation", "landscape");

  const res = await fetch(u, { headers: { Authorization: apiKey } });
  if (!res.ok) {
    console.error(`Pexels search failed ${res.status}: ${await res.text()}`);
    return null;
  }
  const data = (await res.json()) as { photos: PexelsPhoto[] };
  const photos = data.photos ?? [];
  if (photos.length === 0) return null;
  photos.sort((a, b) => b.width / b.height - a.width / a.height);
  return photos[0] ?? null;
}

async function saveWebpFromBuffer(buf: Buffer, outPath: string) {
  await sharp(buf)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toFile(outPath);
}

function loremPicsumUrl(recipeId: string): string {
  return `https://picsum.photos/seed/${encodeURIComponent(recipeId)}/${MAX_WIDTH}/800`;
}

async function main() {
  const { only, force, fromSeedUrls, loremPicsum, queryOverrides, seedUrlOverrides } = parseArgs(
    process.argv.slice(2),
  );
  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
  const pexelsKey = process.env.PEXELS_API_KEY?.trim();
  const hasExplicitSeeds = Object.keys(seedUrlOverrides).length > 0;

  if (!fromSeedUrls && !unsplashKey && !pexelsKey && !hasExplicitSeeds && !loremPicsum) {
    console.error(
      "Set UNSPLASH_ACCESS_KEY and/or PEXELS_API_KEY, pass --from-seed-urls, pass --lorem-picsum, or pass --seed-url id::https://... for recipes to fetch without API keys.",
    );
    process.exit(1);
  }

  await mkdir(PUBLIC_RECIPES, { recursive: true });
  await mkdir(path.dirname(ATTRIBUTIONS_PATH), { recursive: true });

  const recipes = only?.length ? RECIPES.filter((r) => only.includes(r.id)) : [...RECIPES];

  if (only?.length) {
    const missing = only.filter((id) => !RECIPES.some((r) => r.id === id));
    if (missing.length) {
      console.error("Unknown recipe id(s):", missing.join(", "));
      process.exit(1);
    }
  }

  const attributions: Record<string, Attribution> = {};

  for (const recipe of recipes) {
    const outFile = path.join(PUBLIC_RECIPES, `${recipe.id}.webp`);
    try {
      await access(outFile, constants.F_OK);
      if (!force) {
        console.log(`skip (exists): ${recipe.id}`);
        continue;
      }
    } catch {
      /* missing */
    }

    let buf: Buffer | null = null;
    let attr: Attribution | null = null;

    const explicitSeed = seedUrlOverrides[recipe.id];
    if (explicitSeed) {
      console.log(`seed-url: ${recipe.id}`);
      buf = await fetchImageBytes(explicitSeed);
      if (buf) {
        attr = {
          recipeId: recipe.id,
          provider: "unsplash",
          photoId: "seed-url",
          photographer: "See photoPageUrl (explicit --seed-url)",
          photographerUrl: "",
          photoPageUrl: explicitSeed.split("?")[0] ?? explicitSeed,
        };
      } else {
        console.error(`seed-url fetch failed: ${recipe.id}`);
      }
    }

    if (!buf && fromSeedUrls) {
      console.log(`seed URL: ${recipe.id}`);
      buf = await fetchImageBytes(recipe.imageUrl);
      if (buf) {
        attr = {
          recipeId: recipe.id,
          provider: "unsplash",
          photoId: "seed-url",
          photographer: "See photoPageUrl (migrated from seed imageUrl)",
          photographerUrl: "",
          photoPageUrl: recipe.imageUrl,
        };
      }
    }

    const query = queryOverrides[recipe.id] ?? defaultSearchQuery(recipe.name, recipe.alcohol);
    if (!fromSeedUrls && !buf) {
      console.log(`fetch: ${recipe.id} — "${query}"`);
    }

    if (!buf && unsplashKey) {
      await sleep(RATE_MS);
      const photo = await unsplashSearch(unsplashKey, query);
      if (photo) {
        await sleep(RATE_MS);
        const downloadUrl = await unsplashTrackDownload(unsplashKey, photo.links.download_location);
        const imageUrl = downloadUrl ?? `${photo.urls.raw}&w=${MAX_WIDTH}&q=80&fm=jpg&fit=max`;
        buf = await fetchImageBytes(imageUrl);
        if (buf) {
          attr = {
            recipeId: recipe.id,
            provider: "unsplash",
            photoId: photo.id,
            photographer: photo.user.name,
            photographerUrl: photo.user.links.html,
            photoPageUrl: photo.links.html,
          };
        }
      }
    }

    if (!buf && !fromSeedUrls && pexelsKey) {
      await sleep(RATE_MS);
      const photo = await pexelsSearch(pexelsKey, query);
      if (photo) {
        const imageUrl = photo.src.large2x || photo.src.original;
        buf = await fetchImageBytes(imageUrl);
        if (buf) {
          attr = {
            recipeId: recipe.id,
            provider: "pexels",
            photoId: String(photo.id),
            photographer: photo.photographer,
            photographerUrl: photo.photographer_url,
            photoPageUrl: photo.url,
          };
        }
      }
    }

    if (!buf && loremPicsum) {
      await sleep(150);
      const url = loremPicsumUrl(recipe.id);
      console.log(`lorem-picsum: ${recipe.id}`);
      buf = await fetchImageBytes(url);
      if (buf) {
        attr = {
          recipeId: recipe.id,
          provider: "pexels",
          photoId: "lorem-picsum",
          photographer: "Lorem Picsum (placeholder seed image)",
          photographerUrl: "https://picsum.photos/",
          photoPageUrl: url,
        };
      }
    }

    if (!buf || !attr) {
      console.error(`failed: ${recipe.id} — no image (API, Pexels, or seed URL)`);
      process.exitCode = 1;
      continue;
    }

    await saveWebpFromBuffer(buf, outFile);
    attributions[recipe.id] = attr;
    console.log(`wrote: ${outFile} (${attr.provider} ${attr.photoId})`);
  }

  const existing = await readExistingAttributions();
  const merged = { ...existing, ...attributions };
  await writeFile(ATTRIBUTIONS_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`wrote: ${ATTRIBUTIONS_PATH}`);
}

async function readExistingAttributions(): Promise<Record<string, Attribution>> {
  try {
    const raw = await readFile(ATTRIBUTIONS_PATH, "utf8");
    return JSON.parse(raw) as Record<string, Attribution>;
  } catch {
    return {};
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
