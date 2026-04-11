import { z } from "zod";

const amountUnit = z.enum(["oz", "ml", "dash", "tsp", "tbsp", "piece", "whole", "cup", "none"]);

const amountSchema = z.object({
  value: z.number(),
  unit: amountUnit,
  display: z.string().optional(),
});

const ingredientLineSchema = z.object({
  id: z.string(),
  name: z.string(),
  amountUs: amountSchema,
  amountMetric: amountSchema,
  optional: z.boolean().optional(),
});

export const recipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  prepMinutes: z.number().nonnegative(),
  servings: z.number().positive(),
  difficulty: z.enum(["super_easy", "easy", "medium"]),
  categories: z.array(
    z.enum(["classic", "fruity", "on_the_rocks", "herbal", "strong", "zero_proof"]),
  ),
  flavorProfiles: z.array(z.enum(["sweet", "sour", "bitter", "herbal"])),
  ingredients: z.array(ingredientLineSchema),
  steps: z.array(z.string()),
  tools: z.array(z.string()),
  flavorNotes: z.string(),
  substitutions: z.string().optional(),
  pairings: z.string().optional(),
  rating: z.number().min(0).max(5),
  alcohol: z.boolean(),
  moods: z.array(z.string()),
  occasions: z.array(z.string()),
  barIngredientIds: z.array(z.string()),
  seasonal: z.boolean().optional(),
  ingredientCount: z.number().int().nonnegative(),
  newness: z.number().int().nonnegative(),
});

export const recipesArraySchema = z.array(recipeSchema);
