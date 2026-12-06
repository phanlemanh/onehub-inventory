// make don-anh ENV=staging|production (row 15, decision 0064). Purges, for every company of ENV, the photo bytes of
// photos removed more than 30 days ago: the bytes leave the Supabase photo store, the photo row keeps its purged_at
// mark. The app already purges up to 50 of a company's photos each time that company writes a photo; this command is
// for a full purge when one is needed. Never prints a value.
//
//   MIGRATE_DATABASE_URL — owner connection (Session pooler) of ENV; read only, it lists which companies have photos due
//   DATABASE_URL         — the app's login connection of ENV (quy_hang_login), the same one `make tin-rao-doc-lai` takes
//   SUPABASE_URL, PHOTO_STORE_KEY — the photo store of ENV (a «Secret key», sb_secret_…)
//
// The purge is purgeAllDue of the listings module (src/modules/listings/photos-server.ts): every company is purged
// through the door, withCompany, on the login connection, as one of its people whose role manages photos for the whole
// company (SP-1). A company with photos due and nobody to act for it is named on its own line and left as it is. Runs
// under tsx (mk/deploy.mk), which loads the module. Exit 0 done, 1 red or a company left, 2 usage.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ENVS, photoStoreKeyProblem, supabaseUrlProblem } from "./kiem-nhanh.mjs";

export const REQUIRED = ["MIGRATE_DATABASE_URL", "DATABASE_URL", "SUPABASE_URL", "PHOTO_STORE_KEY"];

/** Days a removed photo keeps its bytes, for «Hoàn tác» (Hỏi-8 of row 15). */
export const KEEP_DAYS = 30;

/** `text` without the values of the input, nor the host, user or password of either connection string. */
export function hide(text, env) {
  const parts = [];
  for (const name of REQUIRED) {
    const value = env[name]?.trim();
    if (!value) continue;
    parts.push(value);
    try {
      const u = new URL(value);
      parts.push(
        u.host,
        u.hostname,
        decodeURIComponent(u.username),
        decodeURIComponent(u.password),
      );
    } catch {
      // Not a URL: its whole value is already hidden.
    }
  }
  let out = String(text ?? "");
  for (const part of parts.filter((p) => p && p.length >= 4).sort((a, b) => b.length - a.length))
    out = out.split(part).join("***");
  return out;
}

/**
 * The purge on ENV: the owner's connection, read only, lists; the login pool runs each company through the door; the
 * bytes leave the Supabase store. Loaded only here, so the input checks above run under plain node.
 */
async function purgeTarget(env, now) {
  const { default: pg } = await import("pg");
  const { createPool, withCompany } = await import("../../src/modules/identity/server.ts");
  const { photoStoreFromEnv, purgeAllDue } = await import("../../src/modules/listings/server.ts");
  const store = photoStoreFromEnv(env);
  if (store === "postgres") throw new Error("PHOTO_STORE_KEY không đọc được");
  const owner = new pg.Client({ connectionString: env["MIGRATE_DATABASE_URL"] });
  const login = createPool(env["DATABASE_URL"]);
  try {
    await owner.connect();
    await owner.query("set session characteristics as transaction read only");
    return await purgeAllDue(
      owner,
      (companyId, userId, fn) => withCompany(login, { companyId, userId }, fn),
      () => store,
      now,
    );
  } finally {
    await owner.end().catch(() => {});
    await login.end();
  }
}

export async function donAnh(
  appEnv,
  { env = process.env, out = console.log, purge = purgeTarget, now = new Date() } = {},
) {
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
  let s;
  try {
    s = await purge(env, now);
  } catch (err) {
    // A refused connection may carry no message of its own, only a code.
    const why = err instanceof Error ? err.message || err.code || err.name : err;
    say(`ĐỎ — ${hide(why, env)}`);
    return 1;
  }
  for (const k of s.skipped)
    say(
      `BỎ QUA sàn ${k.companyId}: ${k.due} ảnh đến hạn, sàn không có ai được quản lý ảnh toàn sàn`,
    );
  const done = `đã xoá byte của ${s.purged} ảnh đã xoá quá ${KEEP_DAYS} ngày, ở ${s.companies} sàn`;
  if (s.skipped.length) {
    say(`ĐỎ — ${done}; ${s.skipped.length} sàn bỏ qua`);
    return 1;
  }
  say(`XONG — ${done}`);
  return 0;
}

async function main() {
  process.exit(await donAnh(process.argv[2]));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
