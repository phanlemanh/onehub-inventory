// Row 1z (_acceptance/ci-db-chia-phan-tren-may): `make ci-db-chia-phan`, the database suite split on a machine the way
// CI splits it. The real db/scripts/ci-db-chia-phan.sh runs in a scratch git repository where db/scripts/ci-db.sh,
// docker and the parts are fakes that log what they were given and fail on demand. Blocks are named «(1Z-<n>)» after
// the criteria; _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh runs one block at a time.
import { spawn, spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = "db/scripts/ci-db-chia-phan.sh";

type Part = { phan: string; buoc: string; kho: string; nua: string };

/** The matrix of the e2e-db-phan job, read from the workflow text (no YAML package in the repository). */
export function ciParts(workflow: string): Part[] {
  const re = /^\s*- \{ phan: (\S+), buoc: "([^"]*)", kho: "([^"]*)", nua: "([^"]*)" \}\s*$/gm;
  return [...workflow.matchAll(re)].map((m) => ({
    phan: m[1] ?? "",
    buoc: m[2] ?? "",
    kho: m[3] ?? "",
    nua: m[4] ?? "",
  }));
}

/** The four database parts: they run one after the other on the second Postgres, each with its own chuan-bi. */
const DB_PARTS = ["cach-ly-bai-db", "bai-db-1", "bai-db-3", "bai-db-4"];

/** The conversion rule of AC-1: the eleven browser parts drop chuan-bi (Postgres 1 runs it once), the database parts keep it. */
export function onMachine(parts: Part[]): Part[] {
  return parts.map((p) =>
    DB_PARTS.includes(p.phan)
      ? p
      : {
          ...p,
          buoc: p.buoc
            .split(" ")
            .filter((b) => b !== "chuan-bi")
            .join(" "),
        },
  );
}

/** The plan the command prints with --in, one part per line, tab separated. */
function parsePlan(text: string): Part[] {
  return text
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [phan = "", buoc = "", kho = "", nua = ""] = l.split("\t");
      return { phan, buoc, kho, nua };
    });
}

/** Compare the command's plan with the CI matrix; null when they agree, else the pinned message. */
export function comparePlan(plan: Part[], ci: Part[]): string | null {
  const want = onMachine(ci);
  const names = (ps: Part[]) => ps.map((p) => p.phan).join(",");
  if (names(plan) !== names(want))
    return `1Z-1 HONG: parts differ from ci.yml: ${names(plan)} vs ${names(want)}`;
  for (const [i, p] of plan.entries()) {
    const w = want[i] as Part;
    if (p.buoc !== w.buoc || p.kho !== w.kho || p.nua !== w.nua)
      return `1Z-1 HONG: steps differ: ${p.phan} runs «${p.buoc}» ${p.kho} ${p.nua}, ci.yml «${w.buoc}» ${w.kho} ${w.nua}`;
  }
  return null;
}

function exe(path: string, body: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(path, 0o755);
}

// The fake ci-db.sh names the part from what it was given, logs one start and one end line with a clock in
// milliseconds and the environment the part saw, sleeps, and fails when FAIL_<PART> is set.
const FAKE_CI_DB = `
now() { perl -MTime::HiRes=time -e 'printf "%d\\n", time*1000'; }
if [ -n "\${CO_PHIEN_KHO:-}" ]; then ten="co-phien-\${CO_PHIEN_KHO}-\${CO_PHIEN_NUA%%/*}"
else case " \${BUOC:-} " in
  *" bai-db-2 "*) ten=cach-ly-bai-db ;;
  *" bai-db-1 "*) ten=bai-db-1 ;;
  *" bai-db-3 "*) ten=bai-db-3 ;;
  *" bai-db-4 "*) ten=bai-db-4 ;;
  *" khong-phien "*) ten=khong-phien ;;
  " chuan-bi ") ten=chuan-bi ;;
  " dem ") ten=dem ;;
  *) ten="la:\${BUOC:-}" ;;
esac; fi
bien=$(printf '%s' "$ten" | tr 'a-z-' 'A-Z_')
echo "$ten start $(now) BUOC=\${BUOC:-} KHO=\${CO_PHIEN_KHO:-} NUA=\${CO_PHIEN_NUA:-} DB_PORT=\${DB_PORT:-} OUT=\${CI_DB_OUT:-} CONT=\${CI_DB_CONTAINER:-} RUN=\${E2E_DB_RUN-unset} RPORT=\${E2E_DB_PORT-unset} PORT=\${E2E_PORT-unset} PWJ=\${PLAYWRIGHT_JSON_OUTPUT_NAME-unset}" >> "$CALLS"
echo "phan $ten: dong nhat ky"
for i in $(seq 1 50); do echo "phan $ten: dong $i"; done
ngu_bien="SLEEP_$bien"; ngu="\${!ngu_bien:-\${SLEEP:-0.3}}"
if [ -n "\${PIDS:-}" ] && [ "$ten" != chuan-bi ] && [ "$ten" != dem ]; then
  echo $$ >> "$PIDS"; sleep 300 & dai=$!; echo $dai >> "$PIDS"
  sleep "$ngu" & echo $! >> "$PIDS"; wait $!
  # A part that ends by itself leaves nothing; only a stop finds the long one alive.
  kill $dai
else
  sleep "$ngu"
fi
echo "$ten end $(now)" >> "$CALLS"
loi_bien="FAIL_$bien"; exit "\${!loi_bien:-0}"
`;

