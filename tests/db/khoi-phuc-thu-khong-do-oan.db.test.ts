// The restore drill the way docs/van-hanh/khoi-phuc.md asks for it: named schemas (SAO_LUU_LUOC_DO), an owner that is no
// superuser (Supabase's `postgres`), a server that asks for the password. tests/db/sao-luu.db.test.ts backs up the whole
// database as a superuser, on an address the server trusts, and so never saw a sound backup turn the drill red:
//   - «schema "public" already exists»: a backup of named schemas creates `public`, which a new database has;
//   - «permission denied for schema app»: such an owner may not hand a function to quy_hang_identity.
// On a cluster of this file's own (rieng-cum.ts: roles belong to the whole cluster). The commands reach it by the
// container's own name: the image trusts 127.0.0.1, and there a lost password would go unnoticed.
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { tempDir } from "../support/temp-dir";
import { LOGIN_ROLE } from "./helpers";
import { startOwnCluster, type OwnCluster } from "./rieng-cum";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPTS = join(ROOT, "db/scripts");
const SEED = readFileSync(join(ROOT, "db/tests/vai-dang-nhap-mau.sql"), "utf8");
const OWNER = "chu_nhu_supabase";
/** On no command line of this file: the measure of the process list looks for its first part. */
const MARK = randomBytes(9).toString("hex");
const PASSWORD = `${MARK}@/%`;

