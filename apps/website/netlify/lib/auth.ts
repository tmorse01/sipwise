import { createHmac, timingSafeEqual } from "node:crypto";

import { jsonError } from "./http.ts";

export function getBearer(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice(7).trim() || null;
}

function b64urlJson(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
}

function b64urlDecodeJson<T>(segment: string): T | null {
  try {
    return JSON.parse(Buffer.from(segment, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function hs256(secret: string, signingInput: string): Buffer {
  return createHmac("sha256", secret).update(signingInput).digest();
}

export async function signAdminJwt(): Promise<string> {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("ADMIN_JWT_SECRET must be set (min 16 chars)");
  }
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const payload = { role: "admin", iat: now, exp: now + 8 * 3600 };
  const encHeader = b64urlJson(header);
  const encPayload = b64urlJson(payload);
  const signingInput = `${encHeader}.${encPayload}`;
  const sig = hs256(secret, signingInput).toString("base64url");
  return `${signingInput}.${sig}`;
}

export async function verifyAdminJwt(token: string): Promise<boolean> {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [encHeader, encPayload, encSig] = parts;
  if (!encHeader || !encPayload || !encSig) return false;

  const signingInput = `${encHeader}.${encPayload}`;
  const expected = hs256(secret, signingInput);
  let sig: Buffer;
  try {
    sig = Buffer.from(encSig, "base64url");
  } catch {
    return false;
  }
  if (sig.length !== expected.length || !timingSafeEqual(sig, expected)) {
    return false;
  }

  const header = b64urlDecodeJson<{ alg?: string }>(encHeader);
  if (!header || header.alg !== "HS256") return false;

  const payload = b64urlDecodeJson<{ role?: unknown; exp?: unknown }>(encPayload);
  if (!payload || payload.role !== "admin") return false;
  if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }
  return true;
}

export async function requireAdmin(req: Request): Promise<Response | null> {
  const token = getBearer(req);
  if (!token || !(await verifyAdminJwt(token))) {
    return jsonError("Unauthorized", 401);
  }
  return null;
}
