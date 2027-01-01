// make deploy / make rollback with a fake `vercel` and a fake `psql` first on PATH, a stub isolation command and a fake
// health server (row moi-truong-thu-va-ban-that, E1–E4). The matrix of red steps is the header of
// _acceptance/moi-truong-thu-va-ban-that/evals.yaml: each ENV × each red step on its own.
// Row dat-khoa-mot-lenh (E4–E7) added two steps — vai-dang-nhap and bien — a fake Vercel API on the same server, and
// the cells of the header of _acceptance/dat-khoa-mot-lenh/evals.yaml.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  healthOf,
  VAI_CUA_TU_CHOI,
  VAI_KHONG_NOI,
  VAI_LY_DO,
} from "../../src/modules/identity/health";
import {
  CHECK_LOGIN_ROLE_SQL,
  type DbClient,
  type DbPool,
} from "../../src/modules/identity/with-company";
import { limitOf } from "../../src/modules/imports/suggest";
import { tempDir } from "../../tests/support/temp-dir";
import { OPTIONAL } from "./dat-khoa.mjs";
import { donAnh } from "./don-anh.mjs";
import { donChuGoc } from "./don-chu-goc.mjs";
import { photoStoreKeyProblem, redact } from "./kiem-nhanh.mjs";
import {
  aiLimitProblem,
  confirmedKeys,
  needsBoSau,
  phanLoaiLoiDangNhap,
  refusedItems,
  STEPS as STEPS_CODE,
  tenMienPlan,
  OPTIONAL_VERCEL_VARS,
  VERCEL_VARS,
} from "./len-ban.mjs";
import { parseVerifier, scramKeys, scramVerifier, serverCheck } from "./scram.mjs";
import { cauDan, hangKhop, hangSoTay } from "./so-tay.mjs";

// The app's own reader of the limits is server code; the test only calls its pure function.
vi.mock("server-only", () => ({}));

const HERE = resolve(__dirname);
const LEN_BAN = join(HERE, "len-ban.mjs");
const LUI_BAN = join(HERE, "lui-ban.mjs");
const KIEM_NHANH = join(HERE, "kiem-nhanh.mjs");
const DON_ANH = join(HERE, "don-anh.mjs");
const DON_CHU_GOC = join(HERE, "don-chu-goc.mjs");
const DEPLOY_MK = resolve(HERE, "../../mk/deploy.mk");

type Env = "staging" | "production";
/** The step order of make deploy, read from the code itself (row bien-do-sau-xoay-mat-khau): no copy to drift. */
const STEPS = STEPS_CODE as Record<Env, string[]>;
const COMMON = [
  "VERCEL_TOKEN",
  "VERCEL_ORG_ID",
  "VERCEL_PROJECT_ID",
  "MIGRATE_DATABASE_URL",
  "LOGIN_DB_PASSWORD",
  "AUTH_SECRET",
  "RESEND_API_KEY",
  "MAIL_FROM",
  "APP_URL",
  // Row 15 (decision 0064): staging and production keep photo bytes in the Supabase project's private store.
  "SUPABASE_URL",
  "PHOTO_STORE_KEY",
];
const REQUIRED: Record<Env, string[]> = {
  staging: COMMON,
  production: [...COMMON, "STAGING_APP_URL"],
};
const SECRETS = [
  "VERCEL_TOKEN",
  "VERCEL_ORG_ID",
  "VERCEL_PROJECT_ID",
  "MIGRATE_DATABASE_URL",
  "AUTH_SECRET",
  "RESEND_API_KEY",
  "PHOTO_STORE_KEY",
  "ANTHROPIC_API_KEY",
  "MESSAGING_SERVICE_KEY",
];
/** The owner's Session pooler string of the fake target; its password is a marker. */
const MIGRATE_URL =
  "postgresql://postgres.abcdefghijklmnopqrst:moc-bi-mat-MIGRATE_DATABASE_URL@pooler.example.test:5432/postgres";
/** The login role's password: letters and digits, so it cannot carry the moc-bi-mat- marker; checked on its own. */
const LOGIN_PW = "MocBiMatLoginPassword0123456789";
/**
 * An obviously fake Supabase «Secret key» for the photo store: the prefix the check wants, then the marker. Built in two
 * parts so the tracked-file secret scan (tests/khong-khoa-bi-mat.test.ts) does not read it as a real key.
 */
const PHOTO_KEY = `sb${"_secret_"}moc-bi-mat-PHOTO_STORE_KEY`;
const FORBIDDEN = ["MIGRATE_DATABASE_URL", "LOGIN_CODE_OUTBOX", "NEXT_PUBLIC_E2E_BUTTON_RECORD"];
const OLD = "0123456789abcdef0123456789abcdef01234567";

// The domain (APP_URL, path /ten-mien) is an alias: the file ten-mien holds the id of the deployment it points to, or is
// absent when it was never attached. `inspect <id or host> --json` answers like vercel@65.9.0 — GET
// /v13/deployments/<id or host>, an alias resolving to the deployment it points to — with `{ id, name, url, target,
// readyState, createdAt }` on stdout, and exits 1 with an error on stderr when there is none. `promote` and
// `rollback` take an id or url and move the alias; `rollback-khong-doi` makes rollback exit 0 without moving it.
const FAKE_VERCEL = `#!/usr/bin/env node
const fs = require("fs"), path = require("path");
const dir = process.env.FAKE_DIR, a = process.argv.slice(2), cmd = a[0];
const has = (n) => fs.existsSync(path.join(dir, n));
const read = (n) => fs.readFileSync(path.join(dir, n), "utf8");
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " vercel " + a.join(" ") + "\\n");
if (process.env.VNRE_API_KEY) fs.appendFileSync(path.join(dir, "vercel-thay-khoa-vnre"), cmd + "\\n");
if (has("fail-" + cmd)) { console.error("fake vercel " + cmd + " failed"); process.exit(1); }
const bare = (u) => String(u).replace(/^https?:\\/\\//, "").replace(/\\/+$/, "");
const all = () => (has("list.json") ? JSON.parse(read("list.json")).deployments : []);
const find = (x) => {
  if (/\\/ten-mien$/.test(bare(x))) return has("ten-mien") ? all().find((d) => d.id === read("ten-mien").trim()) : undefined;
  return all().find((d) => d.id === x || bare(d.url) === bare(x));
};
if (cmd === "deploy") { console.error("Inspect: https://vercel.example.test/x"); console.log(read("deploy-url").trim()); }
if (cmd === "promote" || cmd === "rollback") {
  const d = find(a[1]);
  if (!d) { console.error("Error: Can't find the deployment " + a[1]); process.exit(1); }
  if (!(cmd === "rollback" && has("rollback-khong-doi"))) fs.writeFileSync(path.join(dir, "ten-mien"), d.id);
}
if (cmd === "inspect") {
  const d = has("fail-inspect-" + bare(a[1]).split("/").pop()) ? undefined : find(a[1]);
  if (!d) { console.error('Error: Can\\'t find the deployment "' + a[1] + '" under the context'); process.exit(1); }
  console.log(JSON.stringify({ id: d.id, name: "onehub-inventory", url: d.url, target: "production", readyState: d.state, createdAt: d.createdAt }, null, 2));
}
if (cmd === "list") process.stdout.write(has("list.json") ? read("list.json") : '{"deployments":[]}');
`;

// Answers the statements of db/scripts/migrate.sh and of len-ban.mjs; the ledger is the file schema_migrations.
const FAKE_PSQL = `#!/usr/bin/env node
const fs = require("fs"), path = require("path");
const dir = process.env.FAKE_DIR, a = process.argv.slice(2), st = path.join(dir, "schema_migrations");
if (fs.existsSync(path.join(dir, "psql-down"))) { console.error("psql: error: connection refused"); process.exit(2); }
const c = a.indexOf("-c");
if (c >= 0) {
  const sql = a[c + 1];
  if (/to_regclass/.test(sql)) console.log(fs.existsSync(st) ? "t" : "f");
  else if (/create table if not exists public.schema_migrations/.test(sql)) { if (!fs.existsSync(st)) fs.writeFileSync(st, ""); }
  else if (/'#het '/.test(sql)) {
    // migrate.sh's whole-ledger read: every name in order, then «#het <count>», as Postgres answers it.
    const names = (fs.existsSync(st) ? fs.readFileSync(st, "utf8") : "").split("\\n").filter(Boolean).sort();
    process.stdout.write(names.map((n) => n + "\\n").join("") + "#het " + names.length + "\\n");
  }
  else if (/select name from public.schema_migrations/.test(sql)) process.stdout.write(fs.existsSync(st) ? fs.readFileSync(st, "utf8") : "");
  process.exit(0);
}
const sql = fs.readFileSync(0, "utf8");
if (/^alter role quy_hang_login password /.test(sql)) {
  fs.writeFileSync(path.join(dir, "vai.sql"), sql);
  fs.writeFileSync(path.join(dir, "vai.argv"), a.join(" "));
  fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " psql vai\\n");
  if (fs.existsSync(path.join(dir, "vai-chua-co"))) { console.error('psql:<stdin>:1: ERROR:  role "quy_hang_login" does not exist'); process.exit(3); }
  if (fs.existsSync(path.join(dir, "vai-in-gia-tri"))) {
    console.error("psql: error: connection to " + a[a.indexOf("-d") + 1] + " failed for password " + (process.env.LOGIN_DB_PASSWORD || ""));
    process.exit(2);
  }
  process.exit(0);
}
if (/fake-loi/.test(sql)) { console.error('ERROR:  syntax error at or near "fake-loi"'); process.exit(3); }
const m = sql.match(/insert into public.schema_migrations \\(name\\) values \\('([^']+)'\\)/);
fs.appendFileSync(st, m[1] + "\\n");
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " psql ap " + m[1] + "\\n");
`;

// Stands in for the pg driver's sign-in check (LOGIN_CHECK_CMD). Like Postgres, the role signs in once its password has
// been set (the fake psql wrote vai.sql), or when the case says it is already set (vai-dang-nhap-duoc). It records the
// login user, its argument count, and only sha256 digests of the password and the connection string it was handed — no
// value of the environment is written to disk (G-2811-111).
// Row loi-dua-ban-noi-dung-loi-goc: a refusal prints one line `<code> <message>`, as the driver's error would carry —
// the content of thu-loi with {PW}, {PW_ENC}, {URL}, {MIG} replaced by the values it was handed (so a case can put a
// secret in the message), else Postgres's own wrong-password error.
const FAKE_THU_DANG_NHAP = `#!/usr/bin/env node
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const dir = process.env.FAKE_DIR, raw = process.env.LOGIN_DATABASE_URL || "", u = new URL(raw || "postgres://x@y/z");
const h = (v) => crypto.createHash("sha256").update(v).digest("hex");
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " thu-dang-nhap " + decodeURIComponent(u.username) + " " + process.argv.slice(2).length + "\\n");
fs.writeFileSync(path.join(dir, "thu.sha"), h(decodeURIComponent(u.password)) + " " + h(raw));
const refuse = () => {
  const f = path.join(dir, "thu-loi");
  const pw = process.env.LOGIN_DB_PASSWORD || "";
  const line = fs.existsSync(f)
    ? fs.readFileSync(f, "utf8").trim()
        .split("{PW_ENC}").join(encodeURIComponent(pw))
        .split("{PW}").join(pw)
        .split("{URL}").join(raw)
        .split("{MIG}").join(process.env.MIGRATE_DATABASE_URL || "")
    : '28P01 password authentication failed for user "quy_hang_login"';
  console.log(line);
  process.exit(1);
};
// The pooler of 28–29/11: after a set it can refuse the role a few more times (vai-tu-choi-sau-dat holds how many), or
// for good (vai-khong-bao-gio).
const set = fs.existsSync(path.join(dir, "vai.sql"));
const left = path.join(dir, "vai-tu-choi-sau-dat");
if (set && fs.existsSync(path.join(dir, "vai-khong-bao-gio"))) refuse();
if (set && fs.existsSync(left)) {
  const n = Number(fs.readFileSync(left, "utf8"));
  if (n > 0) { fs.writeFileSync(left, String(n - 1)); refuse(); }
}
if (fs.existsSync(path.join(dir, "vai-dang-nhap-duoc")) || set) process.exit(0);
refuse();
`;

const FAKE_CACH_LY = `#!/usr/bin/env node
const fs = require("fs"), path = require("path");
const dir = process.env.FAKE_DIR;
const vars = ["MIGRATE_DATABASE_URL", "LOGIN_DATABASE_URL"].filter((n) => process.env[n]).length;
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " cach-ly " + vars + " bien\\n");
console.log("ok bang-cong-ty-ep-luat-dong");
if (fs.existsSync(path.join(dir, "cach-ly-in-bien"))) { console.error("psql: không nối được " + process.env.MIGRATE_DATABASE_URL + " · " + process.env.LOGIN_DATABASE_URL); }
if (fs.existsSync(path.join(dir, "cach-ly-do"))) { console.log("bang khong ep luat dong: listing"); process.exit(1); }
console.log("ok vai-supabase-khong-quyen\\nok vai-dang-nhap-khong-chu\\nok phien-dang-nhap-khong-thay-dong\\ncach-ly-dich: 4 ca đạt");
`;

// Row DT-11: stands in for db/scripts/nap-du-an-vnre.ts. It logs the user names of its two connections and prints the key
// it was given, so a case can prove that the log hides it. The file vnre-hong makes it fail with the real command's
// line; vnre-vo makes it die without a word. The real load runs in tests/db/danh-muc-du-an-vnre.db.test.ts.
const FAKE_NAP_VNRE = `#!/usr/bin/env node
const fs = require("fs"), path = require("path");
const dir = process.env.FAKE_DIR, has = (f) => fs.existsSync(path.join(dir, f));
const user = (v) => { try { return decodeURIComponent(new URL(v).username).split(".")[0]; } catch { return "-"; } };
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " nap-du-an-vnre " + user(process.env.MIGRATE_DATABASE_URL) + " " + user(process.env.DATABASE_URL) + "\\n");
console.error("khoá: " + process.env.VNRE_API_KEY);
if (has("vnre-vo")) process.exit(9);
if (has("vnre-hong")) { console.log("nap-du-an-vnre: giữ danh mục dự án cũ — VNRE trả mã 503"); process.exit(1); }
console.log("nap-du-an-vnre: xong — đọc 3 dự án trong 1 lượt gọi");
`;

// Row NT-G: stands in for db/scripts/nap-danh-muc.ts, given the folder db/danh-muc of the repository as its last
// argument. It prints the real command's lines. It refuses the whole folder when a file has a key outside the file
// shape (the reader's «column not allowed»), before anything is written. Otherwise the units it read join the catalog
// file danh-muc.json, keyed by UPI, so a unit already there adds nothing. Then the pending units of cho-khop.json that
// have a project match when the catalog has their code in that project, each once; a company with no CompanyAdmin
// (admin false) is skipped on one line. It logs only the user names of the two connections it was handed, never a
// value. The real command's refusal runs in «danh-muc: tệp bị từ chối» below; its load and match on Postgres are E3
// and E7 of tests/db/danh-muc-thap-tang.db.test.ts.
const FAKE_NAP_DANH_MUC = `#!/usr/bin/env node
const fs = require("fs"), path = require("path");
const dir = process.env.FAKE_DIR, src = process.argv[process.argv.length - 1];
const user = (v) => { try { return decodeURIComponent(new URL(v).username).split(".")[0]; } catch { return "-"; } };
fs.appendFileSync(path.join(dir, "calls.log"), Date.now() + " nap-danh-muc " + user(process.env.MIGRATE_DATABASE_URL) + " " + user(process.env.DATABASE_URL) + " " + path.basename(src) + "\\n");
const say = (t) => console.log("nap-danh-muc: " + t);
const files = fs.existsSync(src) ? fs.readdirSync(src).filter((f) => f.endsWith(".json")).sort() : [];
const read = files.map((f) => ({ f, j: JSON.parse(fs.readFileSync(path.join(src, f), "utf8")) }));
const bad = [];
for (const x of read) for (const k of Object.keys(x.j)) if (!["project", "complexes", "rows"].includes(k)) bad.push([x.f, k]);
if (bad.length) {
  for (const [f, k] of bad) say("từ chối " + f + " " + k + ": column not allowed");
  say("từ chối " + new Set(bad.map((b) => b[0])).size + " tệp — chưa ghi gì");
  process.exit(1);
}
const st = path.join(dir, "danh-muc.json");
const have = new Set(fs.existsSync(st) ? JSON.parse(fs.readFileSync(st, "utf8")) : []);
let loaded = 0;
for (const { j } of read) for (const r of j.rows) for (const u of r.units) {
  const upi = (j.project.slug + "-" + r.code + "-" + u.number).toLowerCase();
  if (!have.has(upi)) { have.add(upi); loaded++; }
}
fs.writeFileSync(st, JSON.stringify([...have]));
say(files.length + " tệp, thêm " + loaded + " căn");
console.log("đã có, giữ nguyên: 0");
const pf = path.join(dir, "cho-khop.json");
const pending = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, "utf8")) : [];
let matched = 0;
const companies = new Set(), skipped = new Set();
for (const p of pending) {
  if (p.matched || !p.project) continue;
  if (!p.admin) { skipped.add(p.company); continue; }
  companies.add(p.company);
  if (have.has((p.project + "-" + p.code).toLowerCase())) { p.matched = true; matched++; }
}
fs.writeFileSync(pf, JSON.stringify(pending));
for (const c of skipped) say("bỏ qua sàn " + c + " — sàn không có Quản trị sàn để khớp thay");
say("khớp " + matched + " căn chờ ở " + companies.size + " sàn");
say("xong — thêm " + loaded + " căn, giữ nguyên 0, khớp " + matched);
`;

interface Health {
  [key: string]: unknown;
}

interface Ctx {
  root: string;
  repo: string;
  fake: string;
  bin: string;
  base: string;
  head: string;
  env: Record<string, string>;
  /** Health per path prefix; the domain (/ten-mien) serves whichever deployment the fake vercel pointed it at. */
  health: Record<string, Health | "drop">;
  proto: Record<string, number>;
  domainOverride?: Health;
  host: string;
  /** Answers for the domain's next health reads, one each, before the usual ones: "drop" closes, "text" is not JSON. */
  domainSeq?: (Health | "drop" | "text")[];
  /** Answers for the new deployment's next health reads, one each, before the usual one. */
  newSeq?: Health[];
  requests: { t: number; path: string }[];
  /** Calls to the fake Vercel API, in order, with the parsed body of each write. */
  api: { t: number; method: string; path: string; auth: string; body: unknown }[];
  /** Variable names the fake Vercel project already holds, and the status its API answers with. */
  vercelEnvs: string[];
  apiStatus: number;
  /**
   * Row bien-vercel-tu-choi: the reply to one call, when a case sets it — a string body is sent raw (not JSON). Unset,
   * the fake answers in the documented shape: GET 200 `{ envs }`, POST 201 `{ created: <the eight posted>, failed: [] }`.
   */
  vercelReply: { get?: Reply; post?: Reply };
  /** Every body the fake Vercel API sent, in order. */
  served: { method: string; text: string }[];
}

interface Reply {
  status: number;
  body: unknown;
}

interface Listed {
  id: string;
  url: string;
  createdAt: number;
  state: string;
  meta: { onehub_commit: string };
}

const T0 = Date.UTC(2026, 10, 1, 8, 0, 0);
const HOUR = 3_600_000;

/** The READY production deployments `vercel list --json` returns; `path` is the fake server's prefix of each. */
function setList(
  ctx: Ctx,
  ds: { id: string; path: string; createdAt: number; commit: string }[],
): void {
  const deployments: Listed[] = ds.map((d) => ({
    id: d.id,
    // `vercel list --json` gives bare hosts, `vercel deploy` prints `https://host`.
    url: `${ctx.host}/${d.path}`,
    createdAt: d.createdAt,
    state: "READY",
    meta: { onehub_commit: d.commit },
  }));
  writeFileSync(join(ctx.fake, "list.json"), JSON.stringify({ deployments }));
}

function listed(ctx: Ctx): Listed[] {
  const file = join(ctx.fake, "list.json");
  return existsSync(file)
    ? (JSON.parse(readFileSync(file, "utf8")) as { deployments: Listed[] }).deployments
    : [];
}

/** Points the domain alias at a deployment id, or detaches it (never attached). */
function pointDomain(ctx: Ctx, id: string | null): void {
  const file = join(ctx.fake, "ten-mien");
  if (id) writeFileSync(file, id);
  else rmSync(file, { force: true });
}

function domainId(ctx: Ctx): string | null {
  const file = join(ctx.fake, "ten-mien");
  return existsSync(file) ? readFileSync(file, "utf8").trim() : null;
}

/** The printed list, newest first, as the operator sees it; `holder` is the id the domain points to. */
function listLines(prefix: string, ctx: Ctx, holder: string | null): string[] {
  return [...listed(ctx)]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(
      (d) =>
        `${prefix}: bản ${d.id} · ${d.url} · commit ${d.meta.onehub_commit.slice(0, 7)} · tạo ${new Date(d.createdAt).toISOString()}${d.id === holder ? " · tên miền đang ở đây" : ""}`,
    );
}

const ask = (prefix: string, appEnv: Env) =>
  `${prefix}: chọn bản chạy tốt gần nhất trong danh sách, rồi gõ: make rollback ENV=${appEnv} BAN=<id>`;

const servers: Server[] = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map((s) => new Promise((r) => s.close(() => r(null)))));
});

function git(cwd: string, ...args: string[]): string {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
}

function exe(path: string, text: string): void {
  writeFileSync(path, text);
  chmodSync(path, 0o755);
}

interface Setup {
  vercelJson?: unknown;
  migrations?: Record<string, string>;
  /** Row NT-G: files of db/danh-muc/ in the repository, committed with it. */
  catalog?: Record<string, string>;
}

