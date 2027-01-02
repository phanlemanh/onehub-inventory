// The browser runs of this record. ZALO_RANG names a file of this folder: the owner's trial with the real Zalo and its rehearsal
// (thu-that.pw.ts), or the camera of the proof of screens (anh-man.pw.ts), with nothing of a test in the product. Without it, eval E1:
// playwright.db.config.ts, and the product keeps a log that the scene of the marks reads (tests/e2e-db/gui-can-zalo-dau-rieng.spec.ts).
// The log is written by the stand-in of row ZL-7, which this row does not need for anything else. Run from the root of the tree: every
// path of that configuration starts there.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;
const trial = process.env["ZALO_RANG"];
const logs = resolve(root, ".acceptance-runs/gui-can-qua-zalo-cua-san");
if (!trial) {
  mkdirSync(logs, { recursive: true });
  // Set once by the main process, inherited by the worker that reads it and by the server that writes it.
  process.env["PRODUCT_LOG"] ??= `${logs}/product-${process.pid}.log`;
}

export default defineConfig({
  ...base,
  testDir: resolve(root, trial ? "_acceptance/gui-can-qua-zalo-cua-san/rang" : "tests/e2e-db"),
  ...(trial && {
    testMatch: trial,
    // The height a window of the machine shows whole, as in the trial of row ZL-8a.
    projects: [{ name: "1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 700 } } }],
  }),
  retries: 0,
  reporter: [["list"], [resolve(root, "tests/e2e/gac-hydration.ts")]],
  // Playwright counts a relative folder from this file: it would write into the record.
  outputDir: resolve(root, base.outputDir!),
  globalSetup: resolve(root, "tests/e2e-db/setup.ts"),
  globalTeardown: resolve(root, "tests/e2e-db/teardown.ts"),
  webServer: {
    ...server,
    cwd: root,
    env: {
      ...server.env,
      ...(!trial && {
        NODE_OPTIONS: `--import=${pathToFileURL(resolve(root, "tests/support/pictures-from-fake-zalo.mjs"))}`,
        PRODUCT_LOG: process.env["PRODUCT_LOG"],
      }),
    },
  },
});
