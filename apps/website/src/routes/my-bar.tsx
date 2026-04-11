import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import type { BarIngredient, BarIngredientIcon } from "@sipwise/recipes";
import {
  BAR_INGREDIENTS,
  BAR_INGREDIENT_SECTION_LABELS,
  BAR_INGREDIENT_SECTION_ORDER,
  CORE_BAR_INGREDIENT_TOP_N,
  getBarIngredientRecipeCounts,
  getCoreBarIngredientIds,
  RECIPES,
} from "@sipwise/recipes";
import {
  Apple,
  Beer,
  Candy,
  Cherry,
  Citrus,
  Coffee,
  Droplets,
  Egg,
  Flame,
  FlaskConical,
  GlassWater,
  Leaf,
  Martini,
  Milk,
  Sprout,
  Wine,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { DrinkCard } from "@/components/drink-card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { filterMakeable } from "@/lib/recipe-domain";
import { useSipwiseStorage } from "@/lib/sipwise-storage";

const BAR_INGREDIENT_ICONS: Record<BarIngredientIcon, LucideIcon> = {
  apple: Apple,
  beer: Beer,
  candy: Candy,
  cherry: Cherry,
  citrus: Citrus,
  coffee: Coffee,
  droplets: Droplets,
  egg: Egg,
  flame: Flame,
  flask: FlaskConical,
  glassWater: GlassWater,
  leaf: Leaf,
  martini: Martini,
  milk: Milk,
  sprout: Sprout,
  wine: Wine,
};

function BarIngredientRow(props: {
  ing: BarIngredient;
  stocked: boolean;
  onToggle: () => void;
  recipeCount?: number;
}) {
  const { ing, stocked, onToggle, recipeCount } = props;
  const Icon = BAR_INGREDIENT_ICONS[ing.icon];
  return (
    <li className="bg-background text-card-foreground flex items-center justify-between gap-2 rounded-lg border border-border/80 px-2.5 py-2.5 text-sm">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <Icon className="text-muted-foreground size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{ing.name}</span>
        </span>
        {recipeCount != null ? (
          <span className="text-muted-foreground ml-5 text-xs leading-tight sm:text-sm">
            In {recipeCount} {recipeCount === 1 ? "drink" : "drinks"}
          </span>
        ) : null}
      </span>
      <div className="flex shrink-0 items-center gap-1 self-center">
        <Label htmlFor={`bar-${ing.id}`} className="sr-only">
          {ing.name} in bar
        </Label>
        <Switch id={`bar-${ing.id}`} checked={stocked} onCheckedChange={onToggle} />
      </div>
    </li>
  );
}

export function MyBarRoute() {
  const { state, toggleMyBar } = useSipwiseStorage();
  const set = new Set(state.myBarIngredientIds);
  const makeable = filterMakeable(RECIPES, set);

  const recipeCountsByIngredient = useMemo(() => getBarIngredientRecipeCounts(RECIPES), []);

  const coreIngredientIds = useMemo(
    () => getCoreBarIngredientIds(RECIPES, BAR_INGREDIENTS, CORE_BAR_INGREDIENT_TOP_N),
    [],
  );
  const coreIdSet = useMemo(() => new Set(coreIngredientIds), [coreIngredientIds]);

  const ingredientById = useMemo(() => {
    const m = new Map<string, BarIngredient>();
    for (const ing of BAR_INGREDIENTS) m.set(ing.id, ing);
    return m;
  }, []);

  const coreItems = useMemo(
    () =>
      coreIngredientIds
        .map((id) => ingredientById.get(id))
        .filter((ing): ing is BarIngredient => ing != null),
    [coreIngredientIds, ingredientById],
  );

  const ingredientsBySection = useMemo(() => {
    const map = new Map<BarIngredient["section"], BarIngredient[]>();
    for (const ing of BAR_INGREDIENTS) {
      if (coreIdSet.has(ing.id)) continue;
      const list = map.get(ing.section);
      if (list) list.push(ing);
      else map.set(ing.section, [ing]);
    }
    return map;
  }, [coreIdSet]);

  return (
    <div className="space-y-6 pb-6">
      <header className="space-y-2 lg:max-w-2xl">
        <h1 className="text-foreground font-serif text-2xl font-semibold md:text-3xl">My Bar</h1>
        <p className="text-muted-foreground text-base">
          Toggle what you have on hand — we will show what you can pour next.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Stocked ingredients</h2>
        <ScrollArea className="h-[320px] pr-3 lg:h-[min(28rem,55vh)]">
          <div className="space-y-3 pb-2">
            {coreItems.length > 0 ? (
              <section
                className="bg-card overflow-hidden rounded-xl border border-primary/25 shadow-sm ring-1 ring-primary/10"
                aria-labelledby="bar-section-core"
              >
                <div className="border-primary/15 bg-primary/5 border-b px-3 py-2.5">
                  <h3
                    id="bar-section-core"
                    className="text-foreground text-sm font-semibold tracking-wide uppercase"
                  >
                    Core staples
                  </h3>
                  <p className="text-muted-foreground mt-1 text-xs leading-snug sm:text-sm">
                    Most common across this collection — stock these first for the biggest jump in
                    what you can make.
                  </p>
                </div>
                <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4">
                  {coreItems.map((ing) => (
                    <BarIngredientRow
                      key={ing.id}
                      ing={ing}
                      stocked={set.has(ing.id)}
                      onToggle={() => toggleMyBar(ing.id)}
                      recipeCount={recipeCountsByIngredient.get(ing.id)}
                    />
                  ))}
                </ul>
              </section>
            ) : null}
            {BAR_INGREDIENT_SECTION_ORDER.map((sectionKey) => {
              const items = ingredientsBySection.get(sectionKey);
              if (!items?.length) return null;
              return (
                <section
                  key={sectionKey}
                  className="bg-card overflow-hidden rounded-xl border border-border shadow-sm"
                  aria-labelledby={`bar-section-${sectionKey}`}
                >
                  <div className="border-border bg-muted/50 border-b px-3 py-2.5">
                    <h3
                      id={`bar-section-${sectionKey}`}
                      className="text-foreground text-sm font-semibold tracking-wide uppercase"
                    >
                      {BAR_INGREDIENT_SECTION_LABELS[sectionKey]}
                    </h3>
                  </div>
                  <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4">
                    {items.map((ing) => (
                      <BarIngredientRow
                        key={ing.id}
                        ing={ing}
                        stocked={set.has(ing.id)}
                        onToggle={() => toggleMyBar(ing.id)}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </ScrollArea>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">You can make these</h2>
        {set.size === 0 ? (
          <p className="text-muted-foreground text-base">
            Add a few bottles and mixers to unlock matches.
          </p>
        ) : makeable.length === 0 ? (
          <p className="text-muted-foreground text-base">
            No full matches yet — try adding a citrus or syrup, or browse{" "}
            <Link to="/drinks" className="text-primary underline-offset-4 hover:underline">
              all drinks
            </Link>
            .
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {makeable.map((r) => (
              <DrinkCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
