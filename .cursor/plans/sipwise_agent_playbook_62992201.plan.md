---
name: SIPWISE agent playbook
overview: "A one-shot build playbook for SIPWISE on the existing Vite+ monorepo: migrate [apps/website](apps/website) from vanilla TS to React, adopt your chosen stack (shadcn + Tailwind, TanStack Router, Motion, Lucide, client-only persistence), and implement the screens and behaviors defined in [docs/project.md](docs/project.md)."
todos:
  - id: scaffold-react
    content: Migrate apps/website from vanilla TS to React (entry, tsconfig JSX, remove template files).
    status: completed
  - id: tailwind-shadcn
    content: Add Tailwind + shadcn/ui primitives; map brand tokens to theme/CSS variables.
    status: completed
  - id: router-shell
    content: Configure TanStack Router with root layout and bottom nav; add all route stubs.
    status: completed
  - id: pkg-recipes
    content: Create packages/recipes with types, optional Zod validation, and seed recipe dataset.
    status: completed
  - id: domain-logic
    content: Implement scaling, unit conversion, search/filter, and My Bar matching as pure functions + hooks.
    status: completed
  - id: screens
    content: Build Home, Drink list, Drink detail, Search, My Bar, Favorites/collections to docs/project.md structure.
    status: completed
  - id: persistence
    content: Add versioned localStorage repositories for favorites, collections, and My Bar state.
    status: completed
  - id: motion-a11y
    content: Add Motion micro-interactions with prefers-reduced-motion fallbacks.
    status: completed
  - id: quality
    content: Run vp install / vp check / vp test; fix lint/types and basic a11y.
    status: completed
isProject: false
---

# SIPWISE — agent one-shot implementation plan

## Locked decisions (from questionnaire)

| Area                 | Choice                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| UI                   | React + Vite in `apps/website`                                                                      |
| Components + styling | Tailwind CSS + shadcn/ui (Radix primitives)                                                         |
| Persistence v1       | Static recipe data in repo + `localStorage` for favorites, My Bar, collections                      |
| Routing              | TanStack Router (typed routes, layouts)                                                             |
| Motion               | Motion library (e.g. [Motion](https://motion.dev/) for React — successor patterns to Framer Motion) |
| Icons                | Lucide (`lucide-react`)                                                                             |

## Source of truth

- Product, UX, brand tokens, and screen inventory: [docs/project.md](docs/project.md) (Home, Recipe list, Recipe detail, Search, My Bar, Favorites/collections, bottom nav, example recipe schema).
- Tooling rules: [AGENTS.md](AGENTS.md) — use `vp` for installs and tasks; import test utilities from `vite-plus/test` if/when tests are added; do not add standalone Vitest/Oxlint packages.

## Target architecture

```mermaid
flowchart TB
  subgraph app [apps/website]
    router[TanStackRouter]
    pages[Route pages]
    ui[shadcn plus Tailwind]
    motion[Motion]
    icons[Lucide]
    persist[localStorage adapter]
  end
  subgraph pkg [packages e.g. recipes]
    types[Recipe types]
    seed[Seed JSON]
  end
  router --> pages
  pages --> ui
  pages --> motion
  pages --> icons
  pages --> persist
  pages --> types
  persist --> seed
```

- **`packages/recipes` (new)** — Shared TypeScript types (Recipe, Ingredient, Step, FlavorProfile, enums for difficulty/filters), Zod schemas (optional but helpful for seed validation), and `seed/recipes.json` (or `.ts` exports) so the website and future apps stay aligned.
- **`apps/website`** — React entry, router, layouts (shell with bottom nav), feature folders (`routes/`, `components/`, `lib/` for scaling math and storage).

## Brand tokens → code

Map [docs/project.md](docs/project.md) colors and typography into Tailwind theme extensions (`tailwind.config` / CSS variables) so agents do not hardcode hex outside the theme:

- Primary accent `#FF7A48`, background `#3A1F47`, highlight `#CFF7E3`, surface `#F4E9D8`, white text/contrast.
- Fonts: display (Playfair or Recoleta substitute if licensing blocks), body (Inter), mono (JetBrains Mono) — use `vp add` for font packages or `next/font`-style self-hosting pattern appropriate to Vite.

## Routing map (TanStack Router)

Suggested route tree (adjust path segments to taste):

- `/` — Home (hero carousels, pills, daily suggestion).
- `/drinks` — Recipe list + sort controls.
- `/drinks/:drinkId` — Recipe detail (hero, ingredients with US/metric + servings scaling, steps, tools, flavor notes, substitutions).
- `/search` — Search (ingredient / mood / occasion).
- `/my-bar` — Ingredient grid → “You can make these” filtered list.
- `/favorites` — Favorites + collections UI.

Use a **root layout** with bottom nav (Home, Search, My Bar, Favorites) matching the spec.

## Core implementation tasks (ordered)

1. **Replace vanilla scaffold with React** in [apps/website](apps/website): `index.html` root, `src/main.tsx`, TS config for JSX, remove template `counter.ts` / old `main.ts` once parity is reached.
2. **Tailwind + shadcn/ui** — Initialize Tailwind; run shadcn init against the Vite React TS paths; add primitives needed first: `Button`, `Card`, `Badge`, `Tabs` or `Toggle`, `Dialog`/`Sheet`, `ScrollArea`, `Input`, `Slider` (servings), `Separator`, `Skeleton`. Prefer `vp add` / `vp dlx` per AGENTS.md for package operations.
3. **TanStack Router** — File-based or code-based route config; devtools optional in dev only; typed params for `drinkId`.
4. **Data layer** — Implement types + seed content in `packages/recipes`; add workspace dependency from `website` → `recipes`. Start with ~15–30 diverse recipes so filters/search feel real (include zero-proof and strong).
5. **Domain logic (pure functions)** — `scaleIngredient`, `convertUnits` (US ↔ metric), filter by My Bar ingredient set, sort modes from spec, text search across name/ingredients/tags.
6. **Screens** — Build each route to spec hierarchy; use placeholder images initially (Unsplash URLs or local `public/` assets) with consistent aspect ratios.
7. **Client persistence** — Small repository module: `favorites`, `collections`, `myBarIngredients` keyed by stable IDs; version the storage shape (`sipwise_storage_v1`) for future migrations.
8. **Motion** — Loading “shaker”, hero transitions, optional step checklist feedback; always respect `prefers-reduced-motion`.
9. **Quality gate** — `vp install` (root), `vp check`, `vp test` if tests exist; fix a11y (focus order, `aria` on toggles, keyboard nav for bottom bar).

## Agent “definition of done” checklist

- All four bottom-nav destinations usable without dead links.
- Recipe detail: US/metric toggle, servings scaling, numbered steps, tools row.
- Search returns grouped/empty states; filters on home and list affect data.
- My Bar selection filters to “makeable” recipes.
- Favorites + at least one custom collection CRUD in UI backed by `localStorage`.
- Theme matches palette in [docs/project.md](docs/project.md) at a glance (not generic gray SaaS).
- No direct `pnpm`/`npm` in docs for this repo; commands go through `vp`.

## Risks / notes for implementers

- **shadcn + Vite+** — Follow shadcn’s Vite + React + TS instructions; keep `components.json` paths aligned with `apps/website/src`. If any CLI conflicts with `vp`, prefer `vp dlx` for one-off shadcn CLI runs.
- **TanStack Router** — Allocate time for route tree + layout; it pays off for typed links to `/drinks/$drinkId`.
- **Motion bundle size** — Use lazy motion or scoped imports so the initial route stays light.