async function fresh(appEnv: Env, setup: Setup = {}): Promise<Ctx> {
  const root = tempDir("deploy-");
  const repo = join(root, "repo");
  const fake = join(root, "fake");
  const bin = join(root, "bin");
  for (const d of [repo, fake, bin, join(repo, "db", "migrations")])
    mkdirSync(d, { recursive: true });
  exe(join(bin, "vercel"), FAKE_VERCEL);
  exe(join(bin, "psql"), FAKE_PSQL);
  exe(join(bin, "cach-ly"), FAKE_CACH_LY);
  exe(join(bin, "thu-dang-nhap"), FAKE_THU_DANG_NHAP);
  exe(join(bin, "nap-danh-muc"), FAKE_NAP_DANH_MUC);
  exe(join(bin, "nap-du-an-vnre"), FAKE_NAP_VNRE);

  writeFileSync(
    join(repo, "vercel.json"),
    JSON.stringify(setup.vercelJson ?? { regions: ["sin1"], git: { deploymentEnabled: false } }),
  );
  const migrations = setup.migrations ?? {
    "001_a.sql": "create table a (id int);\n",
    "002_b.sql": "alter table a add column b int;\n",
  };
  for (const [name, text] of Object.entries(migrations)) {
    writeFileSync(join(repo, "db", "migrations", name), text);
  }
  if (setup.catalog) {
    mkdirSync(join(repo, "db", "danh-muc"), { recursive: true });
    for (const [name, text] of Object.entries(setup.catalog))
      writeFileSync(join(repo, "db", "danh-muc", name), text);
  }
  git(repo, "init", "-q", "-b", "main");
  git(repo, "-c", "user.email=t@example.test", "-c", "user.name=t", "add", ".");
  git(
    repo,
    "-c",
    "user.email=t@example.test",
    "-c",
    "user.name=t",
    "-c",
    "core.hooksPath=/dev/null",
    "commit",
    "-q",
    "-m",
    "x",
  );
  const head = git(repo, "rev-parse", "HEAD");
  // 001 already ran on the target.
  writeFileSync(join(fake, "schema_migrations"), "001_a.sql\n");

  const ctx: Ctx = {
    root,
    repo,
    fake,
    bin,
    base: "",
    head,
    env: {},
    health: {},
    proto: {},
    requests: [],
    api: [],
    vercelEnvs: [],
    apiStatus: 200,
    vercelReply: {},
    served: [],
  };
  const server = createServer((req, res) => {
    const path = req.url ?? "/";
    ctx.requests.push({ t: Date.now(), path });
    if (path.startsWith("/vercel-api/")) {
      let text = "";
      req.on("data", (b) => (text += b));
      req.on("end", () => {
        const t = Date.now();
        const method = req.method ?? "GET";
        const bare = path.slice("/vercel-api".length);
        ctx.api.push({
          t,
          method,
          path: bare,
          auth: String(req.headers["authorization"] ?? ""),
          body: text ? JSON.parse(text) : undefined,
        });
        // The log names no id: ids are redacted like secrets, and calls.log is checked for markers.
        appendFileSync(
          join(fake, "calls.log"),
          `${t} api ${method} ${bare.split("?")[0].replace(/projects\/[^/]+/, "projects/<id>")}\n`,
        );
        res.setHeader("content-type", "application/json");
        const send = (status: number, payload: unknown) => {
          const out = typeof payload === "string" ? payload : JSON.stringify(payload);
          ctx.served.push({ method, text: out });
          res.statusCode = status;
          res.end(out);
        };
        if (ctx.apiStatus !== 200) return send(ctx.apiStatus, { error: { code: "forbidden" } });
        const set = method === "GET" ? ctx.vercelReply.get : ctx.vercelReply.post;
        if (set) return send(set.status, set.body);
        if (method === "GET") return send(200, { envs: ctx.vercelEnvs.map((key) => ({ key })) });
        const posted = (text ? JSON.parse(text) : []) as VercelVar[];
        send(201, {
          created: posted.map(({ key, type, value, target }) => ({ key, type, value, target })),
          failed: [],
        });
      });
      return;
    }
    let prefix = "/" + (path.split("/")[1] ?? "");
    const rest = path.slice(prefix.length);
    if (prefix === "/ten-mien") {
      const next = rest === "/api/v1/health" ? ctx.domainSeq?.shift() : undefined;
      if (next === "drop") {
        req.socket.destroy();
        return;
      }
      if (next === "text") {
        res.statusCode = 502;
        res.end("Bad gateway");
        return;
      }
      if (next) {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(next));
        return;
      }
      if (rest === "/api/v1/health" && ctx.domainOverride) {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(ctx.domainOverride));
        return;
      }
      const id = existsSync(join(fake, "ten-mien"))
        ? readFileSync(join(fake, "ten-mien"), "utf8").trim()
        : "";
      const target = listed(ctx).find((d) => d.id === id)?.url ?? "";
      prefix = "/" + (target.replace(/^(?:https?:\/\/)?[^/]+/, "").split("/")[1] ?? "");
    }
    const fromSeq =
      prefix === "/ban-moi" && rest === "/api/v1/health" ? ctx.newSeq?.shift() : undefined;
    const h = fromSeq ?? ctx.health[prefix];
    if (h === "drop") {
      req.socket.destroy();
      return;
    }
    if (rest === "/api/v1/health" && h) {
      res.setHeader("content-type", "application/json");
      res.statusCode = h["ok"] === true ? 200 : 503;
      res.end(JSON.stringify(h));
      return;
    }
    res.statusCode = rest.startsWith("/proto/") ? (ctx.proto[prefix] ?? 404) : 404;
    res.end("not found");
  });
  servers.push(server);
  await new Promise((r) => server.listen(0, "127.0.0.1", () => r(null)));
  ctx.base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  // `vercel list --json` gives bare hosts, `vercel deploy` prints `https://host`: the fake list uses bare hosts.
  ctx.host = ctx.base.replace(/^https?:\/\//, "");

  ctx.health["/ban-moi"] = { ok: true, commit: head, env: appEnv, vai: "dat" };
  ctx.health["/ban-cu"] = { ok: true, commit: OLD, env: appEnv, vai: "dat" };
  ctx.health["/ban-thu"] = { ok: true, commit: head, env: "staging", vai: "dat" };
  writeFileSync(join(fake, "deploy-url"), `${ctx.base}/ban-moi\n`);
  setList(ctx, [
    { id: "dpl_cu", path: "ban-cu", createdAt: T0, commit: OLD },
    { id: "dpl_moi", path: "ban-moi", createdAt: T0 + 2 * HOUR, commit: head },
  ]);
  pointDomain(ctx, "dpl_cu");

  ctx.env = {
    PATH: `${bin}:${process.env["PATH"]}`,
    HOME: process.env["HOME"] ?? root,
    TMPDIR: process.env["TMPDIR"] ?? root,
    FAKE_DIR: fake,
    CACH_LY_CMD: join(bin, "cach-ly"),
    LOGIN_CHECK_CMD: join(bin, "thu-dang-nhap"),
    DANH_MUC_CMD: join(bin, "nap-danh-muc"),
    DU_AN_VNRE_CMD: join(bin, "nap-du-an-vnre"),
    VERCEL_TOKEN: "moc-bi-mat-VERCEL_TOKEN",
    VERCEL_ORG_ID: "moc-bi-mat-VERCEL_ORG_ID",
    VERCEL_PROJECT_ID: "moc-bi-mat-VERCEL_PROJECT_ID",
    VERCEL_API_URL: `${ctx.base}/vercel-api`,
    MIGRATE_DATABASE_URL: MIGRATE_URL,
    LOGIN_DB_PASSWORD: LOGIN_PW,
    AUTH_SECRET: "moc-bi-mat-AUTH_SECRET",
    RESEND_API_KEY: "moc-bi-mat-RESEND_API_KEY",
    MAIL_FROM: "OneHub Inventory <no-reply@onehub.center>",
    APP_URL: `${ctx.base}/ten-mien`,
    SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co",
    PHOTO_STORE_KEY: PHOTO_KEY,
    // The new deployment's health is read again without waiting; the default wait is for the real pooler.
    KIEM_NHANH_CHO_MS: "0",
  };
  if (appEnv === "production") ctx.env["STAGING_APP_URL"] = `${ctx.base}/ban-thu`;
  return ctx;
}

interface Run {
  code: number;
  stdout: string;
  stderr: string;
  lines: string[];
  calls: string[];
  vercel: string[];
}

function run(ctx: Ctx, cmd: string, args: string[]): Promise<Run> {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd: ctx.repo, env: ctx.env });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (b) => (stdout += b));
    child.stderr.on("data", (b) => (stderr += b));
    child.on("close", (code) => {
      const log = join(ctx.fake, "calls.log");
      const calls = existsSync(log)
        ? readFileSync(log, "utf8")
            .split("\n")
            .filter(Boolean)
            .map((l) => l.replace(/^\d+ /, ""))
        : [];
      done({
        code: code ?? 1,
        stdout,
        stderr,
        lines: stdout.split("\n").filter(Boolean),
        calls,
        vercel: calls.filter((c) => c.startsWith("vercel ")),
      });
    });
  });
}

const deploy = (ctx: Ctx, appEnv: Env) => run(ctx, "node", [LEN_BAN, appEnv]);
const rollback = (ctx: Ctx, appEnv: Env) => run(ctx, "node", [LUI_BAN, appEnv]);

function applied(ctx: Ctx): string[] {
  return readFileSync(join(ctx.fake, "schema_migrations"), "utf8").split("\n").filter(Boolean);
}

/** The first secret value found in `text`, named; null when none. Every secret of the fixture is `moc-bi-mat-<NAME>`. */
function markerLeak(text: string): string | null {
  for (const name of SECRETS)
    if (text.includes(`moc-bi-mat-${name}`)) return `giá trị của ${name} lộ ra`;
  if (text.includes("moc-bi-mat-")) return "giá trị bí mật lộ ra";
  if (text.includes(LOGIN_PW)) return "giá trị của LOGIN_DB_PASSWORD lộ ra";
  return null;
}

function runText(r: Run): string {
  return `${r.stdout}\n${r.stderr}\n${r.calls.join("\n")}`;
}

function expectNoMarker(_ctx: Ctx, r: Run): void {
  expect(markerLeak(runText(r))).toBeNull();
}

/** How many times the fake psql received the statement that sets the login role's password. */
function vaiCalls(r: Run): number {
  return r.calls.filter((c) => c === "psql vai").length;
}

function expectGreen(ctx: Ctx, appEnv: Env, r: Run): void {
  expect(r.code, r.stdout + r.stderr).toBe(0);
  expect(r.lines).toEqual([
    ...STEPS[appEnv].map((s) => `deploy ${appEnv}: ${s} đạt`),
    `deploy ${appEnv}: xong ${ctx.head.slice(0, 7)}`,
  ]);
  const url = `${ctx.base}/ban-moi`;
  expect(r.vercel).toEqual([
    "vercel pull --yes --environment=production",
    "vercel build --prod",
    `vercel deploy --prebuilt --prod --skip-domain --meta onehub_commit=${ctx.head} --env COMMIT_SHA=${ctx.head}`,
    // Before the promote: the new deployment's id, then the deployment the domain points to, read from the domain.
    `vercel inspect ${ctx.host}/ban-moi --json`,
    `vercel inspect ${ctx.host}/ten-mien --json`,
    `vercel promote ${url} --yes`,
  ]);
  expect(domainId(ctx)).toBe("dpl_moi");
  // The pending migration ran before the first vercel call.
  const firstVercel = r.calls.findIndex((c) => c.startsWith("vercel "));
  const apply = r.calls.indexOf("psql ap 002_b.sql");
  expect(apply).toBeGreaterThanOrEqual(0);
  expect(apply).toBeLessThan(firstVercel);
  expect(applied(ctx)).toEqual(["001_a.sql", "002_b.sql"]);
  // Row bien-do-sau-xoay-mat-khau: migrations, then the variables to Vercel, then the login role's password (exactly
  // once), then the first vercel call — so a Vercel failure never changes the password.
  const post = r.calls.indexOf("api POST /v10/projects/<id>/env");
  const vai = r.calls.indexOf("psql vai");
  expect(post).toBeGreaterThan(apply);
  expect(vai).toBeGreaterThan(post);
  expect(vai).toBeLessThan(firstVercel);
  expect(vaiCalls(r)).toBe(1);
  expect(ctx.api.map((c) => `${c.method} ${c.path}`)).toEqual([
    `GET /v9/projects/moc-bi-mat-VERCEL_PROJECT_ID/env?teamId=moc-bi-mat-VERCEL_ORG_ID`,
    `POST /v10/projects/moc-bi-mat-VERCEL_PROJECT_ID/env?upsert=true&teamId=moc-bi-mat-VERCEL_ORG_ID`,
  ]);
  expectNoMarker(ctx, r);
}

describe("make deploy — green", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`${appEnv} xanh qua make: chín bước đạt, vercel đúng thứ tự, migration trước vercel`, async () => {
      const ctx = await fresh(appEnv);
      const r = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "deploy", `ENV=${appEnv}`]);
      expectGreen(ctx, appEnv, r);
      expect(r.calls).toContain("cach-ly 2 bien");
    });

    it(`${appEnv}: bộ kiểm cách ly chạy trên chính cơ sở dữ liệu đích, sau vai-dang-nhap, trước vercel deploy`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code).toBe(0);
      const at = STEPS[appEnv].indexOf("cach-ly");
      expect(at).toBeGreaterThan(STEPS[appEnv].indexOf("vai-dang-nhap"));
      expect(at).toBeLessThan(STEPS[appEnv].indexOf("dung"));
      expect(r.lines).toContain(`deploy ${appEnv}: cach-ly đạt`);
      // The suite sees both connection strings, runs once, after the login password is set and before any vercel call.
      const isolation = r.calls.flatMap((c, i) => (c.startsWith("cach-ly") ? [i] : []));
      expect(isolation).toHaveLength(1);
      expect(r.calls[isolation[0]!]).toBe("cach-ly 2 bien");
      expect(isolation[0]!).toBeGreaterThan(r.calls.indexOf("psql vai"));
      const firstVercel = r.calls.findIndex((c) => c.startsWith("vercel "));
      expect(firstVercel).toBeGreaterThan(isolation[0]!);
    });

    it(`${appEnv}: promote chỉ sau kiem-nhanh đạt trên địa chỉ bản mới`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code).toBe(0);
      const log = readFileSync(join(ctx.fake, "calls.log"), "utf8").split("\n");
      const promoteAt = Number(log.find((l) => / vercel promote /.test(l))?.split(" ")[0]);
      const checks = ctx.requests.filter((q) => q.path === "/ban-moi/api/v1/health");
      expect(checks.length).toBeGreaterThan(0);
      expect(checks[0]!.t).toBeLessThanOrEqual(promoteAt);
      const proto = ctx.requests.filter((q) => q.path === "/ban-moi/proto/x");
      expect(proto.length).toBeGreaterThan(0);
      expect(proto[0]!.t).toBeLessThanOrEqual(promoteAt);
      expect(r.lines.indexOf(`deploy ${appEnv}: kiem-nhanh đạt`)).toBeLessThan(
        r.lines.indexOf(`deploy ${appEnv}: gan-ten-mien đạt`),
      );
    });

    it(`${appEnv}: migration xoá cột có dòng «-- bo-sau:» thì đi tiếp (Hỏi-4)`, async () => {
      const ctx = await fresh(appEnv, {
        migrations: {
          "001_a.sql": "create table a (id int, b int);\n",
          "002_b.sql":
            "-- bo-sau: 001 thêm cột thay, bản cũ không đọc b nữa\nalter table a drop column b;\n",
        },
      });
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout).toBe(0);
      expect(applied(ctx)).toEqual(["001_a.sql", "002_b.sql"]);
    });
  }

  // Row NT-G, grading round 2: `make deploy` reads every pending file before it applies any, so one real migration
  // without the line stops every release, and until now only the deploy itself ran this check on the real files.
  it("mọi migration thật của kho qua phép kiểm «-- bo-sau:» của lệnh đưa bản lên", () => {
    const dir = resolve(__dirname, "../../db/migrations");
    const files = readdirSync(dir).filter((name) => name.endsWith(".sql"));
    const sql = (name: string) => readFileSync(join(dir, name), "utf8");
    expect(files.length).toBeGreaterThan(40);
    expect(
      files.filter((name) => needsBoSau(sql(name))),
      "migration chặn make deploy",
    ).toEqual([]);
    // Red side: the same real file without its line is caught.
    const bare = sql("047_can_cho_khop_khoa_du_an_don.sql").replace(/^-- bo-sau:.*$/m, "");
    expect(needsBoSau(bare)).toBe(true);
  });
});

interface RedCase {
  name: string;
  step: string;
  envs?: Env[];
  setup?: Setup;
  arrange?: (ctx: Ctx, appEnv: Env) => void;
  reason?: (ctx: Ctx) => RegExp | string;
}

/** A low-rise catalog file of two units in row LK05 of `slug`; `extra` adds keys at the top (a refused file). */
const CATALOG_FILE = (slug: string, extra: Record<string, unknown> = {}): string =>
  JSON.stringify({
    project: { slug, name: `[MAU] ${slug}` },
    rows: [
      {
        code: "LK05",
        units: [
          { number: "12", type: "Attached", stories: 4 },
          { number: "14", type: "Detached", stories: 3 },
        ],
      },
    ],
    ...extra,
  });

const healthCase = (name: string, patch: (h: Health) => Health, reason: string): RedCase => ({
  name,
  step: "kiem-nhanh",
  arrange: (ctx) => {
    ctx.health["/ban-moi"] = patch({ ...(ctx.health["/ban-moi"] as Health) });
  },
  reason: () => reason,
});

const RED: RedCase[] = [
  ...[...new Set([...REQUIRED.staging, ...REQUIRED.production])].map((name): RedCase => ({
    name: `thiếu ${name}`,
    step: "cau-hinh",
    envs: (["staging", "production"] as const).filter((e) => REQUIRED[e].includes(name)),
    arrange: (ctx) => {
      delete ctx.env[name];
    },
    reason: () => `thiếu biến ${name}`,
  })),
  {
    name: "vercel.json thiếu sin1",
    step: "cau-hinh",
    setup: { vercelJson: { regions: ["iad1"], git: { deploymentEnabled: false } } },
    reason: () => "khoá regions",
  },
  {
    name: "vercel.json bật tự triển khai",
    step: "cau-hinh",
    setup: { vercelJson: { regions: ["sin1"] } },
    reason: () => "khoá git.deploymentEnabled",
  },
  {
    name: "cây chưa sạch",
    step: "cau-hinh",
    arrange: (ctx) => writeFileSync(join(ctx.repo, "lac.txt"), "x"),
    reason: () => "cây chưa sạch",
  },
  {
    name: "bản thử chạy commit khác",
    step: "ban-thu-truoc",
    envs: ["production"],
    arrange: (ctx) => {
      ctx.health["/ban-thu"] = { ok: true, commit: OLD, env: "staging", vai: "dat" };
    },
    reason: (ctx) => `bản thử chưa chạy ${ctx.head.slice(0, 7)}`,
  },
  {
    name: "bản thử không trả lời",
    step: "ban-thu-truoc",
    envs: ["production"],
    arrange: (ctx) => {
      ctx.health["/ban-thu"] = "drop";
    },
    reason: (ctx) => `bản thử chưa chạy ${ctx.head.slice(0, 7)}`,
  },
  {
    name: "một tệp migration lỗi",
    step: "migration",
    setup: {
      migrations: { "001_a.sql": "create table a (id int);\n", "002_b.sql": "fake-loi;\n" },
    },
    reason: () => "migrate.sh lỗi",
  },
  {
    name: "không nối được cơ sở dữ liệu đích",
    step: "migration",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "psql-down"), ""),
    reason: () => "không đọc được sổ migration",
  },
  {
    name: "migration xoá cột thiếu «-- bo-sau:» (Hỏi-4)",
    step: "migration",
    setup: {
      migrations: {
        "001_a.sql": "create table a (id int, b int);\n",
        "002_b.sql": "alter table a drop column b;\n",
        "003_c.sql": "create table c (id int);\n",
      },
    },
    reason: () => "002_b.sql xoá hay đổi tên",
  },
  {
    name: "migration đổi tên bảng thiếu «-- bo-sau:» (Hỏi-4)",
    step: "migration",
    setup: {
      migrations: {
        "001_a.sql": "create table a (id int);\n",
        "002_b.sql": "alter table a rename to a2;\n",
      },
    },
    reason: () => "002_b.sql",
  },
  // Row NT-G: a catalog file the load refuses stops the deploy before bien and dung; nothing is loaded.
  {
    name: "tệp danh mục có cột lạ",
    step: "danh-muc",
    setup: {
      catalog: { "mau-cot-la.json": CATALOG_FILE("mau-cot-la", { phone: "0900 000 001" }) },
    },
    reason: () => "nạp danh mục đỏ: nap-danh-muc: từ chối 1 tệp — chưa ghi gì",
  },
  // Row dat-khoa-mot-lenh: the cells of the header of _acceptance/dat-khoa-mot-lenh/evals.yaml.
  {
    name: "LOGIN_DB_PASSWORD ngắn",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["LOGIN_DB_PASSWORD"] = "abc";
    },
    reason: () => "LOGIN_DB_PASSWORD phải là chữ và số, từ 24 ký tự",
  },
  {
    name: "LOGIN_DB_PASSWORD có ký tự đặc biệt",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["LOGIN_DB_PASSWORD"] = "MocBiMatLoginPassword01234@";
    },
    reason: () => "LOGIN_DB_PASSWORD phải là chữ và số, từ 24 ký tự",
  },
  {
    name: "MIGRATE_DATABASE_URL không đọc được",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["MIGRATE_DATABASE_URL"] = "moc-bi-mat-MIGRATE_DATABASE_URL";
    },
    reason: () => "MIGRATE_DATABASE_URL không đọc được",
  },
  // Row 15 (decision 0064): the photo store key is a Supabase «Secret key»; the address is the project's https one.
  {
    name: "PHOTO_STORE_KEY không bắt đầu sb_secret_",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["PHOTO_STORE_KEY"] = "moc-bi-mat-PHOTO_STORE_KEY";
    },
    reason: () => "PHOTO_STORE_KEY không bắt đầu bằng sb_secret_",
  },
  {
    name: "PHOTO_STORE_KEY là khoá Publishable",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["PHOTO_STORE_KEY"] = `sb${"_publishable_"}moc-bi-mat-PHOTO_STORE_KEY`;
    },
    reason: () => "PHOTO_STORE_KEY là khoá Publishable",
  },
  {
    name: "SUPABASE_URL không phải https",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["SUPABASE_URL"] = "abcdefghijklmnopqrst.supabase.co";
    },
    reason: () => "SUPABASE_URL phải là địa chỉ https://<mã dự án>.supabase.co",
  },
  // Row NT-K: the app reads a mistyped limit as the default, so «off» would leave the guess running while the operator
  // believes it is off; the deploy is the one place a person reads it.
  {
    name: "IMPORT_AI_CALLS_PER_DAY gõ chữ để tắt",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["IMPORT_AI_CALLS_PER_DAY"] = "off";
    },
    reason: () => "IMPORT_AI_CALLS_PER_DAY phải là số nguyên từ 0 tới 2147483647, 0 là tắt",
  },
  {
    name: "IMPORT_AI_MAX_COLUMNS là 0",
    step: "cau-hinh",
    arrange: (ctx) => {
      ctx.env["IMPORT_AI_MAX_COLUMNS"] = "0";
    },
    reason: () => "IMPORT_AI_MAX_COLUMNS phải là số nguyên từ 1 tới 2147483647",
  },
  {
    name: "vai đăng nhập chưa có",
    step: "vai-dang-nhap",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "vai-chua-co"), ""),
    reason: () => 'không đặt được mật khẩu vai đăng nhập: role "quy_hang_login" does not exist',
  },
  {
    name: "psql in chuỗi nối và mật khẩu ra rồi lỗi",
    step: "vai-dang-nhap",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "vai-in-gia-tri"), ""),
    reason: () =>
      "không đặt được mật khẩu vai đăng nhập: psql: error: connection to *** failed for password ***",
  },
  ...FORBIDDEN.map((name): RedCase => ({
    name: `dự án Vercel có biến cấm ${name}`,
    step: "bien",
    arrange: (ctx) => {
      ctx.vercelEnvs = ["APP_URL", name];
    },
    reason: () => `dự án Vercel đang có biến cấm ${name}`,
  })),
  {
    name: "Vercel trả 403",
    step: "bien",
    arrange: (ctx) => {
      ctx.apiStatus = 403;
    },
    reason: () => "Vercel trả 403",
  },
  {
    name: "bộ kiểm cách ly đỏ",
    step: "cach-ly",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "cach-ly-do"), ""),
    reason: () => "bang khong ep luat dong: listing",
  },
  {
    name: "vercel pull lỗi",
    step: "dung",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "fail-pull"), ""),
    reason: () => "vercel pull lỗi",
  },
  {
    name: "vercel build lỗi",
    step: "dung",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "fail-build"), ""),
    reason: () => "vercel build lỗi",
  },
  {
    name: "vercel deploy lỗi",
    step: "dung",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "fail-deploy"), ""),
    reason: () => "vercel deploy lỗi",
  },
  healthCase("sức khoẻ ok false", (h) => ({ ...h, ok: false }), "ok khác true"),
  healthCase("sức khoẻ commit khác", (h) => ({ ...h, commit: OLD }), "chạy commit 0123456"),
  healthCase("sức khoẻ env khác", (h) => ({ ...h, env: "development" }), "env là development"),
  healthCase("sức khoẻ vai chưa đạt", (h) => ({ ...h, vai: "vai chủ bảng" }), "vai nối chưa đạt"),
  healthCase("sức khoẻ có khoá lạ", (h) => ({ ...h, db: "x" }), "khoá lạ: db"),
  healthCase(
    "sức khoẻ thiếu khoá",
    (h) => {
      const rest = { ...h };
      delete rest["vai"];
      return rest;
    },
    "thiếu khoá: vai",
  ),
  {
    name: "/proto/x mở (công tắc máy dev chưa tắt)",
    step: "kiem-nhanh",
    arrange: (ctx) => {
      ctx.proto["/ban-moi"] = 200;
    },
    reason: () => "/proto/x trả 200",
  },
  {
    name: "bản mới không trả lời",
    step: "kiem-nhanh",
    arrange: (ctx) => {
      ctx.health["/ban-moi"] = "drop";
    },
    reason: () => "không trả lời",
  },
  {
    name: "vercel promote lỗi",
    step: "gan-ten-mien",
    arrange: (ctx) => writeFileSync(join(ctx.fake, "fail-promote"), ""),
    reason: () => "vercel promote lỗi",
  },
];

