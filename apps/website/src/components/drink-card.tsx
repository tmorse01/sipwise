import { Link } from "@tanstack/react-router";
import type { Recipe } from "@sipwise/recipes";
import { Clock, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DrinkCardProps = {
  recipe: Recipe;
  className?: string;
};

export function DrinkCard({ recipe, className }: DrinkCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="h-full"
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <Link
        to="/drinks/$drinkId"
        params={{ drinkId: recipe.id }}
        className={cn("block h-full", className)}
      >
        <Card className="border-border bg-card text-card-foreground flex h-full flex-col hover:border-primary/40 overflow-hidden transition-colors">
          <div className="bg-muted relative aspect-[4/3] w-full shrink-0 overflow-hidden">
            <img src={recipe.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
          </div>
          <CardContent className="flex min-h-0 flex-1 flex-col gap-2 p-3">
            <div className="flex shrink-0 items-start justify-between gap-2">
              <h3 className="line-clamp-2 text-left text-sm leading-tight font-semibold">
                {recipe.name}
              </h3>
              <span className="text-card-foreground/65 flex shrink-0 items-center gap-0.5 text-xs">
                <Star className="size-3.5 fill-current" aria-hidden />
                {recipe.rating.toFixed(1)}
              </span>
            </div>
            <div className="mt-auto flex shrink-0 flex-wrap gap-1">
              <Badge variant="secondary" className="text-[0.65rem]">
                {recipe.ingredientCount} ingredients
              </Badge>
              <Badge variant="outline" className="text-[0.65rem]">
                <Clock className="mr-1 size-3" aria-hidden />
                {recipe.prepMinutes} min
              </Badge>
              {!recipe.alcohol ? (
                <Badge className="bg-accent text-accent-foreground text-[0.65rem]">
                  Zero-proof
                </Badge>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
