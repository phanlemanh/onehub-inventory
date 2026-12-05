// make don-anh ENV=staging|production (row 15, decision 0064). Purges, for every company of ENV, the photo bytes of
// photos removed more than 30 days ago: the bytes leave the Supabase photo store, the photo row keeps its purged_at
// mark. The app already purges up to 50 of a company's photos each time that company writes a photo; this command is
// for a full purge when one is needed. Prints one line; never prints a value.
//
//   MIGRATE_DATABASE_URL — owner connection (Session pooler) of ENV, to read every company
//   SUPABASE_URL, PHOTO_STORE_KEY — the photo store of ENV (a «Secret key», sb_secret_…)
//
// NOT WIRED YET: the purge itself is purgeRemovedPhotos(now, limit) of the listings module
// (src/modules/listings/photos-server.ts, row 15 Task 4), written on another branch. Until this script calls it, it
// checks its input and then refuses without touching anything (exit 1), so nobody reads a green line that purged
// nothing. Exit 0 done, 1 red or refused, 2 usage.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ENVS, photoStoreKeyProblem, supabaseUrlProblem } from "./kiem-nhanh.mjs";

export const REQUIRED = ["MIGRATE_DATABASE_URL", "SUPABASE_URL", "PHOTO_STORE_KEY"];

/** Days a removed photo keeps its bytes, for «Hoàn tác» (Hỏi-8 of row 15). */
export const KEEP_DAYS = 30;

export async function donAnh(appEnv, { env = process.env, out = console.log } = {}) {
  if (!ENVS.includes(appEnv)) {
    out("don-anh: ENV phải là staging hay production");
    return 2;
  }
  const say = (text) => out(`don-anh ${appEnv}: ${text}`);
  const missing = REQUIRED.filter((n) => !env[n]?.trim());
  if (missing.length) {
    say(`ĐỎ — thiếu biến ${missing.join(", ")}`);
    return 1;
  }
  const problem =
    photoStoreKeyProblem(env["PHOTO_STORE_KEY"]) ?? supabaseUrlProblem(env["SUPABASE_URL"]);
  if (problem) {
    say(`ĐỎ — ${problem}`);
    return 1;
  }
  say("CHƯA NỐI — lệnh chưa gọi được purgeRemovedPhotos của module listings; chưa xoá gì");
  return 1;
}

async function main() {
  process.exit(await donAnh(process.argv[2]));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