// The fake docker: one container at most (a state file), a fixed host port, readiness and creation fail on demand.
const FAKE_DOCKER = `
echo "$*" >> "$DOCKER_LOG"
st="$(dirname "$DOCKER_LOG")/container"
case "$1" in
  rm) rm -f "$st"; exit 0 ;;
  run)
    [ -n "\${FAIL_DOCKER_RUN:-}" ] && { echo "docker: port is already allocated" >&2; exit 125; }
    [ -f "$st" ] && { echo "docker: Conflict. The container name is already in use" >&2; exit 125; }
    : > "$st"; echo 0123456789ab; exit 0 ;;
  port) [ -n "\${NO_PORT:-}" ] && exit 0; echo "127.0.0.1:55432"; exit 0 ;;
  exec) [ -n "\${PG_NOT_READY:-}" ] && exit 2; exit 0 ;;
esac
exit 0
`;

/** A scratch git repository with the real command, a copy of the workflow and the fakes around it. */
function world(opts: { dirty?: boolean; leftover?: boolean; script?: string } = {}): string {
  const d = tempDir("ci-db-chia-phan-");
  mkdirSync(join(d, "db/scripts"), { recursive: true });
  if (opts.script) writeFileSync(join(d, SCRIPT), opts.script);
  else copyFileSync(join(ROOT, SCRIPT), join(d, SCRIPT));
  exe(join(d, "db/scripts/ci-db.sh"), FAKE_CI_DB);
  exe(join(d, "bin/docker"), FAKE_DOCKER);
  mkdirSync(join(d, "log"), { recursive: true });
  if (opts.leftover) writeFileSync(join(d, "log/container"), "");
  writeFileSync(join(d, "README.md"), "scratch\n");
  const git = (...a: string[]) => spawnSync("git", a, { cwd: d, encoding: "utf8" });
  git("init", "-q");
  git("-c", "user.name=t", "-c", "user.email=t@example.test", "add", "README.md", "db");
  git("-c", "user.name=t", "-c", "user.email=t@example.test", "commit", "-qm", "scratch");
  writeFileSync(join(d, ".gitignore"), "log/\nout/\nbin/\n.gitignore\n");
  if (opts.dirty) writeFileSync(join(d, "README.md"), "changed\n");
  return d;
}

type Run = { code: number | null; text: string; last: string; calls: string[]; docker: string[] };

function run(d: string, env: Record<string, string> = {}, args: string[] = [], bash = "bash"): Run {
  const r = spawnSync(bash, [join(d, SCRIPT), ...args], {
    cwd: d,
    encoding: "utf8",
    timeout: 60_000,
    env: {
      ...process.env,
      PATH: `${join(d, "bin")}:${process.env["PATH"]}`,
      CALLS: join(d, "log/calls.log"),
      DOCKER_LOG: join(d, "log/docker.log"),
      CI_DB_OUT: join(d, "out"),
      CHIA_PHAN_NHIP: "0.1",
      CI_DB_CONTAINER: "",
      DB_LANE: "t",
      ...env,
    },
  });
  const read = (f: string) => {
    try {
      return readFileSync(join(d, f), "utf8").trim().split("\n").filter(Boolean);
    } catch {
      return [];
    }
  };
  const text = `${r.stdout}${r.stderr}`;
  return {
    code: r.status,
    text,
    last: text.trim().split("\n").pop() ?? "",
    calls: read("log/calls.log"),
    docker: read("log/docker.log"),
  };
}

/** The signed-in parts of CI: three sizes in halves, 1440 in fifths. */
const SIGNED_IN = [
  ...["360", "414", "1024"].flatMap((k) => [`co-phien-${k}-1`, `co-phien-${k}-2`]),
  ...[1, 2, 3, 4, 5].map((n) => `co-phien-1440-${n}`),
];

