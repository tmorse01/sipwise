import { SignJWT, jwtVerify } from "jose";

import { jsonError } from "./http.ts";

export function getBearer(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice(7).trim() || null;
}

export async function signAdminJwt(): Promise<string> {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("ADMIN_JWT_SECRET must be set (min 16 chars)");
  }
  const key = new TextEncoder().encode(secret);
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key);
}

export async function verifyAdminJwt(token: string): Promise<boolean> {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret) return false;
  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key);
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function requireAdmin(req: Request): Promise<Response | null> {
  const token = getBearer(req);
  if (!token || !(await verifyAdminJwt(token))) {
    return jsonError("Unauthorized", 401);
  }
  return null;
}