/** The schemas the runbook tells the operator to back up. */
const SCHEMAS = readFileSync(join(ROOT, "docs/van-hanh/khoi-phuc.md"), "utf8").match(
  /`SAO_LUU_LUOC_DO` — `([^`]+)`/,
)?.[1];

describe("khôi phục thử theo đúng cách sổ vận hành dặn", () => {
  let cluster: OwnCluster;
  let host: string;
  let dir: string;
  let tables = 0;
  let rows = 0;

  async function on<T>(db: string, work: (c: pg.Client) => Promise<T>): Promise<T> {
    const c = new pg.Client({ connectionString: cluster.url(db) });
    await c.connect();
    try {
      return await work(c);
    } finally {
      await c.end();
    }
  }
  const address = (role: string, db: string) =>
    `postgresql://${role}:${encodeURIComponent(PASSWORD)}@${host}:5432/${db}`;
  const drills = () =>
    on("postgres", async (c) =>
      (
        await c.query<{ d: string }>(
          "select datname as d from pg_database where datname like 'khoi\\_phuc\\_thu\\_%' order by 1",
        )
      ).rows.map((r) => r.d),
    );

  function run(
    script: string,
    args: string[],
    extra: Record<string, string> = {},
    scripts = SCRIPTS,
  ) {
    const inside = `docker exec -i ${cluster.container}`;
    const r = spawnSync("bash", [join(scripts, script), ...args], {
      env: {
        ...process.env,
        PSQL_DICH: `${inside} psql`,
        PG_DUMP_CMD: `${inside} pg_dump`,
        PG_RESTORE_CMD: `${inside} pg_restore`,
        MIGRATE_DATABASE_URL: address(OWNER, "nguon"),
        LOGIN_DATABASE_URL: address(LOGIN_ROLE, "nguon"),
        KHOI_PHUC_ADMIN_URL: address(OWNER, "postgres"),
        KHOI_PHUC_LOGIN_URL: address(LOGIN_ROLE, "postgres"),
        KHOI_PHUC_GIU: "",
        SAO_LUU_LUOC_DO: SCHEMAS!,
        ...extra,
      },
      encoding: "utf8",
    });
    return {
      code: r.status,
      out: r.stdout,
      err: r.stderr,
      last: r.stdout.trim().split("\n").at(-1)!,
    };
  }
  /** A sound backup; the drill has to be green on it. */
  function backup(name: string, extra: Record<string, string> = {}): string {
    const file = join(dir, name);
    const b = run("sao-luu.sh", [file], extra);
    expect(b.err).toBe("");
    expect(b.code).toBe(0);
    return file;
  }

  beforeAll(async () => {
    expect(SCHEMAS).toBe("public identity app");
    dir = tempDir("khoi-phuc-thu-");
    cluster = await startOwnCluster(ROOT, "khoi-phuc-thu");
    host = execFileSync("docker", ["exec", cluster.container, "hostname"], {
      encoding: "utf8",
    }).trim();
    await on("postgres", async (c) => {
      await c.query(`create role ${OWNER} login nosuperuser createrole createdb bypassrls`);
      await c.query(`create database nguon owner ${OWNER}`);
    });
    const m = spawnSync("bash", [join(SCRIPTS, "migrate.sh"), "nguon"], {
      env: {
        ...process.env,
        PSQL: `${cluster.psqlInside} -h 127.0.0.1 -U ${OWNER}`,
      },
      encoding: "utf8",
    });
    expect(m.status, m.stderr).toBe(0);
    await on("nguon", async (c) => {
      await c.query(SEED);
      for (const role of [OWNER, LOGIN_ROLE])
        await c.query(`alter role ${role} password ${pg.escapeLiteral(PASSWORD)}`);
      const { rows: list } = await c.query<{ t: string }>(
        `select format('%I.%I', schemaname, tablename) as t from pg_tables where schemaname = any ($1)`,
        [SCHEMAS!.split(" ")],
      );
      tables = list.length;
      for (const { t } of list)
        rows += Number((await c.query<{ n: string }>(`select count(*) as n from ${t}`)).rows[0]!.n);
    });
    expect(tables).toBeGreaterThan(50);
    expect(rows).toBeGreaterThan(0);
  });
  afterAll(() => cluster?.remove());

  it("the server does ask: without the password it lets nobody in", () => {
    const r = spawnSync(
      "docker",
      [
        "exec",
        cluster.container,
        "psql",
        "-w",
        "-d",
        `postgresql://${OWNER}@${host}:5432/nguon`,
        "-c",
        "select 1",
      ],
      { encoding: "utf8" },
    );
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("no password supplied");
  });

  it.each([
    ["the schemas of the runbook", undefined],
    ["the whole database", ""],
  ])("a sound backup of %s is green, and the scratch database is gone", async (_, schemas) => {
    const r = run("khoi-phuc-thu.sh", [
      backup(
        `lanh-${schemas === "" ? "tron" : "ba"}.dump`,
        schemas === "" ? { SAO_LUU_LUOC_DO: "" } : {},
      ),
    ]);
    expect(r.err, `a sound backup is red: ${r.err}`).toBe("");
    expect(r.code).toBe(0);
    expect(r.last).toMatch(new RegExp(` · ${tables} bảng · ${rows} dòng · cach-ly đạt$`));
    expect(await drills()).toEqual([]);
  });

  it("a backup that lost a table, one with another count and one cut short are red, each by name", async () => {
    const lost = run("khoi-phuc-thu.sh", [
      backup("thieu.dump", { PG_DUMP_ARGS: "-T public.agreements" }),
    ]);
    expect(lost.code, "a backup that lost a table is green").toBe(1);
    expect(lost.out.split("\n")).toContain("thieu bang: public.agreements");

    const other = backup("lech.dump");
    const counts = readFileSync(`${other}.dem`, "utf8");
    expect(counts).toMatch(/^public\.agreements\t\d+$/m);
    writeFileSync(
      `${other}.dem`,
      counts.replace(
        /^(public\.agreements\t)(\d+)$/m,
        (_, t: string, n: string) => `${t}${Number(n) + 1}`,
      ),
    );
    const differs = run("khoi-phuc-thu.sh", [other]);
    expect(differs.code).toBe(1);
    expect(differs.out).toMatch(/^lech dong: public\.agreements \(goc \d+ · khoi phuc \d+\)$/m);

    const cut = backup("cut.dump");
    const whole = readFileSync(cut);
    writeFileSync(cut, whole.subarray(0, Math.floor(whole.length / 2)));
    const short = run("khoi-phuc-thu.sh", [cut]);
    expect(short.code).not.toBe(0);
    for (const r of [lost, differs, short]) expect(r.out).not.toMatch(/cach-ly đạt$/m);
    expect(await drills()).toEqual([]);
  });

  it("the right lent for the restore is taken back: owners and privileges are the source's", async () => {
    const r = run("khoi-phuc-thu.sh", ["--giu", backup("giu.dump")]);
    expect(r.err, `a sound backup is red: ${r.err}`).toBe("");
    expect(r.code).toBe(0);
    const [kept] = await drills();
    expect(kept).toBeDefined();
    const state = (db: string) =>
      on(db, async (c) =>
        (
          await c.query<{ line: string }>(
            `with acl as (
               select 'fn ' || p.oid::regprocedure as thing, p.proowner as owner, p.proacl as acl
                 from pg_proc p where p.pronamespace = any ($1::regnamespace[])
               union all
               select 'rel ' || c.oid::regclass, c.relowner, c.relacl from pg_class c
                where c.relnamespace = any ($1::regnamespace[]) and c.relkind in ('r', 'p', 'v', 'm', 'S')
               union all
               select 'schema ' || nspname, nspowner, nspacl from pg_namespace where oid = any ($1::regnamespace[])
               union all
               select 'default ' || defaclobjtype::text || defaclnamespace, defaclrole, defaclacl from pg_default_acl)
             select thing || ' ' || owner::regrole || ' ' ||
                    coalesce((select string_agg(x::text, ',' order by x::text) from unnest(acl) x), '') as line
             from acl order by 1`,
            [SCHEMAS!.split(" ")],
          )
        ).rows.map((x) => x.line),
      );
    try {
      const source = await state("nguon");
      expect(source.length).toBeGreaterThan(tables);
      expect(await state(kept!), "rights differ from the source's").toEqual(source);
    } finally {
      await on("postgres", (c) => c.query(`drop database ${kept} with (force)`));
    }
  });

  it("a `public` that holds something is not dropped", async () => {
    const file = backup("public-co-do.dump");
    await on("template1", (c) => c.query("create table public.cua_nguoi_khac (id int)"));
    try {
      const r = run("khoi-phuc-thu.sh", [file]);
      expect(r.code, "what stood in `public` was dropped").toBe(1);
      expect(r.err).toContain("khoi-phuc: không bỏ được lược đồ public trống của cơ sở nháp");
      expect(r.err).toContain("cua_nguoi_khac");
      expect(await drills()).toEqual([]);
    } finally {
      await on("template1", (c) => c.query("drop table public.cua_nguoi_khac"));
    }
  });

  describe("danh sách tiến trình", () => {
    /** Runs the three commands with a `docker` that first writes down every process of the machine, then does its work. */
    function sightings(scripts: string, name: string) {
      const bin = tempDir("kin-docker-");
      const log = join(bin, "tien-trinh.txt");
      const real = execFileSync("bash", ["-c", "command -v docker"], {
        encoding: "utf8",
      }).trim();
      writeFileSync(
        join(bin, "docker"),
        `#!/bin/bash\n{ echo "GOI docker $*"; ps axww -o command=; } >> '${log}'\nexec '${real}' "$@"\n`,
      );
      chmodSync(join(bin, "docker"), 0o755);
      const PATH = `${bin}:${process.env["PATH"]}`;
      const file = join(dir, `${name}.dump`);
      const codes = [
        run("sao-luu.sh", [file], { PATH }, scripts).code,
        run("khoi-phuc-thu.sh", [file], { PATH }, scripts).code,
        run("cach-ly-dich.sh", [], { PATH }, scripts).code,
      ];
      const lines = readFileSync(log, "utf8").split("\n");
      return {
        codes,
        calls: lines.filter((l) => l.startsWith("GOI docker ")).length,
        processes: lines.length,
        seen: lines.filter((l) => l.includes(MARK)).length,
      };
    }

    it("the password is in no line of it while the three commands run", () => {
      const r = sightings(SCRIPTS, "kin");
      expect(r.codes).toEqual([0, 0, 0]);
      expect(r.calls).toBeGreaterThan(15);
      expect(r.processes).toBeGreaterThan(r.calls * 10);
      expect(r.seen, "the password is in the process list").toBe(0);
    });

    it("break: commands that hand over the whole address are seen", () => {
      const copy = join(tempDir("kin-pha-"), "db/scripts");
      mkdirSync(copy, { recursive: true });
      for (const f of ["sao-luu.sh", "khoi-phuc-thu.sh", "cach-ly-dich.sh", "dia-chi-kin.sh"])
        cpSync(join(SCRIPTS, f), join(copy, f));
      const helper = join(copy, "dia-chi-kin.sh");
      const text = readFileSync(helper, "utf8");
      const whole = text.replace(
        /kin_tach "\$1" \|\| exit 2\n/,
        'kin_tach "$1" || exit 2\n  KIN_DIA_CHI="$1"\n',
      );
      expect(whole).not.toBe(text);
      writeFileSync(helper, whole);
      const r = sightings(copy, "lo");
      expect(r.codes).toEqual([0, 0, 0]);
      expect(r.seen).toBeGreaterThan(15);
    });
  });
});
