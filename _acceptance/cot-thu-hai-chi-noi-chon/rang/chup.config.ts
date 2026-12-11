// Frames for E11 (the look check of row IA-3): the repository's browser config, with this folder as the test folder and
// one browser. Paths of the base config are relative to the repository root, so they are made absolute here.
// CHUP_DIR names where the frames go (evidence/truoc on main 870dec6d, evidence/sau on this branch).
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
  reporter: "list",
  projects: [{ name: "chup" }],
  webServer: { ...server, cwd: ROOT },
};
