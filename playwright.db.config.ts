// Browser tests of sign-in on this lane's Postgres (row 8):
//   DB_LANE=n DB_PORT=5563 npx playwright test -c playwright.db.config.ts
// Global setup makes the scratch database dang_nhap_e2e and seeds it; the dev server reads codes from an outbox file
// (development only — production never writes codes anywhere). On CI through `make ci-db` (row 1s, db/scripts/ci-db.sh).
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { defineConfig, devices } from "@playwright/test";

import { READING_HASH } from "./src/modules/messaging/reply/reading-hash";
import { giuCong, KHOANG_E2E_DB, KHOANG_MAY_GIA } from "./tests/e2e/cong-chay";
import { thuMucKetQua } from "./tests/e2e/thu-muc-ket-qua";
import { laneVar } from "./tests/support/lane";

const SIZES = [
  { name: "360", width: 360, height: 800 },
  { name: "414", width: 414, height: 896 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1440", width: 1440, height: 900 },
];

// One run, its own everything: two runs at once (a gate round runs this command for two evals in parallel) never
// share a port, a database, a build folder or an outbox. The run id is set once by the main process; workers
// inherit it through the environment.
process.env["E2E_DB_RUN"] ??= `${process.pid}`;
const RUN = process.env["E2E_DB_RUN"];
const digest = createHash("sha1").update(`${process.cwd()}:db:${RUN}`).digest();
// The port is claimed by the main process, so two runs started at once never share it; workers inherit it. A port set
// in the environment wins and is not claimed (tests/e2e/cong-chay.ts, giuCong).
process.env["E2E_DB_PORT"] ??= String(giuCong(digest, KHOANG_E2E_DB));
const PORT = Number(process.env["E2E_DB_PORT"]);
const URL = `http://127.0.0.1:${PORT}`;
// No default lane (luat-cham-va-bai-do-hong, C5): a run that connects needs this lane's DB_PORT. Listing tests
// (`--list`) and reading this file from a unit test connect to nothing, so they get a port no Postgres listens on,
// whatever the environment holds.
const connects = /playwright/.test(process.argv[1] ?? "") && !process.argv.includes("--list");
const DB_PORT = connects ? laneVar("DB_PORT") : "unset";
// Outside .next: `next build` empties .next when it starts, so a build running beside these tests (a gate round runs
// the build and this command side by side) would delete the dev server's folder under it (row 9, round 1).
export const DIST_DIR = join("node_modules", ".cache", "onehub-e2e-db", RUN, "next");
// The dev server's own tsconfig (next.config.ts), a copy of the repository's with paths from its own folder: the
// repository's tsconfig.json stays untouched. Turbopack does not read files inside the build folder, so it lives in
// the package cache.
const TSCONFIG_DIR = join("node_modules", ".cache", "onehub-e2e-db", RUN);
const BASE_TSCONFIG = JSON.parse(readFileSync("tsconfig.json", "utf8")) as {
  compilerOptions: Record<string, unknown>;
};
const UP = "../../../../";
mkdirSync(TSCONFIG_DIR, { recursive: true });
writeFileSync(
  join(TSCONFIG_DIR, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: { ...BASE_TSCONFIG.compilerOptions, paths: { "@/*": [`${UP}src/*`] } },
      include: [`${UP}next-env.d.ts`, `${UP}src`],
    },
    null,
    2,
  ),
);
export const DB_NAME = `dang_nhap_e2e_${RUN}`;
export const DB_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/${DB_NAME}`;
// The dev server connects as the app's login role, never as the owner (row 7c): the door refuses an owner connection.
// Global setup (scratchDb) makes the role able to log in on this lane.
export const APP_DB_URL = `postgres://quy_hang_login:local-only@127.0.0.1:${DB_PORT}/${DB_NAME}`;
// Outside test-results: every Playwright run empties that folder when it starts, including another run's outbox.
export const OUTBOX = join(tmpdir(), `onehub-e2e-db-outbox-${RUN}.jsonl`);
// The register-driven suite's one test session (row 1r): a person holding all four roles in a test company, signed in
// once through the real sign-in screen by the `phien` project; the browser state lives outside the repository.
export const TEST_PERSON = `phien-thu-${RUN}@example.test`;
export const SESSION_FILE = join(tmpdir(), `onehub-e2e-db-phien-${RUN}.json`);
// Row ZL-1: the key the made-up Zalo service of these tests calls the product with, of this run only.
export const SERVICE_KEY = (process.env["E2E_SERVICE_KEY"] ??= randomBytes(24).toString("hex"));
// Row ZL-6: what the dev server takes for Claude. A scene of tests/e2e-db/goi-y-tra-loi-* starts a stand-in on this port and
// answers there; for every other test nobody is, so no call ever leaves the machine. The port is claimed as the one above.
process.env["E2E_CLAUDE_PORT"] ??= String(giuCong(digest, KHOANG_MAY_GIA));
export const CLAUDE_PORT = Number(process.env["E2E_CLAUDE_PORT"]);
const MODEL = "claude-opus-5-5";
/** The marks that let a company turn reading on, made up for these tests; E2E_OWNER_REPLY_MARKS='' leaves the committed ones, `measured` the measure alone. */
const MEASURE = { model: MODEL, ...READING_HASH, at: "2026-12-25" };
const MARKS = JSON.stringify({
  measured: MEASURE,
  reviewed: { by: "[Tên]", on: "2026-12-25", ownersWord: "[lời thử của bài kiểm]" },
});
const HANDED = process.env["E2E_OWNER_REPLY_MARKS"];
const SUITE = /screens\.spec\.ts$/;
const SIGN_IN_ONCE = /phien\.setup\.ts$/;
// The role × screen suite (row 9b): the shared role door signs each role in once (`vai`), then one project per width.
const ROLE_DOOR = /vai\.setup\.ts$/;
// Row VP12: the button keeper's signed-in lane walks the same role sessions.
const ROLE_SUITE = /(vai-man|may-giu-nut)\.spec\.ts$/;

