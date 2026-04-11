import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import website from "./apps/website/vite.config.ts";

const monorepoRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  ...website,
  root: path.join(monorepoRoot, "apps/website"),
  staged: {
    "*": "vp check --fix",
  },
  run: {
    cache: true,
  },
});
