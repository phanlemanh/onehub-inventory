import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import { giuCong, KHOANG_E2E } from "./tests/e2e/cong-chay";
import { thuMucKetQua } from "./tests/e2e/thu-muc-ket-qua";

const SIZES = [
  { name: "360", width: 360, height: 800 },
  { name: "414", width: 414, height: 896 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1440", width: 1440, height: 900 },
];

// One run, its own dev server: a gate round runs two browser commands of this config side by side (`make e2e` and
// the slowed repeat run of row 1r), so each run gets its own port, build folder and tsconfig, as playwright.db.config.ts
// does. The run id is set once by the main process; workers inherit it. E2E_PORT overrides the port.
process.env["E2E_RUN"] ??= `${process.pid}`;
const RUN = process.env["E2E_RUN"];
const digest = createHash("sha1").update(`${process.cwd()}:${RUN}`).digest();
// The port is claimed by the main process, so two runs started at once never share it; workers inherit it. A port set
// in the environment wins and is not claimed (tests/e2e/cong-chay.ts, giuCong).
process.env["E2E_PORT"] ??= String(giuCong(digest, KHOANG_E2E));
const PORT = Number(process.env["E2E_PORT"]);
const URL = `http://127.0.0.1:${PORT}`;
const CACHE = join("node_modules", ".cache", "onehub-e2e", RUN);
const UP = "../../../../";
const BASE_TSCONFIG = JSON.parse(readFileSync("tsconfig.json", "utf8")) as {
  compilerOptions: Record<string, unknown>;
};
mkdirSync(CACHE, { recursive: true });
writeFileSync(
  join(CACHE, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: { ...BASE_TSCONFIG.compilerOptions, paths: { "@/*": [`${UP}src/*`] } },
      include: [`${UP}next-env.d.ts`, `${UP}src`],
    },
    null,
    2,
  ),
);

export default defineConfig({
  testDir: "tests/e2e",
  // The hydration guard turns the run red when React reports a server/page mismatch (row 1u). gac-bien-dich prints what
  // the dev server built or reloaded once the tests had begun (VP11-2).
  reporter: [["list"], ["./tests/e2e/gac-hydration.ts"], ["./tests/e2e/gac-bien-dich.ts"]],
  // Marks this run's build folder as owned, sweeps folders of dead runs, deletes its own at exit (row 1s, AC-8). Then
  // deletes the results folders of old runs (thu-muc-ket-qua.ts), then asks for every route once, so the server builds
  // nothing while the tests run (VP11-2, tests/e2e/lam-nong.ts).
  globalSetup: [
    "./tests/e2e-db/don-dung-tam.ts",
    "./tests/e2e/thu-muc-ket-qua.ts",
    "./tests/e2e/lam-nong.ts",
  ],
  // This run's own results folder, outside test-results/: Playwright empties its output folder when a run starts, and a
  // gate round starts its browser commands and make check at once in one checkout (S4 round 7 of VP11-2: ENOENT on the
  // traces of a run going at the same time). tests/e2e/thu-muc-ket-qua.ts.
  outputDir: thuMucKetQua("e2e", RUN),
  // A failed test keeps its trace, in that folder, after the run has ended: the two pages that never hydrated on 12-06
  // left nothing to read once the next run had cleared the folder.
  use: { baseURL: URL, trace: "retain-on-failure" },
  // GitHub's machines take up to 1.6 times as long from one day to the next, and the slowest day cut whole tests at the
  // default 30 s with nothing wrong in them. Only the budget of a whole test: the 5 s of an expect stay as they are.
  timeout: process.env["CI"] ? 90_000 : 30_000,
  projects: SIZES.map(({ name, width, height }) => ({
    name,
    use: { ...devices["Desktop Chrome"], viewport: { width, height } },
  })),
  webServer: {
    // The server's output goes to the reporters (gac-bien-dich.ts reads its build and reload lines); one line per request
    // is left out, the run would otherwise print thousands of them.
    command: `npx next dev -p ${PORT} | grep --line-buffered -vE '^ (GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS) /'`,
    stdout: "pipe",
    url: URL,
    // Never reuse: a server left running by another checkout would be tested instead of this code.
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NEXT_DIST_DIR: join(CACHE, "next"),
      NEXT_TSCONFIG: join(CACHE, "tsconfig.json"),
      // No dev indicator: its badge covered buttons at the bottom right of the page (next.config.ts).
      E2E_DEV_INDICATOR: "off",
    },
  },
});
