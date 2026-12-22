#!/usr/bin/env node
// The owner's ten-minute trial with the real Zalo (AC-11): `node _acceptance/noi-zalo-cua-san/rang/thu-that.mjs`. Starts
// the product and the real service on this machine, opens a browser the owner follows, and writes evidence/thu-that.jsonl.
// Only the owner scans the code. The keys are made for this run and never shown; the scratch database and the folder of
// the session are removed at the end. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
if (!existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json"))) {
  console.error("Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo");
  process.exit(1);
}
const run = spawnSync(
  "npx",
  [
    "playwright",
    "test",
    "-c",
    "_acceptance/noi-zalo-cua-san/rang/playwright.config.ts",
    "--headed",
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DB_LANE: process.env.DB_LANE ?? "v",
      DB_PORT: process.env.DB_PORT ?? "5593",
      ZALO_RANG: "thu-that.pw.ts",
    },
  },
);
process.exit(run.status ?? 1);
