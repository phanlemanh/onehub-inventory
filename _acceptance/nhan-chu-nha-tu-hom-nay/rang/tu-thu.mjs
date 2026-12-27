#!/usr/bin/env node
// Whether chay.sh says red when a part of it is red: `node tu-thu.mjs`. Every command an eval runs is replaced by a stand-in that
// only counts, and made to fail one at a time; the script has to leave with a code other than 0 each time, and to stop there. Then
// each eval in a tree without its test files, where it has to fail before it runs anything. Then each one on another Node than 24, and
// on none: it leaves with 97, a broken machine to the grader, and runs nothing. No test, database or browser is started.
// The tries run side by side, each with a log of its own: one after another they are too slow for the machine of the pull request.
import { spawn } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = "_acceptance/nhan-chu-nha-tu-hom-nay/rang";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const EVALS = Array.from({ length: 12 }, (_, i) => `E${i + 1}`);
// `bash` is here for the script it runs inside; chay.sh itself is started by its full path.
const COMMANDS = ["npx", "node", "bash", "make", "python3"];
// Which Node this is gets an answer and is not counted: chay.sh asks it before everything else.
const STAND_IN = `#!/bin/sh
if [ "$*" = "-p process.version" ]; then echo "$TU_THU_NODE"; [ -n "$TU_THU_NODE" ]; exit; fi
echo "\${0##*/} $*" >> "$TU_THU_LOG"
[ "$(wc -l < "$TU_THU_LOG")" -ne "$TU_THU_RED" ]
`;

const dir = mkdtempSync(join(tmpdir(), "tu-thu-"));
const bin = join(dir, "bin");
const wrong = [];
let tries = 0;
let free = availableParallelism();
const waiting = [];

/** Runs one eval with its nth command red (0: none), and says how it left and what it ran. */
async function run(root, id, red, node = "v24.0.0") {
  if (free > 0) free -= 1;
  else await new Promise((go) => waiting.push(go));
  tries += 1;
  const log = join(dir, `log-${tries}`);
  const status = await new Promise((left, failed) => {
    spawn("/bin/bash", [join(root, HERE, "chay.sh"), id], {
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, TU_THU_LOG: log, TU_THU_RED: String(red), TU_THU_NODE: node },
      stdio: "ignore",
    })
      .on("error", failed)
      .on("close", left);
  });
  const next = waiting.shift();
  if (next) next();
  else free += 1;
  return { status, ran: existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [] };
}

async function tryOut(id, bare) {
  const whole = await run(ROOT, id, 0);
  if (whole.status !== 0) wrong.push(`${id}: leaves with ${whole.status} though nothing is red`);
  // Its tests and its red side, or the log of the trial.
  if (whole.ran.length < 2) wrong.push(`${id}: runs only ${whole.ran.length} command(s)`);
  await Promise.all(
    whole.ran.map(async (command, i) => {
      const { status, ran } = await run(ROOT, id, i + 1);
      if (status === 0) wrong.push(`${id}: leaves with 0 though this is red: ${command}`);
      else if (ran.length !== i + 1) wrong.push(`${id}: goes on after this is red: ${command}`);
    }),
  );
  const missing = await run(bare, id, 0);
  if (missing.status === 0) wrong.push(`${id}: leaves with 0 though its files are not there`);
  if (missing.ran.length > 0) wrong.push(`${id}: runs ${missing.ran[0]} though its files are not there`);
  for (const node of ["v26.7.0", "v2.24.0", ""]) {
    const other = await run(ROOT, id, 0, node);
    if (other.status !== 97) wrong.push(`${id}: leaves with ${other.status} on Node «${node}»`);
    if (other.ran.length > 0) wrong.push(`${id}: runs ${other.ran[0]} on Node «${node}»`);
  }
}

try {
  mkdirSync(bin);
  for (const name of COMMANDS) {
    writeFileSync(join(bin, name), STAND_IN);
    chmodSync(join(bin, name), 0o755);
  }
  const bare = join(dir, "bare");
  mkdirSync(join(bare, HERE), { recursive: true });
  copyFileSync(join(ROOT, HERE, "chay.sh"), join(bare, HERE, "chay.sh"));

  await Promise.all(EVALS.map((id) => tryOut(id, bare)));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
for (const line of wrong.toSorted()) console.error(line);
console.log(`${tries} tries, ${wrong.length} wrong`);
process.exit(wrong.length === 0 ? 0 : 1);
