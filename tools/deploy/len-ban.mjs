// make deploy ENV=staging|production (row moi-truong-thu-va-ban-that, AC-1..AC-3). Fixed steps, each printing exactly one
// line `deploy <ENV>: <step> đạt` or `deploy <ENV>: <step> ĐỎ — <reason>`; a red step before the domain moves ends with
// `deploy <ENV>: DỪNG ở <step> — tên miền không đổi`. A red check after it rolls the domain back once, to the deployment
// the domain pointed to just before the promote (read from the domain with `vercel inspect`); when that is not certain
// it stops, prints the READY production deployments and asks the operator for `make rollback ENV=<ENV> BAN=<id>`.
//
//   staging:    cau-hinh, migration, danh-muc, du-an-vnre, bien, vai-dang-nhap, cach-ly, dung, kiem-nhanh,
//               gan-ten-mien, kiem-nhanh-ten-mien
//   production: cau-hinh, ban-thu-truoc, migration, danh-muc, du-an-vnre, bien, vai-dang-nhap, cach-ly, dung,
//               kiem-nhanh, gan-ten-mien, kiem-nhanh-ten-mien
// The read-only isolation suite (db/scripts/cach-ly-dich.sh) runs on production too: the job already holds both
// connection strings, so nobody keeps a key on a machine to check the real database (SP-1).
// Row dat-khoa-mot-lenh added vai-dang-nhap (the login role's password, set as a SCRAM verifier) and bien (the app's
// variables pushed to the Vercel project before the build; eight since row 15, and up to five optional ones: the AI
// column guess since row NT-K, the key of the Zalo service since row ZL-1), so the first deploy no longer stops for a password typed by hand and nobody sets variables on Vercel. Row bien-do-sau-xoay-mat-khau (decision 0048) runs bien before
// vai-dang-nhap: a Vercel failure while the login password is being rotated never changes the database password, so
// the running deployment keeps its connection.
// Row NT-G (Hỏi-7) added danh-muc right after migration: db/scripts/nap-danh-muc.ts loads the public catalog files of
// db/danh-muc/ on the owner connection the migration step uses, in one transaction, then matches the companies' waiting
// pending units that have a project through the API role (the login connection, withCompany, as each company's
// CompanyAdmin). A refused file or a failed load stops the deploy before dung; a company skipped by the match pass, or
// a match pass that cannot sign in yet, is a line of the log and does not stop it.
// Row DT-11 (decision 0091) added du-an-vnre right after danh-muc: db/scripts/nap-du-an-vnre.ts reads VNRE's project
// list into the shared catalog. VNRE is not ours, so this step never stops a deploy: without the key it is skipped, and
// a load that fails keeps the projects the catalog has and says why on one line of the log.
//
// Runs in the repository root (cwd). Variables are only checked for presence, never printed:
//   VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID — read by the vercel CLI and the Vercel API calls
//   MIGRATE_DATABASE_URL — owner connection (Session pooler): migrations, the login role's password, catalog reads
//   LOGIN_DB_PASSWORD    — the login role's password, letters and digits, 24 or more; the login connection string is
//                          built from MIGRATE_DATABASE_URL with it (user quy_hang_login, same host, port and database)
//   AUTH_SECRET, RESEND_API_KEY, MAIL_FROM — pushed to the Vercel project as they are
//   SUPABASE_URL, PHOTO_STORE_KEY — the photo store (row 15, decision 0064): the Supabase project's https address
//                          (plain) and a «Secret key», sb_secret_… (encrypted), pushed to the Vercel project as they are
//   APP_URL              — the public address of ENV (the domain)
//   STAGING_APP_URL      — production: the staging address, whose health must already run this commit
// Optional, pushed to the Vercel project when set and left as they are there when blank (row NT-K, decision 0084):
//   ANTHROPIC_API_KEY (encrypted), CLAUDE_MODEL, IMPORT_AI_CALLS_PER_DAY, IMPORT_AI_MAX_COLUMNS (plain)
//   and, row ZL-1 (decision 0093), MESSAGING_SERVICE_KEY (encrypted)
// Optional, never pushed to the Vercel project: VNRE_API_KEY (row DT-11), read by the du-an-vnre step only
// Optional: PSQL_DICH (psql command line, default `psql`), CACH_LY_CMD (isolation command, default
// `bash db/scripts/cach-ly-dich.sh`), DANH_MUC_CMD (catalog load command, given the folder as its last argument; default
// tsx on db/scripts/nap-danh-muc.ts), DU_AN_VNRE_CMD (the same for db/scripts/nap-du-an-vnre.ts), VERCEL_AUTOMATION_BYPASS_SECRET (protected deployment urls), VERCEL_API_URL
// (default https://api.vercel.com), KIEM_NHANH_LAN and KIEM_NHANH_CHO_MS (how often and how far apart the new
// deployment's health is read again while only its connection role is not accepted; default 16 and 15 000).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import pg from "pg";

import { scramVerifier } from "./scram.mjs";
import {
  deploymentAt,
  deploymentLines,
  ENVS,
  git,
  kiemNhanh,
  nameTheTarget,
  photoStoreKeyProblem,
  productionDeployments,
  readHealth,
  redact,
  short,
  supabaseUrlProblem,
  vercel,
} from "./kiem-nhanh.mjs";

const SCRIPTS = resolve(dirname(fileURLToPath(import.meta.url)), "../../db/scripts");