describe("E6 · bộ kiểm cách ly đỏ in chuỗi kết nối — dòng in vẫn che", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E6 · ${appEnv}: bộ kiểm in lại hai chuỗi kết nối rồi đỏ → dừng ở cach-ly, không giá trị mốc nào lộ`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "cach-ly-in-bien"), "");
      writeFileSync(join(ctx.fake, "cach-ly-do"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      // The fake suite really printed both strings: the run's raw stderr carries the redaction placeholder, not empty.
      expect(r.stderr).toContain("psql: không nối được ");
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở cach-ly — tên miền không đổi`);
      expect(r.vercel).toEqual([]);
      expectNoMarker(ctx, r);
    });
  }
});

describe("make deploy — ma trận bước đỏ", () => {
  for (const appEnv of ["staging", "production"] as const) {
    for (const c of RED.filter((x) => !x.envs || x.envs.includes(appEnv))) {
      it(`${appEnv} · ${c.step} · ${c.name}`, async () => {
        const ctx = await fresh(appEnv, c.setup);
        c.arrange?.(ctx, appEnv);
        const before = applied(ctx);
        const r = await deploy(ctx, appEnv);
        const steps = STEPS[appEnv];
        const at = steps.indexOf(c.step);
        expect(r.code).not.toBe(0);
        expect(r.lines.slice(0, at)).toEqual(
          steps.slice(0, at).map((s) => `deploy ${appEnv}: ${s} đạt`),
        );
        const red = r.lines.filter((l) => l.includes(" ĐỎ — "));
        expect(red).toHaveLength(1);
        expect(red[0]!.startsWith(`deploy ${appEnv}: ${c.step} ĐỎ — `)).toBe(true);
        if (c.reason) expect(red[0]).toContain(c.reason(ctx));
        expect(r.lines.slice(at)).toEqual([
          red[0],
          `deploy ${appEnv}: DỪNG ở ${c.step} — tên miền không đổi`,
        ]);
        for (const later of steps.slice(at + 1)) {
          expect(r.lines.some((l) => l.startsWith(`deploy ${appEnv}: ${later} `))).toBe(false);
        }
        expect(r.vercel.some((v) => v.startsWith("vercel promote"))).toBe(
          c.step === "gan-ten-mien",
        );
        expect(r.vercel.some((v) => v.startsWith("vercel rollback"))).toBe(false);
        // Steps before the migration touch nothing; a red migration applies nothing.
        if (steps.indexOf("migration") >= at) expect(applied(ctx)).toEqual(before);
        if (c.step === "ban-thu-truoc" || c.step === "cau-hinh") {
          expect(r.vercel).toEqual([]);
          expect(r.calls.some((x) => x.startsWith("psql"))).toBe(false);
        }
        // Rows dat-khoa-mot-lenh and bien-do-sau-xoay-mat-khau, by position in the order: a step red before bien
        // writes nothing to the Vercel project; before the build, no vercel command at all; before vai-dang-nhap, no
        // password is set.
        if (at < steps.indexOf("bien"))
          expect(ctx.api.some((c) => c.method === "POST")).toBe(false);
        if (at < steps.indexOf("dung")) expect(r.vercel).toEqual([]);
        if (at < steps.indexOf("vai-dang-nhap")) expect(vaiCalls(r)).toBe(0);
        expectNoMarker(ctx, r);
      });
    }
  }
});

// Lines before the domain check: every step but the last. Counted per environment (production has ban-thu-truoc).
const atDomainCheck = (appEnv: Env): number => STEPS[appEnv].indexOf("kiem-nhanh-ten-mien");
const AT_DOMAIN_CHECK = atDomainCheck("staging");

describe("make deploy — lùi sau gắn tên miền về đúng bản tên miền trỏ tới trước khi gắn", () => {
  for (const appEnv of ["staging", "production"] as const) {
    const AT_DOMAIN_CHECK = atDomainCheck(appEnv);
    const P = `deploy ${appEnv}`;
    const redLine = `${P}: kiem-nhanh-ten-mien ĐỎ — vai nối chưa đạt: không nối được`;
    const redAfter = (ctx: Ctx): Health => ({
      ok: true,
      commit: ctx.head,
      env: appEnv,
      vai: "không nối được",
    });
    const stays = "không tự lùi; tên miền vẫn ở bản mới";
    const rollbacks = (r: Run) => r.vercel.filter((v) => v.startsWith("vercel rollback"));

    function expectFirstSixGreen(r: Run): void {
      expect(r.code).not.toBe(0);
      expect(r.lines.slice(0, AT_DOMAIN_CHECK)).toEqual(
        STEPS[appEnv].slice(0, AT_DOMAIN_CHECK).map((s) => `${P}: ${s} đạt`),
      );
      expect(r.vercel.filter((v) => v.startsWith("vercel promote"))).toHaveLength(1);
    }

    it(`${appEnv}: kiem-nhanh-ten-mien đỏ → lùi đúng một lần về bản tên miền trỏ tới trước khi gắn, đọc lại tên miền`, async () => {
      const ctx = await fresh(appEnv);
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([redLine, `${P}: đã lùi về bản trước`]);
      expect(rollbacks(r)).toEqual(["vercel rollback dpl_cu --yes"]);
      // The alias was read again after the rollback, and points at the recorded id.
      const at = r.vercel.indexOf("vercel rollback dpl_cu --yes");
      expect(r.vercel.slice(at + 1)).toContain(`vercel inspect ${ctx.host}/ten-mien --json`);
      expect(domainId(ctx)).toBe("dpl_cu");
      expectNoMarker(ctx, r);
    });

    it(`${appEnv}: hai bản READY cùng commit (xoay khoá) → về bản đang phục vụ, không về bản hỏng chưa từng gắn`, async () => {
      // Same-commit redeploy (key rotation): ban-truoc serves the domain; ban-hong, newer and with the same commit, is a
      // READY build that failed its check and was never promoted; ban-moi is this deploy.
      const ctx = await fresh(appEnv);
      ctx.health["/ban-truoc"] = { ok: true, commit: ctx.head, env: appEnv, vai: "dat" };
      ctx.health["/ban-hong"] = { ok: true, commit: ctx.head, env: appEnv, vai: "khoá sai" };
      setList(ctx, [
        { id: "dpl_truoc", path: "ban-truoc", createdAt: T0, commit: ctx.head },
        { id: "dpl_hong", path: "ban-hong", createdAt: T0 + HOUR, commit: ctx.head },
        { id: "dpl_moi", path: "ban-moi", createdAt: T0 + 2 * HOUR, commit: ctx.head },
      ]);
      pointDomain(ctx, "dpl_truoc");
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(rollbacks(r), "về bản tên miền trỏ tới trước khi gắn, không về bản hỏng").toEqual([
        "vercel rollback dpl_truoc --yes",
      ]);
      expect(domainId(ctx)).toBe("dpl_truoc");
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([redLine, `${P}: đã lùi về bản trước`]);
    });

    it(`${appEnv}: lần gắn đầu (tên miền chưa trỏ bản nào) → DỪNG, in danh sách, hỏi BAN`, async () => {
      const ctx = await fresh(appEnv);
      pointDomain(ctx, null);
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
        redLine,
        `${P}: lùi bản DỪNG — không đọc được bản tên miền trỏ tới trước khi gắn (lần gắn đầu, hay Vercel không trả lời), ${stays}`,
        ...listLines(P, ctx, "dpl_moi"),
        ask(P, appEnv),
      ]);
      expect(rollbacks(r)).toEqual([]);
      expectNoMarker(ctx, r);
    });

    it(`${appEnv}: không đọc được tên miền → DỪNG, in danh sách, hỏi BAN`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "fail-inspect-ten-mien"), "");
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
        redLine,
        `${P}: lùi bản DỪNG — không đọc được bản tên miền trỏ tới trước khi gắn (lần gắn đầu, hay Vercel không trả lời), ${stays}`,
        ...listLines(P, ctx, null),
        ask(P, appEnv),
      ]);
      expect(rollbacks(r)).toEqual([]);
    });

    it(`${appEnv}: không đọc được mã bản mới → DỪNG, in danh sách, hỏi BAN`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "fail-inspect-ban-moi"), "");
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
        redLine,
        `${P}: lùi bản DỪNG — không đọc được mã bản mới, ${stays}`,
        ...listLines(P, ctx, "dpl_moi"),
        ask(P, appEnv),
      ]);
      expect(rollbacks(r)).toEqual([]);
    });

    it(`${appEnv}: bản ghi lại trùng bản mới → DỪNG, không lùi về chính bản hỏng`, async () => {
      const ctx = await fresh(appEnv);
      pointDomain(ctx, "dpl_moi");
      ctx.domainSeq = [redAfter(ctx)];
      const r = await deploy(ctx, appEnv);
      expectFirstSixGreen(r);
      expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
        redLine,
        `${P}: lùi bản DỪNG — trước khi gắn, tên miền đã trỏ vào chính bản mới dpl_moi, ${stays}`,
        ...listLines(P, ctx, "dpl_moi"),
        ask(P, appEnv),
      ]);
      expect(rollbacks(r)).toEqual([]);
    });
  }

  const P = "deploy staging";
  const redAfter = (ctx: Ctx): Health => ({
    ok: true,
    commit: ctx.head,
    env: "staging",
    vai: "không nối được",
  });
  const redLine = `${P}: kiem-nhanh-ten-mien ĐỎ — vai nối chưa đạt: không nối được`;

  it("DỪNG mà không đọc được danh sách bản → dòng riêng, vẫn hỏi BAN", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, null);
    writeFileSync(join(ctx.fake, "fail-list"), "");
    ctx.domainSeq = [redAfter(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code).not.toBe(0);
    expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
      redLine,
      `${P}: lùi bản DỪNG — không đọc được bản tên miền trỏ tới trước khi gắn (lần gắn đầu, hay Vercel không trả lời), không tự lùi; tên miền vẫn ở bản mới`,
      `${P}: lùi bản ĐỎ — không đọc được danh sách bản của Vercel`,
      ask(P, "staging"),
    ]);
    expect(r.vercel.some((v) => v.startsWith("vercel rollback"))).toBe(false);
  });

  it("vercel rollback lỗi → ĐỎ, in danh sách, hỏi BAN; không báo đã lùi", async () => {
    const ctx = await fresh("staging");
    writeFileSync(join(ctx.fake, "fail-rollback"), "");
    ctx.domainSeq = [redAfter(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code).not.toBe(0);
    expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
      redLine,
      `${P}: lùi bản ĐỎ — vercel rollback lỗi (mã 1)`,
      ...listLines(P, ctx, "dpl_moi"),
      ask(P, "staging"),
    ]);
  });

  it("rollback trả 0 mà tên miền không về bản ghi lại → ĐỎ, không báo đã lùi", async () => {
    const ctx = await fresh("staging");
    writeFileSync(join(ctx.fake, "rollback-khong-doi"), "");
    ctx.domainSeq = [redAfter(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code).not.toBe(0);
    expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
      redLine,
      `${P}: lùi bản ĐỎ — tên miền chưa về bản dpl_cu (đang ở dpl_moi)`,
      ...listLines(P, ctx, "dpl_moi"),
      ask(P, "staging"),
    ]);
    expect(r.lines.some((l) => l.includes("đã lùi"))).toBe(false);
  });

  it("tên miền về bản ghi lại nhưng kiểm nhanh đỏ → ĐỎ, không báo đã lùi", async () => {
    const ctx = await fresh("staging");
    ctx.proto["/ban-cu"] = 200;
    ctx.domainSeq = [redAfter(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code).not.toBe(0);
    expect(domainId(ctx)).toBe("dpl_cu");
    expect(r.lines.slice(AT_DOMAIN_CHECK)).toEqual([
      redLine,
      `${P}: lùi bản ĐỎ — tên miền đã về bản dpl_cu nhưng kiểm nhanh đỏ: /proto/x trả 200, cần 404`,
      ...listLines(P, ctx, "dpl_cu"),
      ask(P, "staging"),
    ]);
  });
});

describe("make rollback — không BAN thì không đoán", () => {
  const viaMake = (ctx: Ctx, appEnv: Env, ...extra: string[]) =>
    run(ctx, "make", ["-s", "-f", DEPLOY_MK, "rollback", `ENV=${appEnv}`, ...extra]);
  const rollbacks = (r: Run) => r.vercel.filter((v) => v.startsWith("vercel rollback"));

  for (const appEnv of ["staging", "production"] as const) {
    const P = `rollback ${appEnv}`;

    it(`${appEnv}: không BAN → DỪNG, in danh sách và bản tên miền đang ở, hỏi BAN`, async () => {
      const ctx = await fresh(appEnv);
      pointDomain(ctx, "dpl_moi");
      const r = await viaMake(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toEqual([
        `${P}: DỪNG — chưa nêu bản cần lùi về, không đoán`,
        ...listLines(P, ctx, "dpl_moi"),
        ask(P, appEnv),
      ]);
      expect(rollbacks(r)).toEqual([]);
      expect(domainId(ctx)).toBe("dpl_moi");
      expectNoMarker(ctx, r);
    });

    it(`${appEnv}: BAN hợp lệ → lùi đúng một lần, tên miền đọc lại trỏ về BAN, kiểm commit của BAN`, async () => {
      const ctx = await fresh(appEnv);
      pointDomain(ctx, "dpl_moi");
      const r = await viaMake(ctx, appEnv, "BAN=dpl_cu");
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(rollbacks(r)).toEqual(["vercel rollback dpl_cu --yes"]);
      const at = r.vercel.indexOf("vercel rollback dpl_cu --yes");
      expect(r.vercel.slice(at + 1)).toEqual([`vercel inspect ${ctx.host}/ten-mien --json`]);
      expect(domainId(ctx)).toBe("dpl_cu");
      expect(ctx.requests.filter((q) => q.path === "/ten-mien/api/v1/health").length).toBe(1);
      expect(r.lines).toEqual([`${P}: tên miền ở bản dpl_cu, chạy ${OLD.slice(0, 7)}`]);
      expectNoMarker(ctx, r);
    });
  }

  const P = "rollback staging";

  for (const [how, ban] of [
    ["mã không có", "dpl_khong_co"],
    ["url thay cho mã", "URL"],
  ] as const) {
    it(`BAN không có trong danh sách bản production READY (${how}) → DỪNG, không gọi rollback`, async () => {
      const ctx = await fresh("staging");
      pointDomain(ctx, "dpl_moi");
      const name = ban === "URL" ? `${ctx.host}/ban-cu` : ban;
      const r = await viaMake(ctx, "staging", `BAN=${name}`);
      expect(r.code).not.toBe(0);
      expect(r.lines).toEqual([
        `${P}: DỪNG — không thấy bản ${name} trong danh sách bản production READY`,
        ...listLines(P, ctx, "dpl_moi"),
        ask(P, "staging"),
      ]);
      expect(rollbacks(r)).toEqual([]);
    });
  }

  it("BAN là bản tên miền đang trỏ tới → DỪNG, không gọi rollback", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    const r = await viaMake(ctx, "staging", "BAN=dpl_moi");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([
      `${P}: DỪNG — tên miền đã ở bản dpl_moi, không lùi`,
      ...listLines(P, ctx, "dpl_moi"),
      ask(P, "staging"),
    ]);
    expect(rollbacks(r)).toEqual([]);
  });

  it("không đọc được bản tên miền đang trỏ tới → DỪNG, không gọi rollback", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    writeFileSync(join(ctx.fake, "fail-inspect-ten-mien"), "");
    const r = await viaMake(ctx, "staging", "BAN=dpl_cu");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([`${P}: DỪNG — không đọc được bản tên miền đang trỏ tới, không lùi`]);
    expect(rollbacks(r)).toEqual([]);
  });

  it("không đọc được danh sách bản → ĐỎ, không gọi rollback", async () => {
    const ctx = await fresh("staging");
    writeFileSync(join(ctx.fake, "fail-list"), "");
    const r = await viaMake(ctx, "staging", "BAN=dpl_cu");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([`${P}: ĐỎ — không đọc được danh sách bản của Vercel`]);
    expect(rollbacks(r)).toEqual([]);
  });

  it("vercel rollback lỗi → ĐỎ", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    writeFileSync(join(ctx.fake, "fail-rollback"), "");
    const r = await viaMake(ctx, "staging", "BAN=dpl_cu");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([`${P}: ĐỎ — vercel rollback lỗi (mã 1)`]);
  });

  it("rollback trả 0 mà tên miền không về BAN → ĐỎ", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    writeFileSync(join(ctx.fake, "rollback-khong-doi"), "");
    const r = await viaMake(ctx, "staging", "BAN=dpl_cu");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([`${P}: ĐỎ — tên miền chưa về bản dpl_cu (đang ở dpl_moi)`]);
  });

  it("tên miền sau khi lùi đỏ thì báo đỏ", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    ctx.proto["/ban-cu"] = 200;
    const r = await viaMake(ctx, "staging", "BAN=dpl_cu");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual([`${P}: kiem-nhanh-ten-mien ĐỎ — /proto/x trả 200, cần 404`]);
  });

  it("thiếu biến thì đỏ gọi tên biến, không gọi vercel", async () => {
    const ctx = await fresh("production");
    delete ctx.env["VERCEL_TOKEN"];
    const r = await rollback(ctx, "production");
    expect(r.code).not.toBe(0);
    expect(r.lines).toEqual(["rollback production: ĐỎ — thiếu biến VERCEL_TOKEN"]);
    expect(r.vercel).toEqual([]);
  });
});

describe("make smoke", () => {
  it("đạt trên tên miền đang chạy HEAD, đỏ khi commit khác", async () => {
    const ctx = await fresh("staging");
    pointDomain(ctx, "dpl_moi");
    const ok = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "smoke", "ENV=staging"]);
    expect(ok.code, ok.stdout + ok.stderr).toBe(0);
    expect(ok.lines).toEqual([`smoke staging: đạt ${ctx.head.slice(0, 7)}`]);
    pointDomain(ctx, "dpl_cu");
    const red = await run(ctx, "node", [KIEM_NHANH, "staging"]);
    expect(red.code).not.toBe(0);
    expect(red.lines).toEqual([
      `smoke staging: ĐỎ — chạy commit ${OLD.slice(0, 7)}, cần ${ctx.head.slice(0, 7)}`,
    ]);
  });
});

