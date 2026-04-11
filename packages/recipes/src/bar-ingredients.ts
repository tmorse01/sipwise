import { BAR_INGREDIENT_SECTION_ORDER } from "./bar-ingredient-sections.ts";
import type { BarIngredient } from "./types.ts";

/** Stable ids referenced by recipes for “My Bar” matching */
export const BAR_INGREDIENTS: BarIngredient[] = [
  { id: "gin", name: "Gin", icon: "martini", section: "spirits" },
  { id: "vodka", name: "Vodka", icon: "martini", section: "spirits" },
  { id: "rum_white", name: "White rum", icon: "martini", section: "spirits" },
  { id: "rum_dark", name: "Dark rum", icon: "martini", section: "spirits" },
  { id: "whiskey_bourbon", name: "Bourbon", icon: "martini", section: "spirits" },
  { id: "whiskey_rye", name: "Rye whiskey", icon: "martini", section: "spirits" },
  { id: "tequila", name: "Tequila", icon: "martini", section: "spirits" },
  { id: "mezcal", name: "Mezcal", icon: "martini", section: "spirits" },
  { id: "campari", name: "Campari", icon: "wine", section: "liqueurs_and_fortified" },
  { id: "sweet_vermouth", name: "Sweet vermouth", icon: "wine", section: "liqueurs_and_fortified" },
  { id: "dry_vermouth", name: "Dry vermouth", icon: "wine", section: "liqueurs_and_fortified" },
  { id: "triple_sec", name: "Triple sec", icon: "citrus", section: "liqueurs_and_fortified" },
  {
    id: "coffee_liqueur",
    name: "Coffee liqueur",
    icon: "coffee",
    section: "liqueurs_and_fortified",
  },
  { id: "aperol", name: "Aperol", icon: "citrus", section: "liqueurs_and_fortified" },
  {
    id: "st_germain",
    name: "Elderflower liqueur",
    icon: "leaf",
    section: "liqueurs_and_fortified",
  },
  { id: "simple_syrup", name: "Simple syrup", icon: "droplets", section: "bitters_and_syrups" },
  { id: "honey_syrup", name: "Honey syrup", icon: "candy", section: "bitters_and_syrups" },
  { id: "angostura", name: "Angostura bitters", icon: "flask", section: "bitters_and_syrups" },
  { id: "orange_bitters", name: "Orange bitters", icon: "flask", section: "bitters_and_syrups" },
  { id: "lime", name: "Lime", icon: "citrus", section: "citrus_herbs_produce" },
  { id: "lemon", name: "Lemon", icon: "citrus", section: "citrus_herbs_produce" },
  { id: "grapefruit", name: "Grapefruit", icon: "citrus", section: "citrus_herbs_produce" },
  { id: "orange", name: "Orange", icon: "citrus", section: "citrus_herbs_produce" },
  { id: "mint", name: "Mint", icon: "leaf", section: "citrus_herbs_produce" },
  { id: "basil", name: "Basil", icon: "leaf", section: "citrus_herbs_produce" },
  { id: "cucumber", name: "Cucumber", icon: "leaf", section: "citrus_herbs_produce" },
  { id: "ginger_beer", name: "Ginger beer", icon: "beer", section: "mixers_and_juices" },
  { id: "soda", name: "Soda water", icon: "glassWater", section: "mixers_and_juices" },
  { id: "tonic", name: "Tonic water", icon: "glassWater", section: "mixers_and_juices" },
  { id: "grenadine", name: "Grenadine", icon: "cherry", section: "bitters_and_syrups" },
  { id: "egg_white", name: "Egg white", icon: "egg", section: "dairy_eggs_pantry" },
  { id: "cream", name: "Cream", icon: "milk", section: "dairy_eggs_pantry" },
  { id: "pineapple_juice", name: "Pineapple juice", icon: "apple", section: "mixers_and_juices" },
  { id: "cranberry_juice", name: "Cranberry juice", icon: "cherry", section: "mixers_and_juices" },
  { id: "coffee", name: "Espresso / coffee", icon: "coffee", section: "dairy_eggs_pantry" },
  { id: "tea", name: "Black tea", icon: "coffee", section: "dairy_eggs_pantry" },
  { id: "hot_water", name: "Hot water", icon: "flame", section: "dairy_eggs_pantry" },
  { id: "cinnamon", name: "Cinnamon", icon: "sprout", section: "dairy_eggs_pantry" },
  { id: "scotch", name: "Blended Scotch", icon: "martini", section: "spirits" },
  { id: "brandy_cognac", name: "Cognac or brandy", icon: "martini", section: "spirits" },
  {
    id: "prosecco",
    name: "Prosecco or sparkling wine",
    icon: "wine",
    section: "liqueurs_and_fortified",
  },
  { id: "amaro", name: "Amaro (e.g. Nonino)", icon: "wine", section: "liqueurs_and_fortified" },
  { id: "orgeat", name: "Orgeat (almond syrup)", icon: "candy", section: "bitters_and_syrups" },
  { id: "falernum", name: "Falernum", icon: "citrus", section: "bitters_and_syrups" },
  { id: "pisco", name: "Pisco", icon: "martini", section: "spirits" },
  { id: "apple_brandy", name: "Apple brandy", icon: "apple", section: "spirits" },
  { id: "absinthe", name: "Absinthe", icon: "flask", section: "spirits" },
  { id: "cachaca", name: "Cachaça", icon: "martini", section: "spirits" },
  { id: "amaretto", name: "Amaretto", icon: "candy", section: "liqueurs_and_fortified" },
  {
    id: "maraschino",
    name: "Maraschino liqueur",
    icon: "cherry",
    section: "liqueurs_and_fortified",
  },
  { id: "red_wine", name: "Red wine", icon: "wine", section: "liqueurs_and_fortified" },
  { id: "tomato_juice", name: "Tomato juice", icon: "glassWater", section: "mixers_and_juices" },
  { id: "coconut_cream", name: "Coconut cream", icon: "milk", section: "dairy_eggs_pantry" },
  { id: "cola", name: "Cola", icon: "glassWater", section: "mixers_and_juices" },
  { id: "orange_juice", name: "Orange juice", icon: "citrus", section: "mixers_and_juices" },
  {
    id: "green_chartreuse",
    name: "Green Chartreuse",
    icon: "flask",
    section: "liqueurs_and_fortified",
  },
  { id: "ginger_syrup", name: "Ginger syrup", icon: "candy", section: "bitters_and_syrups" },
  { id: "apple_cider", name: "Apple cider", icon: "apple", section: "mixers_and_juices" },
  { id: "white_wine", name: "Dry white wine", icon: "wine", section: "liqueurs_and_fortified" },
];

const orderSet = new Set<string>(BAR_INGREDIENT_SECTION_ORDER);
if (orderSet.size !== BAR_INGREDIENT_SECTION_ORDER.length) {
  throw new Error("BAR_INGREDIENT_SECTION_ORDER must not contain duplicates");
}

const usedSections = new Set<string>();
for (const ing of BAR_INGREDIENTS) {
  if (!orderSet.has(ing.section)) {
    throw new Error(`Bar ingredient "${ing.id}" has unknown section: ${ing.section}`);
  }
  usedSections.add(ing.section);
}
for (const s of BAR_INGREDIENT_SECTION_ORDER) {
  if (!usedSections.has(s)) {
    throw new Error(`No bar ingredients in section: ${s}`);
  }
}
