import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";

import { requireAdmin } from "../lib/auth.ts";
import { json, jsonError } from "../lib/http.ts";
import type { SubmissionRecord } from "../lib/schemas.ts";
import { SUBMISSIONS_STORE } from "../lib/stores.ts";

const SUB_PREFIX = "sub/";

async function loadSubmission(
  store: ReturnType<typeof getStore>,
  id: string,
): Promise<SubmissionRecord | null> {
  const row = await store.get(`${SUB_PREFIX}${id}`, { type: "json" as const });
  if (!row) return null;
  return row as SubmissionRecord;
}

export default async function handler(req: Request, _context: Context): Promise<Response> {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  if (req.method !== "GET") {
    return jsonError("Method not allowed", 405);
  }

  const store = getStore(SUBMISSIONS_STORE);
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (id) {
    const row = await loadSubmission(store, id);
    if (!row) return jsonError("Not found", 404);
    return json(row);
  }

  const { blobs } = await store.list({ prefix: SUB_PREFIX });
  const records: SubmissionRecord[] = [];
  for (const { key } of blobs) {
    const suffix = key.slice(SUB_PREFIX.length);
    if (!suffix || suffix.includes("/")) continue;
    const row = await loadSubmission(store, suffix);
    if (row) records.push(row);
  }

  records.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return json({ submissions: records });
}
