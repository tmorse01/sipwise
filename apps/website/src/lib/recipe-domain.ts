import type { Amount, IngredientLine, Recipe } from "@sipwise/recipes";
import type { SortMode } from "@sipwise/recipes";
import { sortRecipes } from "@sipwise/recipes";

export function formatAmount(amount: Amount, scaledValue: number): string {
  const v = scaledValue;
  const u = amount.unit;
  if (amount.display) return amount.display;
  if (u === "none") return "";
  if (u === "dash") return `${Math.round(v)} dash${v === 1 ? "" : "es"}`;
  if (u === "piece" || u === "whole") return `${Math.round(v)}`;
  if (u === "tsp") return `${roundNice(v)} tsp`;
  if (u === "tbsp") return `${roundNice(v)} tbsp`;
  if (u === "cup") return `${roundNice(v)} cup`;
  if (u === "oz") return `${roundNice(v)} oz`;
  if (u === "ml") return `${Math.round(v)} ml`;
  return `${roundNice(v)} ${u as string}`;
}

function roundNice(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/\.?0+$/, "");
}

export function scaleFactor(recipe: Recipe, targetServings: number): number {
  if (recipe.servings <= 0) return 1;
  return targetServings / recipe.servings;
}

export function scaleIngredientValue(
  line: IngredientLine,
  useMetric: boolean,
  factor: number,
): number {
  const base = useMetric ? line.amountMetric.value : line.amountUs.value;
  return base * factor;
}

export function searchRecipes(recipes: Recipe[], query: string): Recipe[] {
  const q = query.trim().toLowerCase();
  if (!q) return recipes;
  return recipes.filter((r) => {
    if (r.name.toLowerCase().includes(q)) return true;
    if (r.flavorNotes.toLowerCase().includes(q)) return true;
    if (r.moods.some((m) => m.toLowerCase().includes(q))) return true;
    if (r.occasions.some((o) => o.toLowerCase().includes(q))) return true;
    if (r.ingredients.some((i) => i.name.toLowerCase().includes(q))) return true;
    return false;
  });
}

export function filterByCategory(recipes: Recipe[], category: string | undefined): Recipe[] {
  if (!category) return recipes;
  return recipes.filter((r) => r.categories.includes(category as Recipe["categories"][number]));
}

export function recipeIsMakeable(recipe: Recipe, myBarIds: Set<string>): boolean {
  return recipe.barIngredientIds.every((id) => myBarIds.has(id));
}

export function filterMakeable(recipes: Recipe[], myBarIds: Set<string>): Recipe[] {
  return recipes.filter((r) => recipeIsMakeable(r, myBarIds));
}

export { sortRecipes, type SortMode };
