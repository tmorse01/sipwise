import type { Context } from "@netlify/functions";

import { signAdminJwt } from "../lib/auth.ts";
import { json, jsonError } from "../lib/http.ts";
import { adminLoginBodySchema } from "../lib/schemas.ts";

export default async function handler(req: Request, _context: Context): Promise<Response> {
  if (req.method !== "POST") {
    return jsonError("Method not allowed", 405);
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 8) {
    return jsonError("Server misconfigured", 500);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = adminLoginBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid input", 400);
  }

  if (parsed.data.password !== adminPassword) {
    return jsonError("Invalid password", 401);
  }

  try {
    const token = await signAdminJwt();
    return json({ token });
  } catch {
    return jsonError("Server misconfigured", 500);
  }
}
