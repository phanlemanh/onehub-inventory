// Row 1z (_acceptance/ci-db-chia-phan-tren-may): `make ci-db-chia-phan`, the database suite split on a machine the way
// CI splits it. The real db/scripts/ci-db-chia-phan.sh runs in a scratch git repository where db/scripts/ci-db.sh,
// docker and the parts are fakes that log what they were given and fail on demand. Blocks are named «(1Z-<n>)» after
// the criteria; _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh runs one block at a time.
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

/** The conversion rule of AC-1: the nine browser parts drop chuan-bi (Postgres 1 runs it once), cach-ly-bai-db keeps it. */
export function onMachine(parts: Part[]): Part[] {
  return parts.map((p) =>
    p.phan === "cach-ly-bai-db"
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
  *" bai-db "*) ten=cach-ly-bai-db ;;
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
  echo $$ >> "$PIDS"; sleep 300 & echo $! >> "$PIDS"
fi
sleep "$ngu"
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
  port) echo "127.0.0.1:55432"; exit 0 ;;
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

describe("ke hoach muoi phan khop ci.yml (1Z-1)", () => {
  const workflow = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  const ci = ciParts(workflow);
  const plan = () => {
    const d = world();
    const r = run(d, {}, ["--in"]);
    expect(r.code).toBe(0);
    return { plan: parsePlan(r.text), calls: r.calls, docker: r.docker };
  };

  it("the CI matrix has the ten agreed parts", () => {
    expect(ci.map((p) => p.phan)).toEqual([
      "cach-ly-bai-db",
      "khong-phien",
      ...["360", "414", "1024", "1440"].flatMap((k) => [`co-phien-${k}-1`, `co-phien-${k}-2`]),
    ]);
  });

  it("--in prints the CI matrix under the conversion rule, and touches nothing", () => {
    const p = plan();
    expect(comparePlan(p.plan, ci)).toBeNull();
    expect(p.plan.find((x) => x.phan === "cach-ly-bai-db")?.buoc).toBe("chuan-bi cach-ly bai-db");
    expect(p.plan.find((x) => x.phan === "co-phien-414-2")).toEqual({
      phan: "co-phien-414-2",
      buoc: "co-phien",
      kho: "414",
      nua: "2/2",
    });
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
