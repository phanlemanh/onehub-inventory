#!/usr/bin/env node
// The owner's trial with the real Zalo (AC-10): `node _acceptance/the-can-va-anh-chu-gui/rang/thu-that.mjs`.
// Starts the product and the real service on this machine, opens a browser the owner follows, and writes the steps of one sitting
// to evidence/thu-that.jsonl. Only the owner scans the code, types the number, sends the photos and presses. The keys are made
// for this run and never shown; the scratch database, with that number and the addresses of the photos in it, and the folder of
// the session are removed at the end. A failed run makes Playwright write down the page it saw: that goes to a folder of this
// run, removed too. Lane Postgres: DB_LANE, DB_PORT.
// `thu-that.mjs dien-lai` rehearses it with the fake Zalo and nobody at the machine: whole, then with one thing wrong each.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { changedSince } from "./doc-thu-that.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const rehearsal = process.argv[2] === "dien-lai";
if (!rehearsal) {
  if (!existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json"))) {
    console.error("Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo");
    process.exit(1);
  }
  // The trial speaks for a commit: what runs must be what that commit holds.
  const head = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const loose = changedSince(head);
  if (loose.length) {
    console.error(`Còn tệp chưa commit, chưa thử được:\n${loose.join("\n")}`);
    process.exit(1);
  }
}
const output = mkdtempSync(join(tmpdir(), "the-can-thu-that-"));
const run = spawnSync(
  "npx",
  [
    ...["playwright", "test", "-c", "_acceptance/the-can-va-anh-chu-gui/rang/playwright.config.ts"],
    ...["--output", output, ...(rehearsal ? process.argv.slice(3) : ["--headed"])],
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DB_LANE: process.env.DB_LANE ?? "zl7",
      DB_PORT: process.env.DB_PORT ?? "5607",
      ZALO_RANG: "thu-that.pw.ts",
      // The trial writes into the record on purpose (tests/e2e-db/canh-ho-so.ts); a rehearsal does not.
      ...(rehearsal ? { ZALO_DIEN_LAI: "1" } : { ZALO_THU_CHUP: "1" }),
    },
  },
);
rmSync(output, { recursive: true, force: true });
process.exit(run.status ?? 1);
