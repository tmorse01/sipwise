import { useMemo, useState } from "react";
import { RECIPES } from "@sipwise/recipes";

import { DrinkCard } from "@/components/drink-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { searchRecipes } from "@/lib/recipe-domain";

export function SearchRoute() {
  const [q, setQ] = useState("");
  const results = useMemo(() => searchRecipes(RECIPES, q), [q]);

  return (
    <div className="space-y-6 pb-6">
      <header className="space-y-2 lg:max-w-2xl">
        <h1 className="text-foreground font-serif text-2xl font-semibold md:text-3xl">Search</h1>
        <p className="text-muted-foreground text-sm">
          Find drinks by ingredient, mood (“refreshing”), or occasion (“party”).
        </p>
      </header>
      <div className="max-w-full space-y-2 md:max-w-xl">
        <Label htmlFor="q" className="text-muted-foreground text-xs">
          Search
        </Label>
        <Input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try gin, lime, date night…"
          autoComplete="off"
        />
      </div>
      <Separator />
      {q.trim() === "" ? (
        <p className="text-muted-foreground text-sm">Start typing to see drinks and ideas.</p>
      ) : results.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No matches — try another ingredient or mood.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {results.map((r) => (
            <DrinkCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