describe("ke hoach muoi sau phan khop ci.yml (1Z-1) (ML-7)", () => {
  const workflow = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  const ci = ciParts(workflow);
  const plan = () => {
    const d = world();
    const r = run(d, {}, ["--in"]);
    expect(r.code).toBe(0);
    return { plan: parsePlan(r.text), calls: r.calls, docker: r.docker };
  };

  it("the CI matrix has the sixteen agreed parts", () => {
    expect(ci.map((p) => p.phan)).toEqual([
      "bai-db-1",
      "cach-ly-bai-db",
      "bai-db-3",
      "bai-db-4",
      "khong-phien",
      ...SIGNED_IN,
    ]);
  });

  it("--in prints the CI matrix under the conversion rule, and touches nothing", () => {
    const p = plan();
    expect(comparePlan(p.plan, ci)).toBeNull();
    expect(p.plan.find((x) => x.phan === "cach-ly-bai-db")?.buoc).toBe("chuan-bi cach-ly bai-db-2");
    expect(p.plan.find((x) => x.phan === "bai-db-1")?.buoc).toBe("chuan-bi bai-db-1");
    expect(p.plan.find((x) => x.phan === "co-phien-414-2")).toEqual({
      phan: "co-phien-414-2",
      buoc: "co-phien",
      kho: "414",
      nua: "2/2",
    });
    expect(p.plan.find((x) => x.phan === "co-phien-1440-3")?.nua).toBe("3/5");
    expect(p.calls).toEqual([]);
    expect(p.docker).toEqual([]);
  });

  it("the command names no test file", () => {
    const src = readFileSync(join(ROOT, SCRIPT), "utf8")
      .split("\n")
      .filter((l) => !/^\s*#/.test(l))
      .join("\n");
    expect(src).not.toMatch(/\.(spec|test)\.ts/);
  });

  it("break: a ci.yml without co-phien-1024-2 is caught", () => {
    const broken = workflow.replace(/^.*phan: co-phien-1024-2,.*\n/m, "");
    expect(comparePlan(plan().plan, ciParts(broken))).toMatch(
      /^1Z-1 HONG: parts differ from ci\.yml/,
    );
  });

  it("break: a ci.yml that changes one part's steps, same name, is caught", () => {
    const broken = workflow.replace(
      'phan: khong-phien, buoc: "chuan-bi khong-phien"',
      'phan: khong-phien, buoc: "chuan-bi khong-phien dem"',
    );
    expect(comparePlan(plan().plan, ciParts(broken))).toMatch(
      /^1Z-1 HONG: steps differ: khong-phien/,
    );
  });

  it("an unknown argument: exit 2, nothing runs", () => {
    const d = world();
    const r = run(d, {}, ["--la"]);
    expect(r.code).toBe(2);
    expect(r.calls).toEqual([]);
  });
});

const BROWSER = ["khong-phien", ...SIGNED_IN];

type Call = { ten: string; start: number; end: number; env: Record<string, string> };

/** The calls the fake ci-db.sh logged, one per part run: name, start and end in milliseconds, what it was given. */
function calls(lines: string[]): Call[] {
  const ends = new Map<string, number>();
  for (const l of lines) {
    const m = /^(\S+) end (\d+)$/.exec(l);
    if (m) ends.set(m[1] ?? "", Number(m[2]));
  }
  return lines.flatMap((l) => {
    const m = /^(\S+) start (\d+) (.*)$/.exec(l);
    if (!m) return [];
    const env = Object.fromEntries(
      (m[3] ?? "")
        .split(/ (?=[A-Z_]+=)/)
        .map((kv) => [kv.slice(0, kv.indexOf("=")), kv.slice(kv.indexOf("=") + 1)]),
    );
    return [{ ten: m[1] ?? "", start: Number(m[2]), end: ends.get(m[1] ?? "") ?? Infinity, env }];
  });
}

/** The most browser parts running at one moment. */
function mostAtOnce(cs: Call[]): number {
  const ev = cs
    .filter((c) => BROWSER.includes(c.ten))
    .flatMap((c) => [
      { t: c.start, d: 1 },
      { t: c.end, d: -1 },
    ])
    .sort((a, b) => a.t - b.t || a.d - b.d);
  let now = 0;
  let most = 0;
  for (const e of ev) {
    now += e.d;
    most = Math.max(most, now);
  }
  return most;
}

/** AC-2's check: at most n browser parts at once, each of the eleven exactly once. */
export function checkPool(cs: Call[], n: number): string | null {
  const most = mostAtOnce(cs);
  if (most > n) return `1Z-2 HONG: more than ${n} parts at once (${most})`;
  const runs = cs
    .filter((c) => BROWSER.includes(c.ten))
    .map((c) => c.ten)
    .sort();
  if (runs.join() !== [...BROWSER].sort().join()) return `1Z-2 HONG: parts ran ${runs.join(",")}`;
  return null;
}

/** AC-4's check on the environment each part saw. */
export function checkEnv(cs: Call[], out: string): string | null {
  for (const c of cs) {
    for (const k of ["RUN", "RPORT", "PORT", "PWJ"])
      if (c.env[k] !== "unset") return `1Z-4 HONG: inherited ${k} in ${c.ten}`;
    if (c.env["OUT"] !== out) return `1Z-4 HONG: ${c.ten} writes to ${c.env["OUT"]}`;
  }
  return null;
}

/** AC-4's check on the first line's file. */
export function checkHeader(dau: string): string | null {
  const keys = dau
    .trim()
    .split("\n")
    .map((l) => l.split(" ")[0]);
  for (const k of ["commit", "cay", "cung_luc", "out", "bat_dau"])
    if (!keys.includes(k)) return `1Z-4 HONG: header lacks ${k}`;
  return null;
}

const source = () => readFileSync(join(ROOT, SCRIPT), "utf8");

describe("toi da ba phan mot luc (1Z-2)", () => {
  // The default is 2: the measurement on the grading machine (AC-8) had tests red only at three at once.
  it("default: two browser parts at once at some moment, never three, each part once", () => {
    const d = world();
    const r = run(d, { SLEEP: "0.6" });
    const cs = calls(r.calls);
    expect(checkPool(cs, 2)).toBeNull();
    expect(mostAtOnce(cs)).toBe(2);
  });

  it("CHIA_PHAN_CUNG_LUC=3: three at once at some moment, never four, each part once", () => {
    const d = world();
    const cs = calls(run(d, { SLEEP: "0.6", CHIA_PHAN_CUNG_LUC: "3" }).calls);
    expect(checkPool(cs, 3)).toBeNull();
    expect(mostAtOnce(cs)).toBe(3);
  });

  it("CHIA_PHAN_CUNG_LUC=2: never more than two", () => {
    const d = world();
    const cs = calls(run(d, { SLEEP: "0.4", CHIA_PHAN_CUNG_LUC: "2" }).calls);
    expect(checkPool(cs, 2)).toBeNull();
    expect(mostAtOnce(cs)).toBe(2);
  });

  it("runs under the machine's /bin/bash (3.2 on macOS, as over ssh): default two at once at some moment, never three", () => {
    const d = world();
    const cs = calls(run(d, { SLEEP: "0.6" }, [], "/bin/bash").calls);
    expect(checkPool(cs, 2)).toBeNull();
    expect(mostAtOnce(cs)).toBe(2);
  });

  it("break under /bin/bash: a copy whose default is 3 is caught", () => {
    const broken = source().replace(/CHIA_PHAN_CUNG_LUC:-2/, "CHIA_PHAN_CUNG_LUC:-3");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    const cs = calls(run(d, { SLEEP: "0.6" }, [], "/bin/bash").calls);
    expect(checkPool(cs, 2)).toMatch(/^1Z-2 HONG: more than 2/);
  });

  it.each(["0", "4", "x", ""])("CHIA_PHAN_CUNG_LUC=%j: exit 2 before any part runs", (v) => {
    const d = world();
    const r = run(d, { CHIA_PHAN_CUNG_LUC: v === "" ? " " : v });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/^ci-db-chia-phan: CHIA_PHAN_CUNG_LUC/m);
    expect(r.calls).toEqual([]);
  });

  it("break: a copy with an unbounded pool is caught", () => {
    const broken = source().replace(/-lt "\$cung_luc" \]/, "-lt 99 ]");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    const cs = calls(run(d, { SLEEP: "0.6" }).calls);
    expect(checkPool(cs, 3)).toMatch(/^1Z-2 HONG: more than 3/);
  });
});

