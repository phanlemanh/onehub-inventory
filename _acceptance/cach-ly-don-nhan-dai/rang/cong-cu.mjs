// Tools of the record cach-ly-don-nhan-dai, called by rang/chay.sh.
//   node cong-cu.mjs ds                     names of the cach_ly_% databases on the lane, one per line
//   node cong-cu.mjs co <name>              exit 0 when the database exists, 1 when not
//   node cong-cu.mjs tao <name>             create it
//   node cong-cu.mjs xoa <name>…            drop each, with (force)
//   node cong-cu.mjs pha <kind> <out dir>   a broken copy of the test file in <out dir>, runnable by vitest
//   node cong-cu.mjs bo-chay <out dir>      a copy of db/ whose runner neither refuses a long name nor cleans up
// The lane comes from DB_PORT (or TEST_ADMIN_URL), as in the test file. Every replacement must change the text exactly
// once; otherwise the tool stops with the name of the replacement, so a drifted copy is red by name, not a quiet green.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TEST = join(ROOT, "tests/db/cach-ly-hai-luot.db.test.ts");

function adminUrl() {
  if (process.env.TEST_ADMIN_URL) return process.env.TEST_ADMIN_URL;
  if (!process.env.DB_PORT) throw new Error("cong-cu: DB_PORT is not set");
  return `postgres://postgres:local-only@127.0.0.1:${process.env.DB_PORT}/postgres`;
}

async function admin(fn) {
  const c = new pg.Client({ connectionString: adminUrl() });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

const NAME = /^cach_ly_[a-z0-9_]{1,55}$/;
function checkName(n) {
  if (!NAME.test(n)) throw new Error(`cong-cu: not a scratch database name: ${n}`);
  return n;
}

/** Replaces `from` by `to` in `text`; `from` must occur exactly once. */
function once(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`cong-cu: lần thay «${label}» gặp ${n} chỗ, không phải 1`);
  const out = text.replace(from, () => to);
  if (out === text) throw new Error(`cong-cu: lần thay «${label}» không đổi tệp`);
  return out;
}

/** The test file made runnable from another directory: absolute imports and root. */
function relocated() {
  let t = readFileSync(TEST, "utf8");
  t = once(t, 'from "../support/lane"', `from ${JSON.stringify(join(ROOT, "tests/support/lane"))}`, "nhập lane");
  t = once(t, 'from "../support/temp-dir"', `from ${JSON.stringify(join(ROOT, "tests/support/temp-dir"))}`, "nhập temp-dir");
  t = once(
    t,
    'const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");',
    `const ROOT = ${JSON.stringify(ROOT)};`,
    "gốc kho",
  );
  return t;
}

const BREAKS = {
  // E1: the long tag loses the process mark.
  "nhan-khong-dau": (t) =>
    once(t, 'const tag = OWN + "a".repeat(60 - OWN.length);', 'const tag = "a".repeat(60);', "nhãn dài mất dấu"),
  // E1: the choice of names to drop widens to every name with the prefix, ownership forgotten.
  "don-rong": (t) =>
    once(
      t,
      "return names.filter((n) => n.startsWith(prefix) && isOwn(n, mark, pids));",
      "return names.filter((n) => n.startsWith(prefix));",
      "ownNames bỏ điều kiện của mình",
    ),
  // E2: no clean-up at all, neither in the cases nor at the end.
  "khong-don": (t) =>
    once(
      t,
      'async function dropOwn(prefix = "cach_ly_"): Promise<void> {',
      'async function dropOwn(prefix = "cach_ly_"): Promise<void> {\n  if (prefix) return;',
      "dropOwn không làm gì",
    ),
  // E3: isOwn forgets that the character after the mark must not be a digit.
  "dau-khong-chan": (t) =>
    once(
      t,
      "if (name.startsWith(own) && !/[0-9]/.test(name.charAt(own.length))) return true;",
      "if (name.startsWith(own)) return true;",
      "isOwn bỏ điều kiện ký tự kế",
    ),
  // E3: the LIKE prefix stops escaping, so `_` matches any character again.
  "like-tran": (t) =>
    once(
      t,
      "const likePrefix = (prefix: string): string => `${prefix.replace(/[\\\\%_]/g, (ch) => `\\\\${ch}`)}%`;",
      "const likePrefix = (prefix: string): string => `${prefix}%`;",
      "likePrefix bỏ thoát ký tự",
    ),
};

// E3: namesLike stops building its pattern through likePrefix, so the call site matches `_` as any character.
const NAMES_QUERY = String.raw`"select datname from pg_database where datname like $1 escape '\\'", [`;
BREAKS["goi-tran"] = (t) =>
  once(
    t,
    NAMES_QUERY + "\n        likePrefix(prefix),",
    NAMES_QUERY + "\n        `${prefix}%`,",
    "namesLike bỏ likePrefix",
  );

function pha(kind, out) {
  const brk = BREAKS[kind];
  if (!brk) throw new Error(`cong-cu: không có lần phá ${kind}`);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "cach-ly-hai-luot.db.test.ts"), brk(relocated()));
  writeFileSync(
    join(out, "vitest.config.mjs"),
    [
      'import { defineConfig } from "vitest/config";',
      "export default defineConfig({",
      `  root: ${JSON.stringify(out)},`,
      "  test: {",
      '    include: ["*.db.test.ts"],',
      "    fileParallelism: false,",
      `    globalSetup: [${JSON.stringify(join(ROOT, "tests/support/temp-root.ts"))}],`,
      "    testTimeout: 60_000,",
      "    hookTimeout: 120_000,",
      "  },",
      "});",
      "",
    ].join("\n"),
  );
}

function boChay(out) {
  cpSync(join(ROOT, "db"), join(out, "db"), { recursive: true });
  const f = join(out, "db/scripts/cach-ly.sh");
  let t = readFileSync(f, "utf8");
  t = once(t, "\nTEN_TOI_DA=63\n", "\nTEN_TOI_DA=999\n", "bỏ trần 63 ký tự");
  t = once(t, "\ntrap cleanup EXIT\n", "\n", "bỏ bẫy dọn khi thoát");
  t = once(t, "\ntrap 'exit 143' TERM\n", "\n", "bỏ bẫy TERM");
  writeFileSync(f, t);
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === "ds") {
    const rows = await admin(
      async (c) =>
        (await c.query("select datname from pg_database where left(datname, 8) = 'cach_ly_' order by 1")).rows,
    );
    for (const r of rows) console.log(r.datname);
  } else if (cmd === "co") {
    const n = checkName(args[0]);
    const ok = await admin(
      async (c) => (await c.query("select 1 from pg_database where datname = $1", [n])).rowCount === 1,
    );
    process.exit(ok ? 0 : 1);
  } else if (cmd === "tao") {
    const n = checkName(args[0]);
    await admin((c) => c.query(`create database ${n}`));
  } else if (cmd === "xoa") {
    for (const a of args) {
      const n = checkName(a);
      await admin((c) => c.query(`drop database if exists ${n} with (force)`));
    }
  } else if (cmd === "pha") {
    pha(args[0], resolve(args[1]));
  } else if (cmd === "bo-chay") {
    boChay(resolve(args[0]));
  } else {
    console.error("cong-cu: ds | co <tên> | tao <tên> | xoa <tên>… | pha <kiểu> <thư mục> | bo-chay <thư mục>");
    process.exit(2);
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(2);
}
