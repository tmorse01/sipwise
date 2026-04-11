import { Link } from "@tanstack/react-router";
import type { BarIngredientIcon } from "@sipwise/recipes";
import { BAR_INGREDIENTS, RECIPES } from "@sipwise/recipes";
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

export function MyBarRoute() {
  const { state, toggleMyBar } = useSipwiseStorage();
  const set = new Set(state.myBarIngredientIds);
  const makeable = filterMakeable(RECIPES, set);

  return (
    <div className="space-y-6 pb-6">
      <header className="space-y-2 lg:max-w-2xl">
        <h1 className="text-foreground font-serif text-2xl font-semibold md:text-3xl">My Bar</h1>
        <p className="text-muted-foreground text-sm">
          Toggle what you have on hand — we will show what you can pour next.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Stocked ingredients</h2>
        <ScrollArea className="h-[320px] rounded-xl border border-border pr-3 lg:h-[min(28rem,55vh)]">
          <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4">
            {BAR_INGREDIENTS.map((ing) => {
              const on = set.has(ing.id);
              const Icon = BAR_INGREDIENT_ICONS[ing.icon];
              return (
                <li
                  key={ing.id}
                  className="bg-card text-card-foreground flex items-center justify-between gap-2 rounded-lg border border-border px-2 py-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="text-muted-foreground size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{ing.name}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <Label htmlFor={`bar-${ing.id}`} className="sr-only">
                      {ing.name} in bar
                    </Label>
                    <Switch
                      id={`bar-${ing.id}`}
                      checked={on}
                      onCheckedChange={() => toggleMyBar(ing.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">You can make these</h2>
        {set.size === 0 ? (
          <p className="text-muted-foreground text-sm">
            Add a few bottles and mixers to unlock matches.
          </p>
        ) : makeable.length === 0 ? (
          <p className="text-muted-foreground text-sm">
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
