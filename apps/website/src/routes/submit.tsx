import { Link } from "@tanstack/react-router";
import type { DrinkCategory } from "@sipwise/recipes";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { submitRecipe } from "@/lib/submissions-api.ts";

const CATEGORY_OPTIONS: { id: DrinkCategory; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "fruity", label: "Fruity" },
  { id: "on_the_rocks", label: "On the rocks" },
  { id: "herbal", label: "Herbal" },
  { id: "strong", label: "Strong" },
  { id: "zero_proof", label: "Zero-proof" },
];

const textareaClass = cn(
  "border-input bg-background text-foreground placeholder:text-foreground/50 focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30",
  "min-h-28 w-full rounded-lg border px-2.5 py-2 text-base outline-none focus-visible:ring-3",
);

export function SubmitRoute() {
  const [drinkName, setDrinkName] = useState("");
  const [notes, setNotes] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [difficulty, setDifficulty] = useState<"" | "super_easy" | "easy" | "medium">("");
  const [categories, setCategories] = useState<DrinkCategory[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function toggleCategory(c: DrinkCategory) {
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      await submitRecipe({
        drinkName,
        notes,
        ingredientsText,
        stepsText,
        sourceUrl: sourceUrl || undefined,
        submitterEmail: submitterEmail || undefined,
        suggestedDifficulty: difficulty || undefined,
        suggestedCategories: categories.length ? categories : undefined,
        honeypot,
      });
      setMessage({ type: "ok", text: "Thanks! Your suggestion was received." });
      setDrinkName("");
      setNotes("");
      setIngredientsText("");
      setStepsText("");
      setSourceUrl("");
      setSubmitterEmail("");
      setDifficulty("");
      setCategories([]);
      setHoneypot("");
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 pb-10 md:max-w-xl">
      <header className="space-y-1">
        <h1 className="font-serif text-2xl font-semibold">Suggest a drink</h1>
        <p className="text-muted-foreground text-base">
          Share a recipe idea in plain text. We review submissions before adding them to Sipwise.
        </p>
        <Link
          to="/"
          className="text-primary text-base font-medium underline-offset-4 hover:underline"
        >
          Back home
        </Link>
      </header>

      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <input
          name="company"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="pointer-events-none fixed left-full opacity-0"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
        />

        <div className="space-y-2">
          <Label htmlFor="drinkName">Drink name</Label>
          <Input
            id="drinkName"
            value={drinkName}
            onChange={(e) => setDrinkName(e.target.value)}
            required
            maxLength={200}
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes (optional)</Label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={textareaClass}
            maxLength={5000}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ingredientsText">Ingredients (one per line or free text)</Label>
          <textarea
            id="ingredientsText"
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            className={textareaClass}
            required
            maxLength={20000}
            rows={6}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stepsText">Steps (one per line)</Label>
          <textarea
            id="stepsText"
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            className={textareaClass}
            required
            maxLength={20000}
            rows={6}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sourceUrl">Source link (optional)</Label>
          <Input
            id="sourceUrl"
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            maxLength={2000}
            placeholder="https://"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="submitterEmail">Your email (optional, for follow-up)</Label>
          <Input
            id="submitterEmail"
            type="email"
            value={submitterEmail}
            onChange={(e) => setSubmitterEmail(e.target.value)}
            maxLength={320}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Suggested difficulty (optional)</Label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            className={cn(textareaClass, "min-h-8")}
          >
            <option value="">—</option>
            <option value="super_easy">Super easy</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-base font-medium">Suggested categories (optional)</legend>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_OPTIONS.map(({ id, label }) => (
              <label key={id} className="flex items-center gap-2 text-base">
                <Checkbox
                  checked={categories.includes(id)}
                  onCheckedChange={() => toggleCategory(id)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {message ? (
          <p
            className={
              message.type === "ok"
                ? "text-base text-emerald-600 dark:text-emerald-400"
                : "text-destructive text-base"
            }
          >
            {message.text}
          </p>
        ) : null}

        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : "Submit"}
        </Button>
      </form>
    </div>
  );
}
