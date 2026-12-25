#!/usr/bin/env node
// The owner's ten-minute trial with the real Zalo (AC-11): `node _acceptance/hop-thu-doc-va-tra-loi/rang/thu-that.mjs`.
// Starts the product and the real service on this machine, opens a browser the owner follows, and writes
// evidence/thu-that.jsonl. Only the owner scans the code, writes on the second phone and presses «Gửi». The keys are made
// for this run and never shown; the scratch database, with the second phone's number in it, and the folder of the
// session are removed at the end. A failed run makes Playwright write down the page it saw, with the messages on it: that
// goes to a folder of this run, removed too. Lane Postgres: DB_LANE, DB_PORT.
// `thu-that.mjs dien-lai` rehearses it with the fake Zalo and nobody at the machine: the whole trial passes, by both ways
// of recognising an owner, and it stops with its own words when the cause of a step is left out.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const rehearsal = process.argv[2] === "dien-lai";
if (!rehearsal && !existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json"))) {
  console.error("Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo");
  process.exit(1);
}
const output = mkdtempSync(join(tmpdir(), "hop-thu-thu-that-"));
const run = spawnSync(
  "npx",
  [
    ...["playwright", "test", "-c", "_acceptance/hop-thu-doc-va-tra-loi/rang/playwright.config.ts"],
    ...["--output", output, ...(rehearsal ? [] : ["--headed"])],
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DB_LANE: process.env.DB_LANE ?? "zl2",
      DB_PORT: process.env.DB_PORT ?? "5596",
      ZALO_RANG: "thu-that.pw.ts",
      // The trial writes into the record on purpose (tests/e2e-db/canh-ho-so.ts); a rehearsal does not.
      ...(rehearsal ? { ZALO_DIEN_LAI: "1" } : { ZALO_THU_CHUP: "1" }),
    },
  },
);
rmSync(output, { recursive: true, force: true });
process.exit(run.status ?? 1);