// Row 15 (decision 0064): the photo store key rule, shared by make dat-khoa and the cau-hinh step of make deploy.
describe("kho ảnh · khoá kho ảnh thiếu hay sai thì đỏ, giá trị không bao giờ in ra", () => {
  it("thiếu, rỗng, sai tiền tố, khoá Publishable → lý do; khoá Secret → null", () => {
    expect(photoStoreKeyProblem(undefined)).toBe(
      "thiếu biến PHOTO_STORE_KEY — bản thử và bản thật giữ ảnh ở kho tệp Supabase",
    );
    expect(photoStoreKeyProblem("  ")).toBe(
      "thiếu biến PHOTO_STORE_KEY — bản thử và bản thật giữ ảnh ở kho tệp Supabase",
    );
    expect(photoStoreKeyProblem("test_0000")).toBe(
      "PHOTO_STORE_KEY không bắt đầu bằng sb_secret_ — cần một «Secret key» ở trang API Keys của dự án Supabase",
    );
    expect(photoStoreKeyProblem("sb_publishable_test_0000")).toBe(
      "PHOTO_STORE_KEY là khoá Publishable, cần một «Secret key» (bắt đầu bằng sb_secret_)",
    );
    expect(photoStoreKeyProblem("sb_secret_test_0000")).toBeNull();
  });

  it("lý do không chép giá trị; redact che giá trị khoá kho ảnh", () => {
    for (const v of ["test_0000", "sb_publishable_test_0000"])
      expect(photoStoreKeyProblem(v)).not.toContain(v);
    expect(redact("x sb_secret_test_0000 y", { PHOTO_STORE_KEY: "sb_secret_test_0000" })).toBe(
      "x *** y",
    );
  });

  for (const appEnv of ["staging", "production"] as const) {
    it(`${appEnv}: thiếu PHOTO_STORE_KEY → bước kiểm cấu hình đỏ, không chạm gì`, async () => {
      const ctx = await fresh(appEnv);
      delete ctx.env["PHOTO_STORE_KEY"];
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toEqual([
        `deploy ${appEnv}: cau-hinh ĐỎ — thiếu biến PHOTO_STORE_KEY`,
        `deploy ${appEnv}: DỪNG ở cau-hinh — tên miền không đổi`,
      ]);
      expect(r.vercel).toEqual([]);
      expect(ctx.api).toEqual([]);
    });
  }
});

// Row 15 (decision 0064): make don-anh ENV=… purges photo bytes removed more than 30 days ago, company by company, with
// purgeAllDue of the listings module (its database test: tests/db/anh-can.db.test.ts). Here: the input checks, what the
// script prints for each outcome of the purge, and the wiring under make, against a database that is not there.
describe("make don-anh", () => {
  /** The app's login connection of the fake target; its password is a marker. */
  const LOGIN_URL =
    "postgresql://quy_hang_login.abcdefghijklmnopqrst:moc-bi-mat-DATABASE_URL@pooler.example.test:5432/postgres";
  const ready = async (appEnv: Env) => {
    const ctx = await fresh(appEnv);
    ctx.env["DATABASE_URL"] = LOGIN_URL;
    return ctx;
  };

  // make exits 2 whenever a recipe fails, so the script's own exit codes are read by calling it directly.
  it("ENV lạ → thoát 2, một dòng", async () => {
    const ctx = await ready("staging");
    const r = await run(ctx, "node", [DON_ANH, "lab"]);
    expect(r.code).toBe(2);
    expect(r.lines).toEqual(["don-anh: ENV phải là staging hay production"]);
    const viaMake = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "don-anh", "ENV=lab"]);
    expect(viaMake.code).not.toBe(0);
    expect(viaMake.lines).toEqual(["don-anh: ENV phải là staging hay production"]);
  }, 60_000);

  it("thiếu biến → đỏ gọi tên biến", async () => {
    const ctx = await fresh("production");
    delete ctx.env["PHOTO_STORE_KEY"];
    delete ctx.env["SUPABASE_URL"];
    const r = await run(ctx, "node", [DON_ANH, "production"]);
    expect(r.code).toBe(1);
    expect(r.lines).toEqual([
      "don-anh production: ĐỎ — thiếu biến DATABASE_URL, SUPABASE_URL, PHOTO_STORE_KEY",
    ]);
  });

  it("khoá sai tiền tố → đỏ, không in giá trị", async () => {
    const ctx = await ready("staging");
    ctx.env["PHOTO_STORE_KEY"] = "moc-bi-mat-PHOTO_STORE_KEY";
    const r = await run(ctx, "node", [DON_ANH, "staging"]);
    expect(r.code).toBe(1);
    expect(r.lines).toEqual([
      "don-anh staging: ĐỎ — PHOTO_STORE_KEY không bắt đầu bằng sb_secret_ — cần một «Secret key» ở trang API Keys của dự án Supabase",
    ]);
    expectNoMarker(ctx, r);
  });

  /** The script in this process, with a purge that answers `answer` and records what it was given. */
  const inProcess = async (answer: () => Promise<unknown>) => {
    const ctx = await ready("production");
    const lines: string[] = [];
    const given: { env: Record<string, string | undefined>; now: Date }[] = [];
    const now = new Date("2026-12-05T03:00:00Z");
    const code = await donAnh("production", {
      env: ctx.env,
      out: (l: string) => lines.push(l),
      now,
      purge: (env: Record<string, string | undefined>, at: Date) => {
        given.push({ env, now: at });
        return answer();
      },
    });
    return { ctx, code, lines, given, now };
  };

  it("đủ biến → xoá ở mọi sàn, một dòng XONG, thoát 0", async () => {
    const r = await inProcess(async () => ({ purged: 7, companies: 2, skipped: [] }));
    expect(r.code).toBe(0);
    expect(r.lines).toEqual([
      "don-anh production: XONG — đã xoá byte của 7 ảnh đã xoá quá 30 ngày, ở 2 sàn",
    ]);
    expect(r.given).toEqual([{ env: r.ctx.env, now: r.now }]);
  });

  it("sàn có ảnh đến hạn mà không ai được quản lý ảnh toàn sàn → một dòng gọi tên sàn, thoát 1", async () => {
    const company = "00000000-0000-4000-8000-00000000000b";
    const r = await inProcess(async () => ({
      purged: 3,
      companies: 1,
      skipped: [{ companyId: company, due: 4 }],
    }));
    expect(r.code).toBe(1);
    expect(r.lines).toEqual([
      `don-anh production: BỎ QUA sàn ${company}: 4 ảnh đến hạn, sàn không có ai được quản lý ảnh toàn sàn`,
      "don-anh production: ĐỎ — đã xoá byte của 3 ảnh đã xoá quá 30 ngày, ở 1 sàn; 1 sàn bỏ qua",
    ]);
  });

  it("việc xoá lỗi → đỏ một dòng, không lộ chuỗi nối, máy chủ hay mật khẩu", async () => {
    const r = await inProcess(async () => {
      throw new Error(
        `getaddrinfo ENOTFOUND pooler.example.test (${MIGRATE_URL}) cửa từ chối vai nối postgres.abcdefghijklmnopqrst`,
      );
    });
    expect(r.code).toBe(1);
    expect(r.lines).toEqual([
      "don-anh production: ĐỎ — getaddrinfo ENOTFOUND *** (***) cửa từ chối vai nối ***",
    ]);
  });

  it("qua make, dưới tsx: nối module listings thật, cơ sở dữ liệu không tới được → đỏ, không lộ gì", async () => {
    const ctx = await ready("staging");
    // Nothing listens on port 1: the connection is refused at once, after the module loaded.
    ctx.env["MIGRATE_DATABASE_URL"] = MIGRATE_URL.replace(
      "pooler.example.test:5432",
      "127.0.0.1:1",
    );
    ctx.env["DATABASE_URL"] = LOGIN_URL.replace("pooler.example.test:5432", "127.0.0.1:1");
    const r = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "don-anh", "ENV=staging"]);
    expect(r.code, r.stdout + r.stderr).not.toBe(0);
    expect(r.lines).toEqual(["don-anh staging: ĐỎ — connect ECONNREFUSED ***"]);
    expect(runText(r)).not.toContain("127.0.0.1");
    expectNoMarker(ctx, r);
  }, 60_000);
});

// The real db/scripts/migrate.sh against a real Postgres: set DEPLOY_KIEM_PG_CONTAINER to a lane's container
// (make db-up DB_LANE=k DB_PORT=5564 → onehub-inventory-db-k). Skipped otherwise; the fake psql above covers CI.
const PG = process.env["DEPLOY_KIEM_PG_CONTAINER"];
describe.runIf(PG)("make deploy — migration trên Postgres thật", () => {
  const sql = (db: string, statement: string): string => {
    const r = spawnSync(
      "docker",
      [
        "exec",
        "-i",
        PG!,
        "psql",
        "-U",
        "postgres",
        "-d",
        db,
        "-X",
        "-q",
        "-A",
        "-t",
        "-c",
        statement,
      ],
      { encoding: "utf8" },
    );
    if (r.status !== 0) throw new Error(r.stderr);
    return r.stdout.trim();
  };

  async function onRealDb(migrations: Record<string, string>) {
    const db = `deploy_kiem_${process.pid}_${Math.floor(Math.random() * 1e6)}`;
    sql("postgres", `create database ${db}`);
    const ctx = await fresh("staging", { migrations });
    ctx.env["PSQL_DICH"] = `docker exec -i ${PG} psql -U postgres`;
    ctx.env["MIGRATE_DATABASE_URL"] = `postgresql:///${db}`;
    try {
      const r = await deploy(ctx, "staging");
      const hasLedger =
        sql(db, "select to_regclass('public.schema_migrations') is not null") === "t";
      const ledger = !hasLedger
        ? ""
        : sql(
            db,
            "select coalesce(string_agg(name || ' ' || (extract(epoch from applied_at) * 1000)::bigint, ',' order by name), '') from public.schema_migrations",
          );
      const tableA = sql(db, "select to_regclass('public.a') is not null") === "t";
      return { ctx, r, ledger, tableA };
    } finally {
      sql("postgres", `drop database ${db}`);
    }
  }

  it("migration chưa chạy được áp trước lần gọi vercel đầu (đọc schema_migrations)", async () => {
    const { ctx, r, ledger } = await onRealDb({
      "001_a.sql": "create table a (id int);\n",
      "002_b.sql": "alter table a add column b int;\n",
    });
    expect(r.code, r.stdout + r.stderr).toBe(0);
    const rows = ledger.split(",").map((x) => x.split(" "));
    expect(rows.map((x) => x[0])).toEqual(["001_a.sql", "002_b.sql"]);
    const log = readFileSync(join(ctx.fake, "calls.log"), "utf8").split("\n");
    const pullAt = Number(log.find((l) => / vercel pull /.test(l))?.split(" ")[0]);
    for (const [, at] of rows) expect(Number(at)).toBeLessThanOrEqual(pullAt);
  });

  it("xoá cột thiếu «-- bo-sau:» thì đỏ và sổ không đổi", async () => {
    const { r, ledger, tableA } = await onRealDb({
      "001_a.sql": "create table a (id int);\n",
      "002_b.sql": "alter table a drop column id;\n",
    });
    expect(r.code).not.toBe(0);
    expect(r.lines).toContain(
      "deploy staging: migration ĐỎ — 002_b.sql xoá hay đổi tên bảng hoặc cột mà thiếu dòng «-- bo-sau:» — chưa áp gì",
    );
    expect(ledger).toBe("");
    expect(tableA).toBe(false);
  });
});

// ── Row dat-khoa-mot-lenh: E4 (the login role's password), E5 (the variables pushed to Vercel), E6 (bien red) ──────

/** A finding when the statement sent to Postgres holds the password itself; null when it does not. */
function sqlLeak(sql: string, password: string): string | null {
  return sql.includes(password) ? "câu SQL chứa mật khẩu trần" : null;
}

/** The eight variables the bien step must write, with their Vercel type. */
const VERCEL_EXPECTED: Record<string, string> = {
  DATABASE_URL: "encrypted",
  AUTH_SECRET: "encrypted",
  RESEND_API_KEY: "encrypted",
  MAIL_FROM: "plain",
  APP_URL: "plain",
  APP_ENV: "plain",
  // Row 15 (decision 0064): the address is not a secret; the key is.
  SUPABASE_URL: "plain",
  PHOTO_STORE_KEY: "encrypted",
};

interface VercelVar {
  key: string;
  value: string;
  type: string;
  target: string[];
}

/** Findings of a POST body against the eight variables: missing, extra, wrong type or target. */
function vercelBodyFindings(body: VercelVar[]): string[] {
  const out: string[] = [];
  const keys = body.map((v) => v.key);
  for (const k of Object.keys(VERCEL_EXPECTED))
    if (!keys.includes(k)) out.push(`thiếu biến Vercel: ${k}`);
  for (const v of body) {
    if (!(v.key in VERCEL_EXPECTED)) out.push(`thừa biến Vercel: ${v.key}`);
    else if (v.type !== VERCEL_EXPECTED[v.key]) out.push(`sai kiểu ${v.key}: ${v.type}`);
    if (JSON.stringify(v.target) !== '["production"]') out.push(`sai môi trường ${v.key}`);
  }
  return out;
}

const RFC7677 = {
  salt: "W22ZaJ0SNY7soEsUEjb6gQ==",
  authMessage:
    "n=user,r=rOprNGfwEbeRWgbNEkqO," +
    "r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0,s=W22ZaJ0SNY7soEsUEjb6gQ==,i=4096," +
    "c=biws,r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0",
  clientProof: "dHzbZapWIk4jUhN+Ute9ytag9zjfMHgsqmmiz7AndVQ=",
  serverSignature: "6rriTRBi23WpRR/wtup+mMhUZUn/dB5nLTJRsjl95G4=",
};

describe("E4 · mật khẩu vai đăng nhập đặt bằng dạng băm SCRAM", () => {
  it("E4 · dạng băm chấm như máy chủ Postgres trên vector thử RFC 7677", () => {
    const v = scramVerifier("pencil", { salt: Buffer.from(RFC7677.salt, "base64") });
    const r = serverCheck(v, RFC7677.authMessage, RFC7677.clientProof);
    expect(r.ok).toBe(true);
    expect(r.serverSignature).toBe(RFC7677.serverSignature);
    // Control: the same proof against another password's verifier is refused.
    const other = scramVerifier("pencil2", { salt: Buffer.from(RFC7677.salt, "base64") });
    expect(serverCheck(other, RFC7677.authMessage, RFC7677.clientProof).ok).toBe(false);
  });

  for (const appEnv of ["staging", "production"] as const) {
    it(`E4 · ${appEnv}: câu gửi psql là dạng băm của LOGIN_DB_PASSWORD, không có mật khẩu trần`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      const sql = readFileSync(join(ctx.fake, "vai.sql"), "utf8");
      expect(sql).toMatch(/^alter role quy_hang_login password 'SCRAM-SHA-256\$4096:[^']+';\n$/);
      expect(sqlLeak(sql, LOGIN_PW)).toBeNull();
      expect(readFileSync(join(ctx.fake, "vai.argv"), "utf8")).not.toContain(LOGIN_PW);
      // The verifier is the one of LOGIN_DB_PASSWORD: recomputed from its own salt, both keys match.
      const v = parseVerifier(sql.match(/'([^']+)'/)![1]!)!;
      const keys = scramKeys(LOGIN_PW, v.salt, v.iterations);
      expect(keys.storedKey.equals(v.storedKey)).toBe(true);
      expect(keys.serverKey.equals(v.serverKey)).toBe(true);
    });
  }

  it("E4 · chiều đỏ: câu SQL có mật khẩu trần thì hàm đo bắt", () => {
    const sound = `alter role quy_hang_login password '${scramVerifier(LOGIN_PW)}';\n`;
    expect(sqlLeak(sound, LOGIN_PW)).toBeNull();
    expect(sqlLeak(`${sound}-- ${LOGIN_PW}\n`, LOGIN_PW)).toBe("câu SQL chứa mật khẩu trần");
  });
});

// Incident 2026-11-28 (wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md): every deploy
// set the login role's unchanged password again, a new salt each time, and the production pooler refused the new
// deployment's first connection twice. The password is now set only when it does not sign in yet, and the new
// deployment's health is read again while only its connection role is not accepted.
const banMoiReads = (ctx: Ctx) => ctx.requests.filter((q) => q.path === "/ban-moi/api/v1/health");

