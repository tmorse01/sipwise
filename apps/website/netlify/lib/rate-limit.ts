type JsonStore = {
  get(key: string, options?: { type: "json" }): Promise<unknown>;
  setJSON(key: string, value: unknown): Promise<unknown>;
};

type WindowState = { count: number; windowStart: number };

/** Sliding-ish window: max actions per windowMs. Returns true if allowed. */
export async function allowRateLimit(
  store: JsonStore,
  key: string,
  max: number,
  windowMs: number,
): Promise<boolean> {
  const now = Date.now();
  const raw = await store.get(key, { type: "json" as const });
  const state = raw as WindowState | null;
  if (!state) {
    await store.setJSON(key, { count: 1, windowStart: now } satisfies WindowState);
    return true;
  }
  if (now - state.windowStart > windowMs) {
    await store.setJSON(key, { count: 1, windowStart: now } satisfies WindowState);
    return true;
  }
  if (state.count >= max) {
    return false;
  }
  await store.setJSON(key, {
    count: state.count + 1,
    windowStart: state.windowStart,
  } satisfies WindowState);
  return true;
}
