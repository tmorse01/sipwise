import type { BarIngredientSection } from "./types.ts";

/** Display order for My Bar section headings */
export const BAR_INGREDIENT_SECTION_ORDER: readonly BarIngredientSection[] = [
  "spirits",
  "liqueurs_and_fortified",
  "bitters_and_syrups",
  "citrus_herbs_produce",
  "mixers_and_juices",
  "dairy_eggs_pantry",
] as const;

export const BAR_INGREDIENT_SECTION_LABELS: Record<BarIngredientSection, string> = {
  spirits: "Spirits",
  liqueurs_and_fortified: "Liqueurs & fortified wine",
  bitters_and_syrups: "Bitters & syrups",
  citrus_herbs_produce: "Citrus, herbs & produce",
  mixers_and_juices: "Mixers & juices",
  dairy_eggs_pantry: "Dairy, eggs & pantry",
};
