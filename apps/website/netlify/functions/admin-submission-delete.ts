import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";

import { requireAdmin } from "../lib/auth.ts";
import { json, jsonError } from "../lib/http.ts";
import { adminDeleteBodySchema } from "../lib/schemas.ts";
import { SUBMISSIONS_STORE } from "../lib/stores.ts";

const SUB_PREFIX = "sub/";

export default async function handler(req: Request, _context: Context): Promise<Response> {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  if (req.method !== "POST" && req.method !== "DELETE") {
    return jsonError("Method not allowed", 405);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = adminDeleteBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid input", 400);
  }

  const store = getStore(SUBMISSIONS_STORE);
  const key = `${SUB_PREFIX}${parsed.data.id}`;
  const exists = await store.get(key);
  if (exists === null) {
    return jsonError("Not found", 404);
  }

  await store.delete(key);
  return json({ ok: true });
}
