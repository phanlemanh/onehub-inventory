// Browser runs of this record only: the pictures of E6 (hinh.pw.ts), the frames E10U judges (anh.pw.ts) and the owner's
// trial with the real Zalo (thu-that.pw.ts). The database, the dev server and the sign-in are those of
// playwright.db.config.ts. Run from the root of the tree: every path of that configuration starts there.
import { resolve } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const files = process.env["ZALO_RANG"] ?? "anh.pw.ts";
// The owner's trial opens a real window: with the browser's own bars it must fit a laptop's screen.
const height = files === "thu-that.pw.ts" ? 700 : 900;
// Dot for dot, the same page has to be drawn in the same way. Chrome draws again only what changed and keeps the rest: where
// the two meet, the corners of a button come out one shade off or not, by chance. `main` was red against itself one time in
// three (2026-12-26). With the whole drawn at once, 12 of 12 are one picture, on `main` and here.
const whole = files === "hinh.pw.ts" ? { launchOptions: { args: ["--disable-partial-raster"] } } : {};
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;

export default defineConfig({
  ...base,
  testDir: resolve(root, "_acceptance/so-co-zalo-va-ket-ban/rang"),
  testMatch: files,
  // A path of the base starts at the file that holds it: from here it would fall into the record.
  outputDir: resolve(root, base.outputDir!),
  retries: 0,
  reporter: [["list"]],
  // hinh.mjs has the tree of the first commit and today's write to and read from one folder.
  snapshotPathTemplate: `${process.env["HINH_DIR"] ?? resolve(root, ".acceptance-runs/hinh")}/{arg}{ext}`,
  globalSetup: resolve(root, "tests/e2e-db/setup.ts"),
  globalTeardown: resolve(root, "tests/e2e-db/teardown.ts"),
  projects: [
    {
      name: "1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height }, ...whole },
    },
  ],
  webServer: { ...server, cwd: root },
});
