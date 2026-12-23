#!/usr/bin/env node
// The owner's ten-minute trial with the real Zalo (AC-11): `node _acceptance/noi-zalo-cua-san/rang/thu-that.mjs`. Starts
// the product and the real service on this machine, opens a browser the owner follows, and writes evidence/thu-that.jsonl.
// Only the owner scans the code. The keys are made for this run and never shown; the scratch database and the folder of
// the session are removed at the end. A failed run makes Playwright write down the page it saw, with the name of the
// account on it: that goes to a folder of this run, removed too. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
if (!existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json"))) {
  console.error("Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo");
  process.exit(1);
}
const output = mkdtempSync(join(tmpdir(), "zalo-thu-that-"));
const run = spawnSync(
  "npx",
  [
    "playwright",
    "test",
    "-c",
    "_acceptance/noi-zalo-cua-san/rang/playwright.config.ts",
    "--headed",
    "--output",
    output,
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DB_LANE: process.env.DB_LANE ?? "v",
      DB_PORT: process.env.DB_PORT ?? "5593",
      ZALO_RANG: "thu-that.pw.ts",
      // This run writes into the record on purpose (tests/e2e-db/canh-ho-so.ts).
      ZALO_THU_CHUP: "1",
    },
  },
);
rmSync(output, { recursive: true, force: true });
process.exit(run.status ?? 1);
