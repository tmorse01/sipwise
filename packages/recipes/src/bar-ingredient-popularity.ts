import type { BarIngredient, Recipe } from "./types.ts";

/** Default size of the “Core staples” list (by how many recipes need each id). */
export const CORE_BAR_INGREDIENT_TOP_N = 12;

export function getBarIngredientRecipeCounts(recipes: Recipe[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const recipe of recipes) {
    for (const id of recipe.barIngredientIds) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}

function barIngredientIdSet(ingredients: readonly BarIngredient[]): Set<string> {
  return new Set(ingredients.map((i) => i.id));
}

/**
 * Bar ingredient ids that appear in the most recipes first (cross-category “core” picks).
 */
export function getCoreBarIngredientIds(
  recipes: Recipe[],
  barIngredients: readonly BarIngredient[],
  topN: number = CORE_BAR_INGREDIENT_TOP_N,
): string[] {
  const valid = barIngredientIdSet(barIngredients);
  const counts = getBarIngredientRecipeCounts(recipes);
  const ranked = [...counts.entries()]
    .filter(([id, n]) => valid.has(id) && n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return ranked.slice(0, topN).map(([id]) => id);
}
