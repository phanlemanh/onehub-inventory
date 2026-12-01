// The screen check of E13: the repository's own Playwright setup (server, port, cache), at 360 and 1440 only, running
// the one spec of this folder. Run from the repository root:
//   npx playwright test -c _acceptance/dung-he-theo-figma/rang/man-mau.config.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";

import base from "../../../playwright.config.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");

export default {
  ...base,
  testDir: here,
  testMatch: "man-mau.spec.mjs",
  projects: base.projects.filter((p) => ["360", "1440"].includes(p.name)),
  webServer: { ...base.webServer, cwd: root },
  outputDir: path.join(root, "node_modules/.cache/onehub-e2e/man-mau"),
  globalSetup: path.join(root, "tests/e2e-db/don-dung-tam.ts"),
  reporter: [["list"], [path.join(root, "tests/e2e/gac-hydration.ts")]],
};