describe("vai-dang-nhap-khong-dat-lai · vai đăng nhập không đặt lại khi mật khẩu đã khớp; sức khoẻ bản mới đọc lại khi vai chưa nối", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E1 · ${appEnv}: vai đã đăng nhập được bằng mật khẩu ấy → không đặt lại, vẫn xanh`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "vai-dang-nhap-duoc"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(r.lines).toContain(`deploy ${appEnv}: vai-dang-nhap đạt`);
      expect(r.calls.filter((c) => c.startsWith("thu-dang-nhap "))).toHaveLength(1);
      expect(vaiCalls(r)).toBe(0);
      expect(existsSync(join(ctx.fake, "vai.sql"))).toBe(false);
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: xong ${ctx.head.slice(0, 7)}`);
      // The deploy log says which way the step went (stderr; stdout keeps one line per step).
      expect(r.stderr).toContain(
        `deploy ${appEnv}: vai-dang-nhap giữ mật khẩu — vai đã đăng nhập được`,
      );
      expect(r.stderr).not.toContain("vai-dang-nhap đặt mật khẩu");
      // A sound new deployment is read once, not again.
      expect(banMoiReads(ctx)).toHaveLength(1);
    });

    it(`E2 · ${appEnv}: mật khẩu chưa đăng nhập được (lần đầu hay vừa xoay) → thử một lần rồi đặt đúng một lần`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      const tryAt = r.calls.findIndex((c) => c.startsWith("thu-dang-nhap "));
      expect(tryAt).toBeGreaterThanOrEqual(0);
      expect(tryAt).toBeLessThan(r.calls.indexOf("psql vai"));
      expect(vaiCalls(r)).toBe(1);
      // The check gets the login role's connection string, with LOGIN_DB_PASSWORD, through the environment only: no
      // argument, and nothing of the password printed.
      expect(r.calls[tryAt]).toBe("thu-dang-nhap quy_hang_login.abcdefghijklmnopqrst 0");
      expect(r.stdout + r.stderr).not.toContain(LOGIN_PW);
      // The check signs in with LOGIN_DB_PASSWORD and exactly the connection string the app gets (DATABASE_URL pushed to
      // Vercel); the fake keeps only digests of both.
      const pushed = (ctx.api[1]!.body as VercelVar[]).find((v) => v.key === "DATABASE_URL")!.value;
      const sha = (v: string) => createHash("sha256").update(v).digest("hex");
      expect(readFileSync(join(ctx.fake, "thu.sha"), "utf8")).toBe(
        `${sha(LOGIN_PW)} ${sha(pushed)}`,
      );
      expect(readFileSync(join(ctx.fake, "thu.sha"), "utf8")).not.toContain(LOGIN_PW);
      expect(r.stderr).toContain(
        `deploy ${appEnv}: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng mật khẩu này`,
      );
      expect(r.stderr).not.toContain("vai-dang-nhap giữ mật khẩu");
    });

    it(`E1 · ${appEnv}: đưa bản hai lần liền với cùng mật khẩu → lần hai không đặt lại, sức khoẻ đạt`, async () => {
      const ctx = await fresh(appEnv);
      const first = await deploy(ctx, appEnv);
      expect(first.code, first.stdout + first.stderr).toBe(0);
      expect(vaiCalls(first)).toBe(1);
      const second = await deploy(ctx, appEnv);
      expect(second.code, second.stdout + second.stderr).toBe(0);
      // calls.log keeps both runs: still exactly one set; the first run checked before and after the set, the second
      // run's one check signed in.
      expect(vaiCalls(second)).toBe(1);
      expect(second.calls.filter((c) => c.startsWith("thu-dang-nhap "))).toHaveLength(3);
      expect(second.stderr).toContain(
        `deploy ${appEnv}: vai-dang-nhap giữ mật khẩu — vai đã đăng nhập được`,
      );
      expect(second.lines).toContain(`deploy ${appEnv}: kiem-nhanh đạt`);
      expect(second.lines.at(-1)).toBe(`deploy ${appEnv}: xong ${ctx.head.slice(0, 7)}`);
    });

    it(`E2 · ${appEnv}: vừa đặt mà bộ gom còn từ chối hai lần → bước chờ tới khi vai đăng nhập được rồi mới đi tiếp`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "vai-tu-choi-sau-dat"), "2");
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(r.lines).toContain(`deploy ${appEnv}: vai-dang-nhap đạt`);
      expect(vaiCalls(r)).toBe(1);
      // One check before the set, then three after it: refused, refused, signed in.
      const checks = r.calls
        .map((c, i) => [c, i] as const)
        .filter(([c]) => c.startsWith("thu-dang-nhap "));
      expect(checks).toHaveLength(4);
      const setAt = r.calls.indexOf("psql vai");
      expect(checks.filter(([, i]) => i > setAt)).toHaveLength(3);
      // No later step runs before the role signs in: the isolation step and the first vercel call come after.
      const lastCheck = checks.at(-1)![1];
      const nextStep = r.calls.findIndex(
        (c, i) => i > setAt && (c.startsWith("cach-ly") || c.startsWith("vercel ")),
      );
      expect(nextStep).toBeGreaterThan(lastCheck);
    });

    it(`E3 · ${appEnv}: bản mới hai lần đầu báo vai không nối được, lần ba đạt → đi tiếp, gắn tên miền`, async () => {
      const ctx = await fresh(appEnv);
      const sound = ctx.health["/ban-moi"] as Health;
      const refused = { ...sound, ok: false, vai: "không nối được cơ sở dữ liệu" };
      ctx.newSeq = [refused, refused];
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(r.lines).toContain(`deploy ${appEnv}: kiem-nhanh đạt`);
      expect(r.lines.some((l) => l.includes(" ĐỎ — "))).toBe(false);
      // Two refused reads, then the sound one — exactly three — and the promote after the third.
      const reads = banMoiReads(ctx);
      expect(reads).toHaveLength(3);
      const log = readFileSync(join(ctx.fake, "calls.log"), "utf8").split("\n");
      const promoteAt = Number(log.find((l) => / vercel promote /.test(l))?.split(" ")[0]);
      expect(promoteAt).toBeGreaterThanOrEqual(reads[2]!.t);
    });
  }

  for (const appEnv of ["staging", "production"] as const) {
    it(`E4 · ${appEnv}: đã đặt mà vai mãi không đăng nhập được → đỏ ở vai-dang-nhap sau trần, không bước nào sau chạy`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["KIEM_NHANH_LAN"] = "3";
      writeFileSync(join(ctx.fake, "vai-khong-bao-gio"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toContain(
        `deploy ${appEnv}: vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau 0 giây — lỗi cuối: mật khẩu chưa khớp (28P01)`,
      );
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở vai-dang-nhap — tên miền không đổi`);
      // One check before the set, three after it (the ceiling), one set, and nothing after: no isolation, no vercel.
      expect(r.calls.filter((c) => c.startsWith("thu-dang-nhap "))).toHaveLength(4);
      expect(vaiCalls(r)).toBe(1);
      expect(r.calls.some((c) => c.startsWith("cach-ly"))).toBe(false);
      expect(r.vercel).toEqual([]);
    });
  }

  it("E4 · vai mãi không nối → đỏ sau đúng KIEM_NHANH_LAN lần đọc, tên miền không đổi", async () => {
    const ctx = await fresh("production");
    ctx.env["KIEM_NHANH_LAN"] = "3";
    ctx.health["/ban-moi"] = {
      ...(ctx.health["/ban-moi"] as Health),
      ok: false,
      vai: "không nối được cơ sở dữ liệu",
    };
    const r = await deploy(ctx, "production");
    expect(r.code).not.toBe(0);
    expect(r.lines).toContain(
      "deploy production: kiem-nhanh ĐỎ — sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)",
    );
    expect(r.lines.at(-1)).toBe("deploy production: DỪNG ở kiem-nhanh — tên miền không đổi");
    expect(banMoiReads(ctx)).toHaveLength(3);
    expect(r.vercel.some((v) => v.startsWith("vercel promote"))).toBe(false);
  });

  // Reasons other than the role: each red at the first read, read exactly once.
  const final: { name: string; health: (h: Health) => Health | "drop"; line: string }[] = [
    { name: "commit khác", health: (h) => ({ ...h, commit: OLD }), line: "chạy commit 0123456" },
    {
      name: "ok false mà vai đạt",
      health: (h) => ({ ...h, ok: false }),
      line: "sức khoẻ ok khác true (vai: dat)",
    },
    { name: "env khác", health: (h) => ({ ...h, env: "development" }), line: "env là development" },
    {
      name: "cửa cách ly từ chối vai (SP-1)",
      health: (h) => ({
        ...h,
        ok: false,
        vai: "cửa từ chối vai nối postgres: vai chủ bảng — nối bằng quy_hang_login",
      }),
      line: "sức khoẻ ok khác true (vai: cửa từ chối vai nối postgres: vai chủ bảng — nối bằng quy_hang_login)",
    },
    {
      name: "không đọc được cấu hình",
      health: (h) => ({ ...h, ok: false, vai: "không đọc được cấu hình" }),
      line: "sức khoẻ ok khác true (vai: không đọc được cấu hình)",
    },
    { name: "sức khoẻ không trả lời", health: () => "drop", line: "sức khoẻ không trả lời" },
  ];
  for (const c of final) {
    it(`E4 · lý do khác (${c.name}) → đỏ ngay ở lần đọc đầu, không đọc lại`, async () => {
      const ctx = await fresh("production");
      ctx.health["/ban-moi"] = c.health(ctx.health["/ban-moi"] as Health);
      const r = await deploy(ctx, "production");
      expect(r.code).not.toBe(0);
      expect(
        r.lines.some((l) => l.startsWith(`deploy production: kiem-nhanh ĐỎ — ${c.line}`)),
      ).toBe(true);
      expect(banMoiReads(ctx)).toHaveLength(1);
    });
  }
});

// Row loi-dua-ban-noi-dung-loi-goc (22a): a failed sign-in check says why. One classifier for the pg driver and the
// LOGIN_CHECK_CMD seam; its reason never carries a secret, raw or percent-encoded.
describe("loi-dua-ban-noi-dung-loi-goc · phân loại lỗi đăng nhập thử", () => {
  // Not a letters-and-digits password on purpose: its percent-encoded form differs from the raw one.
  const pw = "Moc+Bi/Mat=Login%Pw#0123456789";
  const enc = encodeURIComponent(pw);
  const mig = "postgresql://postgres.x:moc-bi-mat-MIGRATE@pooler.example.test:5432/postgres";
  const login = `postgresql://quy_hang_login.x:${enc}@pooler.example.test:5432/postgres`;
  const env = { LOGIN_DB_PASSWORD: pw, MIGRATE_DATABASE_URL: mig, LOGIN_DATABASE_URL: login };

  it("E3 · phân loại 28P01 là mật khẩu chưa khớp", () => {
    const r = phanLoaiLoiDangNhap(
      { code: "28P01", message: 'password authentication failed for user "quy_hang_login"' },
      env,
    );
    expect(r).toEqual({ matKhau: true, lyDo: "mật khẩu chưa khớp (28P01)" });
  });

  it("E4 · phân loại ECONNREFUSED · hết giờ · XX000 là lỗi khác mật khẩu, lý do gọi tên loại lỗi", () => {
    expect(
      phanLoaiLoiDangNhap(
        { code: "ECONNREFUSED", message: "connect ECONNREFUSED 127.0.0.1:1" },
        env,
      ),
    ).toEqual({ matKhau: false, lyDo: "từ chối nối (ECONNREFUSED)" });
    expect(phanLoaiLoiDangNhap({ code: "ETIMEDOUT", message: "x" }, env)).toEqual({
      matKhau: false,
      lyDo: "hết giờ",
    });
    // The pg driver's own timeout has no code, only a message.
    expect(
      phanLoaiLoiDangNhap({ message: "Connection terminated due to connection timeout" }, env),
    ).toEqual({
      matKhau: false,
      lyDo: "hết giờ",
    });
    expect(
      phanLoaiLoiDangNhap({ code: "XX000", message: "Tenant or user not found" }, env),
    ).toEqual({ matKhau: false, lyDo: "XX000: Tenant or user not found" });
    expect(phanLoaiLoiDangNhap({ message: "mã 7" }, env)).toEqual({ matKhau: false, lyDo: "mã 7" });
    expect(phanLoaiLoiDangNhap({}, env)).toEqual({ matKhau: false, lyDo: "lỗi không rõ" });
  });

  it("E6 · lý do che mật khẩu thô, mật khẩu mã hoá phần trăm và hai chuỗi nối", () => {
    const message = `XX000 bad ${pw} ${enc} ${mig} ${login}`;
    // Positive control: the raw message carries every value, so a missing redaction would show.
    for (const v of [pw, enc, mig, login]) expect(message).toContain(v);
    const { lyDo } = phanLoaiLoiDangNhap({ code: "XX000", message }, env);
    for (const v of [pw, enc, mig, login]) expect(lyDo).not.toContain(v);
    expect(lyDo).toContain("***");
  });
});

describe("loi-dua-ban-noi-dung-loi-goc · bước vai-dang-nhap nói lý do đăng nhập thử hỏng", () => {
  // Each message carries secrets the way a driver error can: the connection string, the password, raw and encoded.
  const otherReasons = [
    {
      name: "ECONNREFUSED",
      line: "ECONNREFUSED connect ECONNREFUSED {URL} {PW}",
      lyDo: "từ chối nối (ECONNREFUSED)",
    },
    { name: "hết giờ", line: "ETIMEDOUT connect ETIMEDOUT {URL}", lyDo: "hết giờ" },
    {
      name: "XX000",
      line: "XX000 Tenant or user not found {MIG} {PW_ENC} {URL}",
      lyDo: "XX000: Tenant or user not found *** *** ***",
    },
  ];

  for (const appEnv of ["staging", "production"] as const) {
    it(`E3 · ${appEnv}: đăng nhập thử lỗi 28P01 → dòng «vai chưa đăng nhập được bằng mật khẩu này», đặt một lần, chờ như trước`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(r.stderr).toContain(
        `deploy ${appEnv}: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng mật khẩu này\n`,
      );
      expect(r.stderr).not.toContain("lỗi khác mật khẩu");
      expect(vaiCalls(r)).toBe(1);
      expectNoMarker(ctx, r);
    });

    for (const c of otherReasons) {
      it(`E4 · ${appEnv}: đăng nhập thử lỗi ${c.name} → dòng «lỗi khác mật khẩu: <lý do>» đã che khoá, vẫn đặt một lần rồi chờ`, async () => {
        const ctx = await fresh(appEnv);
        writeFileSync(join(ctx.fake, "thu-loi"), c.line);
        writeFileSync(join(ctx.fake, "vai-tu-choi-sau-dat"), "1");
        const r = await deploy(ctx, appEnv);
        expect(r.code, r.stdout + r.stderr).toBe(0);
        expect(r.stderr).toContain(
          `deploy ${appEnv}: vai-dang-nhap đặt mật khẩu — đăng nhập thử lỗi khác mật khẩu: ${c.lyDo}\n`,
        );
        expect(r.stderr).not.toContain("vai chưa đăng nhập được bằng mật khẩu này");
        expect(vaiCalls(r)).toBe(1);
        // Waited as before: one check before the set, then refused once more, then signed in.
        expect(r.calls.filter((x) => x.startsWith("thu-dang-nhap "))).toHaveLength(3);
        expect(r.lines).toContain(`deploy ${appEnv}: vai-dang-nhap đạt`);
        expectNoMarker(ctx, r);
      });
    }

    it(`E5 · ${appEnv}: mãi không đăng nhập được, lỗi cuối khác mật khẩu → dòng đỏ đuôi «— lỗi cuối: <lý do>», DỪNG giữ nguyên`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["KIEM_NHANH_LAN"] = "3";
      writeFileSync(join(ctx.fake, "thu-loi"), otherReasons[2]!.line);
      writeFileSync(join(ctx.fake, "vai-khong-bao-gio"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toContain(
        `deploy ${appEnv}: vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau 0 giây — lỗi cuối: ${otherReasons[2]!.lyDo}`,
      );
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở vai-dang-nhap — tên miền không đổi`);
      expect(vaiCalls(r)).toBe(1);
      expect(r.calls.some((x) => x.startsWith("cach-ly"))).toBe(false);
      expect(r.vercel).toEqual([]);
      expectNoMarker(ctx, r);
    });

    it(`E5 · ${appEnv}: mãi không đăng nhập được, lỗi cuối 28P01 → đuôi «— lỗi cuối: mật khẩu chưa khớp (28P01)»`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["KIEM_NHANH_LAN"] = "2";
      writeFileSync(join(ctx.fake, "vai-khong-bao-gio"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toContain(
        `deploy ${appEnv}: vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau 0 giây — lỗi cuối: mật khẩu chưa khớp (28P01)`,
      );
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở vai-dang-nhap — tên miền không đổi`);
    });

    it(`E6 · ${appEnv}: không khoá nào lên đầu ra hay nhật ký cuộc gọi khi lời lỗi chép khoá`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["KIEM_NHANH_LAN"] = "2";
      const line = "XX000 leak {PW} {PW_ENC} {URL} {MIG}";
      writeFileSync(join(ctx.fake, "thu-loi"), line);
      // Positive control: handed the same values, the fake prints every secret, so a missing redaction would show.
      const loginUrl = `postgresql://quy_hang_login.abcdefghijklmnopqrst:${LOGIN_PW}@pooler.example.test:5432/postgres`;
      const raw = spawnSync(join(ctx.bin, "thu-dang-nhap"), [], {
        env: { ...ctx.env, LOGIN_DATABASE_URL: loginUrl },
        encoding: "utf8",
      }).stdout;
      for (const v of [LOGIN_PW, encodeURIComponent(LOGIN_PW), loginUrl, MIGRATE_URL])
        expect(raw).toContain(v);
      rmSync(join(ctx.fake, "calls.log"), { force: true });
      // Every way the step can print a reason: the first check, and the last one on the red line.
      writeFileSync(join(ctx.fake, "vai-khong-bao-gio"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.stderr).toContain("đăng nhập thử lỗi khác mật khẩu: XX000: leak ***");
      expect(r.lines.some((l) => l.includes("— lỗi cuối: XX000: leak ***"))).toBe(true);
      const text = runText(r);
      for (const v of [LOGIN_PW, encodeURIComponent(LOGIN_PW), loginUrl, MIGRATE_URL])
        expect(text).not.toContain(v);
      expectNoMarker(ctx, r);
    });
  }
});

// Row loi-dua-ban-noi-dung-loi-goc: the new deployment's health comes from healthOf itself, never typed by hand, and the
// red line make deploy really prints is matched to the runbook.
/** A pool whose door check answers `role`, as health.test.ts builds it. */
function doorPool(role: unknown[]): DbPool {
  const client: DbClient = {
    async query(text) {
      if (text === CHECK_LOGIN_ROLE_SQL) return { rows: role, rowCount: role.length };
      return { rows: [], rowCount: 0 };
    },
    release() {},
  };
  return { connect: async () => client };
}
const brokenPool: DbPool = {
  connect: async () => {
    throw new Error("connect ECONNREFUSED");
  },
};
/** The four kinds of pool that make healthOf report not ok: refused by the door, unreachable, none, unreadable. */
const sickPools: { name: string; pool: () => DbPool | null }[] = [
  {
    name: "cửa từ chối vai",
    pool: () => doorPool([{ vai: "postgres", loi: "về được vai chủ postgres" }]),
  },
  { name: "không nối được", pool: () => brokenPool },
  { name: "chưa cấu hình", pool: () => null },
  {
    name: "không đọc được cấu hình",
    pool: () => {
      throw new Error("bad config");
    },
  },
];

async function sickHealth(ctx: Ctx, appEnv: Env, pool: () => DbPool | null): Promise<Health> {
  const h = await healthOf({ env: { COMMIT_SHA: ctx.head, APP_ENV: appEnv }, pool });
  return { ...h };
}

describe("loi-dua-ban-noi-dung-loi-goc · dòng đỏ kiem-nhanh khớp đúng một hàng sổ tay", () => {
  const rows = hangSoTay();

  it("E7 · healthOf với kết nối hỏng hai lần rồi đạt → kiem-nhanh đọc lại, đạt ở lần đọc thứ ba", async () => {
    const ctx = await fresh("production");
    // The reason the command reads again is the health module's own text, not a copy typed here.
    const broken = await sickHealth(ctx, "production", () => brokenPool);
    expect(broken["vai"]).toBe(VAI_KHONG_NOI);
    const sound = await sickHealth(ctx, "production", () =>
      doorPool([{ vai: "quy_hang_login", loi: null }]),
    );
    expect(sound["ok"]).toBe(true);
    ctx.newSeq = [broken, broken, sound];
    const r = await deploy(ctx, "production");
    expect(r.code, r.stdout + r.stderr).toBe(0);
    expect(r.lines).toContain("deploy production: kiem-nhanh đạt");
    expect(banMoiReads(ctx)).toHaveLength(3);
  });

  for (const appEnv of ["staging", "production"] as const) {
    it(`E1 · ${appEnv}: cửa từ chối vai → đỏ ở lần đọc đầu, dòng đỏ khớp đúng hàng SP-1, hàng ấy không dặn đợi, chạy lại hay xoay`, async () => {
      const ctx = await fresh(appEnv);
      ctx.health["/ban-moi"] = await sickHealth(ctx, appEnv, sickPools[0]!.pool);
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      const red = r.lines.filter((l) => l.startsWith(`deploy ${appEnv}: kiem-nhanh ĐỎ — `));
      expect(red).toHaveLength(1);
      expect(red[0]).toContain("cửa từ chối vai nối postgres");
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở kiem-nhanh — tên miền không đổi`);
      expect(banMoiReads(ctx)).toHaveLength(1);
      const match = hangKhop(red[0]!, rows);
      expect(match, `số hàng sổ tay khớp «${red[0]}»`).toHaveLength(1);
      const viec = match[0]!.viec;
      expect(viec).toContain("SP-1");
      expect(viec).toContain("Không đưa bản lên");
      expect(viec).toContain("không tự sửa trên cơ sở dữ liệu");
      expect(viec).toContain("người giữ kho mã");
      expect(cauDan(viec)).toEqual([]);
    });
  }

  it("E2 · mỗi lý do sức khoẻ (rút từ healthOf, cộng lý do rỗng) → dòng đỏ thật khớp đúng một hàng; chỉ hàng «không nối được» có câu dặn", async () => {
    const reasons: { name: string; health: (ctx: Ctx) => Promise<Health> }[] = [
      ...sickPools.map((p) => ({
        name: p.name,
        health: (ctx: Ctx) => sickHealth(ctx, "production", p.pool),
      })),
      {
        name: "lý do rỗng",
        health: async (ctx: Ctx) => ({ ok: false, commit: ctx.head, env: "production", vai: "" }),
      },
    ];
    const seen: string[] = [];
    for (const c of reasons) {
      const ctx = await fresh("production");
      ctx.env["KIEM_NHANH_LAN"] = "2";
      const h = await c.health(ctx);
      seen.push(String(h["vai"]));
      // Every reason healthOf gives here is one the health module exports, or the door's own refusal.
      if (c.name !== "lý do rỗng") {
        expect(
          VAI_LY_DO.includes(String(h["vai"])) || String(h["vai"]).startsWith(VAI_CUA_TU_CHOI),
          `${c.name}: lý do ngoài tập xuất «${h["vai"]}»`,
        ).toBe(true);
      }
      ctx.health["/ban-moi"] = h;
      const r = await deploy(ctx, "production");
      const red = r.lines.filter((l) => l.startsWith("deploy production: kiem-nhanh ĐỎ — "));
      expect(red, c.name).toHaveLength(1);
      const match = hangKhop(red[0]!, rows);
      expect(match, `${c.name}: số hàng sổ tay khớp «${red[0]}»`).toHaveLength(1);
      const dan = cauDan(match[0]!.viec);
      if (h["vai"] === VAI_KHONG_NOI) expect(dan.length, c.name).toBeGreaterThan(0);
      else expect(dan, c.name).toEqual([]);
    }
    // The set the health module exports is the set this case ran through.
    for (const v of VAI_LY_DO) expect(seen).toContain(v);
  });
});

describe("E5 · tám biến đẩy sang dự án Vercel trước khi dựng", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E5 · ${appEnv}: một lần đọc, một lần ghi đè, đúng tám biến, chuỗi nối của vai đăng nhập`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expect(r.code, r.stdout + r.stderr).toBe(0);
      expect(ctx.api.map((c) => c.method)).toEqual(["GET", "POST"]);
      expect(ctx.api.every((c) => c.auth === "Bearer moc-bi-mat-VERCEL_TOKEN")).toBe(true);
      const body = ctx.api[1]!.body as VercelVar[];
      expect(body).toHaveLength(8);
      expect(vercelBodyFindings(body)).toEqual([]);
      const value = Object.fromEntries(body.map((v) => [v.key, v.value]));
      const db = new URL(value["DATABASE_URL"]!);
      const owner = new URL(MIGRATE_URL);
      expect(decodeURIComponent(db.username)).toBe("quy_hang_login.abcdefghijklmnopqrst");
      expect(decodeURIComponent(db.password)).toBe(LOGIN_PW);
      expect([db.protocol, db.hostname, db.port, db.pathname]).toEqual([
        owner.protocol,
        owner.hostname,
        owner.port,
        owner.pathname,
      ]);
      expect(value).toMatchObject({
        AUTH_SECRET: "moc-bi-mat-AUTH_SECRET",
        RESEND_API_KEY: "moc-bi-mat-RESEND_API_KEY",
        MAIL_FROM: "OneHub Inventory <no-reply@onehub.center>",
        APP_URL: `${ctx.base}/ten-mien`,
        APP_ENV: appEnv,
        SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co",
        PHOTO_STORE_KEY: PHOTO_KEY,
      });
      // Written before the first vercel call (the build pulls them).
      const firstVercel = r.calls.findIndex((c) => c.startsWith("vercel "));
      expect(r.calls.indexOf("api POST /v10/projects/<id>/env")).toBeLessThan(firstVercel);
      expectNoMarker(ctx, r);
    });
  }

  it("E5 · chiều đỏ: thân ghi đè thiếu một biến thì hàm so bắt", async () => {
    const ctx = await fresh("staging");
    await deploy(ctx, "staging");
    const body = ctx.api[1]!.body as VercelVar[];
    expect(vercelBodyFindings(body)).toEqual([]);
    expect(vercelBodyFindings(body.filter((v) => v.key !== "AUTH_SECRET"))).toEqual([
      "thiếu biến Vercel: AUTH_SECRET",
    ]);
  });
});

// ── Row NT-K: the AI key and its limits are optional — sent when set, left alone when blank (E5 of
// _acceptance/nap-tep-ai-gioi-han-goi) ────────────────────────────────────────────────────────────────────────────

/** The five optional variables, with their Vercel type and a value for the case that sets them all. */
const AI_VARS: Record<string, { type: string; value: string }> = {
  ANTHROPIC_API_KEY: { type: "encrypted", value: "moc-bi-mat-ANTHROPIC_API_KEY" },
  CLAUDE_MODEL: { type: "plain", value: "claude-opus-5-5" },
  IMPORT_AI_CALLS_PER_DAY: { type: "plain", value: "50" },
  IMPORT_AI_MAX_COLUMNS: { type: "plain", value: "40" },
  // Row ZL-1: the key of the Zalo service travels the same way.
  MESSAGING_SERVICE_KEY: { type: "encrypted", value: "moc-bi-mat-MESSAGING_SERVICE_KEY" },
};
const AI_NAMES = Object.keys(AI_VARS);
const setAi = (ctx: Ctx, names = AI_NAMES) => {
  for (const name of names) ctx.env[name] = AI_VARS[name]!.value;
};
const posted = (ctx: Ctx) => (ctx.api.find((c) => c.method === "POST")?.body ?? []) as VercelVar[];
const skipped = (r: Run) => r.stderr.split("\n").filter((l) => l.includes("bỏ qua biến"));

describe("NT-K E5 · khoá AI và giới hạn gọi đẩy sang Vercel khi có, để yên khi trống", () => {
  it("E5 · lệnh đưa bản lên chặn đúng những giới hạn mà ứng dụng sẽ đọc thành mặc định", () => {
    const typed = [
      "0",
      "1",
      "50",
      " 20 ",
      "2147483647",
      "2147483648",
      "-1",
      "1.5",
      "off",
      "O",
      "5O",
    ];
    for (const [name, min] of [
      ["IMPORT_AI_CALLS_PER_DAY", 0],
      ["IMPORT_AI_MAX_COLUMNS", 1],
    ] as const) {
      const refused = typed.filter((raw) => aiLimitProblem({ [name]: raw }) !== null);
      expect(refused).toEqual(typed.filter((raw) => limitOf(raw, min, -1) === -1));
      expect(refused).toContain("off");
      expect(refused).not.toContain("50");
    }
    for (const blank of [undefined, "", "  "])
      expect(aiLimitProblem({ IMPORT_AI_CALLS_PER_DAY: blank })).toBeNull();
  });

  it("E5 · khoảng trắng hai đầu không theo giá trị sang Vercel", async () => {
    const ctx = await fresh("staging");
    for (const name of AI_NAMES) ctx.env[name] = ` ${AI_VARS[name]!.value}\n`;
    const r = await deploy(ctx, "staging");
    expectGreen(ctx, "staging", r);
    expect(
      posted(ctx)
        .filter((v) => AI_NAMES.includes(v.key))
        .map((v) => v.value),
    ).toEqual(AI_NAMES.map((name) => AI_VARS[name]!.value));
  });

  for (const appEnv of ["staging", "production"] as const) {
    it(`E5 · ${appEnv}: đủ giá trị → tám biến cũ và năm biến tuỳ chọn, hai khoá là loại mã hoá`, async () => {
      const ctx = await fresh(appEnv);
      setAi(ctx);
      const r = await deploy(ctx, appEnv);
      expectGreen(ctx, appEnv, r);
      const body = posted(ctx);
      expect(vercelBodyFindings(body.filter((v) => !AI_NAMES.includes(v.key)))).toEqual([]);
      expect(body.filter((v) => AI_NAMES.includes(v.key))).toEqual(
        AI_NAMES.map((key) => ({ key, ...AI_VARS[key]!, target: ["production"] })),
      );
      expect(skipped(r)).toEqual([]);
    });

    for (const [name, blank] of [
      ["không có biến", undefined],
      ["rỗng", ""],
      ["chỉ khoảng trắng", " \t "],
    ] as const) {
      it(`E5 · ${appEnv} · ${name}: không gửi biến nào trong năm, xanh, mỗi biến một dòng bỏ qua`, async () => {
        const ctx = await fresh(appEnv);
        if (blank !== undefined) for (const key of AI_NAMES) ctx.env[key] = blank;
        const r = await deploy(ctx, appEnv);
        expectGreen(ctx, appEnv, r);
        expect(posted(ctx)).toHaveLength(8);
        expect(vercelBodyFindings(posted(ctx))).toEqual([]);
        expect(skipped(r)).toEqual(
          AI_NAMES.map(
            (key) => `deploy ${appEnv}: bỏ qua biến ${key} (trống) — Vercel chưa có giá trị`,
          ),
        );
      });
    }

    it(`E5 · ${appEnv}: trống mà Vercel còn giá trị cũ → không ghi đè, dòng in nói giá trị cũ còn nguyên`, async () => {
      const ctx = await fresh(appEnv);
      ctx.vercelEnvs = ["APP_URL", "ANTHROPIC_API_KEY", "IMPORT_AI_CALLS_PER_DAY"];
      setAi(ctx, ["CLAUDE_MODEL"]);
      const r = await deploy(ctx, appEnv);
      expectGreen(ctx, appEnv, r);
      expect(posted(ctx).map((v) => v.key)).toEqual([...PUSHED, "CLAUDE_MODEL"]);
      expect(skipped(r)).toEqual([
        `deploy ${appEnv}: bỏ qua biến ANTHROPIC_API_KEY (trống) — giá trị cũ trên Vercel còn nguyên`,
        `deploy ${appEnv}: bỏ qua biến IMPORT_AI_CALLS_PER_DAY (trống) — giá trị cũ trên Vercel còn nguyên`,
        `deploy ${appEnv}: bỏ qua biến IMPORT_AI_MAX_COLUMNS (trống) — Vercel chưa có giá trị`,
        `deploy ${appEnv}: bỏ qua biến MESSAGING_SERVICE_KEY (trống) — Vercel chưa có giá trị`,
      ]);
    });

    it(`E5 · ${appEnv}: Vercel từ chối khoá AI và chép khoá vào lời lỗi → bien đỏ gọi tên, không lộ khoá`, async () => {
      const { ctx } = await expectBienRed(
        appEnv,
        (c) => {
          setAi(c);
          const { value } = AI_VARS["ANTHROPIC_API_KEY"]!;
          c.vercelReply.post = {
            status: 201,
            body: {
              created: createdAll([...PUSHED, ...AI_NAMES.slice(1)]),
              failed: [
                {
                  error: {
                    code: "bad_value",
                    key: "ANTHROPIC_API_KEY",
                    value,
                    message: `value ${value} is invalid`,
                  },
                },
              ],
            },
          };
        },
        "Vercel từ chối ghi biến ANTHROPIC_API_KEY (bad_value)",
        ["GET", "POST"],
      );
      expect(posted(ctx).map((v) => v.key)).toContain("ANTHROPIC_API_KEY");
      // Source control: the fake did send the key back.
      expect(ctx.served.at(-1)!.text).toContain("moc-bi-mat-ANTHROPIC_API_KEY");
    });

    it(`E5 · ${appEnv}: Vercel không xác nhận một giới hạn đã gửi → bien đỏ gọi tên`, async () => {
      await expectBienRed(
        appEnv,
        (c) => {
          setAi(c);
          c.vercelReply.post = {
            status: 201,
            body: {
              created: createdAll([
                ...PUSHED,
                ...AI_NAMES.filter((n) => n !== "IMPORT_AI_CALLS_PER_DAY"),
              ]),
              failed: [],
            },
          };
        },
        "Vercel không xác nhận đã ghi biến IMPORT_AI_CALLS_PER_DAY",
        ["GET", "POST"],
      );
    });
  }
});

describe("E6 · bước bien đỏ thì không ghi gì và không dựng", () => {
  const cases: { name: string; arrange: (ctx: Ctx) => void; line: string; get: number }[] = [
    ...FORBIDDEN.map((name) => ({
      name: `biến cấm ${name}`,
      arrange: (ctx: Ctx) => {
        ctx.vercelEnvs = [name];
      },
      line: `bien ĐỎ — dự án Vercel đang có biến cấm ${name}`,
      get: 1,
    })),
    {
      name: "Vercel trả 403",
      arrange: (ctx: Ctx) => {
        ctx.apiStatus = 403;
      },
      line: "bien ĐỎ — Vercel trả 403",
      get: 1,
    },
  ];
  for (const c of cases) {
    it(`E6 · ${c.name}: dòng đỏ ghim, 0 lần ghi, 0 lần gọi vercel, tên miền không đổi`, async () => {
      const ctx = await fresh("staging");
      c.arrange(ctx);
      const r = await deploy(ctx, "staging");
      expect(r.code).not.toBe(0);
      expect(r.lines).toContain(`deploy staging: ${c.line}`);
      expect(r.lines.at(-1)).toBe("deploy staging: DỪNG ở bien — tên miền không đổi");
      expect(ctx.api.filter((x) => x.method === "GET")).toHaveLength(c.get);
      expect(ctx.api.filter((x) => x.method === "POST")).toHaveLength(0);
      expect(r.vercel).toEqual([]);
      expect(domainId(ctx)).toBe("dpl_cu");
    });
  }

  it("E6 · đối chứng dương: cùng máy giả, không biến cấm, lần ghi trả 201 đủ tám → bien đạt", async () => {
    const ctx = await fresh("staging");
    ctx.vercelEnvs = ["APP_URL", "DATABASE_URL"];
    const r = await deploy(ctx, "staging");
    expect(r.lines).toContain("deploy staging: bien đạt");
    expect(r.code).toBe(0);
  });
});

describe("make cach-ly-dich dựng chuỗi vai đăng nhập như lệnh đưa bản lên", () => {
  it("--login-url in chuỗi vai đăng nhập; thiếu mật khẩu thì thoát 1 và không in gì ra đầu ra chuẩn", async () => {
    const ctx = await fresh("staging");
    const ok = await run(ctx, "node", [LEN_BAN, "--login-url"]);
    expect(ok.code).toBe(0);
    const u = new URL(ok.stdout);
    expect(decodeURIComponent(u.username)).toBe("quy_hang_login.abcdefghijklmnopqrst");
    expect(decodeURIComponent(u.password)).toBe(LOGIN_PW);
    ctx.env["LOGIN_DB_PASSWORD"] = "";
    const red = await run(ctx, "node", [LEN_BAN, "--login-url"]);
    expect(red.code).toBe(1);
    expect(red.stdout).toBe("");
  });
});

// ── Row bien-vercel-tu-choi: the bien step reads Vercel's replies (E1–E6 of _acceptance/bien-vercel-tu-choi) ─────────

/** The variable names in the order the bien step writes them. */
const PUSHED = Object.keys(VERCEL_EXPECTED);

/** The body the fake Vercel API last sent for `method`, parsed; undefined when it sent none. */
function lastServed(ctx: Ctx, method: string): unknown {
  const s = ctx.served.filter((x) => x.method === method).at(-1);
  return s ? JSON.parse(s.text) : undefined;
}

describe("E5 · Vercel trả đúng khuôn tài liệu thì bước bien đạt", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E5 · ${appEnv}: lần ghi trả 201, created đủ tám, failed rỗng → bien đạt, chín bước xanh`, async () => {
      const ctx = await fresh(appEnv);
      const r = await deploy(ctx, appEnv);
      expectGreen(ctx, appEnv, r);
      const reply = lastServed(ctx, "POST") as { created: VercelVar[]; failed: unknown[] };
      expect(reply.failed).toEqual([]);
      expect(reply.created.map((v) => v.key)).toEqual(PUSHED);
      expectNoMarker(ctx, r);
    });
  }
});

/** The variables as the fake confirms them, keyed like the POST body. */
function createdAll(keys: string[] = PUSHED): { key: string; type: string; target: string[] }[] {
  return keys.map((key) => ({ key, type: VERCEL_EXPECTED[key]!, target: ["production"] }));
}

/** A red bien case: the line, the stop, no build, the domain unchanged, no value printed. */
async function expectBienRed(
  appEnv: Env,
  arrange: (ctx: Ctx) => void,
  reason: string,
  methods: string[],
) {
  const ctx = await fresh(appEnv);
  arrange(ctx);
  const r = await deploy(ctx, appEnv);
  expect(r.code).not.toBe(0);
  expect(r.lines).toContain(`deploy ${appEnv}: bien ĐỎ — ${reason}`);
  expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở bien — tên miền không đổi`);
  expect(ctx.api.map((c) => c.method)).toEqual(methods);
  expect(r.vercel).toEqual([]);
  expect(domainId(ctx)).toBe("dpl_cu");
  expectNoMarker(ctx, r);
  return { ctx, r };
}

