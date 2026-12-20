// The repository's browser config, running the proof beside this file. Paths of the base config are relative to the
// repository root, so they are made absolute here (as _acceptance/goi-y-nep-cho-trang-gan/rang does).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import base from "../../../playwright.config";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const server = Array.isArray(base.webServer) ? base.webServer[0]! : base.webServer!;

export default {
  ...base,
  testDir: HERE,
  testMatch: "hai-cau-hoi.pw.ts",
  globalSetup: [
    join(ROOT, "tests", "e2e-db", "don-dung-tam.ts"),
    join(ROOT, "tests", "e2e", "thu-muc-ket-qua.ts"),
    join(HERE, "lam-nong-goc.ts"),
  ],
  // Results under the repository root, never under _acceptance/: Playwright reads a relative outputDir from this folder.
  outputDir: join(ROOT, String(base.outputDir)),
  reporter: "list",
  webServer: { ...server, cwd: ROOT },
};
