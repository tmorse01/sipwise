import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { getRecipeById } from "@sipwise/recipes";
import { Heart, Star, Timer, Users } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { DrinkComments } from "@/components/drink-comments";
import { formatAmount, scaleFactor, scaleIngredientValue } from "@/lib/recipe-domain";
import { useSipwiseStorage } from "@/lib/sipwise-storage";

export function DrinkDetailRoute() {
  const { drinkId } = useParams({ strict: false }) as { drinkId: string };
  const recipe = useMemo(() => getRecipeById(drinkId), [drinkId]);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { state, toggleFavorite } = useSipwiseStorage();

  const [useMetric, setUseMetric] = useState(false);
  const [servings, setServings] = useState(1);

  useEffect(() => {
    const r = getRecipeById(drinkId);
    if (r) {
      setServings(r.servings);
      setUseMetric(false);
    }
  }, [drinkId]);

  if (!recipe) {
    return (
      <div className="space-y-4 py-8">
        <p className="text-muted-foreground text-base">Recipe not found.</p>
        <Button variant="outline" onClick={() => void navigate({ to: "/drinks" })}>
          Back to drinks
        </Button>
      </div>
    );
  }

  const factor = scaleFactor(recipe, servings);
  const fav = state.favorites.includes(recipe.id);
  const detailBadgeClass =
    "h-auto min-h-7 gap-1.5 px-3 py-1.5 text-sm font-medium [&>svg]:size-3.5";

  return (
    <div className="space-y-6 pb-28 lg:pb-10">
      <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <motion.div
          className="-mx-4 lg:sticky lg:top-6 lg:mx-0 lg:self-start"
          initial={reduceMotion ? undefined : { opacity: 0.92, y: 6 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="relative aspect-[4/3] w-full max-w-full overflow-hidden lg:mx-auto lg:aspect-[4/3] lg:max-w-md lg:min-h-0 lg:rounded-xl xl:max-w-lg">
            <img src={recipe.imageUrl} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent lg:from-background/50" />
            <div className="absolute bottom-3 left-4 right-4 space-y-2 lg:bottom-4 lg:left-5 lg:right-5">
              <h1 className="font-serif text-2xl font-semibold text-balance lg:text-3xl">
                {recipe.name}
              </h1>
              <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-sm lg:text-base">
                <span className="flex items-center gap-1">
                  <Star className="text-primary size-4 fill-current" aria-hidden />
                  {recipe.rating.toFixed(1)}
                </span>
                <span className="flex items-center gap-1">
                  <Timer className="size-4" aria-hidden />
                  {recipe.prepMinutes} min
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-4" aria-hidden />
                  Makes {recipe.servings} drink{recipe.servings === 1 ? "" : "s"}
                </span>
                <Badge variant="secondary" className={detailBadgeClass}>
                  {recipe.difficulty.replace("_", " ")}
                </Badge>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="min-w-0 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Button
              variant={fav ? "default" : "outline"}
              size="sm"
              onClick={() => toggleFavorite(recipe.id)}
            >
              <Heart className={fav ? "mr-2 size-4 fill-current" : "mr-2 size-4"} aria-hidden />
              {fav ? "Saved" : "Favorite"}
            </Button>
            <Link
              to="/drinks"
              className="text-muted-foreground text-base underline-offset-4 hover:underline"
            >
              All drinks
            </Link>
          </div>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Ingredients</h2>
              <div className="flex items-center gap-2">
                <Label htmlFor="units" className="text-muted-foreground">
                  Metric
                </Label>
                <Switch id="units" checked={useMetric} onCheckedChange={setUseMetric} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <Label className="text-muted-foreground">Servings</Label>
                <span className="text-base font-medium tabular-nums">{servings}</span>
              </div>
              <Slider
                value={[servings]}
                onValueChange={(v) => setServings(v[0] ?? recipe.servings)}
                min={1}
                max={12}
                step={1}
              />
            </div>
            <ul className="space-y-3">
              {recipe.ingredients.map((line) => {
                const scaled = scaleIngredientValue(line, useMetric, factor);
                const amt = useMetric ? line.amountMetric : line.amountUs;
                return (
                  <li key={line.id} className="flex gap-3 text-base sm:text-lg">
                    <span className="text-foreground shrink-0 font-semibold tabular-nums">
                      {formatAmount(amt, scaled)}
                    </span>
                    <span className={line.optional ? "text-muted-foreground italic" : ""}>
                      {line.name}
                      {line.optional ? " (optional)" : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <Separator />

      <section className="space-y-4 lg:max-w-3xl">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Steps</h2>
        <ol className="list-none space-y-4 p-0 text-base sm:text-lg">
          {recipe.steps.map((step, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-3 leading-relaxed">
                <Checkbox className="mt-1 size-5 shrink-0 sm:mt-1.5" />
                <span className="w-6 shrink-0 pt-0.5 font-semibold tabular-nums sm:w-7">
                  {i + 1}.
                </span>
                <span>{step}</span>
              </label>
            </li>
          ))}
        </ol>
      </section>

      <Separator />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <section className="space-y-2">
          <h3 className="text-base font-semibold">Tools</h3>
          <div className="flex flex-wrap gap-2.5">
            {recipe.tools.map((t) => (
              <Badge key={t} variant="outline" className={detailBadgeClass}>
                {t}
              </Badge>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-semibold">Flavor notes</h3>
          <p className="text-muted-foreground text-base">{recipe.flavorNotes}</p>
          <div className="flex flex-wrap gap-2">
            {recipe.flavorProfiles.map((f) => (
              <Badge key={f} variant="secondary" className={detailBadgeClass}>
                {f}
              </Badge>
            ))}
          </div>
        </section>

        {recipe.substitutions ? (
          <section className="space-y-2 lg:col-span-2">
            <h3 className="text-base font-semibold">Substitutions</h3>
            <p className="text-muted-foreground text-base">{recipe.substitutions}</p>
          </section>
        ) : null}

        {recipe.pairings ? (
          <section className="space-y-2 lg:col-span-2">
            <h3 className="text-base font-semibold">Try it with</h3>
            <p className="text-muted-foreground text-base">{recipe.pairings}</p>
          </section>
        ) : null}
      </div>

      <DrinkComments recipeId={recipe.id} />
    </div>
  );
}