export const STEPS = {
  staging: [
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
  ],
  production: [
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
  ],
};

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
  // Row 15 (decision 0064): staging and production keep photo bytes in the Supabase project's private store. Without
  // them the app would fall back to the Postgres store meant for dev and CI, so the deploy stops here instead.
  "SUPABASE_URL",
  "PHOTO_STORE_KEY",
];
export const REQUIRED = {
  staging: COMMON,
  production: [...COMMON, "STAGING_APP_URL"],
};

/** The variables the bien step writes to the Vercel project, and their type there. */
export const VERCEL_VARS = [
  ["DATABASE_URL", "encrypted"],
  ["AUTH_SECRET", "encrypted"],
  ["RESEND_API_KEY", "encrypted"],
  ["MAIL_FROM", "plain"],
  ["APP_URL", "plain"],
  ["APP_ENV", "plain"],
  // Row 15 (decision 0064): the photo store's address is not a secret; its key is.
  ["SUPABASE_URL", "plain"],
  ["PHOTO_STORE_KEY", "encrypted"],
];

/**
 * Row NT-K (decision 0084): the key and the limits of the import's column guess; row ZL-1 (decision 0093): the key of the
 * Zalo service, whose door stays shut without it. The app runs without them, so a blank
 * one is skipped, never sent: an empty value would overwrite the one a running project holds.
 */
export const OPTIONAL_VERCEL_VARS = [
  ["ANTHROPIC_API_KEY", "encrypted"],
  ["CLAUDE_MODEL", "plain"],
  ["IMPORT_AI_CALLS_PER_DAY", "plain"],
  ["IMPORT_AI_MAX_COLUMNS", "plain"],
  ["MESSAGING_SERVICE_KEY", "encrypted"],
];

/** The smallest value of each limit, and the largest one the app's counter holds (src/modules/imports/suggest.ts limitOf). */
const AI_LIMITS = [
  ["IMPORT_AI_CALLS_PER_DAY", 0, ", 0 là tắt"],
  ["IMPORT_AI_MAX_COLUMNS", 1, ""],
];
const LARGEST_AI_LIMIT = 2_147_483_647;

/**
 * The reason a limit that has a value is not one the app will use, or null. The app reads such a value as the default,
 * so «off» would leave the guess running; the deploy stops instead and names the variable. A limit is not a secret.
 */
export function aiLimitProblem(env) {
  for (const [name, min, note] of AI_LIMITS) {
    const text = env[name]?.trim();
    if (!text) continue;
    const value = /^[0-9]+$/.test(text) ? Number(text) : NaN;
    if (!(value >= min && value <= LARGEST_AI_LIMIT)) {
      return `${name} phải là số nguyên từ ${min} tới ${LARGEST_AI_LIMIT}${note}`;
    }
  }
  return null;
}

/** Variables a production build refuses to start with (src/modules/identity/config.ts FORBIDDEN_IN_PRODUCTION). */
export const FORBIDDEN_ON_VERCEL = [
  "MIGRATE_DATABASE_URL",
  "LOGIN_CODE_OUTBOX",
  "NEXT_PUBLIC_E2E_BUTTON_RECORD",
];

export const LOGIN_ROLE = "quy_hang_login";
const LOGIN_PASSWORD = /^[A-Za-z0-9]{24,}$/;

/**
 * The app's connection string: the owner's Session pooler string with the user switched to the login role — the
 * `.<project ref>` part Supabase's pooler needs is kept — and the login role's password. Null when unreadable.
 */
export function loginUrl(migrateUrl, password) {
  let u;
  try {
    u = new URL(String(migrateUrl).trim());
  } catch {
    return null;
  }
  if (!/^postgres(ql)?:$/.test(u.protocol) || !u.hostname) return null;
  const user = decodeURIComponent(u.username);
  const ref = /^postgres(\.[a-z0-9]+)?$/.exec(user);
  if (!ref) return null;
  u.username = `${LOGIN_ROLE}${ref[1] ?? ""}`;
  u.password = encodeURIComponent(password);
  return u.toString();
}

class Red extends Error {}

/** Checks vercel.json: region sin1 only, git auto-deploy off. Returns the reason or null. */
export function vercelJsonProblem(root) {
  const path = join(root, "vercel.json");
  if (!existsSync(path)) return "thiếu vercel.json";
  let cfg;
  try {
    cfg = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return "vercel.json không đọc được";
  }
  const regions = cfg.regions;
  if (!Array.isArray(regions) || regions.length !== 1 || regions[0] !== "sin1") {
    return 'vercel.json: khoá regions phải là ["sin1"]';
  }
  if (cfg.git?.deploymentEnabled !== false) {
    return "vercel.json: khoá git.deploymentEnabled phải là false (tắt tự triển khai theo nhánh)";
  }
  return null;
}

/** Strips `--` line comments and block comments, so a comment never counts as a statement. */
function sqlOnly(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*/g, " ");
}

/**
 * Hỏi-4: a migration that drops or renames a table or column must say how the running (old) code survives it, with a
 * line `-- bo-sau: …`. Returns true when the file needs that line and lacks it.
 */
