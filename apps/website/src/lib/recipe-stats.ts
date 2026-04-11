import type { DrinkCategory, Recipe } from "@sipwise/recipes";

export type CategoryCountRow = {
  category: DrinkCategory;
  label: string;
  count: number;
};

const CATEGORY_ORDER: DrinkCategory[] = [
  "classic",
  "fruity",
  "on_the_rocks",
  "herbal",
  "strong",
  "zero_proof",
];

const LABELS: Record<DrinkCategory, string> = {
  classic: "Classic",
  fruity: "Fruity",
  on_the_rocks: "On the Rocks",
  herbal: "Herbal",
  strong: "Strong",
  zero_proof: "Zero-Proof",
};

/** Counts category tags across the library (a recipe with multiple categories increments each). */
export function countRecipesByCategory(recipes: readonly Recipe[]): CategoryCountRow[] {
  const counts = new Map<DrinkCategory, number>();
  for (const c of CATEGORY_ORDER) counts.set(c, 0);
  for (const r of recipes) {
    for (const cat of r.categories) {
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: LABELS[category],
    count: counts.get(category) ?? 0,
  }));
}
