// E8 over three Postgres (taken from rang/ba-lan.mjs of nap-tep-xoa-chu-goc): each lane has its own, takes the next test file from one list, and runs one file at a time.
// Usage: node ba-lan.mjs <folder for the logs> <test file>...
// 0 every file green · 1 a file red, or without a result · 2 a wrong list · 3 not measured, a Postgres did not come up.
// One lane took longer than the whole re-pin budget of the repository; the files and what they check are the same.
import { execFile, spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

const LANES = Number(process.env.BA_LAN_LANES ?? 3);
const READY_S = Number(process.env.BA_LAN_READY_S ?? 60);
const SIGNALS = { SIGHUP: 129, SIGINT: 130, SIGTERM: 143 };
const docker = (...args) => promisify(execFile)("docker", args);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const firstLine = (e) => String(e.stderr || e.message).trim().split("\n")[0];

const [out, ...files] = process.argv.slice(2);
const refuse = (why) => {
  console.error(`E8: ${why}`);
  process.exit(2);
};
if (!Number.isInteger(LANES) || LANES < 1) refuse("BA_LAN_LANES has to be a whole number from 1");
if (!out || files.length === 0) refuse("no file to run");
for (const [i, f] of files.entries()) {
  if (files.indexOf(f) !== i) refuse(`${f} is in the list twice`);
  if (!existsSync(f)) refuse(`${f} is not there`);
}
mkdirSync(out, { recursive: true });

// The process id keeps two runs on one machine apart; Docker picks a free port.
const lanes = Array.from({ length: LANES }, (_, i) => `kbp-e8-${process.pid}-${i + 1}`);
const containers = lanes.map((lane) => `onehub-inventory-db-${lane}`);
const running = new Set();
const RUNNING = join(out, "running");
const note = () => writeFileSync(RUNNING, [...running].join("\n"));
note();

// Killed outright, this process can take nothing away. A watcher of its own group does it then, and more than once: a
// Postgres Docker was still making at that moment comes up after the first time.
spawn(
  "bash",
  [
    "-c",
    `while kill -0 "$1" 2>/dev/null; do sleep 1; done
     while read -r pid || [ -n "$pid" ]; do [ -n "$pid" ] && kill -KILL -- "-$pid"; done < "$2"
     shift 2; for _ in 1 2 3 4 5 6; do docker rm -f -v "$@"; sleep 2; done`,
    "ba-lan-canh",
    String(process.pid),
    resolve(RUNNING),
    ...containers,
  ],
  { detached: true, stdio: "ignore" },
).unref();

const killFiles = () => {
  for (const pid of running)
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      // It ended by itself in between.
    }
};
const takeAway = () => docker("rm", "-f", "-v", ...containers).catch(() => {});

let stopped = false;
/** The Postgres Docker is making now: a stop waits for it, or it would come up with nobody left to take it away. */
let making = Promise.resolve();
for (const [signal, code] of Object.entries(SIGNALS))
  process.on(signal, async () => {
    if (stopped) return;
    stopped = true;
    killFiles();
    running.clear();
    note();
    await making.catch(() => {});
    await takeAway();
    console.error(`E8: stopped by ${signal}`);
    process.exit(code);
  });

async function startPostgres(name) {
  if (stopped) throw new Error("stopped");
  making = docker(
    ...["run", "-d", "--rm", "--name", name, "-e", "POSTGRES_PASSWORD=local-only"],
    ...["-p", "127.0.0.1::5432", "postgres:16"],
  );
  await making;
  // Over TCP: while it sets itself up, Postgres answers on its socket alone, and then restarts.
  for (const end = Date.now() + READY_S * 1000; ; await pause(500)) {
    const up = await docker("exec", name, "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-q").then(
      () => true,
      () => false,
    );
    if (up) break;
    if (Date.now() > end) throw new Error(`${name} does not answer after ${READY_S} s`);
  }
  const { stdout } = await docker("port", name, "5432/tcp");
  return stdout.trim().split("\n")[0].split(":").pop();
}

/** What is wrong with the run of one file, or null; `passed` counts its green cases. */
function verdict(file, json, code, signal) {
  if (signal) return { why: `died (${signal})` };
  let result;
  try {
    result = JSON.parse(readFileSync(json, "utf8"));
  } catch {
    return { why: `no result, ended with ${code}` };
  }
  const named = result.testResults.map((r) => r.name);
  if (named.length !== 1 || !named[0].endsWith(`/${file}`)) return { why: "the result is of another file" };
  const failed = result.numFailedTests;
  if (failed > 0) return { why: `${failed} case${failed > 1 ? "s" : ""} failed` };
  if (code !== 0) return { why: `ended with ${code}` };
  if (!(result.numPassedTests > 0)) return { why: "no case passed" };
  return { why: null, passed: result.numPassedTests };
}

function runFile(file, lane, port) {
  const base = join(out, file.split("/").pop().replace(".db.test.ts", ""));
  const json = resolve(`${base}.json`);
  const log = createWriteStream(`${base}.log`);
  const child = spawn(
    "npx",
    [
      ...["vitest", "run", "-c", "vitest.db.config.ts", file],
      ...["--reporter=verbose", "--reporter=json", `--outputFile.json=${json}`],
    ],
    // A group of its own, so that a stop reaches the workers of vitest too.
    { detached: true, env: { ...process.env, DB_LANE: lane, DB_PORT: port }, stdio: ["ignore", "pipe", "pipe"] },
  );
  running.add(child.pid);
  note();
  child.stdout.pipe(log, { end: false });
  child.stderr.pipe(log, { end: false });
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", (code, signal) => {
      running.delete(child.pid);
      note();
      log.end(() => done({ ...verdict(file, json, code, signal), log: `${base}.log` }));
    });
  });
}

const began = Date.now();
let ports;
try {
  ports = [];
  for (const name of containers) ports.push(await startPostgres(name));
} catch (e) {
  if (!stopped) {
    await takeAway();
    console.error(`E8: NOT MEASURED, a Postgres did not come up: ${firstLine(e)}`);
    process.exit(3);
  }
}

// The biggest files first, so that no lane is left with a long one at the end.
const waiting = [...files].sort((a, b) => statSync(b).size - statSync(a).size);
const results = new Map();
async function lane(i) {
  while (!stopped && waiting.length > 0) {
    const file = waiting.shift();
    const from = Date.now();
    const r = await runFile(file, lanes[i], ports[i]);
    if (stopped) return;
    results.set(file, r);
    const took = `${Math.round((Date.now() - from) / 1000)} s, lane ${i + 1}`;
    if (!r.why) console.log(`green ${file}: ${r.passed} cases (${took})`);
    else console.log(`${readFileSync(r.log, "utf8")}\nRED ${file}: ${r.why} (${took})`);
  }
}
const ends = await Promise.allSettled(lanes.map((_, i) => lane(i)));

if (!stopped) {
  await takeAway();
  for (const e of ends) if (e.status === "rejected") console.log(`RED a lane stopped: ${firstLine(e.reason)}`);
  // Counted from the list that was asked for, not from what came back.
  const red = files.filter((f) => results.get(f)?.why !== null);
  for (const f of red) console.log(`RED ${f}: ${results.get(f)?.why ?? "never ran"}`);
  const cases = [...results.values()].reduce((sum, r) => sum + (r.passed ?? 0), 0);
  console.log(
    `E8: ${files.length - red.length} of ${files.length} files green, ${cases} cases passed, ${Math.round((Date.now() - began) / 1000)} s`,
  );
  process.exit(red.length > 0 || ends.some((e) => e.status === "rejected") ? 1 : 0);
}
