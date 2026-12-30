// Browser runs of this record only: the breaks (pha.pw.ts, in a copy of the tree) and the frames E11U judges (anh.pw.ts). The
// database, the dev server, the sign-in and the stand-in for Claude are those of playwright.db.config.ts. Run from the root of the
// tree: every path of that configuration starts there.
import { resolve } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;

export default defineConfig({
  ...base,
  testDir: resolve(root, "_acceptance/tra-loi-thanh-ket-qua-goi/rang"),
  testMatch: process.env["ZL6_RANG"] ?? "pha.pw.ts",
  retries: 0,
  reporter: [["list"]],
  // Playwright counts a relative folder from this file: it would write into the record, and a grading run would call it changed.
  outputDir: resolve(root, base.outputDir!),
  globalSetup: resolve(root, "tests/e2e-db/setup.ts"),
  globalTeardown: resolve(root, "tests/e2e-db/teardown.ts"),
  projects: [
    {
      name: "1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: { ...server, cwd: root },
});
