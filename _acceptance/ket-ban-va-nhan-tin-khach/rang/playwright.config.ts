// Browser runs of this record only: the owner's trial with the real Zalo and its rehearsal (thu-that.pw.ts), and the camera of its
// proof of screens (ZALO_RANG=anh-man.pw.ts). The database, the dev server and the sign-in are those of playwright.db.config.ts. Run
// from the root of the tree: every path of that configuration starts there.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineConfig, devices } from "@playwright/test";

import base from "../../../playwright.db.config";

const root = process.cwd();
const server = base.webServer as Exclude<typeof base.webServer, unknown[] | undefined>;

// A rehearsal takes its photos from the stand-in for Zalo; the trial with the real one asks the real hosts, as the product does, and
// writes no log: an address could be in one.
const rehearsal = !!process.env["ZALO_DIEN_LAI"];
const logs = resolve(root, ".acceptance-runs/ket-ban-va-nhan-tin-khach");
if (rehearsal) {
  mkdirSync(logs, { recursive: true });
  // Set once by the main process, inherited by the worker that reads them and by the server that writes them.
  process.env["PICTURES_LOG"] ??= `${logs}/pictures-${process.pid}.log`;
  process.env["PRODUCT_LOG"] ??= `${logs}/product-${process.pid}.log`;
} else {
  delete process.env["PICTURES_LOG"];
  delete process.env["PRODUCT_LOG"];
}

export default defineConfig({
  ...base,
  testDir: resolve(root, "_acceptance/ket-ban-va-nhan-tin-khach/rang"),
  testMatch: process.env["ZALO_RANG"] ?? "thu-that.pw.ts",
  retries: 0,
  reporter: [["list"]],
  // Playwright counts a relative folder from this file: it would write into the record, and a grading run would call it changed.
  outputDir: resolve(root, base.outputDir!),
  globalSetup: resolve(root, "tests/e2e-db/setup.ts"),
  globalTeardown: resolve(root, "tests/e2e-db/teardown.ts"),
  projects: [
    {
      name: "1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 700 } },
    },
  ],
  webServer: {
    ...server,
    cwd: root,
    env: {
      ...server.env,
      ...(rehearsal && {
        NODE_OPTIONS: `--import=${pathToFileURL(resolve(root, "tests/support/pictures-from-fake-zalo.mjs"))}`,
        PICTURES_LOG: process.env["PICTURES_LOG"],
        PRODUCT_LOG: process.env["PRODUCT_LOG"],
      }),
    },
  },
});
