import { expect, test } from "vite-plus/test";
import {
  BAR_INGREDIENTS,
  BAR_INGREDIENT_SECTION_ORDER,
  CORE_BAR_INGREDIENT_TOP_N,
  getCoreBarIngredientIds,
  RECIPES,
} from "@sipwise/recipes";

test("bar ingredient catalog uses only defined sections", () => {
  const allowed = new Set(BAR_INGREDIENT_SECTION_ORDER);
  for (const ing of BAR_INGREDIENTS) {
    expect(allowed.has(ing.section)).toBe(true);
  }
});

test("bar ingredient catalog includes every section", () => {
  const used = new Set(BAR_INGREDIENTS.map((i) => i.section));
  for (const s of BAR_INGREDIENT_SECTION_ORDER) {
    expect(used.has(s)).toBe(true);
  }
});

test("core bar picks are catalog ids, capped, and non-empty when recipes exist", () => {
  const core = getCoreBarIngredientIds(RECIPES, BAR_INGREDIENTS, CORE_BAR_INGREDIENT_TOP_N);
  const catalog = new Set(BAR_INGREDIENTS.map((i) => i.id));
  expect(core.length).toBeGreaterThan(0);
  expect(core.length).toBeLessThanOrEqual(CORE_BAR_INGREDIENT_TOP_N);
  for (const id of core) {
    expect(catalog.has(id)).toBe(true);
  }
});
