import { Link } from "@tanstack/react-router";
import type { Recipe } from "@sipwise/recipes";
import { Clock, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DrinkCardProps = {
  recipe: Recipe;
  className?: string;
};

export function DrinkCard({ recipe, className }: DrinkCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="group/drink relative z-0 h-full min-h-0 px-0.5 pt-1.5 pb-1 hover:z-20 focus-within:z-20">
      <motion.div
        className="h-full will-change-transform overflow-visible"
        whileHover={
          reduceMotion
            ? undefined
            : {
                y: -4,
                scale: 1.02,
              }
        }
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
      >
        <Link
          to="/drinks/$drinkId"
          params={{ drinkId: recipe.id }}
          className={cn(
            "block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            className,
          )}
        >
          <Card className="border-border flex h-full flex-col gap-0 overflow-visible border bg-card/95 p-0 text-card-foreground shadow-md shadow-black/25 ring-1 ring-ring/20 backdrop-blur-md transition-[border-color,box-shadow] duration-300 group-hover/drink:border-primary/50 group-hover/drink:shadow-xl group-hover/drink:shadow-black/45 group-hover/drink:ring-primary/25">
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl">
              <img
                src={recipe.imageUrl}
                alt={recipe.name}
                className="absolute inset-0 size-full object-cover"
                loading="lazy"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent"
                aria-hidden
              />
              <div className="absolute top-2 right-2 z-10">
                <span
                  className="inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-black/50 px-1.5 py-0.5 text-[0.6875rem] font-medium text-white tabular-nums leading-none backdrop-blur-md"
                  aria-label={`${recipe.rating.toFixed(1)} out of 5 stars`}
                >
                  <Star className="size-3 fill-current text-white" aria-hidden />
                  {recipe.rating.toFixed(1)}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 flex min-h-0 flex-col gap-1 p-3">
                <h3
                  className="font-serif w-full min-w-0 truncate text-left text-lg leading-snug font-semibold text-white drop-shadow-sm sm:text-xl"
                  title={recipe.name}
                >
                  {recipe.name}
                </h3>
                <div className="flex flex-wrap gap-1">
                  <span className="inline-flex items-center rounded-full border border-white/20 bg-black/35 px-1.5 py-0.5 text-[0.6875rem] font-medium leading-none text-white/95 backdrop-blur-sm">
                    {recipe.ingredientCount} ingredients
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-black/35 px-1.5 py-0.5 text-[0.6875rem] font-medium leading-none text-white/95 backdrop-blur-sm">
                    <Clock className="size-3 shrink-0 opacity-90" aria-hidden />
                    {recipe.prepMinutes} min
                  </span>
                  {!recipe.alcohol ? (
                    <span className="inline-flex items-center rounded-full border border-accent/50 bg-accent px-1.5 py-0.5 text-[0.6875rem] font-semibold leading-none text-accent-foreground shadow-sm shadow-accent/25">
                      Zero-proof
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>
    </div>
  );
}
