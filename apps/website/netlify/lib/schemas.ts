import type { DrinkCategory } from "@sipwise/recipes";

const DRINK_CATEGORIES = new Set<DrinkCategory>([
  "classic",
  "fruity",
  "on_the_rocks",
  "herbal",
  "strong",
  "zero_proof",
]);

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function str(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

function emptyToUndef(v: unknown): unknown {
  return v === "" || v === null || v === undefined ? undefined : v;
}

function isHttpUrl(s: string, maxLen: number): boolean {
  if (s.length > maxLen) return false;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmail(s: string, maxLen: number): boolean {
  return s.length <= maxLen && EMAIL_RE.test(s);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type ParseOk<T> = { ok: true; data: T };
export type ParseErr = { ok: false; error: string };
export type ParseResult<T> = ParseOk<T> | ParseErr;

export type SubmitRecipeParsed = {
  drinkName: string;
  notes: string;
  ingredientsText: string;
  stepsText: string;
  sourceUrl?: string;
  submitterEmail?: string;
  suggestedDifficulty?: "super_easy" | "easy" | "medium";
  suggestedCategories?: DrinkCategory[];
  honeypot: string;
};

export function parseSubmitRecipeBody(body: unknown): ParseResult<SubmitRecipeParsed> {
  if (!isRecord(body)) return { ok: false, error: "Invalid input" };

  const drinkName = str(body.drinkName)?.trim();
  if (!drinkName || drinkName.length > 200) {
    return { ok: false, error: "Invalid drinkName" };
  }

  let notes = str(body.notes) ?? "";
  if (notes.length > 5000) return { ok: false, error: "Invalid notes" };

  const ingredientsText = str(body.ingredientsText)?.trim();
  if (!ingredientsText || ingredientsText.length > 20000) {
    return { ok: false, error: "Invalid ingredientsText" };
  }

  const stepsText = str(body.stepsText)?.trim();
  if (!stepsText || stepsText.length > 20000) {
    return { ok: false, error: "Invalid stepsText" };
  }

  const sourceRaw = emptyToUndef(body.sourceUrl);
  let sourceUrl: string | undefined;
  if (sourceRaw !== undefined) {
    const s = str(sourceRaw)?.trim();
    if (!s || !isHttpUrl(s, 2000)) return { ok: false, error: "Invalid sourceUrl" };
    sourceUrl = s;
  }

  const emailRaw = emptyToUndef(body.submitterEmail);
  let submitterEmail: string | undefined;
  if (emailRaw !== undefined) {
    const s = str(emailRaw)?.trim();
    if (!s || !isEmail(s, 320)) return { ok: false, error: "Invalid submitterEmail" };
    submitterEmail = s;
  }

  let suggestedDifficulty: "super_easy" | "easy" | "medium" | undefined;
  const diff = body.suggestedDifficulty;
  if (diff !== undefined && diff !== null) {
    if (diff !== "super_easy" && diff !== "easy" && diff !== "medium") {
      return { ok: false, error: "Invalid suggestedDifficulty" };
    }
    suggestedDifficulty = diff;
  }

  let suggestedCategories: DrinkCategory[] | undefined;
  const cats = body.suggestedCategories;
  if (cats !== undefined && cats !== null) {
    if (!Array.isArray(cats) || cats.length > 6) {
      return { ok: false, error: "Invalid suggestedCategories" };
    }
    const out: DrinkCategory[] = [];
    for (const c of cats) {
      if (typeof c !== "string" || !DRINK_CATEGORIES.has(c as DrinkCategory)) {
        return { ok: false, error: "Invalid suggestedCategories" };
      }
      out.push(c as DrinkCategory);
    }
    suggestedCategories = out;
  }

  let honeypot = str(body.honeypot) ?? "";
  if (honeypot.length > 100) return { ok: false, error: "Invalid honeypot" };

  return {
    ok: true,
    data: {
      drinkName,
      notes,
      ingredientsText,
      stepsText,
      ...(sourceUrl ? { sourceUrl } : {}),
      ...(submitterEmail ? { submitterEmail } : {}),
      ...(suggestedDifficulty ? { suggestedDifficulty } : {}),
      ...(suggestedCategories?.length ? { suggestedCategories } : {}),
      honeypot,
    },
  };
}

export function parseAdminLoginBody(body: unknown): ParseResult<{ password: string }> {
  if (!isRecord(body)) return { ok: false, error: "Invalid input" };
  const password = str(body.password);
  if (!password || password.length > 500) return { ok: false, error: "Invalid input" };
  return { ok: true, data: { password } };
}

export function parseAdminDeleteBody(body: unknown): ParseResult<{ id: string }> {
  if (!isRecord(body)) return { ok: false, error: "Invalid input" };
  const id = str(body.id)?.trim();
  if (!id || !UUID_RE.test(id)) return { ok: false, error: "Invalid input" };
  return { ok: true, data: { id } };
}

export type PostCommentParsed = {
  recipeId: string;
  displayName?: string;
  body: string;
  honeypot: string;
};

export function parsePostCommentBody(body: unknown): ParseResult<PostCommentParsed> {
  if (!isRecord(body)) return { ok: false, error: "Invalid input" };

  const recipeId = str(body.recipeId)?.trim();
  if (!recipeId || recipeId.length > 120) {
    return { ok: false, error: "Invalid recipeId" };
  }

  const displayNameRaw = body.displayName;
  let displayName: string | undefined;
  if (displayNameRaw !== undefined && displayNameRaw !== null) {
    const s = str(displayNameRaw);
    if (s === undefined || s.length > 80) return { ok: false, error: "Invalid displayName" };
    displayName = s;
  }

  const text = str(body.body)?.trim();
  if (!text || text.length > 2000) return { ok: false, error: "Invalid body" };

  let honeypot = str(body.honeypot) ?? "";
  if (honeypot.length > 100) return { ok: false, error: "Invalid honeypot" };

  return {
    ok: true,
    data: {
      recipeId,
      ...(displayName !== undefined ? { displayName } : {}),
      body: text,
      honeypot,
    },
  };
}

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
  suggestedCategories?: DrinkCategory[];
};

export type CommentItem = {
  id: string;
  createdAt: string;
  displayName: string | null;
  body: string;
};

export type CommentsFile = { comments: CommentItem[] };
