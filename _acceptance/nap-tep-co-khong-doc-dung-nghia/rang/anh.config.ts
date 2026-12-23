// The Playwright configuration of E6's frames: the repository's database configuration with this folder's one spec, the
// two widths the steps are drawn at (from 768 px). Playwright reads relative paths from the configuration file's folder, so each is made absolute here.
import { join } from "node:path";

import { defineConfig } from "@playwright/test";

import base from "../../../playwright.db.config";

const ROOT = process.cwd();
const WIDTHS = ["1024", "1440"];

export default defineConfig({
  ...base,
  testDir: join(ROOT, "_acceptance/nap-tep-co-khong-doc-dung-nghia/rang"),
  testMatch: /anh\.pw\.ts$/,
  outputDir: join(ROOT, base.outputDir!),
  globalSetup: join(ROOT, "tests/e2e-db/setup.ts"),
  globalTeardown: join(ROOT, "tests/e2e-db/teardown.ts"),
  reporter: [["list"], [join(ROOT, "tests/e2e/gac-hydration.ts")]],
  projects: (base.projects ?? []).filter((p) => WIDTHS.includes(p.name ?? "")),
  webServer: { ...(Array.isArray(base.webServer) ? base.webServer[0]! : base.webServer!), cwd: ROOT },
});
