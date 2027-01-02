// Row cach-ly-khong-do-oan (_acceptance/cach-ly-khong-do-oan/evals.yaml E4 to E7), on this lane's Postgres. The isolation
// runner applies the migrations to two databases only and clones the rest from one template:
//   E4 applies each migration twice — counted, never timed;
//   E5 template differs — every kind of difference is named, and a run with one stops before the first break database;
//   E6 database level — settings and grants a clone does not carry, and a cluster role a break file left changed;
//   E7 a migration that fails — no template, and no quiet way back to applying the migrations to each database.
// A broken runner is a copy with exactly one replacement. Waits are on what the run prints or makes, never on a clock.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { laneVar } from "../support/lane";
import { tempDir } from "../support/temp-dir";
import { startOwnCluster, type OwnCluster } from "./rieng-cum";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPTS = join(ROOT, "db/scripts");
const TESTS = join(ROOT, "db/tests");
const MIGRATIONS = join(ROOT, "db/migrations");
const RUNNER = join(SCRIPTS, "cach-ly.sh");
const RUNNER_TEXT = readFileSync(RUNNER, "utf8");
/** A runner of before this row: it applies every migration to every break database. */
const RUNNER_BEFORE = join(ROOT, "tests/fixtures/cach-ly-83d1764.sh");
const FILES = readdirSync(MIGRATIONS).filter((f) => /^\d{3}_.*\.sql$/.test(f));
/** One whole run in a case, or up to three side by side. */
const CASE_TIMEOUT = 480_000;
/** A run that never reaches what a case waits for ends the case with its output, not with a bare timeout. */
const RUN_DEADLINE = 280_000;
/** The first line a break database prints: the run went past every guard. */
const REACHED_BREAK = "  [pha-thu ";

interface Pg {
  adminUrl: string;
  owner: string;
  login: string;
}
const container = `docker exec -i onehub-inventory-db-${laneVar("DB_LANE")} psql`;
const LANE_PG: Pg = {
  adminUrl:
    process.env["TEST_ADMIN_URL"] ??
    `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/postgres`,
  owner: process.env["PSQL"] || `${container} -U postgres`,
  login: process.env["PSQL_LOGIN"] || `${container} -U quy_hang_login`,
};
const clusterPg = (c: OwnCluster): Pg => ({
  adminUrl: c.url("postgres"),
  owner: `${c.psqlInside} -U postgres`,
  login: `${c.psqlInside} -U quy_hang_login`,
});

async function query<T extends pg.QueryResultRow>(
  at: Pg,
  db: string,
  sql: string,
  args: unknown[] = [],
): Promise<T[]> {
  const url = new URL(at.adminUrl);
  url.pathname = `/${db}`;
  const c = new pg.Client({ connectionString: url.toString() });
  await c.connect();
  try {
    return (await c.query<T>(sql, args)).rows;
  } finally {
    await c.end();
  }
}

/** The mark of this process; every tag is the mark and one letter, so no other run's database is ever taken. */
const MARK = `m${process.pid}`;
const ownNames = async (tag = ""): Promise<string[]> =>
  (await query<{ datname: string }>(LANE_PG, "postgres", "select datname from pg_database"))
    .map((r) => r.datname)
    .filter((n) =>
      tag
        ? n.startsWith(`cach_ly_${tag}_`)
        : /^[a-z]$/.test(n.charAt(8 + MARK.length)) && n.startsWith(`cach_ly_${MARK}`),
    );

// The migrations make the shared roles when the cluster has none: on a new Postgres two runs at once would both try, and
// one dies of a duplicate key. One database with the migrations, made first, leaves the roles there for every run below.
// Two processes of this file may start together too (one per eval): the lock lets one make the roles at a time.
beforeAll(async () => {
  const db = `cach_ly_${MARK}v_vai`;
  const lock = new pg.Client({ connectionString: LANE_PG.adminUrl });
  await lock.connect();
  try {
    await lock.query("select pg_advisory_lock(hashtext('cach-ly-ban-mau: shared roles'))");
    await query(LANE_PG, "postgres", `create database ${db}`);
    migrate(LANE_PG, db);
    await query(LANE_PG, "postgres", `drop database ${db} with (force)`);
  } finally {
    await lock.end();
  }
});

afterAll(async () => {
  for (const db of await ownNames())
    await query(LANE_PG, "postgres", `drop database if exists ${db} with (force)`);
});

