import { createHash } from "node:crypto";

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0]?.trim() ?? "unknown";
  }
  return "unknown";
}

export function rateLimitBlobKey(prefix: string, ip: string): string {
  const h = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  return `${prefix}${h}`;
}
