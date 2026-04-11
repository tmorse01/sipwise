import { RAW_RECIPES } from "../../../../packages/recipes/src/recipes-data.ts";

const RECIPE_IDS: ReadonlySet<string> = new Set(RAW_RECIPES.map((r) => r.id));

export function isValidRecipeId(id: string): boolean {
  return RECIPE_IDS.has(id);
}
