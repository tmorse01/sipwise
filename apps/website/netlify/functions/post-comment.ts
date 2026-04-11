import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { getRecipeById } from "@sipwise/recipes";
import { randomUUID } from "node:crypto";

import { json, jsonError } from "../lib/http.ts";
import { clientIp, rateLimitBlobKey } from "../lib/ip.ts";
import { allowRateLimit } from "../lib/rate-limit.ts";
import type { CommentItem, CommentsFile } from "../lib/schemas.ts";
import { postCommentBodySchema } from "../lib/schemas.ts";
import { sanitizeText, tooManyUrls } from "../lib/sanitize.ts";
import { COMMENTS_STORE } from "../lib/stores.ts";

const RL_PREFIX = "rl:comment:";
const COMMENT_PREFIX = "comments/";
const MAX_COMMENTS_PER_HOUR = 24;

function commentKey(recipeId: string): string {
  return `${COMMENT_PREFIX}${recipeId}`;
}

async function appendComment(
  store: ReturnType<typeof getStore>,
  recipeId: string,
  item: CommentItem,
): Promise<void> {
  const key = commentKey(recipeId);
  for (let attempt = 0; attempt < 3; attempt++) {
    const entry = await store.getWithMetadata(key, { type: "json" as const });
    if (entry === null) {
      const initial: CommentsFile = { comments: [item] };
      const { modified } = await store.setJSON(key, initial, {
        onlyIfNew: true,
      });
      if (modified) return;
      continue;
    }

    const file: CommentsFile = {
      comments: [...((entry.data as CommentsFile | null)?.comments ?? []), item],
    };
    const { modified } = await store.setJSON(key, file, { onlyIfMatch: entry.etag });
    if (modified) return;
  }
  throw new Error("Could not save comment");
}

export default async function handler(req: Request, _context: Context): Promise<Response> {
  if (req.method !== "POST") {
    return jsonError("Method not allowed", 405);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = postCommentBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues.map((i) => i.message).join("; ") || "Invalid input", 400);
  }

  const data = parsed.data;
  if (data.honeypot) {
    return json({ ok: true });
  }

  const recipeId = data.recipeId.trim();
  if (!/^[a-z0-9-]{1,120}$/.test(recipeId)) {
    return jsonError("Invalid recipeId", 400);
  }

  if (!getRecipeById(recipeId)) {
    return jsonError("Not found", 404);
  }

  if (tooManyUrls(data.body, 3)) {
    return jsonError("Too many links in comment", 400);
  }

  const bodyText = sanitizeText(data.body, 2000);
  if (!bodyText) {
    return jsonError("Comment is empty", 400);
  }

  const store = getStore(COMMENTS_STORE);
  const ip = clientIp(req);
  const rlKey = rateLimitBlobKey(RL_PREFIX, ip);
  if (!(await allowRateLimit(store, rlKey, MAX_COMMENTS_PER_HOUR, 60 * 60 * 1000))) {
    return jsonError("Too many comments. Try again later.", 429);
  }

  const nameRaw = data.displayName?.trim();
  const displayName = nameRaw ? sanitizeText(nameRaw, 80) || null : null;

  const item: CommentItem = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    displayName,
    body: bodyText,
  };

  try {
    await appendComment(store, recipeId, item);
  } catch {
    return jsonError("Could not save comment", 500);
  }

  return json({ ok: true, comment: item });
}