const refusal = (failed: unknown[]) => (ctx: Ctx) => {
  ctx.vercelReply.post = { status: 201, body: { created: createdAll(), failed } };
};

describe("E1 · Vercel trả 201 mà từ chối ghi biến thì bước bien đỏ", () => {
  const cells: { name: string; failed: unknown[]; reason: string }[] = [
    {
      name: "E1-a hai biến, một có mã lỗi",
      failed: [
        { error: { code: "ENV_CONFLICT", message: "conflict", key: "AUTH_SECRET" } },
        { error: { message: "refused", key: "RESEND_API_KEY" } },
      ],
      reason: "Vercel từ chối ghi biến AUTH_SECRET (ENV_CONFLICT), RESEND_API_KEY",
    },
    {
      name: "E1-b tên chỉ ở envVarKey",
      failed: [{ error: { code: "bad_value", message: "x", envVarKey: "RESEND_API_KEY" } }],
      reason: "Vercel từ chối ghi biến RESEND_API_KEY (bad_value)",
    },
    {
      name: "E1-c không rõ tên đứng giữa",
      failed: [
        { error: { message: "a", key: "AUTH_SECRET" } },
        { error: { code: "x", message: "b", key: "not a name" } },
        { error: { message: "c", key: "RESEND_API_KEY" } },
      ],
      reason: "Vercel từ chối ghi biến AUTH_SECRET, không rõ tên (x), RESEND_API_KEY",
    },
    {
      name: "E1-d tên lặp",
      failed: [
        { error: { message: "a", key: "AUTH_SECRET" } },
        { error: { message: "b", key: "AUTH_SECRET" } },
      ],
      reason: "Vercel từ chối ghi biến AUTH_SECRET",
    },
    {
      name: "E1-e mã lạ khuôn không in",
      failed: [{ error: { code: "bad code; x", message: "a", key: "AUTH_SECRET" } }],
      reason: "Vercel từ chối ghi biến AUTH_SECRET",
    },
  ];
  for (const appEnv of ["staging", "production"] as const) {
    for (const c of cells) {
      it(`E1 · ${appEnv} · ${c.name}: dòng đỏ ghim, không dựng, tên miền không đổi`, async () => {
        await expectBienRed(appEnv, refusal(c.failed), c.reason, ["GET", "POST"]);
      });
    }
  }
});

describe("E2 · lời báo lỗi của Vercel chép giá trị thì dòng in vẫn không có giá trị", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E2 · ${appEnv}: failed mang error.value và error.message có giá trị → dòng chỉ có tên`, async () => {
      const ctx = await fresh(appEnv);
      const values: Record<string, string> = {
        AUTH_SECRET: ctx.env["AUTH_SECRET"]!,
        RESEND_API_KEY: ctx.env["RESEND_API_KEY"]!,
      };
      const failed = ["AUTH_SECRET", "RESEND_API_KEY", "DATABASE_URL"].map((key) => ({
        error: {
          key,
          value: values[key] ?? `postgresql://quy_hang_login:${LOGIN_PW}@db.example/postgres`,
          message: `value ${values[key] ?? LOGIN_PW} is invalid`,
        },
      }));
      ctx.vercelReply.post = { status: 201, body: { created: createdAll(), failed } };
      const r = await deploy(ctx, appEnv);
      // Source control: the fake did send the values back, in both fields.
      const served = ctx.served
        .filter((s) => s.method === "POST")
        .map((s) => s.text)
        .join("\n");
      expect(served.split("moc-bi-mat-AUTH_SECRET")).toHaveLength(3);
      expect(served).toContain(LOGIN_PW);
      expect(r.lines).toContain(
        `deploy ${appEnv}: bien ĐỎ — Vercel từ chối ghi biến AUTH_SECRET, RESEND_API_KEY, DATABASE_URL`,
      );
      expect(r.vercel).toEqual([]);
      expect(markerLeak(runText(r))).toBeNull();
    });
  }
  it("E2 · chiều đỏ: cùng đầu ra, nối một giá trị → hàm đo gọi tên biến lộ", async () => {
    const ctx = await fresh("staging");
    ctx.vercelReply.post = {
      status: 201,
      body: { created: createdAll(), failed: [{ error: { key: "AUTH_SECRET", message: "x" } }] },
    };
    const r = await deploy(ctx, "staging");
    expect(markerLeak(runText(r))).toBeNull();
    expect(markerLeak(`${runText(r)}\nmoc-bi-mat-AUTH_SECRET`)).toBe(
      "giá trị của AUTH_SECRET lộ ra",
    );
    expect(markerLeak(`${runText(r)}\n${LOGIN_PW}`)).toBe("giá trị của LOGIN_DB_PASSWORD lộ ra");
  });
});

describe("E3 · Vercel trả 201 mà không xác nhận đủ tám biến thì bước bien đỏ", () => {
  const all = `Vercel không xác nhận đã ghi biến ${PUSHED.join(", ")}`;
  const cells: { name: string; body: unknown; reason: string }[] = [
    {
      name: "thiếu DATABASE_URL và APP_ENV",
      body: {
        created: createdAll(PUSHED.filter((k) => k !== "DATABASE_URL" && k !== "APP_ENV")),
        failed: [],
      },
      reason: "Vercel không xác nhận đã ghi biến DATABASE_URL, APP_ENV",
    },
    { name: "created rỗng", body: { created: [], failed: [] }, reason: all },
    { name: "không có created", body: { failed: [] }, reason: all },
    { name: "created là đối tượng không key", body: { created: {}, failed: [] }, reason: all },
    { name: "thân không phải JSON", body: "not json", reason: all },
  ];
  for (const appEnv of ["staging", "production"] as const) {
    for (const c of cells) {
      it(`E3 · ${appEnv} · ${c.name}: dòng đỏ gọi tên biến thiếu, không dựng`, async () => {
        await expectBienRed(
          appEnv,
          (ctx) => {
            ctx.vercelReply.post = { status: 201, body: c.body };
          },
          c.reason,
          ["GET", "POST"],
        );
      });
    }
  }

  it("E3 · khuôn câu trả lời ghi: đối tượng đơn, failed lạ, mục failed không phải đối tượng", () => {
    expect([...confirmedKeys({ created: { key: "APP_URL" } })]).toEqual(["APP_URL"]);
    expect([...confirmedKeys({ created: [{ key: "A_B" }, null, "x", { key: 3 }] })]).toEqual([
      "A_B",
    ]);
    expect([...confirmedKeys(null)]).toEqual([]);
    expect(refusedItems({ failed: {} })).toEqual([]);
    expect(refusedItems(null)).toEqual([]);
    expect(refusedItems({ failed: ["x", null, { error: {} }] })).toEqual(["không rõ tên"]);
  });
});

describe("E4 · lần đọc biến trả thành công mà không có danh sách thì bước bien đỏ, chưa ghi gì", () => {
  const cells: { name: string; body: unknown }[] = [
    { name: "đối tượng biến đơn", body: { key: "APP_URL", type: "plain", value: "x" } },
    { name: "envs không phải mảng", body: { envs: {} } },
    { name: "thân không phải JSON", body: "not json" },
  ];
  for (const appEnv of ["staging", "production"] as const) {
    for (const c of cells) {
      it(`E4 · ${appEnv} · ${c.name}: dòng đỏ ghim, 0 lần ghi, không dựng`, async () => {
        await expectBienRed(
          appEnv,
          (ctx) => {
            ctx.vercelReply.get = { status: 200, body: c.body };
          },
          "Vercel trả danh sách biến không đúng khuôn",
          ["GET"],
        );
      });
    }
  }

  it("E4 · đối chứng dương: danh sách rỗng đúng khuôn → bien đạt", async () => {
    const ctx = await fresh("staging");
    ctx.vercelReply.get = { status: 200, body: { envs: [] } };
    const r = await deploy(ctx, "staging");
    expect(r.lines).toContain("deploy staging: bien đạt");
    expect(r.code).toBe(0);
  });
});

const BIEN_REASONS = [
  "Vercel từ chối ghi biến <tên>",
  "Vercel không xác nhận đã ghi biến <tên>",
  "Vercel trả danh sách biến không đúng khuôn",
];

/** One finding per red reason of the bien step that no `bien` row of the runbook's table carries. */
function soTayFindings(md: string): string[] {
  const rows = md.split("\n").filter((l) => l.startsWith("| `bien`"));
  return BIEN_REASONS.filter((reason) => !rows.some((row) => row.includes(reason))).map(
    (reason) => `sổ tay thiếu hàng bien: ${reason}`,
  );
}

describe("E6 · sổ tay có hàng cho mỗi lý do đỏ mới của bien", () => {
  const md = readFileSync(resolve(HERE, "../../docs/van-hanh/dua-ban-len.md"), "utf8");

  it("E6 · mục «Đỏ thì làm gì» có hàng bien cho từng lý do", () => {
    expect(soTayFindings(md)).toEqual([]);
  });

  it("E6 · chiều đỏ: bỏ hàng «Vercel từ chối ghi biến» → hàm so gọi tên hàng thiếu", () => {
    const broken = md
      .split("\n")
      .filter((l) => !(l.startsWith("| `bien`") && l.includes("Vercel từ chối ghi biến")))
      .join("\n");
    expect(soTayFindings(broken)).toEqual([
      "sổ tay thiếu hàng bien: Vercel từ chối ghi biến <tên>",
    ]);
  });
});

// ── Row bien-do-sau-xoay-mat-khau: bien before vai-dang-nhap (E1–E4 of _acceptance/bien-do-sau-xoay-mat-khau) ──────

describe("E1 · thứ tự bước khai trong mã", () => {
  it("E1 · thứ tự khai: bien trước vai-dang-nhap ở cả hai môi trường", () => {
    expect(STEPS.staging).toEqual([
      "cau-hinh",
      "migration",
      "danh-muc",
      "du-an-vnre",
      "bien",
      "vai-dang-nhap",
      "cach-ly",
      "dung",
      "kiem-nhanh",
      "gan-ten-mien",
      "kiem-nhanh-ten-mien",
    ]);
    expect(STEPS.production).toEqual([
      "cau-hinh",
      "ban-thu-truoc",
      "migration",
      "danh-muc",
      "du-an-vnre",
      "bien",
      "vai-dang-nhap",
      "cach-ly",
      "dung",
      "kiem-nhanh",
      "gan-ten-mien",
      "kiem-nhanh-ten-mien",
    ]);
  });
});

describe("E3 · vai-dang-nhap đỏ sau khi đã ghi biến", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`E3 · ${appEnv} · vai-dang-nhap đỏ sau khi ghi biến: một lần ghi, một lần gửi câu đặt mật khẩu, không dựng`, async () => {
      const ctx = await fresh(appEnv);
      writeFileSync(join(ctx.fake, "vai-chua-co"), "");
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      expect(r.lines).toContain(
        `deploy ${appEnv}: vai-dang-nhap ĐỎ — không đặt được mật khẩu vai đăng nhập: role "quy_hang_login" does not exist`,
      );
      expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở vai-dang-nhap — tên miền không đổi`);
      expect(ctx.api.filter((c) => c.method === "POST")).toHaveLength(1);
      expect(vaiCalls(r)).toBe(1);
      expect(r.calls.indexOf("api POST /v10/projects/<id>/env")).toBeLessThan(
        r.calls.indexOf("psql vai"),
      );
      expect(r.vercel).toEqual([]);
      expect(domainId(ctx)).toBe("dpl_cu");
      expectNoMarker(ctx, r);
    });
  }
});

describe("E2 · bước bien đỏ thì không đặt mật khẩu vai đăng nhập", () => {
  const cells: { name: string; arrange: (ctx: Ctx) => void; reason: string }[] = [
    {
      name: "biến cấm MIGRATE_DATABASE_URL",
      arrange: (ctx) => {
        ctx.vercelEnvs = ["MIGRATE_DATABASE_URL"];
      },
      reason: "dự án Vercel đang có biến cấm MIGRATE_DATABASE_URL",
    },
    {
      name: "Vercel trả 403",
      arrange: (ctx) => {
        ctx.apiStatus = 403;
      },
      reason: "Vercel trả 403",
    },
    {
      name: "từ chối AUTH_SECRET",
      arrange: refusal([{ error: { key: "AUTH_SECRET", message: "x" } }]),
      reason: "Vercel từ chối ghi biến AUTH_SECRET",
    },
    {
      name: "created rỗng",
      arrange: (ctx) => {
        ctx.vercelReply.post = { status: 201, body: { created: [], failed: [] } };
      },
      reason: `Vercel không xác nhận đã ghi biến ${PUSHED.join(", ")}`,
    },
    {
      name: "danh sách không có envs",
      arrange: (ctx) => {
        ctx.vercelReply.get = { status: 200, body: { key: "APP_URL", type: "plain", value: "x" } };
      },
      reason: "Vercel trả danh sách biến không đúng khuôn",
    },
  ];
  for (const appEnv of ["staging", "production"] as const) {
    for (const c of cells) {
      it(`E2 · ${appEnv} · ${c.name}: dừng ở bien, mật khẩu không đặt`, async () => {
        const ctx = await fresh(appEnv);
        c.arrange(ctx);
        const r = await deploy(ctx, appEnv);
        expect(r.code).not.toBe(0);
        expect(r.lines).toContain(`deploy ${appEnv}: bien ĐỎ — ${c.reason}`);
        expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: DỪNG ở bien — tên miền không đổi`);
        expect(vaiCalls(r)).toBe(0);
        expect(existsSync(join(ctx.fake, "vai.sql"))).toBe(false);
        expect(r.vercel).toEqual([]);
        expect(domainId(ctx)).toBe("dpl_cu");
        expectNoMarker(ctx, r);
      });
    }
  }
});

