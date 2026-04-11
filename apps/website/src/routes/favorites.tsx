import { Link } from "@tanstack/react-router";
import { getRecipeById, RECIPES } from "@sipwise/recipes";
import { Plus } from "lucide-react";
import { useState } from "react";

import { DrinkCard } from "@/components/drink-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useSipwiseStorage } from "@/lib/sipwise-storage";

export function FavoritesRoute() {
  const { state, addCollection, removeCollection, toggleFavorite } = useSipwiseStorage();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);

  const favoriteRecipes = state.favorites
    .map((id) => getRecipeById(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const createCollection = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addCollection(trimmed);
    setName("");
    setOpen(false);
  };

  return (
    <div className="space-y-8 pb-6">
      <header className="space-y-2 lg:max-w-2xl">
        <h1 className="text-foreground font-serif text-2xl font-semibold md:text-3xl">Favorites</h1>
        <p className="text-muted-foreground text-base">
          Heart drinks from a recipe page — they land here.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Saved drinks</h2>
        {favoriteRecipes.length === 0 ? (
          <p className="text-muted-foreground text-base">
            No favorites yet. Open a{" "}
            <Link to="/drinks" className="text-primary underline-offset-4 hover:underline">
              recipe
            </Link>{" "}
            and tap Favorite.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {favoriteRecipes.map((r) => (
              <div key={r.id} className="space-y-2">
                <DrinkCard recipe={r} />
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-sm"
                  onClick={() => toggleFavorite(r.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Collections</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">New collection</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create collection</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 py-2">
                <Label htmlFor="col-name">Name</Label>
                <Input
                  id="col-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Summer patio, Zero-proof…"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), createCollection())}
                />
              </div>
              <DialogFooter>
                <Button type="button" onClick={createCollection}>
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {state.collections.length === 0 ? (
          <p className="text-muted-foreground text-base">
            Create a collection, then add drinks from recipe pages (coming soon) or use favorites as
            your queue.
          </p>
        ) : (
          <div className="space-y-3">
            {state.collections.map((c) => (
              <Card key={c.id} className="border-border bg-card/80">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-semibold">{c.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => removeCollection(c.id)}
                  >
                    Delete
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  {c.recipeIds.length === 0 ? (
                    <p className="text-card-foreground/70 text-sm">
                      Empty — favorite drinks to build this list.
                    </p>
                  ) : (
                    <ul className="space-y-1 text-base">
                      {c.recipeIds.map((id) => {
                        const r = getRecipeById(id);
                        if (!r) return null;
                        return (
                          <li key={id}>
                            <Link
                              to="/drinks/$drinkId"
                              params={{ drinkId: id }}
                              className="text-primary underline-offset-4 hover:underline"
                            >
                              {r.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <CollectionQuickAdd collectionId={c.id} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function CollectionQuickAdd({ collectionId }: { collectionId: string }) {
  const { toggleRecipeInCollection } = useSipwiseStorage();
  return (
    <div className="space-y-2 pt-2">
      <p className="text-card-foreground/70 text-sm">Quick add from catalog</p>
      <div className="flex flex-wrap gap-2">
        {RECIPES.slice(0, 6).map((r) => (
          <Button
            key={r.id}
            variant="outline"
            size="sm"
            className="text-sm"
            onClick={() => toggleRecipeInCollection(collectionId, r.id)}
          >
            <Plus className="size-3 shrink-0" aria-hidden />
            {r.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
