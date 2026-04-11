import { Link } from "@tanstack/react-router";
import { RECIPES } from "@sipwise/recipes";
import type { DrinkCategory } from "@sipwise/recipes";
import { Cherry, Flame, Leaf, Martini, Snowflake, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo } from "react";

import { DrinkCard } from "@/components/drink-card";
import { LibraryCategoryChart } from "@/components/library-category-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { countRecipesByCategory } from "@/lib/recipe-stats";

const PILL_FILTERS: { label: string; category: DrinkCategory; icon: LucideIcon }[] = [
  { label: "Classic", category: "classic", icon: Martini },
  { label: "Fruity", category: "fruity", icon: Cherry },
  { label: "On the Rocks", category: "on_the_rocks", icon: Snowflake },
  { label: "Herbal", category: "herbal", icon: Leaf },
  { label: "Strong", category: "strong", icon: Flame },
  { label: "Zero-Proof", category: "zero_proof", icon: Sparkles },
];

function Carousel({ title, recipes }: { title: string; recipes: typeof RECIPES }) {
  if (recipes.length === 0) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-foreground px-1 text-base font-semibold tracking-wide">{title}</h2>
      <ScrollArea className="w-full py-2 pb-5">
        <div className="flex w-max gap-3 pr-4 pl-1">
          {recipes.slice(0, 8).map((r) => (
            <DrinkCard key={r.id} recipe={r} className="w-44 shrink-0 md:w-48 lg:w-52" />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}

export function HomeRoute() {
  const categoryCounts = useMemo(() => countRecipesByCategory(RECIPES), []);
  const quickFive = RECIPES.filter((r) => r.prepMinutes <= 5);
  const zeroProof = RECIPES.filter((r) => !r.alcohol);
  const threeIng = RECIPES.filter((r) => r.ingredientCount <= 3);
  const daily = RECIPES[Math.floor(Date.now() / 86400000) % RECIPES.length]!;

  return (
    <div className="space-y-8 pb-6">
      <header className="space-y-1 lg:max-w-3xl">
        <p className="text-primary text-sm font-semibold tracking-widest uppercase lg:hidden">
          Sipwise
        </p>
        <h1 className="text-foreground font-serif text-3xl font-semibold md:text-4xl lg:text-[2.75rem] lg:leading-tight">
          Great drinks, zero fuss.
        </h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Browse collections tailored for home bartenders.
        </p>
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-base">
          <Link
            to="/drinks"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            See all drinks
          </Link>
          <Link
            to="/submit"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Suggest a drink
          </Link>
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {PILL_FILTERS.map((p) => {
          const Icon = p.icon;
          return (
            <Link key={p.category} to="/drinks" search={{ cat: p.category }}>
              <Badge
                variant="secondary"
                className="h-auto min-h-7 cursor-pointer gap-1.5 px-3 py-1.5 text-sm"
              >
                <Icon className="size-3.5 shrink-0" aria-hidden />
                {p.label}
              </Badge>
            </Link>
          );
        })}
      </div>

      <Card className="border-border bg-card/80 overflow-hidden">
        <CardContent className="grid grid-cols-1 gap-8 py-6 lg:grid-cols-2 lg:items-start lg:gap-10">
          <div className="space-y-4">
            <CardTitle className="font-serif text-lg leading-normal md:text-xl">
              Daily suggestion
            </CardTitle>
            <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg lg:aspect-[4/3] lg:max-h-[min(100%,20rem)]">
                <img src={daily.imageUrl} alt="" className="size-full object-cover" />
              </div>
              <div className="flex flex-col justify-center space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold md:text-xl">{daily.name}</h3>
                  <Badge variant="outline" className="h-auto min-h-7 px-3 py-1.5 text-sm">
                    {daily.difficulty.replace("_", " ")}
                  </Badge>
                  <Badge variant="secondary" className="h-auto min-h-7 px-3 py-1.5 text-sm">
                    {daily.prepMinutes} min
                  </Badge>
                </div>
                <Link
                  to="/drinks/$drinkId"
                  params={{ drinkId: daily.id }}
                  className="text-primary text-base font-medium underline-offset-4 hover:underline"
                >
                  View recipe
                </Link>
              </div>
            </div>
          </div>

          <div
            className="border-border flex flex-col gap-3 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
            aria-describedby="library-snapshot-summary"
          >
            <CardTitle className="font-serif text-lg leading-normal md:text-xl">
              In the library
            </CardTitle>
            <p className="text-muted-foreground text-base">
              Drink tags by style — a recipe can appear in more than one.
            </p>
            <p id="library-snapshot-summary" className="sr-only">
              Category tag counts:{" "}
              {categoryCounts.map((r) => `${r.label}, ${r.count} drinks`).join(". ")}.
            </p>
            <div aria-hidden="true" className="w-full min-w-0">
              <LibraryCategoryChart data={categoryCounts} variant="compact" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Carousel title="5-minute drinks" recipes={quickFive} />
      <Carousel title="No-alcohol favorites" recipes={zeroProof} />
      <Carousel title="3-ingredient cocktails" recipes={threeIng} />
    </div>
  );
}