describe("moi phan mot bo rieng, dong dau (1Z-4)", () => {
  const inherited = {
    E2E_DB_RUN: "77",
    E2E_DB_PORT: "4777",
    E2E_PORT: "3777",
    PLAYWRIGHT_JSON_OUTPUT_NAME: "/tmp/x.json",
  };

  it("no part sees the four run variables; every part writes to one folder; chuan-bi once, first", () => {
    const d = world();
    const r = run(d, inherited);
    const cs = calls(r.calls);
    expect(checkEnv(cs, join(d, "out"))).toBeNull();
    expect(cs.filter((c) => c.ten === "chuan-bi")).toHaveLength(1);
    expect(cs[0]?.ten).toBe("chuan-bi");
    const firstPart = Math.min(...cs.filter((c) => BROWSER.includes(c.ten)).map((c) => c.start));
    expect(cs[0]?.end).toBeLessThanOrEqual(firstPart);
    for (const c of cs.filter((x) => BROWSER.includes(x.ten)))
      expect(c.env["BUOC"]).not.toMatch(/chuan-bi/);
    for (const p of BROWSER)
      expect(readFileSync(join(d, "out/nhat-ky", `${p}.log`), "utf8")).toMatch(
        `phan ${p}: dong nhat ky`,
      );
  });

  it("the part runs ci-db.sh with its size and half", () => {
    const d = world();
    const c = calls(run(d).calls).find((x) => x.ten === "co-phien-1024-2");
    expect(c?.env).toMatchObject({ BUOC: "co-phien", KHO: "1024", NUA: "2/2" });
    expect(source()).toMatch(/bash db\/scripts\/ci-db\.sh/);
  });

  it("first line: commit, clean tree, parts at once, report folder — on screen and in nhat-ky/dau.txt", () => {
    const d = world();
    const r = run(d);
    const sha = spawnSync("git", ["rev-parse", "HEAD"], { cwd: d, encoding: "utf8" }).stdout.trim();
    expect(r.text.split("\n")[0]).toBe(
      `ci-db-chia-phan: commit ${sha} · cây sạch · cùng lúc 2 · báo cáo ở ${join(d, "out")}`,
    );
    const dau = readFileSync(join(d, "out/nhat-ky/dau.txt"), "utf8");
    expect(checkHeader(dau)).toBeNull();
    expect(dau).toMatch(`commit ${sha}\ncay sach\ncung_luc 2\nout ${join(d, "out")}\nbat_dau `);
  });

  it("a tree with a changed file is told as dirty", () => {
    const d = world({ dirty: true });
    const r = run(d, { CHIA_PHAN_CUNG_LUC: "2" });
    expect(r.text.split("\n")[0]).toMatch(/· cây bẩn · cùng lúc 2 ·/);
    expect(readFileSync(join(d, "out/nhat-ky/dau.txt"), "utf8")).toMatch(/^cay ban$/m);
  });

  it("break: a copy that lets E2E_DB_RUN through is caught", () => {
    const broken = source().replace("-u E2E_DB_RUN ", "");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    expect(checkEnv(calls(run(d, inherited).calls), join(d, "out"))).toMatch(
      /^1Z-4 HONG: inherited RUN/,
    );
  });

  it("break: a copy whose first line drops the tree flag is caught", () => {
    const broken = source().replace(/^\s*printf 'cay %s\\n'.*$/m, "");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    run(d);
    expect(checkHeader(readFileSync(join(d, "out/nhat-ky/dau.txt"), "utf8"))).toMatch(
      /^1Z-4 HONG: header lacks cay/,
    );
  });
});

const PG2 = "onehub-inventory-db-t-bai";

/** AC-3's check: the command leaves no container behind and its last docker call removes the second Postgres. */
export function checkContainer(d: string, docker: string[]): string | null {
  if (existsSync(join(d, "log/container")) || docker.at(-1) !== `rm -f -v ${PG2}`)
    return `1Z-3 HONG: container left (last docker call: ${docker.at(-1) ?? "none"})`;
  return null;
}

