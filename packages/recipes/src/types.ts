export type Difficulty = "super_easy" | "easy" | "medium";

export type DrinkCategory =
  | "classic"
  | "fruity"
  | "on_the_rocks"
  | "herbal"
  | "strong"
  | "zero_proof";

export type FlavorProfile = "sweet" | "sour" | "bitter" | "herbal";

export type AmountUnit = "oz" | "ml" | "dash" | "tsp" | "tbsp" | "piece" | "whole" | "cup" | "none";

export interface Amount {
  value: number;
  unit: AmountUnit;
  display?: string;
}

export interface IngredientLine {
  id: string;
  name: string;
  amountUs: Amount;
  amountMetric: Amount;
  optional?: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  imageUrl: string;
  prepMinutes: number;
  servings: number;
  difficulty: Difficulty;
  categories: DrinkCategory[];
  flavorProfiles: FlavorProfile[];
  ingredients: IngredientLine[];
  steps: string[];
  tools: string[];
  flavorNotes: string;
  substitutions?: string;
  pairings?: string;
  rating: number;
  alcohol: boolean;
  moods: string[];
  occasions: string[];
  /** Ingredient ids from `BAR_INGREDIENTS` for My Bar matching */
  barIngredientIds: string[];
  seasonal?: boolean;
  ingredientCount: number;
  /** Higher = newer for list “New” sort */
  newness: number;
}

/** Visual hint for My Bar rows; mapped to Lucide icons in the app */
export type BarIngredientIcon =
  | "apple"
  | "beer"
  | "candy"
  | "cherry"
  | "citrus"
  | "coffee"
  | "droplets"
  | "egg"
  | "flame"
  | "flask"
  | "glassWater"
  | "leaf"
  | "martini"
  | "milk"
  | "sprout"
  | "wine";

/** My Bar subsection for inventory UI (ordering in `bar-ingredient-sections.ts`) */
export type BarIngredientSection =
  | "spirits"
  | "liqueurs_and_fortified"
  | "bitters_and_syrups"
  | "citrus_herbs_produce"
  | "mixers_and_juices"
  | "dairy_eggs_pantry";

export interface BarIngredient {
  id: string;
  name: string;
  icon: BarIngredientIcon;
  section: BarIngredientSection;
}

export type SortMode = "popular" | "easiest" | "new" | "zero_proof" | "seasonal";
