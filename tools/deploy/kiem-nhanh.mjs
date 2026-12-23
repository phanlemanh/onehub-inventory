// Quick read-only check of a running deploy (row moi-truong-thu-va-ban-that, AC-1..AC-4), and the helpers that
// len-ban.mjs and lui-ban.mjs share. The check reads GET /api/v1/health — exactly the four keys ok, commit, env, vai;
// ok true, the expected commit, the expected environment, vai "dat" — and asks for /proto/x, which must be 404 (the dev
// switch is off). Nothing is written, no value of a variable is ever printed.
//
//   node tools/deploy/kiem-nhanh.mjs <staging|production>      (make smoke ENV=…)
//   APP_URL — the public address of ENV; production falls back to https://inventory.onehub.center.
//   VERCEL_AUTOMATION_BYPASS_SECRET — optional, sent as x-vercel-protection-bypass when the deploy is protected.
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const ENVS = ["staging", "production"];
export const PRODUCTION_URL = "https://inventory.onehub.center";
export const HEALTH_KEYS = ["ok", "commit", "env", "vai"];

/** Names whose values must never reach a printed line; child output is scrubbed of them too. */
export const SECRET_NAMES = [
  "VERCEL_TOKEN",
  "VERCEL_ORG_ID",
  "VERCEL_PROJECT_ID",
  "MIGRATE_DATABASE_URL",
  "LOGIN_DATABASE_URL",
  "VERCEL_AUTOMATION_BYPASS_SECRET",
  // Row dat-khoa-mot-lenh: the login role's password and the two keys pushed to Vercel.
  "LOGIN_DB_PASSWORD",
  "AUTH_SECRET",
  "RESEND_API_KEY",
  // Row 15 (decision 0064): the Supabase «Secret key» of the photo store.
  "PHOTO_STORE_KEY",
  // Row NT-K (decision 0084): the key of the import's column guess.
  "ANTHROPIC_API_KEY",
  // Row DT-11 (decision 0091): the key of VNRE's project list.
  "VNRE_API_KEY",
  // Row ZL-1 (decision 0093): the key of the Zalo service.
  "MESSAGING_SERVICE_KEY",
];

/** Supabase prints its secret API keys with this prefix; a publishable key starts with sb_publishable_. */
export const PHOTO_STORE_KEY_PREFIX = "sb_secret_";

/**
 * Row 15 (decision 0064): staging and production keep photo bytes in the Supabase project's private store, reached
 * with a «Secret key». The reason a value of PHOTO_STORE_KEY is missing or wrong, or null; the reason never quotes the
 * value. The one rule for that key: make dat-khoa checks it before setting the key, the cau-hinh step of make deploy
 * before anything moves, make don-anh before it purges.
 */
export function photoStoreKeyProblem(value) {
  const v = String(value ?? "").trim();
  if (!v) return "thiếu biến PHOTO_STORE_KEY — bản thử và bản thật giữ ảnh ở kho tệp Supabase";
  if (v.startsWith(PHOTO_STORE_KEY_PREFIX)) return null;
  if (v.startsWith("sb_publishable_")) {
    return `PHOTO_STORE_KEY là khoá Publishable, cần một «Secret key» (bắt đầu bằng ${PHOTO_STORE_KEY_PREFIX})`;
  }
  return `PHOTO_STORE_KEY không bắt đầu bằng ${PHOTO_STORE_KEY_PREFIX} — cần một «Secret key» ở trang API Keys của dự án Supabase`;
}

/** The reason SUPABASE_URL is not the project's https address, or null. The address is not a secret. */
export function supabaseUrlProblem(value) {
  let u;
  try {
    u = new URL(String(value ?? "").trim());
  } catch {
    u = null;
  }
  return u && u.protocol === "https:" && u.hostname
    ? null
    : "SUPABASE_URL phải là địa chỉ https://<mã dự án>.supabase.co";
}

/** Replaces every secret value found in `text` with ***. */
export function redact(text, env = process.env) {
  let out = String(text ?? "");
  for (const name of SECRET_NAMES) {
    const value = env[name];
    if (value && value.length >= 4) out = out.split(value).join("***");
  }
  return out;
}

