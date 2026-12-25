// Browser runs of this record only: the breaks (pha.pw.ts, in a copy of the tree), the frames E10U judges (anh.pw.ts) and
// the owner's trial with the real Zalo (thu-that.pw.ts). The database, the dev server and the sign-in are those of
// playwright.db.config.ts. Run from the root of the tree: every path of that configuration starts there.
import { resolve } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const files = process.env["ZALO_RANG"] ?? "pha.pw.ts";
// The owner's trial opens a real window: with the browser's own bars it must fit a laptop's screen, or the box to write in
// lies under its edge.
const height = files === "thu-that.pw.ts" ? 700 : 900;
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;

export default defineConfig({
  ...base,
  testDir: resolve(root, "_acceptance/hop-thu-doc-va-tra-loi/rang"),
  testMatch: files,
  // A relative folder would start at this file's: the results of a run belong beside those of every other run.
  outputDir: resolve(root, base.outputDir!),
  retries: 0,
  reporter: [["list"]],
  globalSetup: resolve(root, "tests/e2e-db/setup.ts"),
  globalTeardown: resolve(root, "tests/e2e-db/teardown.ts"),
  projects: [
    {
      name: "1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height } },
    },
  ],
  webServer: { ...server, cwd: root },
});
