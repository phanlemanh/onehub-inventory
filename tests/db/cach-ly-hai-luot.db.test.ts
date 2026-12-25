// Row migrate-doc-so-duoi-tai (_acceptance/migrate-doc-so-duoi-tai/evals.yaml E1–E4): two runs of the isolation
// runner on one lane no longer drop each other's scratch databases.
//   E1 hai-luot-khong-nhan      two untagged runs at the same time both pass
//   E2 ten-co-so-nhap           the scratch database names: own label per run, a name over 63 characters refused
//   E3 don-khi-bi-ngat          a run stopped by SIGTERM leaves no scratch database and no session behind
//   E4 tu-choi-co-so-dang-dung  a scratch database another session uses is refused, not cut
// Row cach-ly-don-nhan-dai (_acceptance/cach-ly-don-nhan-dai/evals.yaml E1–E4): the file drops every scratch database
// it made and none it did not — long tags carry this process's mark, and isOwn decides what is ours.
// Every case collects its faults as words; HUONG=do (set by _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh, with
// CACH_LY_SH pointing at the base commit's runner) asserts the pinned fault instead, so the red direction is measured
// by the same code. Waits are on events (pg_database, pg_stat_activity, the run exiting), each with a deadline.
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, describe, expect, it } from "vitest";

import { laneVar } from "../support/lane";
import { tempDir } from "../support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const RUNNER = process.env["CACH_LY_SH"] ?? join(ROOT, "db/scripts/cach-ly.sh");
const RED = process.env["HUONG"] === "do";
// No default lane (luat-cham-va-bai-do-hong, class C5): a run without DB_LANE or DB_PORT stops here, not on another lane.
const LANE = laneVar("DB_LANE");
const ADMIN_URL =
  process.env["TEST_ADMIN_URL"] ??
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/postgres`;
/** A whole run takes about a minute alone, two at once on a loaded machine several. */
const RUN_DEADLINE = 480_000;
const CASE_TIMEOUT = 900_000;
/** The mark of this process: every tag of this file starts with it, so its databases are told apart from another's. */
const OWN = `t${process.pid}`;
/** Pids of the untagged runs this file started: their scratch databases are named cach_ly_p<pid>_*. */
const untagged: number[] = [];

async function admin<T>(fn: (c: pg.Client) => Promise<T>, url = ADMIN_URL): Promise<T> {
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

const exists = (db: string) =>
  admin(
    async (c) =>
      (await c.query("select 1 from pg_database where datname = $1", [db])).rowCount === 1,
  );
/** A LIKE pattern for names that start with `prefix`: `_`, `%` and `\` in the prefix match only themselves. */
const likePrefix = (prefix: string): string => `${prefix.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
const namesLike = (prefix: string) =>
  admin(async (c) =>
    (
      await c.query("select datname from pg_database where datname like $1 escape '\\'", [
        likePrefix(prefix),
      ])
    ).rows.map((r) => r.datname as string),
  );
const sessionsLike = (prefix: string) =>
  admin(async (c) =>
    Number(
      (
        await c.query("select count(*) from pg_stat_activity where datname like $1 escape '\\'", [
          likePrefix(prefix),
        ])
      ).rows[0].count,
    ),
  );
const oidOf = (db: string) =>
  admin(
    async (c) =>
      (await c.query("select oid from pg_database where datname = $1", [db])).rows[0]?.oid as
        number | undefined,
  );
const dropForce = (db: string) =>
  admin((c) => c.query(`drop database if exists ${db} with (force)`));

/**
 * Whether a database name is one this file made: it starts with `cach_ly_` + the mark and the next character is not a
 * digit (t123 must not take t1234's names), or it starts with `cach_ly_p<pid>_` of an untagged run this file started.
 * Plain string comparison: in LIKE, `_` matches any character.
 */
function isOwn(name: string, mark: string, pids: readonly number[]): boolean {
  const own = `cach_ly_${mark}`;
  if (name.startsWith(own) && !/[0-9]/.test(name.charAt(own.length))) return true;
  return pids.some((pid) => name.startsWith(`cach_ly_p${pid}_`));
}

/** The names among `names` that start with `prefix` and that this file made: exactly what dropOwn drops. */
function ownNames(
  names: readonly string[],
  prefix: string,
  mark: string,
  pids: readonly number[],
): string[] {
  return names.filter((n) => n.startsWith(prefix) && isOwn(n, mark, pids));
}

/** Drops the scratch databases of this file that start with `prefix`; never one another run made. */
async function dropOwn(prefix = "cach_ly_"): Promise<void> {
  for (const db of ownNames(await namesLike("cach_ly_"), prefix, OWN, untagged))
    await dropForce(db);
}

/** Polls `ok` every 100 ms until it is true or the deadline passes; returns whether it became true. */
async function waitFor(ok: () => Promise<boolean>, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await ok()) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

interface Run {
  child: ChildProcess;
  pid: number;
  out: () => string;
  done: Promise<number | null>;
}

/** Starts one runner, its stdout and stderr gathered in one text. */
function run(env: Record<string, string> = {}, runner = RUNNER): Run {
  const child = spawn("bash", [runner], {
    env: { ...process.env, DB_LANE: LANE, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (env["CACH_LY_NHAN"] === undefined) untagged.push(child.pid!);
  let text = "";
  child.stdout!.on("data", (d) => (text += d));
  child.stderr!.on("data", (d) => (text += d));
  const done = new Promise<number | null>((resolve) => child.on("close", (code) => resolve(code)));
  return { child, pid: child.pid!, out: () => text, done };
}

/** The exit code, or null when the run did not end before the deadline (then it is stopped). */
async function finish(r: Run, ms = RUN_DEADLINE): Promise<number | null> {
  const timer = new Promise<"het-gio">((resolve) => setTimeout(() => resolve("het-gio"), ms));
  const code = await Promise.race([r.done, timer]);
  if (code === "het-gio") {
    r.child.kill("SIGTERM");
    await r.done;
    return null;
  }
  return code;
}

async function stop(r: Run): Promise<void> {
  // A run that already ended (the base runner finishing before a session was caught) has nothing to stop.
  if (r.child.exitCode === null && r.child.signalCode === null) {
    try {
      process.kill(r.pid, "SIGTERM");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ESRCH") throw e;
    }
  }
  await finish(r, 120_000);
}

function expectFaults(faults: string[], pinned: string): void {
  if (RED) expect(faults, "chiều đỏ phải gặp đúng lỗi đã ghim").toContain(pinned);
  else expect(faults).toEqual([]);
}

/** The failing lines of a run, for the message of an assertion on it: a red run then says why. */
const hongLines = (out: string): string =>
  out
    .split("\n")
    .filter((l) => l.startsWith("HỎNG "))
    .join("\n");

afterAll(async () => {
  await dropOwn();
});

describe("hai-luot-khong-nhan (E1)", () => {
  /** Faults of one finished green run. */
  function runFaults(name: string, code: number | null, out: string): string[] {
    const f: string[] = [];
    if (code !== 0) f.push(`hai-luot-khong-nhan: lượt ${name} thoát ${code}`);
    if (!(out.trimEnd().split("\n").at(-1) ?? "").startsWith("cach-ly: "))
      f.push(`hai-luot-khong-nhan: dòng cuối của lượt ${name} không bắt đầu 'cach-ly: '`);
    const ok = out.split("\n").filter((l) => l.trim() === "ok ap-hai-lan").length;
    if (ok !== 1) f.push(`hai-luot-khong-nhan: lượt ${name} in 'ok ap-hai-lan' ${ok} lần`);
    return f;
  }

  it(
    "two untagged runs on one lane at the same time both pass",
    async () => {
      if (RED) {
        const alone = run();
        const code = await finish(alone);
        if (code !== 0)
          throw new Error(
            `hai-luot-khong-nhan: bản gốc chạy một mình không xanh — phép thử không phân biệt (mã ${code})\n${alone.out()}`,
          );
      }
      const a = run();
      const lanhA = RED ? "cach_ly_lanh" : `cach_ly_p${a.pid}_lanh`;
      expect(await waitFor(() => exists(lanhA), 120_000), `${lanhA} không xuất hiện`).toBe(true);
      const b = run();
      const [codeA, codeB] = await Promise.all([finish(a), finish(b)]);
      if (RED) {
        if (!/terminating connection|does not exist|duplicate key/.test(a.out()))
          throw new Error(
            `hai-luot-khong-nhan: bản gốc so không đỏ — phép thử không phân biệt\n${a.out()}`,
          );
        return;
      }
      expect(
        [...runFaults("A", codeA, a.out()), ...runFaults("B", codeB, b.out())],
        hongLines(`${a.out()}\n${b.out()}`),
      ).toEqual([]);
    },
    CASE_TIMEOUT,
  );
});

describe("ten-co-so-nhap (E2)", () => {
  it(
    "an untagged run names its scratch databases after its pid, a tagged run keeps the tag, a name over 63 is refused",
    async () => {
      const faults: string[] = [];
      let rows = 0;

      // 1. No tag.
      const empty = run();
      const want = `cach_ly_p${empty.pid}_lanh`;
      const seen = await waitFor(
        async () => (await exists(want)) || (await exists("cach_ly_lanh")),
        120_000,
      );
      if (seen && !(await exists(want)) && (await exists("cach_ly_lanh")))
        faults.push("ten-co-so-nhap: nhãn trống tạo cach_ly_lanh");
      else if (!seen) faults.push(`ten-co-so-nhap: không thấy ${want}`);
      await stop(empty);
      rows++;

      // 2. A valid tag.
      const tagged = run({ CACH_LY_NHAN: OWN });
      if (!(await waitFor(() => exists(`cach_ly_${OWN}_lanh`), 120_000)))
        faults.push(`ten-co-so-nhap: không thấy cach_ly_${OWN}_lanh`);
      await stop(tagged);
      rows++;

      // 3. A tag that makes the name longer than 63 characters; it carries the mark, so a database another run left
      // under a long name is neither counted here nor dropped.
      const tag = OWN + "a".repeat(60 - OWN.length);
      const mark = `cach_ly_${tag.slice(0, 20)}`;
      try {
        const long = run({ CACH_LY_NHAN: tag });
        const code = await Promise.race([
          long.done,
          waitFor(async () => (await namesLike(mark)).length > 0, 60_000).then(() => -1),
        ]);
        if (code === -1) {
          faults.push("ten-co-so-nhap: tên quá 63 ký tự không bị từ chối");
          await stop(long);
        } else {
          if (code !== 2) faults.push(`ten-co-so-nhap: nhãn dài thoát ${code}, không phải 2`);
          if (!long.out().includes("từ chối: tên cơ sở nháp quá 63 ký tự"))
            faults.push("ten-co-so-nhap: thiếu lời từ chối tên quá 63 ký tự");
        }
        if ((await namesLike(mark)).length > 0)
          faults.push("ten-co-so-nhap: còn cơ sở mang nhãn dài");
      } finally {
        await dropOwn(mark);
      }
      rows++;

      expect(rows).toBe(3);
      expectFaults(faults, "ten-co-so-nhap: nhãn trống tạo cach_ly_lanh");
    },
    CASE_TIMEOUT,
  );
});

describe("don-khi-bi-ngat (E3)", () => {
  /** Stops a run with SIGTERM while a session is open on one of its scratch databases; returns its prefix. */
  async function stopMidway(runner = RUNNER, env: Record<string, string> = {}): Promise<string> {
    const r = run(env, runner);
    const prefix = `cach_ly_p${r.pid}_`;
    const caught = await waitFor(async () => (await sessionsLike(prefix)) > 0, 120_000);
    if (!caught) {
      await stop(r);
      throw new Error(`don-khi-bi-ngat: không bắt được phiên nào trên ${prefix}*`);
    }
    await stop(r);
    return prefix;
  }

  it(
    "three runs stopped mid-way leave nothing; a copy without the cleanup trap leaves its database",
    async () => {
      let passed = 0;
      for (let i = 0; i < 3; i++) {
        const prefix = await stopMidway();
        const left = await namesLike(prefix);
        const sessions = await sessionsLike(prefix);
        await dropOwn(prefix);
        expect(left, `don-khi-bi-ngat: còn sót ${left.join(", ")}`).toEqual([]);
        expect(sessions, "don-khi-bi-ngat: còn phiên").toBe(0);
        passed++;
      }
      expect(passed).toBe(3);

      // Control: the same stop on a copy without `trap cleanup EXIT` leaves the scratch database behind.
      const dir = tempDir("cach-ly-khong-trap-");
      try {
        mkdirSync(join(dir, "scripts"));
        for (const f of ["psql.sh", "migrate.sh"])
          cpSync(join(dirname(RUNNER), f), join(dir, "scripts", f));
        const text = readFileSync(RUNNER, "utf8");
        const broken = text.replace(/^trap cleanup EXIT\n/m, "");
        expect(broken, "bản sao phải mất dòng trap cleanup EXIT").not.toBe(text);
        writeFileSync(join(dir, "scripts", "cach-ly.sh"), broken);
        const prefix = await stopMidway(join(dir, "scripts", "cach-ly.sh"), {
          TESTS_DIR: join(dirname(RUNNER), "..", "tests"),
          MIGRATIONS_DIR: join(dirname(RUNNER), "..", "migrations"),
        });
        const left = await waitFor(
          async () => (await namesLike(prefix)).includes(`${prefix}lanh`),
          30_000,
        );
        await dropOwn(prefix);
        expect(
          left,
          "don-khi-bi-ngat: bản sao bỏ trap không để sót — phép thử không phân biệt",
        ).toBe(true);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    CASE_TIMEOUT,
  );
});

describe("tu-choi-co-so-dang-dung (E4)", () => {
  it(
    "a scratch database another session uses is refused within 20 s and that session lives on",
    async () => {
      const tag = `${OWN}d`;
      const db = `cach_ly_${tag}_lanh`;
      await dropForce(db);
      await admin((c) => c.query(`create database ${db}`));
      const u = new URL(ADMIN_URL);
      u.pathname = `/${db}`;
      const holder = new pg.Client({ connectionString: u.toString() });
      holder.on("error", () => {});
      await holder.connect();
      const faults: string[] = [];
      try {
        const r = run({ CACH_LY_NHAN: tag });
        const code = await finish(r, 20_000);
        if (code === null) faults.push("tu-choi-co-so-dang-dung: lượt không thoát trong 20 giây");
        else if (code !== 2) faults.push(`tu-choi-co-so-dang-dung: thoát ${code}, không phải 2`);
        if (!r.out().includes(`từ chối: cơ sở nháp ${db} đang có 1 phiên khác nối`))
          faults.push("tu-choi-co-so-dang-dung: thiếu lời từ chối");
        try {
          await holder.query("select 1");
        } catch {
          faults.push("tu-choi-co-so-dang-dung: phiên bị cắt");
        }
        if (!(await exists(db))) faults.push("tu-choi-co-so-dang-dung: cơ sở bị xoá");
      } finally {
        await holder.end().catch(() => {});
        await dropForce(db);
      }
      expectFaults(faults, "tu-choi-co-so-dang-dung: phiên bị cắt");
    },
    CASE_TIMEOUT,
  );
});

// Review focus of the plan: the inputs the criteria imply but do not name. Green direction only.
describe.skipIf(RED)("fresh_db edge cases", () => {
  it(
    "co-so-sot-khong-phien: a leftover scratch database nobody uses is dropped and made again",
    async () => {
      const tag = `${OWN}s`;
      const db = `cach_ly_${tag}_lanh`;
      await dropForce(db);
      await admin((c) => c.query(`create database ${db}`));
      const before = await oidOf(db);
      const r = run({ CACH_LY_NHAN: tag });
      const remade = await waitFor(async () => {
        const now = await oidOf(db);
        return now !== undefined && now !== before;
      }, 120_000);
      await stop(r);
      expect(remade, `${db} không được tạo lại\n${r.out()}`).toBe(true);
    },
    CASE_TIMEOUT,
  );

  it(
    "nhan-vua-dai: a tag short enough for the first database but too long for a break database is refused there",
    async () => {
      const tag = OWN + "b".repeat(25 - OWN.length);
      try {
        const r = run({ CACH_LY_NHAN: tag });
        const code = await finish(r);
        expect(code, r.out()).toBe(2);
        expect(r.out()).toContain("từ chối: tên cơ sở nháp quá 63 ký tự");
        expect(await namesLike(`cach_ly_${tag}_`)).toEqual([]);
      } finally {
        await dropOwn(`cach_ly_${tag}`);
      }
    },
    CASE_TIMEOUT,
  );

  it(
    "so-phien-khong-doc-duoc: a session count that is not a number stops the run and drops nothing",
    async () => {
      const tag = `${OWN}k`;
      const db = `cach_ly_${tag}_lanh`;
      await dropForce(db);
      await admin((c) => c.query(`create database ${db}`));
      const dir = tempDir("psql-boc-");
      try {
        // Each wrapper forwards to the command db/scripts/psql.sh would run for its role: PSQL / PSQL_LOGIN when set
        // (`make ci-db`, CI: the job's own Postgres, not named after a lane), otherwise the lane's container.
        const wrapper = (name: string, real: string) => {
          const path = join(dir, name);
          writeFileSync(
            path,
            [
              "#!/usr/bin/env bash",
              'for a in "$@"; do case "$a" in *pg_stat_activity*) exit 0 ;; esac; done',
              `exec ${real} "$@"`,
              "",
            ].join("\n"),
          );
          return `bash ${path}`;
        };
        const container = `docker exec -i onehub-inventory-db-${LANE} psql`;
        const r = run({
          CACH_LY_NHAN: tag,
          PSQL: wrapper("psql", process.env["PSQL"] || `${container} -U postgres`),
          PSQL_LOGIN: wrapper(
            "psql-login",
            process.env["PSQL_LOGIN"] || `${container} -U quy_hang_login`,
          ),
        });
        const code = await finish(r, 60_000);
        expect(code, r.out()).toBe(2);
        expect(r.out()).toContain(`từ chối: không đọc được số phiên trên cơ sở nháp ${db}`);
        expect(await exists(db)).toBe(true);
      } finally {
        rmSync(dir, { recursive: true, force: true });
        await dropForce(db);
      }
    },
    CASE_TIMEOUT,
  );
});

describe("ten-cua-minh (cach-ly-don-nhan-dai E3)", () => {
  it("ownNames, the choice dropOwn drops by, takes this file's names and only them: 11 names written first", () => {
    const pids = [456];
    const matrix: ReadonlyArray<readonly [string, boolean]> = [
      ["cach_ly_t123_lanh", true],
      [`cach_ly_t123${"a".repeat(63 - "cach_ly_t123".length)}`, true],
      ["cach_ly_t123d_lanh", true],
      ["cach_ly_p456_lanh", true],
      ["cach_ly_t1234_lanh", false],
      ["cach_ly_t12_lanh", false],
      ["cach_ly_p4567_lanh", false],
      ["cach_ly_p45_lanh", false],
      ["cach_ly_lanh", false],
      [`cach_ly_${"a".repeat(55)}`, false],
      ["cachxlyxt123_lanh", false],
    ];
    // The size is part of the promise (AC-3): a row taken out turns this red, not a quieter green.
    expect(matrix).toHaveLength(11);
    const chosen = ownNames(
      matrix.map(([name]) => name),
      "cach_ly_",
      "t123",
      pids,
    );
    const faults: string[] = [];
    for (const [name, ours] of matrix) {
      const got = chosen.includes(name);
      if (got && !ours) faults.push(`ten-cua-minh: nhận nhầm ${name}`);
      if (!got && ours) faults.push(`ten-cua-minh: bỏ sót ${name}`);
    }
    // The queries that list and count by prefix escape `_`: cach_ly_p123_ never takes cach_ly_p1234_.
    const pattern = likePrefix("cach_ly_p123_");
    if (pattern !== "cach\\_ly\\_p123\\_%")
      faults.push(`ten-cua-minh: mẫu LIKE không thoát gạch dưới: ${pattern}`);
    expect(faults).toEqual([]);
  });

  it("namesLike and sessionsLike take a prefix literally on Postgres: cach_ly_p<pid>_ never lists or counts cach_ly_p<pid>1_", async () => {
    // The decoy carries a longer pid made from this process's own, so no other run's name is touched.
    const decoy = `cach_ly_p${process.pid}1_x`;
    const prefix = `cach_ly_p${process.pid}_`;
    await admin((c) => c.query(`create database ${decoy}`));
    const url = new URL(ADMIN_URL);
    url.pathname = `/${decoy}`;
    const held = new pg.Client({ connectionString: url.toString() });
    const faults: string[] = [];
    try {
      await held.connect();
      // Control: the decoy and its session are there and seen under their own name.
      if (!(await namesLike(decoy)).includes(decoy))
        faults.push(`ten-cua-minh: không thấy ${decoy} — phép thử không phân biệt`);
      if ((await sessionsLike(decoy)) < 1)
        faults.push(`ten-cua-minh: không thấy phiên trên ${decoy} — phép thử không phân biệt`);
      if ((await namesLike(prefix)).includes(decoy))
        faults.push(`ten-cua-minh: namesLike bắt nhầm ${decoy}`);
      if ((await sessionsLike(prefix)) !== 0)
        faults.push(`ten-cua-minh: sessionsLike đếm nhầm phiên trên ${decoy}`);
    } finally {
      await held.end();
      await dropForce(decoy);
    }
    expect(faults).toEqual([]);
  });
});
