import { RAW_RECIPES } from "./recipes-data.ts";
import { recipesArraySchema } from "./schema.ts";
import type { Recipe, SortMode } from "./types.ts";

export type {
  Amount,
  BarIngredient,
  BarIngredientIcon,
  BarIngredientSection,
  DrinkCategory,
  FlavorProfile,
  IngredientLine,
  Recipe,
  SortMode,
} from "./types.ts";
export { recipeSchema, recipesArraySchema } from "./schema.ts";
export {
  BAR_INGREDIENT_SECTION_LABELS,
  BAR_INGREDIENT_SECTION_ORDER,
} from "./bar-ingredient-sections.ts";
export {
  CORE_BAR_INGREDIENT_TOP_N,
  getBarIngredientRecipeCounts,
  getCoreBarIngredientIds,
} from "./bar-ingredient-popularity.ts";
export { BAR_INGREDIENTS } from "./bar-ingredients.ts";

export const RECIPES: Recipe[] = recipesArraySchema.parse(RAW_RECIPES);

export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function getRecipesByCategory(category: Recipe["categories"][number]): Recipe[] {
  return RECIPES.filter((r) => r.categories.includes(category));
}

export function sortRecipes(recipes: Recipe[], mode: SortMode): Recipe[] {
  const copy = [...recipes];
  switch (mode) {
    case "popular":
      return copy.sort((a, b) => b.rating - a.rating);
    case "easiest": {
      const rank: Record<Recipe["difficulty"], number> = {
        super_easy: 0,
        easy: 1,
        medium: 2,
      };
      return copy.sort(
        (a, b) => rank[a.difficulty] - rank[b.difficulty] || a.prepMinutes - b.prepMinutes,
      );
    }
    case "new":
      return copy.sort((a, b) => b.newness - a.newness);
    case "zero_proof":
      return copy.filter((r) => !r.alcohol).sort((a, b) => b.rating - a.rating);
    case "seasonal":
      return copy.filter((r) => r.seasonal).sort((a, b) => b.rating - a.rating);
    default:
      return copy;
  }
}
