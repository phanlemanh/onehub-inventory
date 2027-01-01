// One break at a time, made while the test loads the file and never on disk: PHA names it (pha.mjs lists them).
// A break whose text is not found exactly once stops the run, so a break that no longer breaks anything is never green.
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

import { BREAKS } from "./pha.mjs";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const chosen = process.env.PHA ? BREAKS[process.env.PHA] : undefined;
if (process.env.PHA && !chosen) throw new Error(`no break named ${process.env.PHA}`);
const isDb = chosen?.test.startsWith("tests/db/") ?? false;

export default defineConfig({
  root,
  plugins: [
    {
      name: "one-break",
      enforce: "pre",
      transform(code, id) {
        if (!chosen || !id.split("?")[0].endsWith(chosen.file)) return null;
        const found = code.split(chosen.from).length - 1;
        if (found !== 1) throw new Error(`break ${process.env.PHA}: its text stands ${found} times`);
        return code.replace(chosen.from, () => chosen.to);
      },
    },
  ],
  resolve: { alias: { "@": `${root}src` } },
  test: {
    include: ["src/**/*.test.ts", "tests/**/*.test.ts", "tests/**/*.test.tsx"],
    globalSetup: ["tests/support/temp-root.ts"],
    testTimeout: isDb ? 300_000 : 60_000,
    hookTimeout: 120_000,
    fileParallelism: false,
    // The runner keeps transformed files on disk between runs and does not know PHA: every break would read the first one's.
    experimental: { fsModuleCache: false },
    coverage: { enabled: false },
  },
});