export default defineConfig({
  testDir: "tests/e2e-db",
  // The hydration guard turns the run red when React reports a server/page mismatch (row 1u).
  reporter: [["list"], ["./tests/e2e/gac-hydration.ts"]],
  workers: 1,
  // One retry on CI only, until the two flaky tests are fixed (owner, 2026-11-19, _acceptance/ci-co-postgres
  // decisions.jsonl): `vung chu-dai` and the thue-phi break case `ve-tay-va-dieu-kien-phi-pha`. A test that passes on its
  // retry is reported as flaky by name in the list reporter; lanes and the main configuration never retry.
  retries: process.env["CI"] ? 1 : 0,
  // A dev server compiles each route on first use; with other servers building at the same time that takes longer
  // than the 5-second default.
  timeout: 90_000,
  expect: { timeout: 20_000 },
  globalSetup: "./tests/e2e-db/setup.ts",
  // This run's own results folder, outside test-results/: Playwright empties its output folder when a run starts (VP11-2,
  // S4 round 7; tests/e2e/thu-muc-ket-qua.ts).
  outputDir: thuMucKetQua("e2e-db", RUN),
  globalTeardown: "./tests/e2e-db/teardown.ts",
  use: { baseURL: URL },
  projects: [
    // The tests of rows 8, 9, 1m, 1o sign their own people in, as before.
    ...SIZES.map(({ name, width, height }) => ({
      name,
      testIgnore: [SUITE, SIGN_IN_ONCE, ROLE_DOOR, ROLE_SUITE],
      use: { ...devices["Desktop Chrome"], viewport: { width, height } },
    })),
    { name: "phien", testMatch: SIGN_IN_ONCE, use: { ...devices["Desktop Chrome"] } },
    // The register-driven suite opens every screen with the one test session (row 1r, AC-1, AC-2).
    ...SIZES.map(({ name, width, height }) => ({
      name: `co-phien-${name}`,
      testMatch: SUITE,
      dependencies: ["phien"],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width, height },
        storageState: SESSION_FILE,
      },
    })),
    { name: "vai", testMatch: ROLE_DOOR, use: { ...devices["Desktop Chrome"] } },
    ...SIZES.map(({ name, width, height }) => ({
      name: `vai-${name}`,
      testMatch: ROLE_SUITE,
      dependencies: ["vai"],
      use: { ...devices["Desktop Chrome"], viewport: { width, height } },
    })),
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: URL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: APP_DB_URL,
      NEXT_DIST_DIR: DIST_DIR,
      NEXT_TSCONFIG: join(TSCONFIG_DIR, "tsconfig.json"),
      AUTH_SECRET: "e2e-only-secret",
      MESSAGING_SERVICE_KEY: SERVICE_KEY,
      // As in playwright.config.ts: at the bottom right it lies over the save button of a panel and takes the click.
      E2E_DEV_INDICATOR: "off",
      LOGIN_CODE_OUTBOX: OUTBOX,
      CLAUDE_MODEL: MODEL,
      ANTHROPIC_API_KEY: "made-up",
      ANTHROPIC_BASE_URL: `http://127.0.0.1:${CLAUDE_PORT}`,
      OWNER_REPLY_MARKS:
        HANDED === "measured" ? JSON.stringify({ measured: MEASURE }) : (HANDED ?? MARKS),
      OWNER_REPLY_CALLS_PER_DAY: "200",
      // The key above is for the replies alone: without a file of answers the import asks nobody, as it did with no key.
      IMPORT_AI_CALLS_PER_DAY:
        process.env["IMPORT_AI_CALLS_PER_DAY"] ?? (process.env["NAP_TEP_AI_GIA"] ? "" : "0"),
      // The permission button records its decisions for the role × screen suite (row 9b); dev builds only.
      NEXT_PUBLIC_E2E_BUTTON_RECORD: "1",
    },
  },
});
