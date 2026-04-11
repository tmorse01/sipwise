import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { randomUUID } from "node:crypto";

import { json, jsonError } from "../lib/http.ts";
import { clientIp, rateLimitBlobKey } from "../lib/ip.ts";
import { allowRateLimit } from "../lib/rate-limit.ts";
import { type SubmissionRecord, submitRecipeBodySchema } from "../lib/schemas.ts";
import { SUBMISSIONS_STORE } from "../lib/stores.ts";

const RL_PREFIX = "rl:submit:";
const SUB_PREFIX = "sub/";
const MAX_SUBMIT_PER_HOUR = 8;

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

  const parsed = submitRecipeBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues.map((i) => i.message).join("; ") || "Invalid input", 400);
  }

  const data = parsed.data;
  if (data.honeypot) {
    return json({ ok: true, id: randomUUID() });
  }

  const store = getStore(SUBMISSIONS_STORE);
  const ip = clientIp(req);
  const rlKey = rateLimitBlobKey(RL_PREFIX, ip);
  if (!(await allowRateLimit(store, rlKey, MAX_SUBMIT_PER_HOUR, 60 * 60 * 1000))) {
    return jsonError("Too many submissions. Try again later.", 429);
  }

  const id = randomUUID();
  const record: SubmissionRecord = {
    id,
    createdAt: new Date().toISOString(),
    status: "pending",
    drinkName: data.drinkName.trim(),
    notes: data.notes.trim(),
    ingredientsText: data.ingredientsText.trim(),
    stepsText: data.stepsText.trim(),
    ...(data.sourceUrl ? { sourceUrl: data.sourceUrl } : {}),
    ...(data.submitterEmail ? { submitterEmail: data.submitterEmail } : {}),
    ...(data.suggestedDifficulty ? { suggestedDifficulty: data.suggestedDifficulty } : {}),
    ...(data.suggestedCategories?.length ? { suggestedCategories: data.suggestedCategories } : {}),
  };

  await store.setJSON(`${SUB_PREFIX}${id}`, record);

  return json({ ok: true, id });
}
