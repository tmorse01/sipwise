import { expect, test } from "vite-plus/test";
import type { Recipe } from "@sipwise/recipes";

import { countRecipesByCategory } from "./recipe-stats.ts";

const mockRecipe = (partial: Partial<Recipe> & Pick<Recipe, "id" | "name">): Recipe => ({
  imageUrl: "",
  prepMinutes: 5,
  servings: 1,
  difficulty: "easy",
  categories: ["classic"],
  flavorProfiles: ["sweet"],
  ingredients: [],
  steps: [],
  tools: [],
  flavorNotes: "",
  rating: 4,
  alcohol: true,
  moods: [],
  occasions: [],
  barIngredientIds: [],
  ingredientCount: 0,
  newness: 0,
  ...partial,
});

test("countRecipesByCategory sums tags; multi-category recipes count multiple times", () => {
  const recipes = [
    mockRecipe({ id: "a", name: "A", categories: ["classic", "strong"] }),
    mockRecipe({ id: "b", name: "B", categories: ["classic"] }),
    mockRecipe({ id: "c", name: "C", categories: ["zero_proof"] }),
  ];
  const rows = countRecipesByCategory(recipes);
  const classic = rows.find((r) => r.category === "classic");
  const strong = rows.find((r) => r.category === "strong");
  const zero = rows.find((r) => r.category === "zero_proof");
  expect(classic?.count).toBe(2);
  expect(strong?.count).toBe(1);
  expect(zero?.count).toBe(1);
});

test("countRecipesByCategory returns stable order and labels", () => {
  const rows = countRecipesByCategory([]);
  expect(rows.map((r) => r.category)).toEqual([
    "classic",
    "fruity",
    "on_the_rocks",
    "herbal",
    "strong",
    "zero_proof",
  ]);
  expect(rows.every((r) => r.count === 0)).toBe(true);
  expect(rows[0]?.label).toBe("Classic");
});
