import { z } from "zod";

const drinkCategory = z.enum([
  "classic",
  "fruity",
  "on_the_rocks",
  "herbal",
  "strong",
  "zero_proof",
]);

const emptyToUndef = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : v);

export const submitRecipeBodySchema = z.object({
  drinkName: z.string().min(1).max(200),
  notes: z.string().max(5000).optional().default(""),
  ingredientsText: z.string().min(1).max(20000),
  stepsText: z.string().min(1).max(20000),
  sourceUrl: z.preprocess(emptyToUndef, z.string().url().max(2000).optional()),
  submitterEmail: z.preprocess(emptyToUndef, z.string().email().max(320).optional()),
  suggestedDifficulty: z.enum(["super_easy", "easy", "medium"]).optional(),
  suggestedCategories: z.array(drinkCategory).max(6).optional(),
  honeypot: z.string().max(100).optional().default(""),
});

export const adminLoginBodySchema = z.object({
  password: z.string().min(1).max(500),
});

export const adminDeleteBodySchema = z.object({
  id: z.string().uuid(),
});

export const postCommentBodySchema = z.object({
  recipeId: z.string().min(1).max(120),
  displayName: z.string().max(80).optional(),
  body: z.string().min(1).max(2000),
  honeypot: z.string().max(100).optional().default(""),
});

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
  suggestedCategories?: Array<z.infer<typeof drinkCategory>>;
};

export type CommentItem = {
  id: string;
  createdAt: string;
  displayName: string | null;
  body: string;
};

export type CommentsFile = { comments: CommentItem[] };