describe("Postgres thu hai tu dung, tu go (1Z-3)", () => {
  const lifecycle = [
    `rm -f -v ${PG2}`,
    `run -d --name ${PG2} -e POSTGRES_PASSWORD=local-only -p 127.0.0.1::5432 postgres:16`,
    `port ${PG2} 5432`,
    `exec ${PG2} pg_isready -h 127.0.0.1 -U postgres -q`,
    `rm -f -v ${PG2}`,
  ];

  it("green: one postgres:16 on 127.0.0.1 named after the lane, chuan-bi cach-ly bai-db-2 on its port while the pool runs, removed", () => {
    const d = world();
    const r = run(d, { DB_PORT: "5999" });
    expect(r.code).toBe(0);
    expect(r.docker).toEqual(lifecycle);
    expect(checkContainer(d, r.docker)).toBeNull();
    const cs = calls(r.calls);
    const chain = cs.find((c) => c.ten === "cach-ly-bai-db");
    expect(chain?.env).toMatchObject({
      BUOC: "chuan-bi cach-ly bai-db-2",
      DB_PORT: "55432",
      KHO: "",
      NUA: "",
    });
    const lastEnd = Math.max(...cs.filter((c) => BROWSER.includes(c.ten)).map((c) => c.end));
    expect(chain?.start).toBeLessThan(lastEnd);
    for (const c of cs.filter((x) => !DB_PARTS.includes(x.ten)))
      expect(c.env["DB_PORT"]).toBe("5999");
    expect(r.text).toMatch(/^ci-db-chia-phan: cach-ly-bai-db đạt \(mã 0, \d+ giây\)$/m);
  });

  it("a red part: the container is still removed", () => {
    const d = world();
    const r = run(d, { FAIL_KHONG_PHIEN: "1" });
    expect(r.code).toBe(1);
    expect(r.docker).toEqual(lifecycle);
    expect(checkContainer(d, r.docker)).toBeNull();
  });

  it("a container of the same name left over: removed before the new one starts", () => {
    const d = world({ leftover: true });
    const r = run(d);
    expect(r.code).toBe(0);
    expect(r.docker).toEqual(lifecycle);
    expect(checkContainer(d, r.docker)).toBeNull();
  });

  it("psql in a container (CI_DB_CONTAINER): the chain uses the second Postgres's own container", () => {
    const d = world();
    const cs = calls(run(d, { CI_DB_CONTAINER: "pg1" }).calls);
    expect(cs.find((c) => c.ten === "cach-ly-bai-db")?.env["CONT"]).toBe(PG2);
    expect(cs.find((c) => c.ten === "bai-db-1")?.env["CONT"]).toBe(PG2);
    for (const c of cs.filter((x) => !DB_PARTS.includes(x.ten))) expect(c.env["CONT"]).toBe("pg1");
  });

  // Measured on Mac Studio (2026-12-14): with psql and pg_dump 19 on the machine and no CI_DB_CONTAINER, the backup
  // tests on the second Postgres looked for its container by published port, found none (a random host port), and ran
  // the machine's pg_dump against server 16. The command started that container, so it always names it.
  it("psql on the machine (no CI_DB_CONTAINER): the chain still names the second Postgres's container", () => {
    const d = world();
    const cs = calls(run(d, { CI_DB_CONTAINER: "" }).calls);
    expect(cs.find((c) => c.ten === "cach-ly-bai-db")?.env["CONT"]).toBe(PG2);
    expect(cs.find((c) => c.ten === "bai-db-1")?.env["CONT"]).toBe(PG2);
    for (const c of cs.filter((x) => !DB_PARTS.includes(x.ten))) expect(c.env["CONT"]).toBe("");
  });

  it.each([
    [
      "docker run fails (port taken)",
      { FAIL_DOCKER_RUN: "1" },
      "Postgres 2 không dựng được: docker: port is already allocated",
    ],
    [
      "never ready",
      { PG_NOT_READY: "1", CHIA_PHAN_PG2_CHO: "2" },
      "Postgres 2 không sẵn sàng sau 2 giây",
    ],
    [
      "no host port (the chain would land on Postgres 1)",
      { NO_PORT: "1" },
      "Postgres 2 không có cổng \\(docker port: «»\\)",
    ],
  ])(
    "%s: every database part red with the reason, the eleven browser parts still run, exit 1, no hang",
    (_, env, why) => {
      const d = world();
      const t = Date.now();
      const r = run(d, env);
      expect(Date.now() - t).toBeLessThan(30_000);
      expect(r.code).toBe(1);
      expect(r.text).toContain(`ci-db-chia-phan: cach-ly-bai-db HỎNG`);
      expect(r.text).toMatch(
        new RegExp(`^ci-db-chia-phan: cach-ly-bai-db HỎNG \\(mã \\d+, \\d+ giây\\) — ${why}$`, "m"),
      );
      const cs = calls(r.calls);
      expect(r.text).toMatch(
        new RegExp(`^ci-db-chia-phan: bai-db-1 HỎNG \\(mã \\d+, \\d+ giây\\) — ${why}$`, "m"),
      );
      expect(cs.map((c) => c.ten)).not.toContain("cach-ly-bai-db");
      // Neither half may fall back to Postgres 1.
      expect(cs.map((c) => c.ten)).not.toContain("bai-db-1");
      expect(checkPool(cs, 3)).toBeNull();
      expect(checkContainer(d, r.docker)).toBeNull();
    },
  );

  it("CHIA_PHAN_PG2_CHO not a whole number of seconds: exit 2 before anything runs", () => {
    const d = world();
    const r = run(d, { CHIA_PHAN_PG2_CHO: "0" });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/^ci-db-chia-phan: CHIA_PHAN_PG2_CHO/m);
    expect(r.calls).toEqual([]);
    expect(r.docker).toEqual([]);
  });

  it("break: a copy that does not remove the container on exit is caught", () => {
    const broken = source().replace(/^trap pg2_go EXIT$/m, "");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    const r = run(d);
    expect(checkContainer(d, r.docker)).toMatch(/^1Z-3 HONG: container left/);
  });

  it("break: a copy that removes the container without its volume is caught", () => {
    const broken = source().replaceAll("rm -f -v ", "rm -f ");
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    const r = run(d);
    expect(checkContainer(d, r.docker)).toBe(
      `1Z-3 HONG: container left (last docker call: rm -f ${PG2})`,
    );
  });
});

