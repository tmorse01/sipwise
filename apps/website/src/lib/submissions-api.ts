import { NETLIFY_FUNCTIONS } from "./api-base.ts";

export type SubmissionRecord = {
  id: string;
  createdAt: string;
  status: "pending" | "archived";
  drinkName: string;
  notes: string;
  ingredientsText: string;
  stepsText: string;
  sourceUrl?: string;
  submitterEmail?: string;
  suggestedDifficulty?: "super_easy" | "easy" | "medium";
  suggestedCategories?: string[];
};

export type SubmitRecipeInput = {
  drinkName: string;
  notes?: string;
  ingredientsText: string;
  stepsText: string;
  sourceUrl?: string;
  submitterEmail?: string;
  suggestedDifficulty?: "super_easy" | "easy" | "medium";
  suggestedCategories?: string[];
  honeypot?: string;
};

async function parseJson<T>(res: Response): Promise<T> {
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    if (!res.ok) throw new Error(res.statusText);
    throw new Error("Invalid response");
  }
  if (!res.ok) {
    const err = data as { error?: string };
    throw new Error(typeof err.error === "string" ? err.error : res.statusText);
  }
  return data as T;
}

export async function submitRecipe(body: SubmitRecipeInput): Promise<{ id: string }> {
  const res = await fetch(`${NETLIFY_FUNCTIONS}/submit-recipe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson(res);
}

export async function adminLogin(password: string): Promise<{ token: string }> {
  const res = await fetch(`${NETLIFY_FUNCTIONS}/admin-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return parseJson(res);
}

export async function listSubmissions(token: string): Promise<{ submissions: SubmissionRecord[] }> {
  const res = await fetch(`${NETLIFY_FUNCTIONS}/admin-submissions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson(res);
}

export async function deleteSubmission(token: string, id: string): Promise<void> {
  const res = await fetch(`${NETLIFY_FUNCTIONS}/admin-submission-delete`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id }),
  });
  await parseJson(res);
}

/** Clipboard-friendly: JSON + TS skeleton for recipes-data. */
export function formatSubmissionForRepo(s: SubmissionRecord): string {
  const jsonBlock = JSON.stringify(s, null, 2);
  const skeleton = `// Paste into packages/recipes/src/recipes-data.ts (adapt to Recipe shape / run through schema).
// Suggested id slug: "${s.drinkName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}"
{
  "id": "<generate-kebab-id>",
  "name": ${JSON.stringify(s.drinkName)},
  "imageUrl": "/recipes/<slug>.webp",
  "prepMinutes": 0,
  "servings": 1,
  "difficulty": ${JSON.stringify(s.suggestedDifficulty ?? "easy")},
  "categories": ${JSON.stringify(s.suggestedCategories?.length ? s.suggestedCategories : ["classic"])},
  "flavorProfiles": ["sweet"],
  "ingredients": [],
  "steps": ${JSON.stringify(
    s.stepsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  )},
  "tools": [],
  "flavorNotes": "",
  "rating": 4.0,
  "alcohol": true,
  "moods": [],
  "occasions": [],
  "barIngredientIds": [],
  "ingredientCount": 0,
  "newness": 0
}`;
  return `${jsonBlock}\n\n--- copy below as starting point ---\n\n${skeleton}`;
}
