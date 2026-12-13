// The repository's browser config with the tests taken from this run's copies of the spec
// (.acceptance-runs/goi-y-nep-cho-trang-gan/specs), so the record never writes into tests/. Paths of the base config are
// relative to the repository root, so they are made absolute here (as _acceptance/cot-thu-hai-chi-noi-chon/rang does).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import base from "../../../playwright.config";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const server = Array.isArray(base.webServer) ? base.webServer[0]! : base.webServer!;

export default {
  ...base,
  testDir: join(ROOT, ".acceptance-runs", "goi-y-nep-cho-trang-gan", "specs"),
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
