// Starts a trial with the real Zalo, or its rehearsal, for a record: `launch({ record })` from its rang/thu-that.mjs.
// A real one needs the commit that is going to be graded as its only word, and starts nothing when this folder holds another one or any
// file that is not committed, a screen too: the owner compares the screens with the phone. The keys are made for this run and never shown.
// The second phone's number is typed into the product, so the trial has a Postgres of its own, in memory, that ends with it.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { OWNER_FILE, sweepDead } from "./don-dung-tam.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();

/** Why a real trial may not start for `tip`, or null. `loose` are the files that are not committed. */
export function mayNotStart(tip, head, loose, hasLibrary) {
  if (!/^[0-9a-f]{40}$/.test(tip ?? ""))
    return "Thiếu mã commit đem chấm: thu-that.mjs <40 chữ số của commit>";
  if (tip !== head) return `Thư mục này đang ở ${head}, không phải commit đem chấm ${tip}`;
  if (loose.length > 0) return `Còn tệp chưa commit, chưa thử được:\n${loose.join("\n")}`;
  return hasLibrary ? null : "Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo";
}

/** What is not committed in this folder, but for the log of an earlier trial of this record: the next one writes over it. */
export function looseFiles(folder, record) {
  const but = `:(exclude)_acceptance/${record}/evidence/thu-that.jsonl`;
  return execFileSync(
    "git",
    ["-C", folder, "status", "--porcelain", "--untracked-files=all", "--", ".", but],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter(Boolean);
}

export function launch({ record }) {
  const [word] = process.argv.slice(2);
  const rehearsal = word === "dien-lai";
  const tip = rehearsal ? git("rev-parse", "HEAD") : word;
  if (!rehearsal) {
    const why = mayNotStart(
      tip,
      git("rev-parse", "HEAD"),
      looseFiles(root, record),
      existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json")),
    );
    if (why) {
      console.error(why);
      process.exit(1);
    }
  }
  const folder = runFolder(join(tmpdir(), "zalo-thu-that"));
  trialRun(
    "npx",
    [
      ...["playwright", "test", "-c", `_acceptance/${record}/rang/playwright.config.ts`],
      // A folder inside: Playwright empties the one it is given.
      ...["--output", join(folder, "ra"), ...(rehearsal ? [] : ["--headed"])],
    ],
    {
      // No setting of a machine reaches the trial: its database is its own.
      DATABASE_URL: "",
      MIGRATE_DATABASE_URL: "",
      // A run that failed writes down no page: the number stands on it.
      PLAYWRIGHT_NO_COPY_PROMPT: "1",
      ZALO_RANG: "thu-that.pw.ts",
      ZALO_THU_DINH: tip,
      // The trial writes into the record on purpose (tests/e2e-db/canh-ho-so.ts); a rehearsal does not.
      ...(rehearsal ? { ZALO_DIEN_LAI: "1" } : { ZALO_THU_CHUP: "1" }),
    },
  )
    .finally(() => rmSync(folder, { recursive: true, force: true }))
    .then(
      (status) => process.exit(status),
      (error) => {
        console.error(error);
        process.exit(1);
      },
    );
}

/** A folder for this trial under `base`; those of trials that died without removing theirs are removed first. */
export function runFolder(base) {
  sweepDead(base);
  const mine = join(base, `${process.pid}`);
  mkdirSync(mine, { recursive: true });
  writeFileSync(join(mine, OWNER_FILE), `${process.pid}\n`);
  return mine;
}

const DATA = "/var/lib/postgresql/data";
/**
 * A Postgres of this trial alone, with its data in memory. It lives as long as this process holds the other end of its input: however
 * this process ends, the system closes that end, and Docker removes what is left. Switched off, a machine keeps nothing.
 */
async function scratchPostgres() {
  const lane = `thu-${process.pid}`;
  const name = `onehub-inventory-db-${lane}`;
  const box = spawn(
    "docker",
    [
      ...["run", "--rm", "-i", "--name", name, "--log-driver", "none", "--tmpfs", DATA],
      ...[
        "-e",
        "POSTGRES_PASSWORD=local-only",
        "-p",
        "127.0.0.1::5432",
        "--entrypoint",
        "sh",
        "postgres:16",
      ],
      ...["-c", "docker-entrypoint.sh postgres > /dev/null 2>&1 & cat > /dev/null"],
    ],
    // A group of its own: a Ctrl-C reaches this process, which ends the run first.
    { detached: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  let ended = false;
  const over = new Promise((done) => {
    box.once("error", done);
    box.once("exit", done);
  }).then(() => void (ended = true));
  box.stdin.on("error", () => {});
  const ask = (...args) => spawnSync("docker", args, { encoding: "utf8" });
  // Asked at its address: while it is being made, Postgres answers inside the box only.
  for (
    let left = 240;
    ask("exec", name, "pg_isready", "-qh", "127.0.0.1", "-U", "postgres").status !== 0;
    left--
  ) {
    if (ended || left === 0)
      throw new Error("Không dựng được cơ sở dữ liệu tạm: mở Docker rồi chạy lại.");
    await new Promise((next) => setTimeout(next, 250));
  }
  return {
    lane,
    port: ask("port", name, "5432/tcp").stdout.trim().split(":").at(-1),
    close: () => (box.stdin.end(), over),
  };
}

/** Every process that came from this one, whatever group it is in. */
function startedBy(pid) {
  const { stdout } = spawnSync("ps", ["-axo", "pid=,ppid="], { encoding: "utf8" });
  const all = stdout.split("\n").map((line) => line.trim().split(/\s+/).map(Number));
  const below = (from) => all.filter(([, by]) => by === from).flatMap(([id]) => [id, ...below(id)]);
  return below(pid);
}

/**
 * Runs a command on a scratch Postgres of its own and gives how it ended. Interrupted, it tells the command, and does not wait for it
 * longer than `patience`; interrupted again, not at all.
 */
export async function trialRun(command, args, env, patience = 15_000) {
  let told = 0;
  let tell = () => {};
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => (told++, tell()));
  const db = await scratchPostgres();
  try {
    if (told) return 130;
    const run = spawn(command, args, {
      ...{ cwd: root, detached: true, stdio: ["ignore", "inherit", "inherit"] },
      env: { ...process.env, ...env, DB_LANE: db.lane, DB_PORT: db.port },
    });
    const end = (pid, signal) => {
      try {
        process.kill(pid, signal);
      } catch {
        // Nothing of it is left.
      }
    };
    // A run that does not listen cannot stop what it started, which stands in groups of its own: the product and the browser.
    const kill = () => {
      for (const pid of [...startedBy(run.pid), -run.pid]) end(pid, "SIGKILL");
    };
    tell = () => {
      if (told > 1) return kill();
      end(-run.pid, "SIGINT");
      setTimeout(kill, patience).unref();
    };
    const status = await new Promise((done) => {
      run.once("error", () => done(1));
      run.once("exit", (code) => done(code ?? 1));
    });
    return told ? 130 : status;
  } finally {
    await db.close();
  }
}
