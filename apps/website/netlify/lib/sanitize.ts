/** Plain-text safe for display (no HTML). */
export function sanitizeText(s: string, maxLen: number): string {
  return s.trim().slice(0, maxLen).replaceAll("<", "").replaceAll(">", "");
}

export function tooManyUrls(s: string, maxUrls: number): boolean {
  const n = s.match(/https?:\/\//gi)?.length ?? 0;
  return n > maxUrls;
}