const STEPS = ["chuan-bi", ...DB_PARTS, ...BROWSER, "dem"];
const envName = (step: string) => step.toUpperCase().replaceAll("-", "_");
const stepLines = (text: string) =>
  text.split("\n").filter((l) => /^ci-db-chia-phan: \S+ (đạt|HỎNG) \(mã/.test(l));

/** AC-5's check of one case of the red matrix: null, or the pinned message naming the case. */
export function checkCase(r: Run, red: string | null): string | null {
  const label = red ? `${red} red` : "all green";
  const bad = (what: string) => `1Z-5 HONG: ${label}: ${what}`;
  const lines = stepLines(r.text);
  const ran = calls(r.calls).map((c) => c.ten);
  if (red === "chuan-bi") {
    if (
      lines.length !== 1 ||
      !/^ci-db-chia-phan: chuan-bi HỎNG \(mã [1-9]\d*, \d+ giây\)$/.test(lines[0] ?? "")
    )
      return bad(`step lines ${JSON.stringify(lines)}`);
    if (ran.join() !== "chuan-bi") return bad(`ran ${ran.join(",")}`);
    if (!/^ci-db-chia-phan: 0\/18 bước đạt \(\d+ giây\) — HỎNG: chuan-bi$/.test(r.last))
      return bad(`last line ${r.last}`);
    return r.code === 1 ? null : bad(`exit ${r.code}`);
  }
  for (const s of STEPS) {
    const mine = lines.filter((l) => l.startsWith(`ci-db-chia-phan: ${s} `));
    const want = s === red ? /HỎNG \(mã [1-9]\d*, \d+ giây\)$/ : /đạt \(mã 0, \d+ giây\)$/;
    if (mine.length !== 1 || !want.test(mine[0] ?? "")) return bad(`${s}: ${JSON.stringify(mine)}`);
  }
  if (lines.length !== 18) return bad(`${lines.length} step lines`);
  if (!lines.at(-1)?.startsWith("ci-db-chia-phan: dem ")) return bad("dem is not the last step");
  const dems = ran.filter((t) => t === "dem").length;
  if (dems !== 1) return bad(`dem ran ${dems} times`);
  const last = red
    ? new RegExp(`^ci-db-chia-phan: 17/18 bước đạt \\(\\d+ giây\\) — HỎNG: ${red}$`)
    : /^ci-db-chia-phan: 18\/18 bước đạt \(\d+ giây\)$/;
  if (!last.test(r.last)) return bad(`last line ${r.last}`);
  const tail = r.text.split("\n").filter((l) => l.startsWith("    phan "));
  const wantTail = red
    ? Array.from({ length: 40 }, (_, i) => `    phan ${red}: dong ${i + 11}`)
    : [];
  if (tail.join("\n") !== wantTail.join("\n"))
    return bad(`log tail ${tail.length} lines, ${tail[0] ?? "none"}`);
  if (r.code !== (red ? 1 : 0)) return bad(`exit ${r.code}`);
  return null;
}

describe("dong tung buoc, dem, dong ket (1Z-5)", () => {
  it.each([null, ...STEPS])("red matrix, written before the code: %s", (red) => {
    const d = world();
    const r = run(d, red ? { SLEEP: "0.1", [`FAIL_${envName(red)}`]: "1" } : { SLEEP: "0.1" });
    expect(checkCase(r, red)).toBeNull();
  });

  it("make ci-db-chia-phan runs the command with the lane's name", () => {
    const r = spawnSync("make", ["-n", "ci-db-chia-phan", "DB_LANE=un"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(r.stdout).toMatch(/^DB_LANE=un bash db\/scripts\/ci-db-chia-phan\.sh$/m);
  });

  it.each([
    ["a report", "co-phien-360-1.json"],
    ["a first line", "nhat-ky/dau.txt"],
  ])("CI_DB_OUT already holding %s of a run: exit 2 before anything runs", (_, file) => {
    const d = world();
    mkdirSync(join(d, "out/nhat-ky"), { recursive: true });
    writeFileSync(join(d, "out", file), "{}\n");
    const r = run(d);
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/^ci-db-chia-phan: CI_DB_OUT .+ đã có/m);
    expect(r.calls).toEqual([]);
    expect(r.docker).toEqual([]);
  });

  it("called from another folder: runs from the repository root", () => {
    const d = world();
    const r = spawnSync("bash", [join(d, SCRIPT)], {
      cwd: join(d, "log"),
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${join(d, "bin")}:${process.env["PATH"]}`,
        CALLS: join(d, "log/calls.log"),
        DOCKER_LOG: join(d, "log/docker.log"),
        CI_DB_OUT: join(d, "out"),
        CHIA_PHAN_NHIP: "0.1",
        CI_DB_CONTAINER: "",
        DB_LANE: "t",
        SLEEP: "0.1",
      },
    });
    expect(`${r.stdout}${r.stderr}`.trim().split("\n").pop()).toMatch(
      /^ci-db-chia-phan: 18\/18 bước đạt/,
    );
  });

  it("break: a copy that skips dem after a red part is caught, naming the case", () => {
    const broken = source().replace(
      /^cho "\$OUT\/nhat-ky\/dem\.log" dem "" ""$/m,
      '[ -z "$hong" ] && cho "$OUT/nhat-ky/dem.log" dem "" ""',
    );
    expect(broken).not.toBe(source());
    const d = world({ script: broken });
    const r = run(d, { SLEEP: "0.1", FAIL_KHONG_PHIEN: "1" });
    expect(checkCase(r, "khong-phien")).toMatch(/^1Z-5 HONG: khong-phien red: /);
  });
});

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** AC-6's check: none of the processes the parts started is still running. */
export function checkStopped(pids: number[]): string | null {
  const left = pids.filter(alive);
  return left.length ? `1Z-6 HONG: left running: ${left.join(",")}` : null;
}

/** The given processes and every process below them, from one `ps` snapshot. */
function tree(roots: number[]): number[] {
  const rows = spawnSync("ps", ["-A", "-o", "pid=,ppid="], { encoding: "utf8" })
    .stdout.trim()
    .split("\n")
    .map((l) => l.trim().split(/\s+/).map(Number));
  const all = new Set(roots);
  for (let grew = true; grew;) {
    grew = false;
    for (const [pid = 0, ppid = 0] of rows)
      if (all.has(ppid) && !all.has(pid)) {
        all.add(pid);
        grew = true;
      }
  }
  return [...all];
}

const until = async (ok: () => boolean, ms: number): Promise<boolean> => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 100)))
    if (ok()) return true;
  return ok();
};

/** Starts the command with parts that sleep long and leave a child behind, signals it once four parts run. */
async function stopWith(
  sig: "SIGTERM" | "SIGINT",
  script?: string,
  { WAIT_FOR = "", ...extra }: Record<string, string> = {},
) {
  const d = world(script ? { script } : {});
  const pidFile = join(d, "log/pids");
  const pids = () =>
    existsSync(pidFile)
      ? readFileSync(pidFile, "utf8").trim().split("\n").filter(Boolean).map(Number)
      : [];
  const child = spawn("bash", [join(d, SCRIPT)], {
    cwd: d,
    env: {
      ...process.env,
      PATH: `${join(d, "bin")}:${process.env["PATH"]}`,
      CALLS: join(d, "log/calls.log"),
      DOCKER_LOG: join(d, "log/docker.log"),
      CI_DB_OUT: join(d, "out"),
      CHIA_PHAN_NHIP: "0.1",
      CHIA_PHAN_CUNG_LUC: "3",
      CI_DB_CONTAINER: "",
      DB_LANE: "t",
      PIDS: pidFile,
      SLEEP: "300",
      SLEEP_CHUAN_BI: "0.1",
      SLEEP_DEM: "0.1",
      ...extra,
    },
    stdio: "ignore",
  });
  const exited = new Promise<number | null>((res) => child.on("exit", (code) => res(code)));
  try {
    // Three browser parts and the second Postgres's chain, three processes each: the fake, a child it leaves running
    // in the background and the one it waits for.
    expect(await until(() => pids().length >= 12, 15_000)).toBe(true);
    const started = () =>
      readFileSync(join(d, "log/calls.log"), "utf8").includes(`${WAIT_FOR} start`);
    if (WAIT_FOR) {
      // The part named, and the three processes it leaves, on top of the four parts that started first.
      expect(await until(() => started() && pids().length >= 15, 15_000)).toBe(true);
    }
    const all = pids();
    const sent = Date.now();
    child.kill(sig);
    const code = await Promise.race([
      exited,
      new Promise<"hung">((r) => setTimeout(() => r("hung"), 25_000)),
    ]);
    await until(() => checkStopped(all) === null, 20_000 - (Date.now() - sent));
    return {
      d,
      code,
      stopped: checkStopped(all),
      docker: readFileSync(join(d, "log/docker.log"), "utf8"),
    };
  } finally {
    // Whatever the outcome, nothing this test started outlives it.
    for (const pid of tree([...pids(), ...(child.pid ? [child.pid] : [])]))
      if (alive(pid)) process.kill(pid, "SIGKILL");
  }
}

describe("dung giua chung (1Z-6)", () => {
  it.each([
    ["SIGTERM", 143],
    ["SIGINT", 130],
  ] as const)(
    "%s while three parts run: every part's process gone within 20 s, the second Postgres removed, exit %i",
    async (sig, code) => {
      const r = await stopWith(sig);
      expect(r.stopped).toBeNull();
      expect(r.code).toBe(code);
      expect(r.docker.trim().split("\n").at(-1)).toBe(`rm -f -v ${PG2}`);
      expect(existsSync(join(r.d, "log/container"))).toBe(false);
    },
    60_000,
  );

  it("break: a copy that stops only the parts' parent processes is caught", async () => {
    const broken = source().replace(/^\s*pids="\$\(cay \$goc\)"$/m, '  pids="$goc"');
    expect(broken).not.toBe(source());
    const r = await stopWith("SIGTERM", broken);
    expect(r.stopped).toMatch(/^1Z-6 HONG: left running/);
  }, 60_000);
});

// Row ci-bai-db-ba-luong (_acceptance/ci-bai-db-ba-luong, AC-5): the database tests in parts, one after the other on
// the second Postgres; four parts since row ci-e2e-db-muoi-lam-phan.
describe("bon phan noi duoi tren Postgres thu hai (HP-5) (ML-7)", () => {
  const at = (cs: Call[], ten: string) => cs.find((c) => c.ten === ten);
  /** "" when each database part starts only after the one before it ended, all on the second Postgres, else the pinned message. */
  const chainProblem = (cs: Call[]): string => {
    const chain = DB_PARTS.map((ten) => at(cs, ten)).filter((c) => c !== undefined);
    if (chain.length !== DB_PARTS.length) return "ML-7 HONG: a part did not run";
    if (chain.some((c, i) => i > 0 && c.start < chain[i - 1]!.end))
      return "ML-7 HONG: parts overlap";
    const ports = [...new Set(chain.map((c) => c.env["DB_PORT"]))].join();
    return ports === "55432" ? "" : `ML-7 HONG: ports ${ports}`;
  };
  /** "" when a run that lost the result of bai-db-4 is red and says so, else the pinned message. */
  const lostProblem = (r: Run): string =>
    r.code === 1 && /^ci-db-chia-phan: bai-db-4 HỎNG \(mã [1-9]\d*, /m.test(r.text)
      ? ""
      : "ML-7 HONG: a part without a result is green";

  it("--in prints the sixteen parts of ci.yml", () => {
    const r = run(world(), {}, ["--in"]);
    const ci = ciParts(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8"));
    expect(ci).toHaveLength(16);
    expect(comparePlan(parsePlan(r.text), ci)).toBeNull();
  });

  it("one container; each database part after the one before, on its port, while browser parts still run; 18 steps", () => {
    const d = world();
    // The four parts last less than the pool, so the last one overlaps it.
    const short = Object.fromEntries(
      DB_PARTS.map((p) => [`SLEEP_${p.toUpperCase().replaceAll("-", "_")}`, "0.1"]),
    );
    const r = run(d, { SLEEP: "0.8", ...short });
    const cs = calls(r.calls);
    expect(r.docker.filter((l) => l.startsWith("run "))).toHaveLength(1);
    expect(chainProblem(cs)).toBe("");
    for (const ten of ["bai-db-1", "bai-db-3", "bai-db-4"])
      expect(at(cs, ten)?.env).toMatchObject({ BUOC: `chuan-bi ${ten}`, CONT: PG2 });
    const poolEnd = Math.max(...cs.filter((c) => BROWSER.includes(c.ten)).map((c) => c.end));
    expect(at(cs, "bai-db-4")!.start).toBeLessThan(poolEnd);
    expect(r.last).toMatch(/^ci-db-chia-phan: 18\/18 bước đạt \(\d+ giây\)$/);
    expect(r.code).toBe(0);
  });

  it("each part has its own log, result line and seconds", () => {
    const d = world();
    const r = run(d, { SLEEP: "0.1", SLEEP_CACH_LY_BAI_DB: "5.2" });
    const seconds = (ten: string) =>
      Number(
        new RegExp(`^ci-db-chia-phan: ${ten} đạt \\(mã 0, (\\d+) giây\\)$`, "m").exec(r.text)?.[1],
      );
    expect(seconds("cach-ly-bai-db")).toBeGreaterThanOrEqual(5);
    // A part whose seconds were counted from the start of the chain would read 5 or more.
    expect(seconds("bai-db-1")).toBeLessThan(5);
    for (const ten of DB_PARTS)
      expect(readFileSync(join(d, "out/nhat-ky", `${ten}.log`), "utf8")).toContain(
        `phan ${ten}: dong nhat ky`,
      );
  });

  it("the first part red: the others still run, only the first is named", () => {
    const r = run(world(), { SLEEP: "0.1", FAIL_CACH_LY_BAI_DB: "1" });
    expect(chainProblem(calls(r.calls))).toBe("");
    expect(r.last).toMatch(/— HỎNG: cach-ly-bai-db$/);
    expect(r.code).toBe(1);
  });

  it("stopped while a later part runs: nothing left running, the container removed", async () => {
    const r = await stopWith("SIGTERM", undefined, {
      SLEEP_CACH_LY_BAI_DB: "0.1",
      WAIT_FOR: "bai-db-1",
    });
    expect(r.stopped).toBeNull();
    expect(r.code).toBe(143);
    expect(existsSync(join(r.d, "log/container"))).toBe(false);
  }, 60_000);

  it("break: a copy that runs the database parts at once is caught", () => {
    const copy = source().replace(/^( *)chay_phan_pg2 "\$ten"$/m, '$1chay_phan_pg2 "$ten" &');
    expect(copy).not.toBe(source());
    const cs = calls(run(world({ script: copy }), { SLEEP: "0.5" }).calls);
    expect(chainProblem(cs)).toBe("ML-7 HONG: parts overlap");
  });

  it("a chain that dies before the last part leaves a red part, never a green run", () => {
    const copy = source().replace(
      /^( *)chay_phan_pg2 "\$ten"$/m,
      '$1[ "$ten" = bai-db-4 ] && return 0\n$1chay_phan_pg2 "$ten"',
    );
    expect(copy).not.toBe(source());
    expect(lostProblem(run(world({ script: copy }), { SLEEP: "0.1" }))).toBe("");
  });

  it("break: a copy that passes over a part without a result is caught", () => {
    const copy = source()
      .replace(
        /^( *)chay_phan_pg2 "\$ten"$/m,
        '$1[ "$ten" = bai-db-4 ] && return 0\n$1chay_phan_pg2 "$ten"',
      )
      .replace(/^( *)ghi_thieu "\$ma"$/m, "$1:")
      .replace('[ -z "$hong" ] && [ "$dat" -eq "$TONG" ]', '[ -z "$hong" ]');
    // Three edits, each of which must bite: the part dropped, the missing result passed over, the count not checked.
    expect(copy).toContain('[ "$ten" = bai-db-4 ] && return 0');
    expect(copy).not.toContain('ghi_thieu "$ma"');
    expect(copy).not.toContain('[ "$dat" -eq "$TONG" ]');
    expect(lostProblem(run(world({ script: copy }), { SLEEP: "0.1" }))).toBe(
      "ML-7 HONG: a part without a result is green",
    );
  });
});