/** The «Đạt khi» bullet of a numbered step section of the deploy runbook, up to the next bullet. */
function datKhi(md: string, buoc: number): string {
  const start = md.search(new RegExp(`^### ${buoc}\\. `, "m"));
  if (start < 0) return "";
  const section = md.slice(start).split(/\n### /)[0]!;
  const m = /- \*\*Đạt khi:\*\*([\s\S]*?)(?=\n- \*\*|$)/.exec(section);
  return m ? m[1]! : "";
}

/** Findings when the runbook's «Đạt khi» lines of bước 2 (staging) and bước 5 (production) list the steps out of order. */
function thuTuSoTay(md: string): string[] {
  const out: string[] = [];
  for (const [buoc, appEnv] of [
    [2, "staging"],
    [5, "production"],
  ] as const) {
    const text = datKhi(md, buoc);
    const found = STEPS[appEnv]
      .map((s) => ({ s, at: text.search(new RegExp(`(?<![\\w-])${s} đạt`)) }))
      .filter((x) => x.at >= 0)
      .sort((a, b) => a.at - b.at)
      .map((x) => x.s);
    if (JSON.stringify(found) !== JSON.stringify(STEPS[appEnv])) {
      out.push(`sổ tay bước ${buoc}: thứ tự lệch STEPS.${appEnv}`);
    }
  }
  return out;
}

describe("E4 · sổ tay kể đúng thứ tự bước của lệnh", () => {
  const md = readFileSync(resolve(HERE, "../../docs/van-hanh/dua-ban-len.md"), "utf8");

  it("E4 · sổ tay kể đúng thứ tự bước", () => {
    expect(thuTuSoTay(md)).toEqual([]);
  });

  it("E4 · chiều đỏ: hoán vai-dang-nhap với bien ở bước 2 → hàm so gọi tên bước 2", () => {
    const start = md.search(/^### 2\. /m);
    const end = md.search(/^### 3\. /m);
    const swapped = md
      .slice(start, end)
      .replace("`vai-dang-nhap đạt`", "@@")
      .replace("`bien đạt`", "`vai-dang-nhap đạt`")
      .replace("@@", "`bien đạt`");
    const broken = md.slice(0, start) + swapped + md.slice(end);
    expect(broken).not.toBe(md);
    expect(thuTuSoTay(broken)).toEqual(["sổ tay bước 2: thứ tự lệch STEPS.staging"]);
  });
});

// Row cho-ten-mien-doi-ban (E1–E8): right after the promote the domain can still answer with the release that held it
// before. The step reads again only for that release, within a ceiling; every other red is final at the read that met it.
// The answers of the old and of the new release come from the fake list's own deployments; the one of a release that
// lost its database comes from healthOf. Reads are counted in the fake server's request log, never from the output.
describe("cho-ten-mien-doi-ban · make deploy chờ tên miền sang bản mới", () => {
  const HAI = ["staging", "production"] as const;
  const DOMAIN_HEALTH = "/ten-mien/api/v1/health";
  const MAT_KET_NOI = `sức khoẻ ok khác true (vai: ${VAI_KHONG_NOI})`;
  const HET_TRAN = / — tên miền chưa sang bản mới sau (\d+) lần đọc, (\d+\.\d) giây$/;

  async function dung(appEnv: Env): Promise<Ctx> {
    const ctx = await fresh(appEnv);
    ctx.env["TEN_MIEN_CHO_MS"] = "0";
    return ctx;
  }
  const moi = (ctx: Ctx) => ctx.health["/ban-moi"] as Health;
  const cu = (ctx: Ctx) => ctx.health["/ban-cu"] as Health;
  const matKetNoi = async (commit: string, appEnv: Env): Promise<Health> => ({
    ...(await healthOf({ env: { COMMIT_SHA: commit, APP_ENV: appEnv }, pool: () => brokenPool })),
  });
  /** The old release carries the commit being deployed, as when the running tag is deployed again after a rotation. */
  function cungCommit(ctx: Ctx): void {
    setList(ctx, [
      { id: "dpl_cu", path: "ban-cu", createdAt: T0, commit: ctx.head },
      { id: "dpl_moi", path: "ban-moi", createdAt: T0 + 2 * HOUR, commit: ctx.head },
    ]);
  }
  /** Puts `truoc` in front of the fake server's own answer; it returns true when it took the request over. */
  function chenMayChu(truoc: (url: string, tiep: () => void, mo: () => void) => boolean): void {
    const server = servers.at(-1)!;
    const goc = server.listeners("request")[0] as (req: unknown, res: unknown) => void;
    server.removeAllListeners("request");
    server.on("request", (req, res) => {
      const tiep = () => goc.call(server, req, res);
      const mo = () => {
        res.statusCode = 200;
        res.end("open");
      };
      if (!truoc(req.url ?? "/", tiep, mo)) tiep();
    });
  }

  const docTenMien = (ctx: Ctx) => ctx.requests.filter((q) => q.path === DOMAIN_HEALTH);
  const rollbacks = (r: Run) => r.vercel.filter((v) => v.startsWith("vercel rollback"));
  /** When the command called `vercel rollback`; Infinity when it never did. */
  function luiLuc(ctx: Ctx): number {
    const line = readFileSync(join(ctx.fake, "calls.log"), "utf8")
      .split("\n")
      .find((l) => / vercel rollback /.test(l));
    return line ? Number(line.split(" ")[0]) : Infinity;
  }
  const docTruocLui = (ctx: Ctx) => docTenMien(ctx).filter((q) => q.t <= luiLuc(ctx)).length;
  const dongDo = (appEnv: Env, r: Run): string => {
    const red = r.lines.filter((l) => l.startsWith(`deploy ${appEnv}: kiem-nhanh-ten-mien ĐỎ — `));
    expect(red, r.stdout).toHaveLength(1);
    return red[0]!;
  };
  const dongCho = (r: Run) => r.stderr.split("\n").filter((l) => l.includes("đọc lại"));
  const CHO_XANH =
    /^deploy (staging|production): kiem-nhanh-ten-mien đọc lại: tên miền sang bản mới sau (\d+) lần đọc, (\d+\.\d) giây$/;

  function xanhSauBaLan(ctx: Ctx, appEnv: Env, r: Run): void {
    expect(r.code, r.stdout + r.stderr).toBe(0);
    expect(r.lines).toContain(`deploy ${appEnv}: kiem-nhanh-ten-mien đạt`);
    expect(r.lines.at(-1)).toBe(`deploy ${appEnv}: xong ${ctx.head.slice(0, 7)}`);
    expect(r.stdout).not.toContain(" ĐỎ — ");
    expect(rollbacks(r)).toEqual([]);
    expect(domainId(ctx)).toBe("dpl_moi");
    expect(docTenMien(ctx)).toHaveLength(3);
    expect(dongCho(r)).toHaveLength(1);
    const m = CHO_XANH.exec(dongCho(r)[0]!);
    expect(m?.slice(1, 3), dongCho(r)[0]).toEqual([appEnv, "3"]);
    expectNoMarker(ctx, r);
  }

  for (const appEnv of HAI) {
    it(`E1 · ${appEnv}: tên miền trả bản cũ hai lần rồi bản mới → xanh, ba lần đọc, không lùi`, async () => {
      const ctx = await dung(appEnv);
      ctx.domainSeq = [cu(ctx), cu(ctx)];
      xanhSauBaLan(ctx, appEnv, await deploy(ctx, appEnv));
    });

    it(`E1 · ${appEnv}: bản mới ngay lần đầu → một lần đọc, không thêm lệnh vercel, không dòng đọc lại`, async () => {
      const ctx = await dung(appEnv);
      const r = await deploy(ctx, appEnv);
      expectGreen(ctx, appEnv, r);
      expect(docTenMien(ctx)).toHaveLength(1);
      expect(dongCho(r)).toEqual([]);
    });

    it(`E2 · ${appEnv}: tên miền ở bản cũ mãi → đỏ ở trần, lùi đúng một lần`, async () => {
      const ctx = await dung(appEnv);
      ctx.env["TEN_MIEN_LAN"] = "3";
      ctx.domainSeq = [cu(ctx), cu(ctx), cu(ctx)];
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      const red = dongDo(appEnv, r);
      expect(HET_TRAN.exec(red)?.[1], red).toBe("3");
      expect(red.replace(HET_TRAN, "")).toBe(
        `deploy ${appEnv}: kiem-nhanh-ten-mien ĐỎ — chạy commit ${OLD.slice(0, 7)}, cần ${ctx.head.slice(0, 7)}`,
      );
      expect(r.lines.slice(r.lines.indexOf(red) + 1)).toEqual([
        `deploy ${appEnv}: đã lùi về bản trước`,
      ]);
      expect(docTruocLui(ctx)).toBe(3);
      expect(rollbacks(r)).toEqual(["vercel rollback dpl_cu --yes"]);
      // The list of releases is asked for once, not at every read.
      const truoc = r.vercel.slice(0, r.vercel.indexOf("vercel rollback dpl_cu --yes"));
      expect(truoc.filter((v) => v.startsWith("vercel list"))).toHaveLength(1);
      expect(dongCho(r)).toEqual([]);
      expectNoMarker(ctx, r);
    });
  }

  it("E1 · số giây là giờ thật: mỗi lần đọc chậm 120 ms, khoảng nghỉ 0 → in ít nhất 0,3 giây", async () => {
    const ctx = await dung("staging");
    ctx.domainSeq = [cu(ctx), cu(ctx)];
    chenMayChu((url, tiep) => {
      if (url !== DOMAIN_HEALTH) return false;
      setTimeout(tiep, 120);
      return true;
    });
    const r = await deploy(ctx, "staging");
    xanhSauBaLan(ctx, "staging", r);
    expect(Number(CHO_XANH.exec(dongCho(r)[0]!)![3])).toBeGreaterThanOrEqual(0.3);
  });

  interface Loi {
    ten: string;
    /** Sets the case up; returns the reason the red line must carry, word for word. */
    dat: (ctx: Ctx, appEnv: Env) => Promise<string> | string;
    doc?: number;
  }
  const khac = (appEnv: Env): Env => (appEnv === "staging" ? "production" : "staging");
  const lech = (ctx: Ctx) => `chạy commit ${OLD.slice(0, 7)}, cần ${ctx.head.slice(0, 7)}`;
  /** The domain's first answer only; the new release's own address stays healthy, so kiem-nhanh is green. */
  const traLoi = (ctx: Ctx, h: Health | "drop" | "text") => (ctx.domainSeq = [h]);
  /** The old release itself is sick: the domain answers so before and after the rollback. */
  const cuOm = (ctx: Ctx, h: Health) => {
    ctx.health["/ban-cu"] = h;
    traLoi(ctx, h);
  };
  const LOI: Loi[] = [
    {
      ten: "bản mới, env sai",
      dat: (ctx, e) => {
        traLoi(ctx, { ...moi(ctx), env: khac(e) });
        return `env là ${khac(e)}, cần ${e}`;
      },
    },
    {
      ten: "bản mới, vai chưa đạt",
      dat: (ctx) => {
        traLoi(ctx, { ...moi(ctx), vai: "không nối được" });
        return "vai nối chưa đạt: không nối được";
      },
    },
    {
      ten: "bản mới, không nối được cơ sở dữ liệu",
      dat: async (ctx, e) => {
        traLoi(ctx, await matKetNoi(ctx.head, e));
        return MAT_KET_NOI;
      },
    },
    {
      ten: "bản mới, cửa cách ly từ chối vai",
      dat: async (ctx, e) => {
        const h = await sickHealth(ctx, e, sickPools[0]!.pool);
        traLoi(ctx, h);
        expect(String(h["vai"]).startsWith(VAI_CUA_TU_CHOI)).toBe(true);
        return `sức khoẻ ok khác true (vai: ${String(h["vai"])})`;
      },
    },
    {
      ten: "bản mới, thừa khoá",
      dat: (ctx) => {
        traLoi(ctx, { ...moi(ctx), la: 1 });
        return "sức khoẻ có khoá lạ: la";
      },
    },
    {
      ten: "bản mới, thiếu khoá",
      dat: (ctx) => {
        const { vai: _vai, ...thieu } = moi(ctx);
        traLoi(ctx, thieu);
        return "sức khoẻ thiếu khoá: vai";
      },
    },
    {
      ten: "bản mới, /proto/x không phải 404",
      dat: () => {
        let lan = 0;
        chenMayChu((url, _tiep, mo) => {
          if (url !== "/ten-mien/proto/x" || (lan += 1) > 1) return false;
          mo();
          return true;
        });
        return "/proto/x trả 200, cần 404";
      },
    },
    {
      ten: "bản cũ, env sai",
      dat: (ctx, e) => {
        cuOm(ctx, { ...cu(ctx), env: khac(e) });
        return lech(ctx);
      },
    },
    {
      ten: "bản cũ, ok false vì lý do khác",
      dat: async (ctx, e) => {
        const h = { ...(await sickHealth(ctx, e, sickPools[2]!.pool)), commit: OLD };
        cuOm(ctx, h);
        return `sức khoẻ ok khác true (vai: ${String((h as Health)["vai"])})`;
      },
    },
    {
      ten: "bản cũ, vai chưa đạt",
      dat: (ctx) => {
        cuOm(ctx, { ...cu(ctx), vai: "không nối được" });
        return lech(ctx);
      },
    },
    {
      ten: "bản cũ, thừa khoá",
      dat: (ctx) => {
        cuOm(ctx, { ...cu(ctx), la: 1 });
        return "sức khoẻ có khoá lạ: la";
      },
    },
    {
      ten: "commit lạ",
      dat: (ctx) => {
        traLoi(ctx, { ...cu(ctx), commit: "f".repeat(40) });
        return `chạy commit fffffff, cần ${ctx.head.slice(0, 7)}`;
      },
    },
    {
      ten: "không trả lời",
      dat: (ctx) => {
        traLoi(ctx, "drop");
        return "sức khoẻ không trả lời";
      },
    },
    {
      ten: "không phải JSON",
      dat: (ctx) => {
        traLoi(ctx, "text");
        return "sức khoẻ trả 502, không phải JSON";
      },
    },
    {
      ten: "bản cũ một lần rồi bản mới với vai chưa đạt",
      dat: (ctx) => {
        ctx.domainSeq = [cu(ctx), { ...moi(ctx), vai: "không nối được" }];
        return "vai nối chưa đạt: không nối được";
      },
      doc: 2,
    },
  ];

  it("E3 · bảng đủ 14 lỗi ở lần đọc đầu và một ca cũ rồi lỗi, hai môi trường", () => {
    expect(LOI.filter((l) => !l.doc)).toHaveLength(14);
    expect(LOI.length * HAI.length).toBe(30);
    expect(new Set(LOI.map((l) => l.ten)).size).toBe(LOI.length);
  });

  for (const appEnv of HAI) {
    for (const loi of LOI) {
      it(`E3 · ${appEnv} · ${loi.ten} → đỏ ngay, không đọc lại`, async () => {
        const ctx = await dung(appEnv);
        const lyDo = await loi.dat(ctx, appEnv);
        const r = await deploy(ctx, appEnv);
        expect(r.code).not.toBe(0);
        expect(dongDo(appEnv, r)).toBe(`deploy ${appEnv}: kiem-nhanh-ten-mien ĐỎ — ${lyDo}`);
        expect(docTruocLui(ctx)).toBe(loi.doc ?? 1);
        expect(rollbacks(r)).toEqual(["vercel rollback dpl_cu --yes"]);
      });
    }

    for (const cung of [true, false]) {
      const ten = `E4 · ${appEnv} · bản cũ ${cung ? "cùng" : "khác"} commit mất kết nối`;
      const xoay = async () => {
        const ctx = await dung(appEnv);
        if (cung) cungCommit(ctx);
        ctx.health["/ban-cu"] = await matKetNoi(cung ? ctx.head : OLD, appEnv);
        expect(cu(ctx)["vai"]).toBe(VAI_KHONG_NOI);
        return ctx;
      };

      it(`${ten} hai lần rồi bản mới → xanh, ba lần đọc, không lùi`, async () => {
        const ctx = await xoay();
        ctx.domainSeq = [cu(ctx), cu(ctx)];
        xanhSauBaLan(ctx, appEnv, await deploy(ctx, appEnv));
      });

      it(`${ten} mãi → đỏ ở trần, lùi một lần, nói rõ bản lùi về cũng đỏ`, async () => {
        const ctx = await xoay();
        ctx.env["TEN_MIEN_LAN"] = "3";
        ctx.domainSeq = [cu(ctx), cu(ctx), cu(ctx)];
        const r = await deploy(ctx, appEnv);
        expect(r.code).not.toBe(0);
        const red = dongDo(appEnv, r);
        expect(HET_TRAN.exec(red)?.[1], red).toBe("3");
        expect(red.replace(HET_TRAN, "")).toBe(
          `deploy ${appEnv}: kiem-nhanh-ten-mien ĐỎ — ${MAT_KET_NOI}`,
        );
        expect(docTruocLui(ctx)).toBe(3);
        expect(rollbacks(r)).toEqual(["vercel rollback dpl_cu --yes"]);
        expect(r.lines[r.lines.indexOf(red) + 1]).toBe(
          `deploy ${appEnv}: lùi bản ĐỎ — tên miền đã về bản dpl_cu nhưng kiểm nhanh đỏ: ${MAT_KET_NOI}`,
        );
        expect(r.stdout).not.toContain("đã lùi về bản trước");
        expectNoMarker(ctx, r);
      });
    }

    const KHONG_BIET: [string, (ctx: Ctx) => void][] = [
      ["tên miền chưa từng gắn", (ctx) => pointDomain(ctx, null)],
      [
        "không đọc được bản đang giữ tên miền",
        (ctx) => writeFileSync(join(ctx.fake, "fail-inspect-ten-mien"), ""),
      ],
      ["không đọc được danh sách bản", (ctx) => writeFileSync(join(ctx.fake, "fail-list"), "")],
    ];
    const TRA: [string, (ctx: Ctx) => Promise<[Health, string]>][] = [
      ["commit khác", async (ctx) => [cu(ctx), lech(ctx)]],
      ["mất kết nối cùng commit", async (ctx) => [await matKetNoi(ctx.head, appEnv), MAT_KET_NOI]],
    ];
    for (const [viSao, dat] of KHONG_BIET) {
      for (const [cau, tra] of TRA) {
        it(`E5 · ${appEnv} · ${viSao} · ${cau} → đỏ ở lần đọc đầu`, async () => {
          const ctx = await dung(appEnv);
          const [h, lyDo] = await tra(ctx);
          ctx.domainSeq = [h];
          dat(ctx);
          const r = await deploy(ctx, appEnv);
          expect(r.code).not.toBe(0);
          expect(dongDo(appEnv, r)).toBe(`deploy ${appEnv}: kiem-nhanh-ten-mien ĐỎ — ${lyDo}`);
          expect(docTruocLui(ctx)).toBe(1);
          expectNoMarker(ctx, r);
        });
      }
    }
  }

  it("E6 · trần mặc định: 16 lần đọc, cách 2 giây, chờ 30 giây", () => {
    const { tries, waitMs } = tenMienPlan({});
    expect([tries, waitMs]).toEqual([16, 2000]);
    expect(((tries - 1) * waitMs) / 1000).toBe(30);
    expect(tenMienPlan({ TEN_MIEN_LAN: "3", TEN_MIEN_CHO_MS: "0" })).toEqual({
      tries: 3,
      waitMs: 0,
    });
  });

  it("E6 · giá trị hỏng vẫn có trần hữu hạn, ít nhất một lần đọc", () => {
    for (const v of ["abc", "-5", "", "  ", "Infinity", "NaN", "3000000000"]) {
      expect(tenMienPlan({ TEN_MIEN_LAN: v, TEN_MIEN_CHO_MS: v }), `«${v}»`).toEqual({
        tries: 16,
        waitMs: 2000,
      });
    }
    expect(tenMienPlan({ TEN_MIEN_LAN: "0" }).tries).toBe(16);
    expect(tenMienPlan({ TEN_MIEN_LAN: "2.7" }).tries).toBe(2);
  });

  it("E6 · khoảng nghỉ: TEN_MIEN_CHO_MS=60 → hai lần đọc liền nhau cách ít nhất 60 ms", async () => {
    const ctx = await dung("staging");
    ctx.env["TEN_MIEN_LAN"] = "3";
    ctx.env["TEN_MIEN_CHO_MS"] = "60";
    ctx.domainSeq = [cu(ctx), cu(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code, r.stdout + r.stderr).toBe(0);
    const t = docTenMien(ctx).map((q) => q.t);
    expect(t).toHaveLength(3);
    for (let i = 1; i < t.length; i += 1) expect(t[i]! - t[i - 1]!).toBeGreaterThanOrEqual(60);
  });

  it("E7 · make smoke trên tên miền còn ở bản cũ → đỏ, đúng một lần đọc", async () => {
    const ctx = await dung("staging");
    const r = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "smoke", "ENV=staging"]);
    expect(r.code).not.toBe(0);
    expect(r.lines[0]).toBe(`smoke staging: ĐỎ — ${lech(ctx)}`);
    expect(docTenMien(ctx)).toHaveLength(1);
  });

  it("E7 · make rollback mà tên miền còn trả bản vừa rời → đỏ, đúng một lần đọc", async () => {
    const ctx = await dung("staging");
    pointDomain(ctx, "dpl_moi");
    ctx.domainSeq = [moi(ctx)];
    const r = await run(ctx, "make", [
      "-s",
      "-f",
      DEPLOY_MK,
      "rollback",
      "ENV=staging",
      "BAN=dpl_cu",
    ]);
    expect(r.code).not.toBe(0);
    expect(r.lines[0]).toBe(
      `rollback staging: kiem-nhanh-ten-mien ĐỎ — chạy commit ${ctx.head.slice(0, 7)}, cần ${OLD.slice(0, 7)}`,
    );
    expect(docTenMien(ctx)).toHaveLength(1);
  });

  it("E7 · kiểm sau khi tự lùi mà tên miền còn trả bản mới → lùi bản ĐỎ, đúng một lần đọc", async () => {
    const ctx = await dung("staging");
    ctx.domainSeq = [{ ...moi(ctx), vai: "không nối được" }, moi(ctx)];
    const r = await deploy(ctx, "staging");
    expect(r.code).not.toBe(0);
    expect(r.lines).toContain(
      `deploy staging: lùi bản ĐỎ — tên miền đã về bản dpl_cu nhưng kiểm nhanh đỏ: chạy commit ${ctx.head.slice(0, 7)}, cần ${OLD.slice(0, 7)}`,
    );
    expect(docTruocLui(ctx)).toBe(1);
    expect(docTenMien(ctx)).toHaveLength(2);
  });

  it("E8 · dòng đỏ hết trần khớp đúng một hàng sổ tay, mỗi kiểu một hàng nói đúng việc", async () => {
    const dongHetTran = async (h: (ctx: Ctx) => Promise<Health>) => {
      const ctx = await dung("production");
      ctx.env["TEN_MIEN_LAN"] = "2";
      ctx.health["/ban-cu"] = await h(ctx);
      ctx.domainSeq = [cu(ctx), cu(ctx)];
      const red = dongDo("production", await deploy(ctx, "production"));
      expect(HET_TRAN.test(red), red).toBe(true);
      const match = hangKhop(red);
      expect(match, `số hàng sổ tay khớp «${red}»`).toHaveLength(1);
      return match[0]!.viec;
    };
    const khoe = await dongHetTran(async (ctx) => cu(ctx));
    const matNoi = await dongHetTran(() => matKetNoi(OLD, "production"));
    expect(khoe).not.toBe(matNoi);
    const { tries, waitMs } = tenMienPlan({});
    for (const viec of [khoe, matNoi]) {
      expect(viec.match(/(\d+) giây/g)).toEqual([`${((tries - 1) * waitMs) / 1000} giây`]);
      expect(cauDan(viec).some((c) => c.startsWith("chạy lại"))).toBe(true);
    }
    expect(khoe).not.toContain("sự cố");
    expect(matNoi).toContain("sự cố");
    expect(matNoi).toContain("đừng lùi");
    expect(matNoi).toContain(
      "«Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md)",
    );
  });

  it("Soát · đang chờ thì tên miền ngừng trả lời → đỏ ở lần đọc ấy, không chờ tới trần", async () => {
    const ctx = await dung("staging");
    ctx.domainSeq = [cu(ctx), "drop"];
    const r = await deploy(ctx, "staging");
    expect(dongDo("staging", r)).toBe(
      "deploy staging: kiem-nhanh-ten-mien ĐỎ — sức khoẻ không trả lời",
    );
    expect(docTruocLui(ctx)).toBe(2);
  });

  it("Soát · TEN_MIEN_LAN=1 → một lần đọc, đỏ ở trần", async () => {
    const ctx = await dung("staging");
    ctx.env["TEN_MIEN_LAN"] = "1";
    ctx.domainSeq = [cu(ctx)];
    const r = await deploy(ctx, "staging");
    expect(HET_TRAN.exec(dongDo("staging", r))?.[1]).toBe("1");
    expect(docTruocLui(ctx)).toBe(1);
  });
});

// ── Row DT-11 (decision 0091): the step du-an-vnre, right after danh-muc. VNRE never stops a deploy ───────────────────

describe("deploy step vnre", () => {
  const VNRE_KEY = "moc-bi-mat-VNRE_API_KEY";
  const vnreCalls = (r: Run) => r.calls.filter((c) => c.startsWith("nap-du-an-vnre "));
  /** Every step green to the end, and the key in no line of the run, no argument and no call to Vercel. */
  function green(ctx: Ctx, appEnv: "staging" | "production", r: Run) {
    expect(r.code, `deploy stopped by VNRE: ${r.stderr}`).toBe(0);
    expect(r.lines, "deploy stopped by VNRE").toEqual([
      ...STEPS[appEnv].map((s) => `deploy ${appEnv}: ${s} đạt`),
      `deploy ${appEnv}: xong ${ctx.head.slice(0, 7)}`,
    ]);
    expect(domainId(ctx)).toBe("dpl_moi");
    const sent = JSON.stringify(ctx.api) + r.vercel.join("\n");
    expect(sent, "VNRE_API_KEY pushed to Vercel").not.toMatch(/VNRE_API_KEY/);
    const seen = existsSync(join(ctx.fake, "vercel-thay-khoa-vnre"));
    expect(seen, "the build was given the key").toBe(false);
    expect(r.stdout + r.stderr + r.calls.join("\n"), "the key was printed").not.toContain(VNRE_KEY);
  }

  for (const appEnv of ["staging", "production"] as const) {
    it(`${appEnv}: a load that works runs once, right after danh-muc, on the two connections of that step`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["VNRE_API_KEY"] = VNRE_KEY;
      const r = await deploy(ctx, appEnv);
      green(ctx, appEnv, r);
      expect(STEPS[appEnv].indexOf("du-an-vnre")).toBe(STEPS[appEnv].indexOf("danh-muc") + 1);
      expect(vnreCalls(r)).toEqual(["nap-du-an-vnre postgres quy_hang_login"]);
      expect(r.stderr).toContain("nap-du-an-vnre: xong — đọc 3 dự án");
      expect(r.stderr).toContain("khoá: ***");
    });

    it(`${appEnv}: a load that fails keeps the old catalog, says why, and the deploy goes on`, async () => {
      const ctx = await fresh(appEnv);
      ctx.env["VNRE_API_KEY"] = VNRE_KEY;
      writeFileSync(join(ctx.fake, "vnre-hong"), "");
      const r = await deploy(ctx, appEnv);
      green(ctx, appEnv, r);
      expect(r.stderr).toContain("nap-du-an-vnre: giữ danh mục dự án cũ — VNRE trả mã 503");
      expect(r.stderr).not.toContain("::warning::");
    });
  }

  it("a catalog file left out because VNRE has its project does not stop the deploy, and GitHub shows which", async () => {
    const ctx = await fresh("staging");
    ctx.env["GITHUB_ACTIONS"] = "true";
    const line =
      "nap-danh-muc: bỏ a.json: dự án [MAU] Khu đã có từ VNRE — dùng khoá vnre-7 trong tệp";
    const says = (code: number) => {
      const cmd = join(ctx.fake, `danh-muc-${code}`);
      writeFileSync(cmd, `#!/bin/sh\necho '${line}'\necho 'nap-danh-muc: xong'\nexit ${code}\n`, {
        mode: 0o755,
      });
      return cmd;
    };
    ctx.env["DANH_MUC_CMD"] = says(3);
    const r = await deploy(ctx, "staging");
    green(ctx, "staging", r);
    expect(r.stderr.split("\n").filter((l) => l.startsWith("::warning::"))).toEqual([
      `::warning::${line}`,
    ]);
    // Any other code still stops it.
    const next = await fresh("staging");
    next.env["DANH_MUC_CMD"] = says(4);
    expect((await deploy(next, "staging")).code).not.toBe(0);
  });

  it("a load that dies without a word still gets its line, and GitHub shows it on the run's page", async () => {
    const ctx = await fresh("staging");
    ctx.env["GITHUB_ACTIONS"] = "true";
    ctx.env["VNRE_API_KEY"] = VNRE_KEY;
    writeFileSync(join(ctx.fake, "vnre-vo"), "");
    const r = await deploy(ctx, "staging");
    green(ctx, "staging", r);
    const line = "nap-du-an-vnre: giữ danh mục dự án cũ — lệnh nạp dừng, mã 9";
    expect(r.stderr).toContain(`\n${line}\n::warning::${line}\n`);
  });

  it.each([undefined, "", "  "])(
    "no key (%j): one line says so and nothing is loaded",
    async (key) => {
      const ctx = await fresh("staging");
      if (key !== undefined) ctx.env["VNRE_API_KEY"] = key;
      const r = await deploy(ctx, "staging");
      green(ctx, "staging", r);
      expect(vnreCalls(r)).toEqual([]);
      expect(r.stderr).toContain("nap-du-an-vnre: bỏ qua — chưa có VNRE_API_KEY");
    },
  );

  it("the real command, with VNRE unreachable: the deploy goes on with the old catalog", async () => {
    const ctx = await fresh("staging");
    ctx.env["VNRE_API_KEY"] = VNRE_KEY;
    ctx.env["VNRE_BASE_URL"] = "http://127.0.0.1:1";
    ctx.env["DU_AN_VNRE_CMD"] = realCommand("nap-du-an-vnre.ts");
    const r = await deploy(ctx, "staging");
    green(ctx, "staging", r);
    expect(r.stderr).toMatch(/nap-du-an-vnre: giữ danh mục dự án cũ — \S/);
  }, 60_000);

  it("the key is asked as an optional one, and the example file and the runbook name it", () => {
    expect(OPTIONAL).toContain("VNRE_API_KEY");
    expect([...VERCEL_VARS, ...OPTIONAL_VERCEL_VARS].map(([name]) => name)).not.toContain(
      "VNRE_API_KEY",
    );
    const read = (f: string) => readFileSync(join(HERE, "../..", f), "utf8");
    expect(read(".env.example")).toMatch(/^VNRE_API_KEY=$/m);
    expect(read("docs/van-hanh/README.md")).toContain("| `VNRE_API_KEY`");
  });
});

// ── Row NT-G (Hỏi-7): the catalog step danh-muc, right after migration ────────────────────────────────────────────────

/** The real load command, as the step runs it by default, for a case where it refuses before any connection. */
const REAL_ROOT = resolve(HERE, "../..");
function realCommand(script: string): string {
  return [
    join(REAL_ROOT, "node_modules", ".bin", "tsx"),
    "--tsconfig",
    join(REAL_ROOT, "tsconfig.json"),
    "--conditions=react-server",
    join(REAL_ROOT, "db", "scripts", script),
  ].join(" ");
}
const REAL_NAP_DANH_MUC = realCommand("nap-danh-muc.ts");
const UNKNOWN_TYPE_FILE = readFileSync(
  join(REAL_ROOT, "tests", "fixtures", "danh-muc", "loai-la.json"),
  "utf8",
);

describe("danh-muc · bước nạp danh mục của make deploy", () => {
  for (const appEnv of ["staging", "production"] as const) {
    it(`${appEnv}: danh-muc đứng ngay sau migration, trước bien và dung`, () => {
      const s = STEPS[appEnv];
      expect(s.filter((x) => x === "danh-muc")).toHaveLength(1);
      expect(s.indexOf("danh-muc")).toBe(s.indexOf("migration") + 1);
      expect(s.indexOf("danh-muc")).toBeLessThan(s.indexOf("bien"));
      expect(s.indexOf("danh-muc")).toBeLessThan(s.indexOf("dung"));
    });

    it(`${appEnv}: lệnh nạp chạy một lần, trên kết nối chủ của migration và vai đăng nhập, sau migration, trước mọi lệnh vercel`, async () => {
      const ctx = await fresh(appEnv, { catalog: { "mau-khu.json": CATALOG_FILE("mau-khu") } });
      const r = await deploy(ctx, appEnv);
      expectGreen(ctx, appEnv, r);
      const nap = r.calls.filter((c) => c.startsWith("nap-danh-muc "));
      // Owner user postgres.<ref> (MIGRATE_DATABASE_URL), app user quy_hang_login.<ref> (the login connection), the
      // repository's own folder db/danh-muc.
      expect(nap).toEqual(["nap-danh-muc postgres quy_hang_login danh-muc"]);
      const at = r.calls.indexOf(nap[0]!);
      expect(at).toBeGreaterThan(r.calls.indexOf("psql ap 002_b.sql"));
      expect(at).toBeLessThan(r.calls.indexOf("api POST /v10/projects/<id>/env"));
      expect(at).toBeLessThan(r.calls.findIndex((c) => c.startsWith("vercel ")));
      expect(r.stderr).toContain("nap-danh-muc: xong — thêm 2 căn, giữ nguyên 0, khớp 0");
    });
  }

  for (const appEnv of ["staging", "production"] as const) {
    it(`${appEnv}: lệnh nạp thật từ chối một tệp → dừng ở danh-muc trước bien và dung, in vị trí và lý do, chưa ghi gì`, async () => {
      const ctx = await fresh(appEnv, {
        catalog: {
          "mau-khu.json": CATALOG_FILE("mau-khu"),
          "mau-loai-la.json": UNKNOWN_TYPE_FILE,
        },
      });
      // The real command refuses before it connects: the owner string of the fixture points at no database.
      ctx.env["DANH_MUC_CMD"] = REAL_NAP_DANH_MUC;
      const r = await deploy(ctx, appEnv);
      expect(r.code).not.toBe(0);
      const steps = STEPS[appEnv];
      const at = steps.indexOf("danh-muc");
      expect(r.lines).toEqual([
        ...steps.slice(0, at).map((s) => `deploy ${appEnv}: ${s} đạt`),
        `deploy ${appEnv}: danh-muc ĐỎ — nạp danh mục đỏ: nap-danh-muc: từ chối 1 tệp — chưa ghi gì`,
        `deploy ${appEnv}: DỪNG ở danh-muc — tên miền không đổi`,
      ]);
      expect(r.stderr).toContain(
        "nap-danh-muc: từ chối mau-loai-la.json rows[0].units[1]: unknown low-rise type",
      );
      expect(r.stderr).not.toContain("không nối được");
      expect(ctx.api.some((c) => c.method === "POST")).toBe(false);
      expect(vaiCalls(r)).toBe(0);
      expect(r.vercel).toEqual([]);
      expect(domainId(ctx)).toBe("dpl_cu");
      expectNoMarker(ctx, r);
    }, 60_000);
  }

  it("staging: chạy hai lần trên cùng danh mục → lần hai thêm 0 căn, khớp 0; sàn không có Quản trị sàn chỉ là một dòng, không dừng", async () => {
    const ctx = await fresh("staging", { catalog: { "mau-khu.json": CATALOG_FILE("mau-khu") } });
    writeFileSync(
      join(ctx.fake, "cho-khop.json"),
      JSON.stringify([
        { company: "san-a", code: "LK05-12", project: "mau-khu", admin: true },
        { company: "san-a", code: "LK05-99", project: "mau-khu", admin: true },
        { company: "san-a", code: "LK05-14", project: null, admin: true },
        { company: "san-b", code: "LK05-14", project: "mau-khu", admin: false },
      ]),
    );
    const first = await deploy(ctx, "staging");
    expectGreen(ctx, "staging", first);
    expect(first.stderr).toContain(
      "nap-danh-muc: bỏ qua sàn san-b — sàn không có Quản trị sàn để khớp thay",
    );
    expect(first.stderr).toContain("nap-danh-muc: xong — thêm 2 căn, giữ nguyên 0, khớp 1");
    const catalog = readFileSync(join(ctx.fake, "danh-muc.json"), "utf8");

    rmSync(join(ctx.fake, "calls.log"));
    const second = await deploy(ctx, "staging");
    expect(second.code, second.stdout + second.stderr).toBe(0);
    expect(second.lines).toEqual([
      ...STEPS.staging.map((s) => `deploy staging: ${s} đạt`),
      `deploy staging: xong ${ctx.head.slice(0, 7)}`,
    ]);
    expect(second.calls.filter((c) => c.startsWith("nap-danh-muc "))).toHaveLength(1);
    expect(second.stderr).toContain("nap-danh-muc: xong — thêm 0 căn, giữ nguyên 0, khớp 0");
    expect(readFileSync(join(ctx.fake, "danh-muc.json"), "utf8")).toBe(catalog);
    expectNoMarker(ctx, second);
  });
});

// Decision 0116: make don-chu-goc ENV=… counts the original text of imported files past its days, and drops it only for the
// one company the owner names with XOA=1 (its database test: tests/db/nap-tep-xoa-chu-goc.db.test.ts).
describe("make don-chu-goc", () => {
  const LOGIN_URL =
    "postgresql://quy_hang_login.abcdefghijklmnopqrst:moc-bi-mat-DATABASE_URL@pooler.example.test:5432/postgres";
  const A = {
    companyId: "00000000-0000-4000-8000-00000000000a",
    name: "[Sàn A]",
    due: ["1", "2", "3"].map((n) => `00000000-0000-4000-8000-00000000093${n}`),
    unread: 1,
    person: "00000000-0000-4000-8000-0000000000a4",
  };
  const B = { ...A, companyId: "00000000-0000-4000-8000-00000000000b", name: "[Sàn B]", unread: 0 };

  /** The script in this process, on companies that are given; every drop it asks for is recorded. */
  const inProcess = async (
    vars: Record<string, string>,
    companies: (Omit<typeof A, "person"> & { person: string | null })[] = [A, B],
    failing?: string,
    dropped = 3,
  ) => {
    const ctx = await fresh("production");
    const lines: string[] = [];
    const drops: [string, string, string[]][] = [];
    let closed = 0;
    const code = await donChuGoc("production", {
      env: { ...ctx.env, DATABASE_URL: LOGIN_URL, ...vars },
      out: (l: string) => lines.push(l),
      open: async () => ({
        list: async () => companies,
        drop: async (company: string, person: string, imports: string[]) => {
          if (failing) throw new Error(failing);
          drops.push([company, person, imports]);
          return dropped;
        },
        close: async () => {
          closed += 1;
        },
      }),
    });
    expect(closed).toBe(1);
    return { code, lines, drops };
  };

  it("không có XOA=1 → chỉ đếm từng sàn, không gọi xoá lần nào", async () => {
    const r = await inProcess({});
    expect(r.drops).toEqual([]);
    expect(r.code).toBe(0);
    expect(r.lines).toEqual([
      `don-chu-goc production: sàn [Sàn A] (${A.companyId}): 3 lần nạp quá 30 ngày chưa bỏ chữ gốc; 1 lần chờ make tin-rao-doc-lai đọc xong`,
      `don-chu-goc production: sàn [Sàn B] (${B.companyId}): 3 lần nạp quá 30 ngày chưa bỏ chữ gốc`,
      "don-chu-goc production: chỉ đếm, chưa xoá gì — 6 lần nạp ở 2 sàn",
    ]);
    // A company named without the flag is still only counted.
    expect((await inProcess({ SAN: "[Sàn A]" })).drops).toEqual([]);
  });

  it("XOA=1 và tên sàn → xoá đúng một sàn, qua người của sàn ấy", async () => {
    for (const SAN of ["[Sàn A]", A.companyId]) {
      const r = await inProcess({ SAN, XOA: "1" });
      expect(r.code).toBe(0);
      expect(r.drops).toEqual([[A.companyId, A.person, A.due]]);
      expect(r.lines.at(-1)).toBe(
        "don-chu-goc production: XONG — đã xoá chữ gốc của 3 lần nạp ở sàn [Sàn A]",
      );
    }
  });

  it("thiếu tên sàn, cờ lạ, tên trùng, không ai được hoàn tác → không xoá gì", async () => {
    const ctx = await fresh("staging");
    for (const [vars, line] of [
      [{ XOA: "1" }, 'muốn xoá thì phải nêu tên sàn: SAN="<tên sàn>" XOA=1'],
      [{ XOA: "co", SAN: "[Sàn A]" }, "XOA chỉ nhận 1; bỏ trống thì lệnh chỉ đếm"],
    ] as const) {
      Object.assign(ctx.env, { XOA: "", SAN: "" }, vars);
      const r = await run(ctx, "node", [DON_CHU_GOC, "staging"]);
      expect([r.code, r.lines]).toEqual([2, [`don-chu-goc staging: ${line}`]]);
    }
    const twins = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [A, { ...B, name: "[Sàn A]" }]);
    expect([twins.code, twins.drops]).toEqual([1, []]);
    const nobody = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [{ ...A, person: null }]);
    expect([nobody.code, nobody.drops]).toEqual([1, []]);
    // Not the number it counted (somebody holds an import, or one more came of age): never reported as done.
    for (const dropped of [0, 2, 4]) {
      const other = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [A], undefined, dropped);
      expect([other.code, other.lines.at(-1)]).toEqual([
        1,
        `don-chu-goc production: ĐỎ — đếm 3 lần nạp mà xoá chữ gốc của ${dropped} ở sàn [Sàn A]; chạy lại không có XOA để đếm lại`,
      ]);
    }
    // A name typed wrong is never answered as done, whether it drops or counts.
    for (const XOA of ["1", ""]) {
      const unknown = await inProcess({ SAN: "[Sàn A", XOA });
      expect([unknown.code, unknown.drops, unknown.lines]).toEqual([
        1,
        [],
        ["don-chu-goc production: ĐỎ — không có sàn nào tên như vậy, chưa xoá gì"],
      ]);
    }
    // Two companies of one name, of which only one holds anything: still not one to choose.
    const quiet = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [
      A,
      { ...B, name: "[Sàn A]", due: [] },
    ]);
    expect([quiet.code, quiet.drops]).toEqual([1, []]);
    // Nothing to drop is said as nothing left only when no import still waits to be read.
    for (const [unread, said] of [
      [0, "sàn [Sàn A] không có chữ gốc quá hạn"],
      [
        2,
        "sàn [Sàn A] không còn lần nạp nào bỏ được chữ; 2 lần vẫn giữ chữ, chờ make tin-rao-doc-lai đọc xong",
      ],
    ] as const) {
      const nothing = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [{ ...A, due: [], unread }]);
      expect([nothing.code, nothing.drops, nothing.lines.at(-1)]).toEqual([
        0,
        [],
        `don-chu-goc production: XONG — ${said}`,
      ]);
    }
  });

  it("ENV lạ, thiếu biến, lỗi giữa chừng → gọi tên, không lộ giá trị", async () => {
    const ctx = await fresh("staging");
    const lab = await run(ctx, "node", [DON_CHU_GOC, "lab"]);
    expect([lab.code, lab.lines]).toEqual([2, ["don-chu-goc: ENV phải là staging hay production"]]);
    delete ctx.env["MIGRATE_DATABASE_URL"];
    const bare = await run(ctx, "node", [DON_CHU_GOC, "staging"]);
    expect([bare.code, bare.lines]).toEqual([
      1,
      ["don-chu-goc staging: ĐỎ — thiếu biến MIGRATE_DATABASE_URL"],
    ]);
    const r = await inProcess({ SAN: "[Sàn A]", XOA: "1" }, [A], `lost ${LOGIN_URL}`);
    expect([r.code, r.lines.at(-1)]).toEqual([1, "don-chu-goc production: ĐỎ — lost ***"]);
  });

  it("qua make, dưới tsx: nối module imports thật, cơ sở dữ liệu không tới được → đỏ, không lộ gì", async () => {
    const ctx = await fresh("staging");
    // Nothing listens on port 1: the connection is refused at once, after the module loaded.
    ctx.env["MIGRATE_DATABASE_URL"] = MIGRATE_URL.replace(
      "pooler.example.test:5432",
      "127.0.0.1:1",
    );
    const r = await run(ctx, "make", ["-s", "-f", DEPLOY_MK, "don-chu-goc", "ENV=staging"]);
    expect(r.code, r.stdout + r.stderr).not.toBe(0);
    expect(r.lines).toEqual(["don-chu-goc staging: ĐỎ — connect ECONNREFUSED ***"]);
    expectNoMarker(ctx, r);
  }, 60_000);
});
