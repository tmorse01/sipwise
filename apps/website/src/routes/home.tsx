import { Link } from "@tanstack/react-router";
import { RECIPES } from "@sipwise/recipes";
import type { DrinkCategory } from "@sipwise/recipes";
import { Cherry, Flame, Leaf, Martini, Snowflake, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { DrinkCard } from "@/components/drink-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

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
      <h2 className="text-foreground px-1 text-sm font-semibold tracking-wide">{title}</h2>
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
  const quickFive = RECIPES.filter((r) => r.prepMinutes <= 5);
  const zeroProof = RECIPES.filter((r) => !r.alcohol);
  const threeIng = RECIPES.filter((r) => r.ingredientCount <= 3);
  const daily = RECIPES[Math.floor(Date.now() / 86400000) % RECIPES.length]!;

  return (
    <div className="space-y-8 pb-6">
      <header className="space-y-1 lg:max-w-3xl">
        <p className="text-primary text-xs font-semibold tracking-widest uppercase lg:hidden">
          Sipwise
        </p>
        <h1 className="text-foreground font-serif text-3xl font-semibold md:text-4xl lg:text-[2.75rem] lg:leading-tight">
          Great drinks, zero fuss.
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Browse collections tailored for home bartenders.
        </p>
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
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
              <Badge variant="secondary" className="cursor-pointer px-3 py-1.5 text-xs">
                <Icon className="size-3 shrink-0" aria-hidden />
                {p.label}
              </Badge>
            </Link>
          );
        })}
      </div>

      <Card className="border-border bg-card/80 overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="mb-1 font-serif text-lg leading-normal md:text-xl">
            Daily suggestion
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg lg:aspect-[4/3] lg:max-h-[min(100%,22rem)]">
            <img src={daily.imageUrl} alt="" className="size-full object-cover" />
          </div>
          <div className="flex flex-col justify-center space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold md:text-xl">{daily.name}</h3>
              <Badge variant="outline">{daily.difficulty.replace("_", " ")}</Badge>
              <Badge variant="secondary">{daily.prepMinutes} min</Badge>
            </div>
            <Link
              to="/drinks/$drinkId"
              params={{ drinkId: daily.id }}
              className="text-primary text-sm font-medium underline-offset-4 hover:underline"
            >
              View recipe
            </Link>
          </div>
        </CardContent>
      </Card>

      <Carousel title="5-minute drinks" recipes={quickFive} />
      <Carousel title="No-alcohol favorites" recipes={zeroProof} />
      <Carousel title="3-ingredient cocktails" recipes={threeIng} />
    </div>
  );
}