export function git(args, cwd) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args[0]} lỗi`);
  return r.stdout.trim();
}

function joinUrl(base, path) {
  return `${String(base).replace(/\/+$/, "")}${path}`;
}

function headers(env) {
  const bypass = env["VERCEL_AUTOMATION_BYPASS_SECRET"];
  return bypass ? { "x-vercel-protection-bypass": bypass } : {};
}

/** The health body of `base`, or { error } when it does not answer or is not JSON. */
export async function readHealth(base, env = process.env) {
  try {
    const res = await fetch(joinUrl(base, "/api/v1/health"), {
      headers: headers(env),
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    try {
      return { body: await res.json(), status: res.status };
    } catch {
      return { error: `sức khoẻ trả ${res.status}, không phải JSON` };
    }
  } catch {
    return { error: "sức khoẻ không trả lời" };
  }
}

/**
 * Checks the deploy at `base`. `commit` is the expected full commit (omit to accept any). Returns { ok, reason, commit },
 * and the body as `health` once it has the four keys, so a caller can tell which release answered a red.
 */
export async function kiemNhanh(base, { env: appEnv, commit }, env = process.env) {
  const health = await readHealth(base, env);
  if (health.error) return { ok: false, reason: health.error };
  const body = health.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, reason: "sức khoẻ không phải một đối tượng" };
  }
  const keys = Object.keys(body).sort();
  const extra = keys.filter((k) => !HEALTH_KEYS.includes(k));
  if (extra.length) return { ok: false, reason: `sức khoẻ có khoá lạ: ${extra.join(", ")}` };
  const missing = HEALTH_KEYS.filter((k) => !keys.includes(k));
  if (missing.length) return { ok: false, reason: `sức khoẻ thiếu khoá: ${missing.join(", ")}` };
  const red = (reason) => ({ ok: false, reason, health: body });
  if (body.ok !== true) return red(`sức khoẻ ok khác true (vai: ${body.vai})`);
  if (commit && body.commit !== commit) {
    return red(`chạy commit ${short(body.commit)}, cần ${short(commit)}`);
  }
  if (body.env !== appEnv) return red(`env là ${body.env}, cần ${appEnv}`);
  if (body.vai !== "dat") return red(`vai nối chưa đạt: ${body.vai}`);
  try {
    const res = await fetch(joinUrl(base, "/proto/x"), {
      headers: headers(env),
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status !== 404) return red(`/proto/x trả ${res.status}, cần 404`);
  } catch {
    return red("/proto/x không trả lời");
  }
  return { ok: true, commit: body.commit, health: body };
}

export function short(commit) {
  return String(commit ?? "").slice(0, 7);
}

/** Runs the vercel CLI. The token travels in the environment (VERCEL_TOKEN), never on the command line. */
export function vercel(args, { cwd, env = process.env } = {}) {
  const r = spawnSync("vercel", args, { cwd, env, encoding: "utf8" });
  const output = redact(`${r.stdout ?? ""}${r.stderr ?? ""}`, env).trim();
  if (output) process.stderr.write(`${output}\n`);
  return { status: r.status ?? 1, stdout: r.stdout ?? "", error: r.error };
}

function commitOf(d) {
  return d?.meta?.onehub_commit ?? d?.meta?.githubCommitSha ?? undefined;
}

/**
 * READY production deployments from `vercel list --json` (vercel@65.9.0 prints `{ contextName, deployments: [{ id, url,
 * state, target, createdAt, meta, … }], pagination }`), newest first for display only; null when the list cannot be
 * read. Nothing here chooses a deployment: the list is shown to the operator, or searched by an exact id.
 */
export function productionDeployments({ cwd, env = process.env } = {}) {
  const r = spawnSync(
    "vercel",
    ["list", "--environment", "production", "--status", "READY", "--json", "--yes"],
    { cwd, env, encoding: "utf8" },
  );
  if (r.status !== 0) {
    const output = redact(r.stderr ?? "", env).trim();
    if (output) process.stderr.write(`${output}\n`);
    return null;
  }
  let parsed;
  try {
    parsed = JSON.parse(r.stdout);
  } catch {
    return null;
  }
  const list = Array.isArray(parsed) ? parsed : (parsed?.deployments ?? []);
  return list
    .filter((d) => d && (d.id ?? d.uid) && (d.state ?? d.readyState ?? "READY") === "READY")
    .sort((a, b) => (b.createdAt ?? b.created ?? 0) - (a.createdAt ?? a.created ?? 0))
    .map((d) => ({
      id: d.id ?? d.uid,
      url: d.url,
      commit: commitOf(d),
      createdAt: d.createdAt ?? d.created,
    }));
}

/** A deployment url without scheme or trailing slash: `vercel deploy` prints `https://host`, the CLI reads hosts. */
export function bare(url) {
  return String(url ?? "")
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
}

/**
 * The deployment a domain (alias) or deployment url points to, read by `vercel inspect <host> --json`, or null when it
 * cannot be read (the domain was never attached, the token is wrong, the CLI is missing). vercel@65.9.0 resolves the
 * host with GET /v13/deployments/<host> — its help: «Get information about the deployment an alias points to» — and
 * prints `{ id, name, url, target, readyState, createdAt, … }` on stdout.
 */
export function deploymentAt(url, { cwd, env = process.env } = {}) {
  const r = spawnSync("vercel", ["inspect", bare(url), "--json"], { cwd, env, encoding: "utf8" });
  if (r.status !== 0) {
    const output = redact(r.stderr ?? "", env).trim();
    if (output) process.stderr.write(`${output}\n`);
    return null;
  }
  let d;
  try {
    d = JSON.parse(r.stdout);
  } catch {
    return null;
  }
  return typeof d?.id === "string" && d.id ? { id: d.id, url: d.url } : null;
}

/** One printed line per deployment of `list`, marking the one `holderId` (the domain) points to. */
export function deploymentLines(list, holderId) {
  return list.map((d) => {
    const created = d.createdAt ? new Date(d.createdAt).toISOString() : "?";
    const mark = holderId && d.id === holderId ? " · tên miền đang ở đây" : "";
    return `bản ${d.id} · ${d.url ?? "?"} · commit ${short(d.commit) || "?"} · tạo ${created}${mark}`;
  });
}

/** The line that asks the operator to name the deployment to go back to. */
export function nameTheTarget(appEnv) {
  return `chọn bản chạy tốt gần nhất trong danh sách, rồi gõ: make rollback ENV=${appEnv} BAN=<id>`;
}

async function main() {
  const appEnv = process.argv[2];
  if (!ENVS.includes(appEnv)) {
    console.log(`smoke: ENV phải là staging hay production`);
    process.exit(2);
  }
  const base = process.env["APP_URL"] || (appEnv === "production" ? PRODUCTION_URL : "");
  if (!base) {
    console.log(`smoke ${appEnv}: ĐỎ — thiếu biến APP_URL`);
    process.exit(1);
  }
  let head;
  try {
    head = git(["rev-parse", "HEAD"]);
  } catch {
    head = undefined;
  }
  const r = await kiemNhanh(base, { env: appEnv, commit: head });
  if (!r.ok) {
    console.log(`smoke ${appEnv}: ĐỎ — ${r.reason}`);
    process.exit(1);
  }
  console.log(`smoke ${appEnv}: đạt ${short(r.commit)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
