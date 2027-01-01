// make don-chu-goc ENV=staging|production [SAN="<company>"] [XOA=1] (decision 0116). The original text of imported files
// past its 30 days, for companies that no longer import: a company that does loses it by itself when it opens the next one.
// Without XOA=1 it only counts, company by company, and changes nothing. With XOA=1 it drops the text of the one company
// SAN names, by its exact name or its id. What is dropped does not come back. Never prints a value or a word of a file.
//
//   MIGRATE_DATABASE_URL — owner connection (Session pooler) of ENV; read only, it counts
//   DATABASE_URL         — the app's login connection of ENV (quy_hang_login); only with XOA=1
//
// The dropping goes through the door, withCompany, on the login connection, as somebody of that company who may undo every
// import of it (undoImport at the company scope, a team lead; SP-1). Runs under tsx (mk/deploy.mk). Exit 0 done, 1 red, 2 usage.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { hide, KEEP_DAYS } from "./don-anh.mjs";
import { ENVS } from "./kiem-nhanh.mjs";

/** The two steps on ENV. Loaded only here, so the input checks run under plain node. */
async function openTarget(env, willDrop) {
  const { default: pg } = await import("pg");
  const { createPool } = await import("../../src/modules/identity/server.ts");
  const { asImporter, dropOriginalText, openLister, originalTextDue } =
    await import("../../src/modules/imports/server.ts");
  const owner = new pg.Client({ connectionString: env["MIGRATE_DATABASE_URL"] });
  const login = willDrop ? createPool(env["DATABASE_URL"]) : null;
  const close = async () => {
    await owner.end().catch(() => {});
    await login?.end();
  };
  try {
    await openLister(owner);
  } catch (err) {
    await close();
    throw err;
  }
  return {
    list: () => originalTextDue(owner),
    drop: (companyId, person, imports) =>
      dropOriginalText(asImporter(login), companyId, person, imports),
    close,
  };
}

export async function donChuGoc(
  appEnv,
  { env = process.env, out = console.log, open = openTarget } = {},
) {
  if (!ENVS.includes(appEnv)) {
    out("don-chu-goc: ENV phải là staging hay production");
    return 2;
  }
  const say = (text) => out(`don-chu-goc ${appEnv}: ${text}`);
  const named = env["SAN"]?.trim() ?? "";
  const flag = env["XOA"]?.trim() ?? "";
  if (flag !== "" && flag !== "1") {
    say("XOA chỉ nhận 1; bỏ trống thì lệnh chỉ đếm");
    return 2;
  }
  const willDrop = flag === "1";
  if (willDrop && !named) {
    say('muốn xoá thì phải nêu tên sàn: SAN="<tên sàn>" XOA=1');
    return 2;
  }
  const missing = ["MIGRATE_DATABASE_URL", ...(willDrop ? ["DATABASE_URL"] : [])].filter(
    (n) => !env[n]?.trim(),
  );
  if (missing.length) {
    say(`ĐỎ — thiếu biến ${missing.join(", ")}`);
    return 1;
  }
  let target;
  try {
    target = await open(env, willDrop);
    const all = await target.list();
    const found = named
      ? all.filter((c) => c.name === named || c.companyId === named)
      : all.filter((c) => c.due.length > 0 || c.unread > 0);
    if (named && found.length === 0) {
      say("ĐỎ — không có sàn nào tên như vậy, chưa xoá gì");
      return 1;
    }
    for (const c of found)
      say(
        `sàn ${c.name} (${c.companyId}): ${c.due.length} lần nạp quá ${KEEP_DAYS} ngày chưa bỏ chữ gốc` +
          (c.unread ? `; ${c.unread} lần chờ make tin-rao-doc-lai đọc xong` : ""),
      );
    if (!willDrop) {
      const total = found.reduce((n, c) => n + c.due.length, 0);
      say(`chỉ đếm, chưa xoá gì — ${total} lần nạp ở ${found.length} sàn`);
      return 0;
    }
    if (found.length > 1) {
      say("ĐỎ — nhiều sàn trùng tên, chưa xoá gì; nêu mã của sàn ở SAN");
      return 1;
    }
    const [company] = found;
    if (company.due.length === 0) {
      // An import not read yet keeps its text past its days: nothing to drop is then not nothing left.
      say(
        company.unread
          ? `XONG — sàn ${company.name} không còn lần nạp nào bỏ được chữ; ${company.unread} lần vẫn giữ chữ, chờ make tin-rao-doc-lai đọc xong`
          : `XONG — sàn ${company.name} không có chữ gốc quá hạn`,
      );
      return 0;
    }
    if (!company.person) {
      say("ĐỎ — sàn không có Trưởng nhóm nào còn vào được, chưa xoá gì");
      return 1;
    }
    const dropped = await target.drop(company.companyId, company.person, company.due);
    // Any other number than the one counted is red: fewer was left behind, more was never shown to the owner.
    if (dropped !== company.due.length) {
      say(
        `ĐỎ — đếm ${company.due.length} lần nạp mà xoá chữ gốc của ${dropped} ở sàn ${company.name}; chạy lại không có XOA để đếm lại`,
      );
      return 1;
    }
    say(`XONG — đã xoá chữ gốc của ${dropped} lần nạp ở sàn ${company.name}`);
    return 0;
  } catch (err) {
    // A refused connection may carry no message of its own, only a code.
    const why = err instanceof Error ? err.message || err.code || err.name : err;
    say(`ĐỎ — ${hide(why, env)}`);
    return 1;
  } finally {
    await target?.close();
  }
}

async function main() {
  process.exit(await donChuGoc(process.argv[2]));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