interface RunResult {
  code: number | null;
  out: string;
  /** The names in the `create database` statements the run sent, in order. */
  creates: string[];
  /** How many times one migration file was sent to a database. */
  applies: number;
}
interface RunOptions {
  runner?: string;
  tests?: string;
  migrations?: string;
  at?: Pg;
  /** Stops the run (SIGTERM) the first time this is true. */
  stopWhen?: (so: { out: string; applies: number }) => boolean | Promise<boolean>;
}

/** Runs one runner to its end or until `stopWhen`; every psql call goes through a wrapper that writes its arguments down. */
async function runRunner(tag: string, opts: RunOptions = {}): Promise<RunResult> {
  const at = opts.at ?? LANE_PG;
  const dir = tempDir("cach-ly-ban-mau-");
  const log = join(dir, "psql.log");
  writeFileSync(log, "");
  writeFileSync(
    join(dir, "psql"),
    `#!/usr/bin/env bash\ndong=$(printf '%s\\x1f' "$@")\nprintf '%s\\x1e' "$dong" >>"${log}"\nexec ${at.owner} "$@"\n`,
  );
  const calls = () =>
    readFileSync(log, "utf8")
      .split("\x1e")
      .map((c) => c.split("\x1f"));
  const applies = () => calls().filter((c) => c.join(" ").includes("-1 -f -")).length;

  const child = spawn("bash", [opts.runner ?? RUNNER], {
    env: {
      ...process.env,
      PSQL: `bash ${join(dir, "psql")}`,
      PSQL_LOGIN: at.login,
      TESTS_DIR: opts.tests ?? TESTS,
      MIGRATIONS_DIR: opts.migrations ?? MIGRATIONS,
      CACH_LY_NHAN: tag,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let out = "";
  child.stdout.on("data", (d) => (out += d));
  child.stderr.on("data", (d) => (out += d));
  let ended = false;
  const done = new Promise<number | null>((resolve) =>
    child.on("close", (code) => {
      ended = true;
      resolve(code);
    }),
  );
  const deadline = Date.now() + RUN_DEADLINE;
  while (!ended) {
    if (Date.now() > deadline || (await opts.stopWhen?.({ out, applies: applies() }))) {
      child.kill("SIGTERM");
      break;
    }
    await Promise.race([done, new Promise((r) => setTimeout(r, 100))]);
  }
  const code = await done;
  const creates = calls().flatMap((c) =>
    c.flatMap((a) => /^create database (\S+)/.exec(a)?.[1] ?? []),
  );
  return { code, out, creates, applies: applies() };
}

const faults = (r: RunResult) => r.out.split("\n").filter((l) => l.startsWith("HỎNG "));

/** A folder with the runner's scripts, `text` in the place of cach-ly.sh; returns the runner's path. */
function runnerWith(text: string): string {
  const dir = join(tempDir("cach-ly-bo-chay-"), "scripts");
  cpSync(SCRIPTS, dir, { recursive: true });
  writeFileSync(join(dir, "cach-ly.sh"), text);
  return join(dir, "cach-ly.sh");
}
/** The runner's text with exactly one replacement. */
function replaced(text: string, find: string, by: string): string {
  if (text.split(find).length !== 2) throw new Error(`không thấy đúng một chỗ: ${find}`);
  return text.replace(find, () => by);
}
const brokenRunner = (find: string, by: string) => runnerWith(replaced(RUNNER_TEXT, find, by));

function migrationsWith(name: string, sql: string): string {
  const dir = join(tempDir("cach-ly-migrations-"), "migrations");
  cpSync(MIGRATIONS, dir, { recursive: true });
  writeFileSync(join(dir, name), sql);
  return dir;
}

describe("applies each migration twice (E4)", () => {
  const wanted = 2 * FILES.length;
  const applyFault = (r: RunResult) =>
    r.applies === wanted ? [] : [`áp migration ${r.applies} lần, cần ${wanted}`];

  it(
    "2 × N for the runner, and still 2 × N with one more break file",
    async () => {
      expect(FILES.length).toBeGreaterThan(60);
      const tests = join(tempDir("cach-ly-them-pha-"), "tests");
      cpSync(TESTS, tests, { recursive: true });
      cpSync(
        join(tests, "pha-thu/bang-moi-luat-mo.sql"),
        join(tests, "pha-thu/bang-moi-luat-mo-hai.sql"),
      );
      const oneMore = brokenRunner(
        "bang-moi-luat-mo) printf '%s\\n' bang-moi-luat-mo ;;",
        "bang-moi-luat-mo) printf '%s\\n' bang-moi-luat-mo bang-moi-luat-mo-hai ;;",
      );
      const [now, more] = await Promise.all([
        runRunner(`${MARK}a`),
        runRunner(`${MARK}b`, { runner: oneMore, tests }),
      ]);
      expect([now.code, more.code], [...faults(now), ...faults(more)].join("\n")).toEqual([0, 0]);
      expect(more.creates).toHaveLength(now.creates.length + 1);
      expect(more.out).toContain("  [pha-thu bang-moi-luat-mo-hai] HỎNG ");
      expect([...applyFault(now), ...applyFault(more)]).toEqual([]);
    },
    CASE_TIMEOUT,
  );

  it(
    "red direction: a runner of before this row goes past 2 × N",
    async () => {
      const old = await runRunner(`${MARK}c`, {
        runner: runnerWith(readFileSync(RUNNER_BEFORE, "utf8")),
        stopWhen: ({ applies }) => applies > wanted,
      });
      expect(applyFault(old)).toEqual([expect.stringMatching(/^áp migration \d+ lần, cần \d+$/)]);
      expect(old.applies).toBeGreaterThan(wanted);
    },
    CASE_TIMEOUT,
  );
});

describe("a migration that fails (E7)", () => {
  const breakCases = /^CA_LENH=\(([\s\S]*?)^\)$/m
    .exec(RUNNER_TEXT)![1]!
    .split(/\s+/)
    .filter((c) => c.startsWith("pha-thu-"));
  const migrations = () => migrationsWith("999_hong.sql", "create tabl x;\n");
  const templateMade = (r: RunResult) => r.creates.filter((n) => n.endsWith("_mau"));

  it(
    "no template is made, every break case says why, and no database gets the migrations again",
    async () => {
      const r = await runRunner(`${MARK}d`, { migrations: migrations() });
      const red = faults(r);
      expect(r.code).toBe(1);
      expect(red.some((l) => l.startsWith("HỎNG ap-hai-lan: "))).toBe(true);
      expect(breakCases.length).toBeGreaterThan(10);
      expect(
        breakCases.filter(
          (c) =>
            !red.some((l) => l.startsWith(`HỎNG ${c}: `) && l.includes("không dựng được bản phá")),
        ),
      ).toEqual([]);
      expect(templateMade(r)).toEqual([]);
      expect(r.applies).toBeLessThanOrEqual(3 * (FILES.length + 1));
    },
    CASE_TIMEOUT,
  );

  it(
    "red direction: a runner that clones whatever the migrations did makes a template",
    async () => {
      const runner = brokenRunner(`if [ "$ket_qua" = $'ok ap-hai-lan\\n' ]; then`, "if true; then");
      const r = await runRunner(`${MARK}e`, { runner, migrations: migrations() });
      expect(templateMade(r)).toEqual([`cach_ly_${MARK}e_mau`]);
    },
    CASE_TIMEOUT,
  );
});

describe("a killed run (plan, Review Focus 4)", () => {
  it(
    "stopped when its template has just been made, it leaves no database behind",
    async () => {
      const tag = `${MARK}f`;
      const r = await runRunner(tag, {
        stopWhen: async () => (await ownNames(tag)).includes(`cach_ly_${tag}_mau`),
      });
      expect(r.creates).toContain(`cach_ly_${tag}_mau`);
      expect(r.code).toBe(143);
      expect(await ownNames(tag)).toEqual([]);
    },
    CASE_TIMEOUT,
  );
});

/** The runner's own functions, from the text of the file: LOAI_VAT, ke_vat, so_mau, cap_co_so, chup_vai. */
const GUARDS = /^LOAI_VAT=\([\s\S]*?(?=^# Stops the run before the first break)/m.exec(
  RUNNER_TEXT,
)?.[0];

interface GuardResult {
  code: number;
  lines: string[];
}
/** Calls one of them; returns its lines and exit code. Its own error output is part of a failure, never dropped. */
const guard = (at: Pg, call: string, ...args: string[]): GuardResult =>
  callGuard(GUARDS, at, call, args);
/** The same functions with one thing they compare left out, for the red direction of a case. */
const blindGuard =
  (find: string, by: string) =>
  (at: Pg, call: string, ...args: string[]): GuardResult =>
    callGuard(replaced(GUARDS ?? "", find, by), at, call, args);

function callGuard(defs: string | undefined, at: Pg, call: string, args: string[]): GuardResult {
  if (!defs) throw new Error("bộ chạy không có các hàm canh mẫu");
  const out = execFileSync(
    "bash",
    [
      "-c",
      `set -uo pipefail; source "$0"; eval "$DEFS"; ${call} "$@"; echo "ma $?"`,
      join(SCRIPTS, "psql.sh"),
      ...args,
    ],
    { env: { ...process.env, DEFS: defs, PSQL: at.owner }, encoding: "utf8" },
  );
  const lines = out.trimEnd().split("\n");
  return { code: Number(lines.pop()!.slice(3)), lines };
}
const same = { code: 0, lines: [] };

function migrate(at: Pg, db: string): void {
  execFileSync("bash", [join(SCRIPTS, "migrate.sh"), db], {
    env: { ...process.env, PSQL: at.owner },
    stdio: "pipe",
  });
}

interface Difference {
  kind: string;
  sql: string;
  names: string[];
}
const AGREEMENTS = ["bang public.agreements"];
const LAST = FILES.toSorted().at(-1)!;
/** Written before the code (AC-5): what is changed on a clone, and the names so_mau must give for it. */
const DIFFERENCES: Difference[] = [
  {
    kind: "thôi ép luật theo dòng",
    sql: "alter table public.agreements no force row level security",
    names: AGREEMENTS,
  },
  {
    kind: "tắt luật theo dòng",
    sql: "alter table public.agreements disable row level security",
    names: AGREEMENTS,
  },
  {
    kind: "đổi chủ bảng",
    sql: "alter table public.agreements owner to quy_hang_identity",
    names: AGREEMENTS,
  },
  {
    kind: "bớt quyền bảng",
    sql: "revoke update on public.agreements from quy_hang_app",
    names: AGREEMENTS,
  },
  {
    kind: "thêm quyền bảng",
    sql: "grant delete on public.agreements to quy_hang_app",
    names: AGREEMENTS,
  },
  {
    kind: "thêm quyền cột",
    sql: "grant references (name) on public.companies to quy_hang_app",
    names: ["cot public.companies.name"],
  },
  {
    kind: "thêm quyền lược đồ",
    sql: "grant create on schema app to quy_hang_app",
    names: ["luoc-do app"],
  },
  {
    kind: "đổi quyền mặc định",
    sql: "alter default privileges in schema public grant select on tables to quy_hang_app",
    names: ["quyen-mac-dinh postgres/public/r"],
  },
  {
    kind: "bớt chính sách",
    sql: "drop policy agreements_update_by_permission on public.agreements",
    names: ["chinh-sach public.agreements.agreements_update_by_permission"],
  },
  {
    kind: "đổi điều kiện chính sách",
    sql: "alter policy agreements_read on public.agreements using (true)",
    names: ["chinh-sach public.agreements.agreements_read"],
  },
  {
    kind: "chính sách từ chặn thành mở",
    sql: `do $$ declare dk text := (select pg_get_expr(polwithcheck, polrelid) from pg_policy
             where polname = 'agreements_insert_by_permission' and not polpermissive);
          begin
            drop policy agreements_insert_by_permission on public.agreements;
            execute format('create policy agreements_insert_by_permission on public.agreements as permissive for insert with check (%s)', dk);
          end $$`,
    names: ["chinh-sach public.agreements.agreements_insert_by_permission"],
  },
  {
    kind: "đổi vai của chính sách",
    sql: "alter policy agreements_read on public.agreements to quy_hang_app",
    names: ["chinh-sach public.agreements.agreements_read"],
  },
  {
    kind: "hàm thành đặc quyền",
    sql: "alter function app.allowed(text) security definer",
    names: ["ham app.allowed(text)"],
  },
  {
    kind: "đổi search_path của hàm",
    sql: "alter function app.allowed(text) set search_path = public",
    names: ["ham app.allowed(text)"],
  },
  {
    kind: "đổi thân hàm",
    // The body alone: the rest is written as migration 039 has it.
    sql: `create or replace function app.current_company_id() returns uuid language sql stable security definer
          set search_path = pg_catalog, pg_temp as 'select null::uuid'`,
    names: ["ham app.current_company_id()"],
  },
  {
    kind: "thêm quyền chạy hàm",
    sql: "grant execute on function app.allowed(text) to public",
    names: ["ham app.allowed(text)"],
  },
  {
    kind: "bỏ ràng buộc khoá ngoại",
    sql: "alter table public.agreements drop constraint agreements_company_id_fkey",
    names: ["rang-buoc public.agreements.agreements_company_id_fkey"],
  },
  {
    kind: "tắt trigger",
    sql: "alter table public.listings disable trigger listing_open_sync",
    names: ["trigger public.listings.listing_open_sync"],
  },
  {
    kind: "bỏ chỉ mục",
    sql: "drop index public.agreements_company_idx",
    names: ["chi-muc public.agreements_company_idx"],
  },
  {
    kind: "thêm cột",
    sql: "alter table public.agreements add column cot_la text",
    names: ["cot public.agreements.cot_la"],
  },
  {
    kind: "đổi mặc định của cột",
    sql: "alter table public.agreements alter column status set default 'paused'",
    names: ["cot public.agreements.status"],
  },
  {
    kind: "thêm dạng xem chạy bằng quyền chủ",
    sql: "create view public.agreements_la as select id from public.agreements",
    names: ["bang public.agreements_la", "cot public.agreements_la.id"],
  },
  {
    kind: "bỏ một dòng sổ migration",
    sql: `delete from public.schema_migrations where name = '${LAST}'`,
    names: [`so-migration ${LAST}`],
  },
  {
    kind: "đổi một ô của app.permissions mà giữ nguyên số dòng",
    sql: "update app.permissions set scope = 'own' where action = 'readCompany' and role = 'ListAgent'",
    names: ["dong-nap app.permissions"],
  },
];
/** Beyond the 24 of the contract: the kinds and properties those do not reach, and a foreign key that checks nothing. */
const MORE: Difference[] = [
  {
    kind: "thêm kiểu",
    sql: "create type public.kieu_la as enum ('a')",
    names: ["kieu public.kieu_la"],
  },
  {
    kind: "thêm phần mở rộng",
    sql: "create extension tcn schema public",
    names: ["ham public.triggered_change_notification()", "phan-mo-rong tcn"],
  },
  {
    kind: "tắt trigger đứng sau khoá ngoại",
    sql: "alter table public.agreements disable trigger all",
    names: [
      "rang-buoc public.agreements.agreements_company_id_fkey",
      "rang-buoc public.agreements.agreements_counterparty_company_id_fkey",
    ],
  },
  {
    kind: "đổi chủ của hàm",
    sql: "alter function app.allowed(text) owner to quy_hang_identity",
    names: ["ham app.allowed(text)"],
  },
  {
    kind: "đổi lệnh của chính sách",
    sql: `do $$ declare dk text := (select pg_get_expr(polqual, polrelid) from pg_policy
             where polname = 'agreements_read' and polrelid = 'public.agreements'::regclass);
          begin
            drop policy agreements_read on public.agreements;
            execute format('create policy agreements_read on public.agreements for delete using (%s)', dk);
          end $$`,
    names: ["chinh-sach public.agreements.agreements_read"],
  },
  {
    kind: "đổi tuỳ chọn của bảng",
    sql: "alter table public.agreements set (fillfactor = 90)",
    names: ["bang public.agreements"],
  },
];

describe("template differs (E5)", () => {
  const db = (name: string) => `cach_ly_${MARK}g_${name}`;

  beforeAll(async () => {
    for (const name of ["lanh", "that"]) {
      await query(LANE_PG, "postgres", `create database ${db(name)}`);
      migrate(LANE_PG, db(name));
    }
    await query(LANE_PG, "postgres", `create database ${db("mau")} template ${db("lanh")}`);
  });

  it(
    "a clone equals a database with the real migrations; each of the 24 differences is named, exactly",
    async () => {
      expect(guard(LANE_PG, "so_mau", db("mau"), db("that"))).toEqual(same);
      expect(DIFFERENCES).toHaveLength(24);
      const got: Record<string, string[]> = {};
      const wanted: Record<string, string[]> = {};
      for (const { kind, sql, names } of [...DIFFERENCES, ...MORE]) {
        await query(LANE_PG, "postgres", `create database ${db("lech")} template ${db("mau")}`);
        await query(LANE_PG, db("lech"), sql);
        const r = guard(LANE_PG, "so_mau", db("lech"), db("that"));
        got[kind] = r.code === 1 ? r.lines : [`mã ${r.code}`, ...r.lines];
        wanted[kind] = names;
        await query(LANE_PG, "postgres", `drop database ${db("lech")}`);
      }
      expect(got).toEqual(wanted);
      expect(Object.keys(got)).toHaveLength(DIFFERENCES.length + MORE.length);
    },
    CASE_TIMEOUT,
  );

  // Red direction: a comparison that does not read one property calls the database with only that change the same. A
  // change that touched a second property too would still be named, and this case would say so.
  it.each([
    ["hàm thành đặc quyền", "p.prosecdef, "],
    ["đổi thân hàm", "p.prosrc, "],
    ["đổi lệnh của chính sách", "p.polcmd, "],
    ["đổi tuỳ chọn của bảng", "(select array_agg(o order by o) from unnest(r.reloptions) o),"],
  ])("red direction: «%s» is seen by one property only", async (kind, property) => {
    const change = [...DIFFERENCES, ...MORE].find((d) => d.kind === kind)!;
    await query(LANE_PG, "postgres", `create database ${db("lech")} template ${db("mau")}`);
    await query(LANE_PG, db("lech"), change.sql);
    const [lech, that] = [db("lech"), db("that")];
    expect(guard(LANE_PG, "so_mau", lech, that)).toEqual({ code: 1, lines: change.names });
    expect(blindGuard(property, "")(LANE_PG, "so_mau", lech, that)).toEqual(same);
    await query(LANE_PG, "postgres", `drop database ${lech}`);
  });

  it("every kind of object the runner lists has at least one difference above", () => {
    const kinds = /^LOAI_VAT=\((.*)\)$/m.exec(RUNNER_TEXT)![1]!.split(" ");
    const named = new Set(
      [...DIFFERENCES, ...MORE].flatMap((d) => d.names.map((n) => n.split(" ")[0])),
    );
    expect(kinds).toHaveLength(13);
    expect(kinds.filter((k) => !named.has(k))).toEqual([]);
  });

  it("a database that cannot be read is not «the same»", () => {
    expect(guard(LANE_PG, "so_mau 2>/dev/null", db("mau"), db("khong_co"))).toEqual({
      code: 2,
      lines: [],
    });
  });

  it(
    "a run whose template or whose real build is off by one thing stops before the first break database",
    async () => {
      const off = (at: string) =>
        `pg_cmd "$${at}" "alter table public.agreements no force row level security" >/dev/null`;
      const afterClone = `fresh_db "$ban_sao" "$lanh"`;
      const template = replaced(RUNNER_TEXT, afterClone, `${afterClone}; ${off("ban_sao")}`);
      const build = replaced(
        RUNNER_TEXT,
        "rc_dang_nhap=$?",
        `rc_dang_nhap=$?; ${off("dang_nhap")}`,
      );
      const unguarded = replaced(template, `lech=$(so_mau "$ban_sao" "$dang_nhap")`, `lech=""`);
      const stopWhen = ({ out }: { out: string }) => out.includes(REACHED_BREAK);
      const runs = await Promise.all(
        [template, build, unguarded].map((text, i) =>
          runRunner(`${MARK}${"hij"[i]}`, { runner: runnerWith(text), stopWhen }),
        ),
      );
      for (const r of runs.slice(0, 2)) {
        expect(r.code, r.out).toBe(1);
        expect(faults(r)).toEqual(["HỎNG mau-khac-ban-ap: bang public.agreements"]);
        expect(r.out).not.toContain(REACHED_BREAK);
        expect(r.out).not.toContain("ca đạt, vai");
      }
      // Red direction: without the comparison the same broken template goes on to the break databases.
      expect(runs[2]!.out).toContain(REACHED_BREAK);
    },
    CASE_TIMEOUT,
  );
});

describe("database level (E6)", () => {
  const inThisDatabase = (statement: string) =>
    `do $$ begin execute format('${statement}', current_database()); end $$;\n`;
  const EXTRA: ReadonlyArray<readonly [string, string]> = [
    ["alter database %I set work_mem = ''8MB''", "cấu hình work_mem"],
    [
      "alter role quy_hang_app in database %I set work_mem = ''8MB''",
      "cấu hình work_mem của vai quy_hang_app",
    ],
    ["grant create on database %I to quy_hang_app", "quyền CREATE của quy_hang_app"],
  ];
  const stopWhen = ({ out }: { out: string }) => out.includes(REACHED_BREAK);

  it(
    "a setting or grant on the database, which a clone does not carry, stops the run and is named",
    async () => {
      const folders = EXTRA.map(([sql]) =>
        migrationsWith("999_cap_co_so.sql", inThisDatabase(sql)),
      );
      const runs = await Promise.all(
        folders.map((migrations, i) => runRunner(`${MARK}${"klm"[i]}`, { migrations, stopWhen })),
      );
      expect(runs.map(faults)).toEqual(
        EXTRA.map(([, name]) => [`HỎNG cap-co-so-du-lieu: ${name}`]),
      );
      expect(runs.map((r) => [r.code, r.out.includes(REACHED_BREAK)])).toEqual(
        EXTRA.map(() => [1, false]),
      );

      // Control and red direction: with nothing extra, or without the guard, the run reaches the break databases.
      const unguarded = brokenRunner(`[ -z "$cap" ] || dung_som cap-co-so-du-lieu "$cap"`, ":");
      const [control, red] = await Promise.all([
        runRunner(`${MARK}n`, { stopWhen }),
        runRunner(`${MARK}o`, { runner: unguarded, migrations: folders[0]!, stopWhen }),
      ]);
      expect(control.out).toContain(REACHED_BREAK);
      expect(red.out).toContain(REACHED_BREAK);
    },
    CASE_TIMEOUT,
  );

  describe("roles of the cluster, on a Postgres of its own", () => {
    let cluster: OwnCluster | undefined;
    let at: Pg;
    beforeAll(async () => {
      cluster = await startOwnCluster(ROOT, "ban-mau");
      at = clusterPg(cluster);
    });
    afterAll(() => cluster?.remove());

    // First here: it needs a cluster that has no shared role yet. This is why the file makes the roles before any case.
    it("two makers of a missing shared role: the second dies; with the roles there both pass", async () => {
      const start = (db: string) => {
        const child = spawn("bash", [join(SCRIPTS, "migrate.sh"), db], {
          env: { ...process.env, PSQL: at.owner, MIGRATIONS_DIR: MIGRATIONS },
          stdio: ["ignore", "ignore", "pipe"],
        });
        let err = "";
        let ended = false;
        child.stderr.on("data", (d) => (err += d));
        const done = new Promise<{ code: number | null; err: string }>((resolve) =>
          child.on("close", (code) => {
            ended = true;
            resolve({ code, err });
          }),
        );
        return { done, isOver: () => ended };
      };
      for (const db of ["cach_ly_vai_a", "cach_ly_vai_b", "cach_ly_vai_c"])
        await query(at, "postgres", `create database ${db}`);

      // The first maker holds its role uncommitted, so the migration does not see it and waits on the same name.
      const holder = new pg.Client({ connectionString: at.adminUrl });
      await holder.connect();
      try {
        await holder.query("begin");
        await holder.query("create role quy_hang_app nologin");
        const second = start("cach_ly_vai_a");
        const isWaiting = async () =>
          (
            await query(
              at,
              "postgres",
              "select 1 from pg_stat_activity where datname = 'cach_ly_vai_a' and wait_event_type = 'Lock'",
            )
          ).length > 0;
        while (!second.isOver() && !(await isWaiting()))
          await new Promise((r) => setTimeout(r, 50));
        expect(second.isOver(), "the migration ended before it met the role of the other").toBe(
          false,
        );
        await holder.query("commit");
        const { code, err } = await second.done;
        expect(code).not.toBe(0);
        expect(err).toContain("pg_authid_rolname_index");
      } finally {
        await holder.end();
      }

      migrate(at, "cach_ly_vai_a");
      const both = await Promise.all([start("cach_ly_vai_b").done, start("cach_ly_vai_c").done]);
      expect(
        both.map((r) => r.code),
        both.map((r) => r.err).join("\n"),
      ).toEqual([0, 0]);
    });

    it("a role anon made between the two builds is no difference, nor is a list its revoke writes out", async () => {
      await query(at, "postgres", "create database cach_ly_truoc");
      migrate(at, "cach_ly_truoc");
      await query(at, "postgres", "create role anon nologin");
      await query(at, "postgres", "create database cach_ly_sau");
      migrate(at, "cach_ly_sau");
      expect(guard(at, "so_mau", "cach_ly_truoc", "cach_ly_sau")).toEqual(same);

      // Today every table and function of the migrations has a written list already. On one that has none, the revoke
      // from anon writes the built-in default out: other words, the same privileges.
      for (const db of ["cach_ly_truoc", "cach_ly_sau"])
        await query(at, db, "create table public.bang_moi (id int)");
      await query(at, "cach_ly_sau", "revoke all on public.bang_moi from anon");
      const written = async (db: string) =>
        (
          await query<{ dong: string }>(
            at,
            db,
            `select 'bang ' || oid::regclass || ' ' || coalesce(relacl::text, '-') as dong from pg_class
               where relnamespace = 'public'::regnamespace
             union all
             select 'ham ' || oid::regprocedure || ' ' || coalesce(proacl::text, '-') from pg_proc
               where pronamespace in ('app'::regnamespace, 'identity'::regnamespace) order by 1`,
          )
        ).map((r) => r.dong);
      expect(
        await written("cach_ly_sau"),
        "hai bên viết quyền y như nhau: phép thử không phân biệt",
      ).not.toEqual(await written("cach_ly_truoc"));
      expect(guard(at, "so_mau", "cach_ly_truoc", "cach_ly_sau")).toEqual(same);
      // Red direction: a comparison of the lists as written names the table, a false red.
      const asWritten = blindGuard(
        `coalesce(relacl, acldefault((case relkind when 'S' then 's' else 'r' end)::"char", relowner))`,
        "relacl",
      );
      expect(asWritten(at, "so_mau", "cach_ly_truoc", "cach_ly_sau")).toEqual({
        code: 1,
        lines: ["bang public.bang_moi"],
      });
    });

    it("a member another test gives a role is no change of that role; its own attribute is", async () => {
      const before = guard(at, "chup_vai");
      expect(before.code).toBe(0);
      expect(before.lines.map((l) => l.split("\t")[0])).toContain("quy_hang_app");
      await query(at, "postgres", "create role vai_tam nologin");
      await query(at, "postgres", "grant quy_hang_app to vai_tam");
      expect(guard(at, "chup_vai")).toEqual(before);
      await query(at, "postgres", "alter role quy_hang_app bypassrls");
      expect(guard(at, "chup_vai")).not.toEqual(before);
      await query(at, "postgres", "alter role quy_hang_app nobypassrls");
      expect(guard(at, "chup_vai")).toEqual(before);
    });

    describe("a break file that leaves a role changed", () => {
      const roleLines = (r: RunResult) => faults(r).filter((l) => l.startsWith("HỎNG vai-cum-doi"));
      /** The break files, one of them leaving quy_hang_app past row security. */
      const testsThatChange = (): string => {
        const tests = join(tempDir("cach-ly-doi-vai-"), "tests");
        cpSync(TESTS, tests, { recursive: true });
        const file = join(tests, "pha-thu/bang-moi-luat-mo.sql");
        writeFileSync(file, `${readFileSync(file, "utf8")}\nalter role quy_hang_app bypassrls;\n`);
        return tests;
      };
      /** One run on them; the role is as it was before anything is expected, so a red case spoils no other. */
      const changedRun = async (tag: string, runner?: string): Promise<RunResult> => {
        try {
          return await runRunner(tag, {
            at,
            tests: testsThatChange(),
            ...(runner ? { runner } : {}),
          });
        } finally {
          await query(at, "postgres", "alter role quy_hang_app nobypassrls");
        }
      };

      it(
        "the break files as they are leave every role as it was",
        async () => {
          const clean = await runRunner(`${MARK}p`, { at });
          expect([clean.code, roleLines(clean)], faults(clean).join("\n")).toEqual([0, []]);
        },
        CASE_TIMEOUT,
      );

      it(
        "the role is named",
        async () => {
          const changed = await changedRun(`${MARK}q`);
          expect(changed.code).toBe(1);
          expect(roleLines(changed)).toEqual(["HỎNG vai-cum-doi: quy_hang_app"]);
        },
        CASE_TIMEOUT,
      );

      it(
        "red direction: without the second look nothing says so",
        async () => {
          const blind = brokenRunner(
            `vai_sau=$(chup_vai) || vai_sau=$'(không đọc được)\\t'`,
            `vai_sau="$vai_truoc"`,
          );
          const red = await changedRun(`${MARK}r`, blind);
          expect(red.out).toContain("  [pha-thu bang-moi-luat-mo] ");
          expect(roleLines(red)).toEqual([]);
        },
        CASE_TIMEOUT,
      );
    });
  });
});
