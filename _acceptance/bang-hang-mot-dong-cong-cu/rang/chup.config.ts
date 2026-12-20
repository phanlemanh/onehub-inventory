// Frames for the evidence gate of row BH-4 (G-1912-53): the repository's browser config, with this folder as the test
// folder and one browser. Paths of the base config are relative to the repository root, so they are made absolute here.
//   npx playwright test -c _acceptance/bang-hang-mot-dong-cong-cu/rang/chup.config.ts   (or: bash …/rang/chup.sh)
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import base from "../../../playwright.config";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const server = Array.isArray(base.webServer) ? base.webServer[0]! : base.webServer!;

export default {
  ...base,
  testDir: HERE,
  testMatch: "chup.pw.ts",
  globalSetup: join(ROOT, "tests", "e2e-db", "don-dung-tam.ts"),
  outputDir: join(ROOT, String(base.outputDir)),
  reporter: "list",
  projects: [{ name: "chup" }],
  webServer: { ...server, cwd: ROOT },
};
