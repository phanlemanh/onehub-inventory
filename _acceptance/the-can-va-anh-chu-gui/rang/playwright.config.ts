// Browser runs of this record: the scenes (tests/e2e-db/the-can-anh-*.spec.ts), the breaks (pha.pw.ts, in a copy of the tree) and the
// frames E9U judges (anh.pw.ts), the picture pairs of the screen proof (anh-mau.pw.ts) and the trial of the owner (thu-that.pw.ts).
// ZALO_RANG names the file. The database, the dev server and the sign-in are those of
// playwright.db.config.ts; what is added is the way of the product to the photos of the stand-in for Zalo
// (tests/support/pictures-from-fake-zalo.mjs), with no switch in the product for it. Run from the root of the tree: every path
// of that configuration starts there.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;
const file = process.env["ZALO_RANG"] ?? "";
if (!/^(pha|anh|anh-mau|thu-that)\.pw\.ts$|^the-can-anh-[a-z-]+\.spec\.ts$/.test(file))
  throw new Error(
    "ZALO_RANG names the file to run: pha.pw.ts, anh.pw.ts, anh-mau.pw.ts, thu-that.pw.ts or the-can-anh-<name>.spec.ts",
  );

// The trial with the real Zalo asks the real hosts, as the product does, and writes no log: an address could be in one.
const real = file === "thu-that.pw.ts" && !process.env["ZALO_DIEN_LAI"];
// Set once by the main process, inherited by the worker that reads them and by the server that writes them.
const logs = resolve(root, ".acceptance-runs/the-can-va-anh-chu-gui");
if (real) {
  delete process.env["PICTURES_LOG"];
  delete process.env["PRODUCT_LOG"];
} else {
  mkdirSync(logs, { recursive: true });
  process.env["PICTURES_LOG"] ??= `${logs}/pictures-${process.pid}.log`;
  process.env["PRODUCT_LOG"] ??= `${logs}/product-${process.pid}.log`;
}

export default defineConfig({
  ...base,
  testDir: resolve(
    root,
    file.endsWith(".spec.ts") ? "tests/e2e-db" : "_acceptance/the-can-va-anh-chu-gui/rang",
  ),
  testMatch: file,
  retries: 0,
  // A break makes the server and the page differ on purpose; everywhere else that is a failure (row 1u).
  reporter:
    file === "pha.pw.ts" ? [["list"]] : [["list"], [resolve(root, "tests/e2e/gac-hydration.ts")]],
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
  webServer: {
    ...server,
    cwd: root,
    env: {
      ...server.env,
      ...(!real && {
        NODE_OPTIONS: `--import=${pathToFileURL(resolve(root, "tests/support/pictures-from-fake-zalo.mjs"))}`,
        PICTURES_LOG: process.env["PICTURES_LOG"],
        PRODUCT_LOG: process.env["PRODUCT_LOG"],
      }),
    },
  },
});
