// Browser runs of this record only: the breaks (pha.pw.ts, in a copy of the tree) and the owner's trial with the real
// Zalo (thu-that.pw.ts). The database, the dev server and the sign-in are those of playwright.db.config.ts. Run from
// the root of the tree: every path of that configuration starts there.
import { resolve } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;

export default defineConfig({
  ...base,
  testDir: resolve(root, "_acceptance/noi-zalo-cua-san/rang"),
  testMatch: process.env["ZALO_RANG"] ?? "pha.pw.ts",
  retries: 0,
  reporter: [["list"]],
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
