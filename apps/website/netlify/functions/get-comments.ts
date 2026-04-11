import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { isValidRecipeId } from "../lib/recipe-ids.ts";

import { json, jsonError } from "../lib/http.ts";
import type { CommentsFile } from "../lib/schemas.ts";
import { COMMENTS_STORE } from "../lib/stores.ts";

const COMMENT_PREFIX = "comments/";

function commentKey(recipeId: string): string {
  return `${COMMENT_PREFIX}${recipeId}`;
}

export default async function handler(req: Request, _context: Context): Promise<Response> {
  if (req.method !== "GET") {
    return jsonError("Method not allowed", 405);
  }

  const url = new URL(req.url);
  const recipeId = url.searchParams.get("recipeId")?.trim() ?? "";
  if (!recipeId || !/^[a-z0-9-]{1,120}$/.test(recipeId)) {
    return jsonError("Invalid recipeId", 400);
  }

  if (!isValidRecipeId(recipeId)) {
    return jsonError("Not found", 404);
  }

  const store = getStore(COMMENTS_STORE);
  const raw = await store.get(commentKey(recipeId), { type: "json" as const });
  const file = (raw as CommentsFile | null) ?? { comments: [] };
  const sorted = [...file.comments].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
  );

  return json({ comments: sorted });
}