export function needsBoSau(text) {
  if (/^\s*--\s*bo-sau:/im.test(text)) return false;
  const sql = sqlOnly(text).toLowerCase();
  if (/\bdrop\s+table\b/.test(sql)) return true;
  if (/\bdrop\s+column\b/.test(sql)) return true;
  if (/\brename\s+(column\s+)?[\w"]+\s+to\b/.test(sql)) return true;
  if (/\balter\s+table\b[^;]*\brename\s+to\b/.test(sql)) return true;
  // `alter table t drop x` — COLUMN is optional in Postgres; constraints, defaults and the like are not columns.
  const bare =
    /\balter\s+table\b[^;]*?\bdrop\s+(?!column\b|constraint\b|default\b|not\b|identity\b|expression\b)([\w"]+)/g;
  return bare.test(sql);
}

function psqlCmd(env) {
  const parts = (env["PSQL_DICH"] || "psql").trim().split(/\s+/);
  return { cmd: parts[0], args: parts.slice(1) };
}

/** Names already in public.schema_migrations of the target. */
function appliedMigrations(env) {
  const { cmd, args } = psqlCmd(env);
  const url = env["MIGRATE_DATABASE_URL"];
  const run = (sql) => {
    const r = spawnSync(
      cmd,
      [...args, "-d", url, "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t", "-c", sql],
      {
        env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    if (r.status !== 0) {
      const output = redact(r.stderr ?? "", env).trim();
      if (output) process.stderr.write(`${output}\n`);
      throw new Red("không đọc được sổ migration của cơ sở dữ liệu đích");
    }
    return r.stdout.trim();
  };
  if (run("select to_regclass('public.schema_migrations') is not null") !== "t") return [];
  return run("select name from public.schema_migrations")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function stepMigration(root, env) {
  const dir = join(root, "db", "migrations");
  const files = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => /^\d{3}_.*\.sql$/.test(f))
        .sort()
    : [];
  const applied = new Set(appliedMigrations(env));
  const pending = files.filter((f) => !applied.has(f));
  for (const f of pending) {
    if (needsBoSau(readFileSync(join(dir, f), "utf8"))) {
      throw new Red(`${f} xoá hay đổi tên bảng hoặc cột mà thiếu dòng «-- bo-sau:» — chưa áp gì`);
    }
  }
  const r = spawnSync("bash", [join(SCRIPTS, "migrate.sh"), env["MIGRATE_DATABASE_URL"]], {
    cwd: root,
    env: { ...env, PSQL: env["PSQL_DICH"] || "psql", MIGRATIONS_DIR: dir },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
  if (output) process.stderr.write(`${output}\n`);
  if (r.status !== 0) {
    const last =
      redact(r.stderr ?? "", env)
        .trim()
        .split("\n")
        .pop() || `mã ${r.status}`;
    throw new Red(`migrate.sh lỗi: ${last}`);
  }
}

/** The command line that runs a TypeScript script of db/scripts/ with the server's modules. */
function tsxCommand(root, script) {
  return [
    join(root, "node_modules", ".bin", "tsx"),
    "--tsconfig",
    join(root, "tsconfig.json"),
    "--conditions=react-server",
    join(SCRIPTS, script),
  ];
}

/** Exit code of nap-danh-muc.ts when it loaded without a file whose project VNRE already has (row DT-11). */
const DANH_MUC_LEFT_OUT = 3;

/**
 * Row NT-G: the catalog load of db/danh-muc/, then the match pass. The command gets the owner connection the migration
 * step uses (MIGRATE_DATABASE_URL) and the app's login connection as DATABASE_URL; its lines go to stderr, the step line
 * stays one. Red when it exits other than 0: a refused file (nothing written) or a failed load (rolled back). A file
 * left out because VNRE already has its project (row DT-11) is not red: the rest is in, and the run's page names it.
 */
function stepDanhMuc(root, env) {
  const dir = join(root, "db", "danh-muc");
  const line = env["DANH_MUC_CMD"]?.trim();
  const [cmd, ...args] = line
    ? [...line.split(/\s+/), dir]
    : [...tsxCommand(root, "nap-danh-muc.ts"), dir];
  const r = spawnSync(cmd, args, {
    cwd: root,
    env: { ...env, DATABASE_URL: env["LOGIN_DATABASE_URL"] },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const out = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
  if (out) process.stderr.write(`${out}\n`);
  if (r.status === DANH_MUC_LEFT_OUT) {
    if (env["GITHUB_ACTIONS"] === "true")
      for (const l of out
        .split("\n")
        .filter((x) => x.startsWith("nap-danh-muc: bỏ ") && x.includes("đã có từ VNRE")))
        process.stderr.write(`::warning::${l}\n`);
    return;
  }
  if (r.status !== 0) {
    const last = out.split("\n").filter(Boolean).pop()?.trim() || `mã ${r.status ?? "?"}`;
    throw new Red(`nạp danh mục đỏ: ${last}`);
  }
}

/** The longest the load of VNRE's projects may hold a deploy; past it the load is stopped and rolled back. */
const VNRE_MAX_MS = 3 * 60_000;

/**
 * Row DT-11: VNRE's project list, into the shared catalog. Never red: the list belongs to somebody else, so its failure
 * leaves the catalog as it was (one transaction) and the deploy goes on, with the reason on stderr.
 */
function stepDuAnVnre(root, env) {
  const say = (text) => process.stderr.write(`nap-du-an-vnre: ${text}\n`);
  if (!env["VNRE_API_KEY"]?.trim()) {
    say("bỏ qua — chưa có VNRE_API_KEY, giữ danh mục dự án cũ");
    return;
  }
  const line = env["DU_AN_VNRE_CMD"]?.trim();
  const [cmd, ...args] = line ? line.split(/\s+/) : tsxCommand(root, "nap-du-an-vnre.ts");
  const r = spawnSync(cmd, args, {
    cwd: root,
    env: { ...env, DATABASE_URL: env["LOGIN_DATABASE_URL"] },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: VNRE_MAX_MS,
  });
  const out = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
  if (out) process.stderr.write(`${out}\n`);
  if (r.status === 0) return;
  const own = out.split("\n").findLast((l) => l.includes("giữ danh mục dự án cũ — "));
  const stop =
    r.error?.code === "ETIMEDOUT" ? "nạp quá lâu" : `lệnh nạp dừng, mã ${r.status ?? "?"}`;
  const kept = own ?? `nap-du-an-vnre: giữ danh mục dự án cũ — ${stop}`;
  if (!own) process.stderr.write(`${kept}\n`);
  // The deploy stays green, so GitHub is told to show the line on the run's own page.
  if (env["GITHUB_ACTIONS"] === "true") process.stderr.write(`::warning::${kept}\n`);
}

function stepCachLy(root, env) {
  const line = env["CACH_LY_CMD"] || `bash ${join(SCRIPTS, "cach-ly-dich.sh")}`;
  const parts = line.trim().split(/\s+/);
  const r = spawnSync(parts[0], parts.slice(1), {
    cwd: root,
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const out = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
  if (out) process.stderr.write(`${out}\n`);
  if (r.status !== 0) {
    const finding = out
      .split("\n")
      .find((l) => l.trim() && !/^ok\s/.test(l) && !/^cach-ly-dich: \d+ ca đạt/.test(l));
    throw new Red(`bộ kiểm cách ly đỏ: ${finding?.trim() || `mã ${r.status ?? "?"}`}`);
  }
}

/**
 * Sets the login role's password as a SCRAM verifier, through psql's standard input on the owner connection: neither
 * the command line nor the statement Postgres receives holds the password.
 */
/**
 * Why a sign-in check failed (row loi-dua-ban-noi-dung-loi-goc). Postgres code 28P01 (invalid_password) is the only code
 * read as «the password does not match»; a refused connection, a timeout or any other code is «not the password», with
 * the reason kept so the deploy log names it. A pooler may still answer a wrong password with another code: the reason is
 * printed as it came, so the operator reads it. The reason goes through redact() and also loses the percent-encoded
 * password, the form the connection string carries.
 */
export function phanLoaiLoiDangNhap(err, env) {
  const code = typeof err?.code === "string" && err.code ? err.code : undefined;
  const message = String(err?.message ?? "").trim();
  let matKhau = false;
  let lyDo;
  if (code === "28P01") {
    matKhau = true;
    lyDo = "mật khẩu chưa khớp (28P01)";
  } else if (code === "ECONNREFUSED") lyDo = "từ chối nối (ECONNREFUSED)";
  else if (code === "ETIMEDOUT" || /timeout|timed out/i.test(message)) lyDo = "hết giờ";
  else if (code) lyDo = message ? `${code}: ${message}` : code;
  else lyDo = message || "lỗi không rõ";
  let out = redact(lyDo, env);
  const pw = env["LOGIN_DB_PASSWORD"];
  if (pw && pw.length >= 4) out = out.split(encodeURIComponent(pw)).join("***");
  return { matKhau, lyDo: out };
}

const LOGIN_CHECK_TIMEOUT_MS = (env) => Number(env["LOGIN_CHECK_TIMEOUT_MS"]) || 15_000;

/**
 * Signs in once as the login role, through the connection string the app gets, with the driver the app uses (pg), and
 * says why when it cannot. LOGIN_CHECK_CMD (tests) replaces the driver by a command that exits 0 when the role signs in
 * and otherwise prints `<code> <message>` as its last line; that line goes through the same classifier. The password
 * travels in the environment only, never on a command line.
 */
export async function loginProbe(env) {
  const url = env["LOGIN_DATABASE_URL"];
  if (!url) return { ok: false, matKhau: false, lyDo: "không có chuỗi nối" };
  if (env["LOGIN_CHECK_CMD"]?.trim()) {
    const parts = env["LOGIN_CHECK_CMD"].trim().split(/\s+/);
    const r = spawnSync(parts[0], parts.slice(1), {
      env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    if (r.status === 0) return { ok: true, matKhau: false, lyDo: "" };
    const last = String(r.stdout ?? "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .at(-1);
    const m = last?.match(/^(\S+)\s+(.*)$/);
    const err = last
      ? { code: m ? m[1] : last, message: m ? m[2] : "" }
      : { message: `mã ${r.status ?? "?"}` };
    return { ok: false, ...phanLoaiLoiDangNhap(err, env) };
  }
  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: LOGIN_CHECK_TIMEOUT_MS(env),
  });
  try {
    await client.connect();
    const r = await client.query("select 1 as x");
    if (r.rows[0]?.x === 1) return { ok: true, matKhau: false, lyDo: "" };
    return { ok: false, matKhau: false, lyDo: "select 1 không trả 1" };
  } catch (err) {
    return { ok: false, ...phanLoaiLoiDangNhap(err, env) };
  } finally {
    await client.end().catch(() => {});
  }
}

/**
 * Whether the login role already signs in with LOGIN_DB_PASSWORD. Then its stored verifier is left as it is: setting the
 * same password again stores a verifier with a new salt, and the Supabase pooler kept answering with the old one, so the
 * new deployment's first connection was refused (wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md).
 * A password that changed (a rotation, the first deploy) does not sign in yet, so it is still set.
 */
export async function loginRoleSignsIn(env) {
  return (await loginProbe(env)).ok;
}

export function setLoginRolePassword(env) {
  const { cmd, args } = psqlCmd(env);
  const sql = `alter role ${LOGIN_ROLE} password '${scramVerifier(env["LOGIN_DB_PASSWORD"])}';\n`;
  const r = spawnSync(
    cmd,
    [...args, "-d", env["MIGRATE_DATABASE_URL"], "-v", "ON_ERROR_STOP=1", "-X", "-q"],
    {
      env,
      input: sql,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    },
  );
  if (r.status !== 0) {
    const out = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
    if (out) process.stderr.write(`${out}\n`);
    const last =
      out
        .split("\n")
        .map((l) => l.replace(/^(psql:[^E]*)?ERROR:\s*/, "").trim())
        .filter(Boolean)
        .pop() || `mã ${r.status}`;
    throw new Red(`không đặt được mật khẩu vai đăng nhập: ${last}`);
  }
}

/** One call to the Vercel API; the body is parsed JSON or null. Never prints anything. */
async function vercelApi(env, method, path, body) {
  const base = (env["VERCEL_API_URL"] || "https://api.vercel.com").replace(/\/+$/, "");
  const sep = path.includes("?") ? "&" : "?";
  const url = `${base}${path}${sep}teamId=${encodeURIComponent(env["VERCEL_ORG_ID"])}`;
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: {
        authorization: `Bearer ${env["VERCEL_TOKEN"]}`,
        "content-type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Red("Vercel không trả lời");
  }
  if (res.status < 200 || res.status > 299) throw new Red(`Vercel trả ${res.status}`);
  try {
    return await res.json();
  } catch {
    return null;
  }
}

const VAR_NAME = /^[A-Z][A-Z0-9_]*$/;
const ERROR_CODE = /^[A-Za-z0-9_-]+$/;

/**
 * Row bien-vercel-tu-choi: what the red line says for each item of `failed` in Vercel's reply to the variable write —
 * the variable's name (from `error.key`, else `error.envVarKey`) or `không rõ tên`, followed by ` (<error.code>)` when
 * the code is a plain token. In `failed` order, each item once. Never reads `error.message` or `error.value`: Vercel may
 * copy the variable's value there. Empty when `failed` is absent or not an array.
 */
export function refusedItems(reply) {
  const failed = reply?.failed;
  if (!Array.isArray(failed)) return [];
  const items = new Map();
  for (const entry of failed) {
    const error = entry?.error;
    const name =
      [error?.key, error?.envVarKey].find((k) => typeof k === "string" && VAR_NAME.test(k)) ??
      "không rõ tên";
    const code =
      typeof error?.code === "string" && ERROR_CODE.test(error.code) ? ` (${error.code})` : "";
    if (!items.has(name)) items.set(name, `${name}${code}`);
  }
  return [...items.values()];
}

/** The variable names Vercel's reply to the write lists in `created` — an array of variables or a single one. */
export function confirmedKeys(reply) {
  const created = reply?.created;
  const list = Array.isArray(created)
    ? created
    : created && typeof created === "object"
      ? [created]
      : [];
  return new Set(list.map((v) => v?.key).filter((k) => typeof k === "string"));
}

/**
 * Writes the app's variables (VERCEL_VARS, and each of OPTIONAL_VERCEL_VARS that has a value) to the Production
 * environment of ENV's Vercel project, before the build pulls them. A blank optional variable is left as it is on Vercel
 * and named on stderr, so the step lines on stdout stay one per step.
 * Red, before anything is written, when the listing has no `envs` array or the project holds a variable a production
 * build refuses to start with. Red
 * after the write, still before the build, when Vercel's reply refuses a variable or does not confirm all it was sent.
 */
async function stepVercelVars(appEnv, env) {
  const project = encodeURIComponent(env["VERCEL_PROJECT_ID"]);
  const listing = await vercelApi(env, "GET", `/v9/projects/${project}/env`);
  // Vercel documents a reply shape without `envs`; reading it as an empty list would skip the forbidden check unseen.
  if (!Array.isArray(listing?.envs)) throw new Red("Vercel trả danh sách biến không đúng khuôn");
  const keys = new Set(listing.envs.map((e) => e?.key));
  const forbidden = FORBIDDEN_ON_VERCEL.find((k) => keys.has(k));
  if (forbidden) throw new Red(`dự án Vercel đang có biến cấm ${forbidden}`);
  const value = {
    DATABASE_URL: env["LOGIN_DATABASE_URL"],
    AUTH_SECRET: env["AUTH_SECRET"],
    RESEND_API_KEY: env["RESEND_API_KEY"],
    MAIL_FROM: env["MAIL_FROM"],
    APP_URL: env["APP_URL"],
    APP_ENV: appEnv,
    SUPABASE_URL: env["SUPABASE_URL"],
    PHOTO_STORE_KEY: env["PHOTO_STORE_KEY"],
  };
  const sent = [...VERCEL_VARS];
  for (const [key, type] of OPTIONAL_VERCEL_VARS) {
    if (env[key]) {
      value[key] = env[key];
      sent.push([key, type]);
      continue;
    }
    const left = keys.has(key) ? "giá trị cũ trên Vercel còn nguyên" : "Vercel chưa có giá trị";
    process.stderr.write(`deploy ${appEnv}: bỏ qua biến ${key} (trống) — ${left}\n`);
  }
  const body = sent.map(([key, type]) => ({
    key,
    value: value[key],
    type,
    target: ["production"],
  }));
  const reply = await vercelApi(env, "POST", `/v10/projects/${project}/env?upsert=true`, body);
  const refused = refusedItems(reply);
  if (refused.length) throw new Red(`Vercel từ chối ghi biến ${refused.join(", ")}`);
  const confirmed = confirmedKeys(reply);
  const missing = sent.map(([key]) => key).filter((key) => !confirmed.has(key));
  if (missing.length) throw new Red(`Vercel không xác nhận đã ghi biến ${missing.join(", ")}`);
}

/**
 * After a red check on the domain: point it back at the deployment that held it before the promote — the id read from
 * the domain itself, never one chosen from the list — then confirm the domain points there and check it. Without a
 * certain id nothing is rolled back: the list is printed and the operator names the target. Always returns 1.
 */
async function rollBack(appEnv, { root, env, say, before, newId }) {
  const stop = (line) => {
    say(line);
    const list = productionDeployments({ cwd: root, env });
    if (!list) {
      say("lùi bản ĐỎ — không đọc được danh sách bản của Vercel");
    } else {
      for (const l of deploymentLines(list, deploymentAt(env["APP_URL"], { cwd: root, env })?.id))
        say(l);
    }
    say(nameTheTarget(appEnv));
    return 1;
  };
  const stays = "không tự lùi; tên miền vẫn ở bản mới";
  if (!before) {
    return stop(
      `lùi bản DỪNG — không đọc được bản tên miền trỏ tới trước khi gắn (lần gắn đầu, hay Vercel không trả lời), ${stays}`,
    );
  }
  if (!newId) return stop(`lùi bản DỪNG — không đọc được mã bản mới, ${stays}`);
  if (before.id === newId) {
    return stop(
      `lùi bản DỪNG — trước khi gắn, tên miền đã trỏ vào chính bản mới ${newId}, ${stays}`,
    );
  }
  const rb = vercel(["rollback", before.id, "--yes"], { cwd: root, env });
  if (rb.status !== 0) return stop(`lùi bản ĐỎ — vercel rollback lỗi (mã ${rb.status})`);
  const now = deploymentAt(env["APP_URL"], { cwd: root, env });
  if (now?.id !== before.id) {
    return stop(
      `lùi bản ĐỎ — tên miền chưa về bản ${before.id} (đang ở ${now?.id ?? "không đọc được"})`,
    );
  }
  // The commit the recorded deployment carries, looked up by its exact id, to check the domain against.
  const commit = productionDeployments({ cwd: root, env })?.find((d) => d.id === before.id)?.commit;
  const check = await kiemNhanh(env["APP_URL"], { env: appEnv, commit }, env);
  if (!check.ok) {
    return stop(
      `lùi bản ĐỎ — tên miền đã về bản ${before.id} nhưng kiểm nhanh đỏ: ${check.reason}`,
    );
  }
  say("đã lùi về bản trước");
  return 1;
}

/** How often and how far apart the login role and the new deployment are checked again (KIEM_NHANH_LAN, KIEM_NHANH_CHO_MS). */
function waitPlan(env) {
  return {
    tries: Math.max(1, Number(env["KIEM_NHANH_LAN"] ?? 16) || 1),
    waitMs: Math.max(0, Number(env["KIEM_NHANH_CHO_MS"] ?? 15_000) || 0),
  };
}
const waitSeconds = (env) => {
  const { tries, waitMs } = waitPlan(env);
  return Math.round(((tries - 1) * waitMs) / 1000);
};

/**
 * After the password was set: checks again until the role signs in, within the same ceiling as kiem-nhanh. Keeps the
 * reason of the last failed check, so a red line names it.
 */
export async function waitLoginSignsIn(env) {
  const { tries, waitMs } = waitPlan(env);
  let lyDo = "";
  for (let i = 0; i < tries; i += 1) {
    if (i > 0) await new Promise((done) => setTimeout(done, waitMs));
    const probe = await loginProbe(env);
    if (probe.ok) return { ok: true, lyDo: "" };
    lyDo = probe.lyDo;
  }
  return { ok: false, lyDo };
}

/** Reasons that only say the connection role is not accepted yet; every other red reason is final at once. */
// Only the reason of 28–29/11 is read again: the door could not reach the database as the login role (a pooler still
// holding the old verifier). The door refusing the role (SP-1: an owner or a role that bypasses row level security),
// a configuration it cannot read, or any other reason is final at the first read (AC-4).
const VAI_CHUA_NOI = /^sức khoẻ ok khác true \(vai: không nối được cơ sở dữ liệu\)$/;

/**
 * The new deployment's health, read again while only its connection role is not accepted: a login password set a
 * moment ago can be refused by the pooler for a short while. KIEM_NHANH_LAN reads (default 16), KIEM_NHANH_CHO_MS apart
 * (default 15 000), so about four minutes: the old deployment reconnected about 3 minutes after a reset on 28/11. The
 * domain has not moved, so waiting changes nothing for users.
 */
export async function kiemNhanhBanMoi(url, want, env) {
  const { tries, waitMs } = waitPlan(env);
  let r = await kiemNhanh(url, want, env);
  for (let i = 1; i < tries && !r.ok && VAI_CHUA_NOI.test(r.reason); i += 1) {
    await new Promise((done) => setTimeout(done, waitMs));
    r = await kiemNhanh(url, want, env);
  }
  return r;
}

/**
 * How often and how far apart the domain is read again after the promote: TEN_MIEN_LAN reads (default 16), TEN_MIEN_CHO_MS
 * apart (default 2000), so 30 seconds. In eleven deploys to 16/12 the latest read that still met the old release came
 * 0.98 s after the promote. A value that is not a number, or is outside 1–100 reads or 0–60000 ms, counts as not set, so
 * the wait always ends.
 */
export function tenMienPlan(env) {
  const so = (name, min, max, macDinh) => {
    const text = env[name]?.trim();
    const n = text ? Number(text) : NaN;
    return n >= min && n <= max ? n : macDinh;
  };
  return {
    tries: Math.floor(so("TEN_MIEN_LAN", 1, 100, 16)),
    waitMs: so("TEN_MIEN_CHO_MS", 0, 60_000, 2000),
  };
}

/**
 * Whether a red of the domain can be the answer of the release that held it before: a sound release on another commit,
 * or one that lost its database — after the login password is rotated the old release keeps the old one, and it can
 * carry the very commit being deployed. The caller still compares the commit with the old release's own.
 */
function coTheLaBanCu(r, want) {
  const h = r.health;
  if (!h || h.env !== want.env) return false;
  if (VAI_CHUA_NOI.test(r.reason)) return true;
  return h.ok === true && h.vai === "dat" && h.commit !== want.commit;
}

/**
 * The domain's health after the promote, read again only while the release that held the domain before still answers:
 * Vercel reports the promote done a moment before every request reaches the new release. Any other red is final at the
 * read that met it, and so is one when the old release's commit is not known. `timBanCu` looks that commit up; it is
 * called at most once, and never when the first read is green. Returns the last check with `lan` (reads made) and
 * `giay` (seconds that passed, one decimal); at the ceiling the reason says the domain never moved.
 */
export async function kiemNhanhTenMien(url, want, env, timBanCu) {
  const { tries, waitMs } = tenMienPlan(env);
  const batDau = performance.now();
  let banCu;
  for (let n = 1; ; n += 1) {
    const r = await kiemNhanh(url, want, env);
    const giay = ((performance.now() - batDau) / 1000).toFixed(1);
    if (r.ok) return { ...r, lan: n, giay };
    if (!coTheLaBanCu(r, want)) return r;
    if (n === 1) banCu = timBanCu();
    if (!banCu || r.health.commit !== banCu) return r;
    if (n >= tries) {
      const duoi = `tên miền chưa sang bản mới sau ${n} lần đọc, ${giay} giây`;
      return { ...r, reason: `${r.reason} — ${duoi}`, lan: n, giay };
    }
    await sleep(waitMs); // ten-mien
  }
}

export async function lenBan(
  appEnv,
  { cwd = process.cwd(), env = process.env, out = console.log } = {},
) {
  const say = (text) => out(`deploy ${appEnv}: ${text}`);
  // Only the load reads VNRE's key: every other command of a deploy, the build of the app included, runs without it.
  const { VNRE_API_KEY: vnreKey, ...others } = env;
  env = others;
  let root;
  let head;
  let newUrl;
  let promoted = false;
  // Read before the promote, from the domain itself: the deployment that held it, and the new deployment's id.
  let before;
  let newId;

  const steps = {
    "cau-hinh": async () => {
      const missing = REQUIRED[appEnv].filter((n) => !env[n]?.trim());
      if (missing.length) throw new Red(`thiếu biến ${missing.join(", ")}`);
      if (!LOGIN_PASSWORD.test(env["LOGIN_DB_PASSWORD"])) {
        throw new Red("LOGIN_DB_PASSWORD phải là chữ và số, từ 24 ký tự");
      }
      const photo =
        photoStoreKeyProblem(env["PHOTO_STORE_KEY"]) ?? supabaseUrlProblem(env["SUPABASE_URL"]);
      if (photo) throw new Red(photo);
      const limit = aiLimitProblem(env);
      if (limit) throw new Red(limit);
      // Trimmed here, so what is sent and what redact() hides are the same text.
      for (const [name] of OPTIONAL_VERCEL_VARS) env = { ...env, [name]: env[name]?.trim() ?? "" };
      const login = loginUrl(env["MIGRATE_DATABASE_URL"], env["LOGIN_DB_PASSWORD"]);
      if (!login) {
        throw new Red(
          "MIGRATE_DATABASE_URL không đọc được: cần postgresql://postgres[.<mã dự án>]:…@<máy chủ>:<cổng>/<cơ sở>",
        );
      }
      // Every child sees the derived string under its usual name, and redact() hides it like any secret.
      env = { ...env, LOGIN_DATABASE_URL: login };
      try {
        root = git(["rev-parse", "--show-toplevel"], cwd);
        head = git(["rev-parse", "HEAD"], root);
      } catch {
        throw new Red("không phải một kho git");
      }
      if (git(["status", "--porcelain"], root))
        throw new Red("cây chưa sạch — commit hay bỏ thay đổi trước");
      const problem = vercelJsonProblem(root);
      if (problem) throw new Red(problem);
    },
    "ban-thu-truoc": async () => {
      const h = await readHealth(env["STAGING_APP_URL"], env);
      if (h.error || h.body?.commit !== head) throw new Red(`bản thử chưa chạy ${short(head)}`);
    },
    migration: async () => stepMigration(root, env),
    "danh-muc": async () => stepDanhMuc(root, env),
    "du-an-vnre": async () => stepDuAnVnre(root, { ...env, VNRE_API_KEY: vnreKey }),
    "vai-dang-nhap": async () => {
      // Which way the step went is printed on stderr (the step lines on stdout stay one per step), so a deploy log
      // shows whether the password was kept — the proof the fix of 28/11 works on the real pooler.
      const probe = await loginProbe(env);
      if (probe.ok) {
        process.stderr.write(
          `deploy ${appEnv}: vai-dang-nhap giữ mật khẩu — vai đã đăng nhập được\n`,
        );
      } else {
        // Row loi-dua-ban-noi-dung-loi-goc: a check that failed for another reason than the password says so, with the
        // reason (secrets hidden). The step still sets the password and waits, as before.
        process.stderr.write(
          probe.matKhau
            ? `deploy ${appEnv}: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng mật khẩu này\n`
            : `deploy ${appEnv}: vai-dang-nhap đặt mật khẩu — đăng nhập thử lỗi khác mật khẩu: ${probe.lyDo}\n`,
        );
        setLoginRolePassword(env);
        // The pooler can refuse a password set a moment ago (staging, 29/11: the isolation step right after was refused).
        // Wait here until the role signs in, so no later step meets the refusal, and a refusal never sets it again.
        const waited = await waitLoginSignsIn(env);
        if (!waited.ok) {
          throw new Red(
            `đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau ${waitSeconds(env)} giây — lỗi cuối: ${waited.lyDo}`,
          );
        }
      }
    },
    "cach-ly": async () => stepCachLy(root, env),
    bien: async () => stepVercelVars(appEnv, env),
    dung: async () => {
      const venv = { ...env, COMMIT_SHA: head };
      const pull = vercel(["pull", "--yes", "--environment=production"], { cwd: root, env: venv });
      if (pull.status !== 0) throw new Red(`vercel pull lỗi (mã ${pull.status})`);
      const build = vercel(["build", "--prod"], { cwd: root, env: venv });
      if (build.status !== 0) throw new Red(`vercel build lỗi (mã ${build.status})`);
      const dep = vercel(
        [
          "deploy",
          "--prebuilt",
          "--prod",
          "--skip-domain",
          "--meta",
          `onehub_commit=${head}`,
          "--env",
          `COMMIT_SHA=${head}`,
        ],
        { cwd: root, env: venv },
      );
      if (dep.status !== 0) throw new Red(`vercel deploy lỗi (mã ${dep.status})`);
      newUrl = dep.stdout
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => /^https?:\/\/\S+$/.test(l))
        .pop();
      if (!newUrl) throw new Red("vercel deploy không trả địa chỉ bản mới");
    },
    "kiem-nhanh": async () => {
      const r = await kiemNhanhBanMoi(newUrl, { env: appEnv, commit: head }, env);
      if (!r.ok) throw new Red(r.reason);
    },
    "gan-ten-mien": async () => {
      newId = deploymentAt(newUrl, { cwd: root, env })?.id;
      before = deploymentAt(env["APP_URL"], { cwd: root, env });
      const r = vercel(["promote", newUrl, "--yes"], { cwd: root, env });
      if (r.status !== 0) throw new Red(`vercel promote lỗi (mã ${r.status})`);
      promoted = true;
    },
    "kiem-nhanh-ten-mien": async () => {
      const timBanCu = () =>
        before &&
        productionDeployments({ cwd: root, env })?.find((d) => d.id === before.id)?.commit;
      const r = await kiemNhanhTenMien(
        env["APP_URL"],
        { env: appEnv, commit: head },
        env,
        timBanCu,
      );
      if (!r.ok) throw new Red(r.reason);
      // On stderr, so the step lines on stdout stay one per step; the figure is the measure the ceiling rests on.
      if (r.lan > 1) {
        process.stderr.write(
          `deploy ${appEnv}: kiem-nhanh-ten-mien đọc lại: tên miền sang bản mới sau ${r.lan} lần đọc, ${r.giay} giây\n`,
        );
      }
    },
  };

  for (const step of STEPS[appEnv]) {
    try {
      await steps[step]();
      say(`${step} đạt`);
    } catch (err) {
      const reason =
        err instanceof Red ? err.message : `lỗi không lường: ${redact(err?.message, env)}`;
      say(`${step} ĐỎ — ${reason}`);
      if (!promoted) {
        say(`DỪNG ở ${step} — tên miền không đổi`);
        return 1;
      }
      return await rollBack(appEnv, { root, env, say, before, newId });
    }
  }
  say(`xong ${short(head)}`);
  return 0;
}

async function main() {
  // `--login-url`: the login role's connection string built the same way, for make cach-ly-dich on the operator's
  // machine. It goes to a shell variable, never to the screen.
  if (process.argv[2] === "--login-url") {
    const password = process.env["LOGIN_DB_PASSWORD"] ?? "";
    const url = loginUrl(process.env["MIGRATE_DATABASE_URL"] ?? "", password);
    if (!url || !LOGIN_PASSWORD.test(password)) {
      console.error(
        "deploy: cần MIGRATE_DATABASE_URL đọc được và LOGIN_DB_PASSWORD chữ và số từ 24 ký tự",
      );
      process.exit(1);
    }
    process.stdout.write(url);
    process.exit(0);
  }
  const appEnv = process.argv[2];
  if (!ENVS.includes(appEnv)) {
    console.log("deploy: ENV phải là staging hay production");
    process.exit(2);
  }
  process.exit(await lenBan(appEnv));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
