import { Link, useRouterState } from "@tanstack/react-router";
import { RECIPES, type SortMode } from "@sipwise/recipes";

import { DrinkCard } from "@/components/drink-card";
import { Label } from "@/components/ui/label";
import { filterByCategory, sortRecipes } from "@/lib/recipe-domain";
import { cn } from "@/lib/utils";

const SORTS: { id: SortMode; label: string }[] = [
  { id: "popular", label: "Popular" },
  { id: "easiest", label: "Easiest" },
  { id: "new", label: "New" },
  { id: "zero_proof", label: "Zero-proof" },
  { id: "seasonal", label: "Seasonal" },
];

export function DrinksListRoute() {
  const search = useRouterState({ select: (s) => s.location.search });
  const params = new URLSearchParams(search);
  const cat = params.get("cat") ?? undefined;
  const sortParam = params.get("sort");
  const sort = (SORTS.some((s) => s.id === sortParam) ? sortParam : "popular") as SortMode;

  const filtered = filterByCategory(RECIPES, cat);
  const sorted = sortRecipes(filtered, sort);

  return (
    <div className="space-y-6 pb-6">
      <header className="space-y-2 lg:max-w-2xl">
        <h1 className="text-foreground font-serif text-2xl font-semibold md:text-3xl">
          All drinks
        </h1>
        <p className="text-muted-foreground text-sm">
          {cat ? `Filtered: ${cat.replace("_", " ")}` : "Every recipe in your pocket bar book."}
        </p>
        {cat ? (
          <Link
            to="/drinks"
            className="text-primary text-sm font-medium underline-offset-4 hover:underline"
          >
            Clear filter
          </Link>
        ) : null}
      </header>

      <div className="space-y-2">
        <Label className="text-muted-foreground text-xs">Sort</Label>
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <Link
              key={s.id}
              to="/drinks"
              search={{ cat, sort: s.id } as Record<string, string | undefined>}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                sort === s.id
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:bg-muted/60",
              )}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-muted-foreground text-sm">No drinks match this filter yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {sorted.map((r) => (
            <DrinkCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
