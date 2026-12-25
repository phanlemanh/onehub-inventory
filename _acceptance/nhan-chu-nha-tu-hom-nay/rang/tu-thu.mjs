#!/usr/bin/env node
// Whether chay.sh says red when a part of it is red: `node tu-thu.mjs`. Every command an eval runs is replaced by a stand-in that
// only counts, and made to fail one at a time; the script has to leave with a code other than 0 each time, and to stop there. Then
// each eval in a tree without its test files, where it has to fail before it runs anything. No test, database or browser is started.
import { spawnSync } from "node:child_process";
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
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = "_acceptance/nhan-chu-nha-tu-hom-nay/rang";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const EVALS = Array.from({ length: 12 }, (_, i) => `E${i + 1}`);
// `bash` is here for the script it runs inside; chay.sh itself is started by its full path.
const COMMANDS = ["npx", "node", "bash", "make", "python3"];
const STAND_IN = `#!/bin/sh
echo "\${0##*/} $*" >> "$TU_THU_LOG"
[ "$(wc -l < "$TU_THU_LOG")" -ne "$TU_THU_RED" ]
`;

const dir = mkdtempSync(join(tmpdir(), "tu-thu-"));
const bin = join(dir, "bin");
const log = join(dir, "log");

/** Runs one eval with its nth command red (0: none), and says how it left and what it ran. */
function run(root, id, red) {
  rmSync(log, { force: true });
  const { status } = spawnSync("/bin/bash", [join(root, HERE, "chay.sh"), id], {
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, TU_THU_LOG: log, TU_THU_RED: String(red) },
    encoding: "utf8",
  });
  const ran = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [];
  return { status, ran };
}

const wrong = [];
let tries = 0;
try {
  mkdirSync(bin);
  for (const name of COMMANDS) {
    writeFileSync(join(bin, name), STAND_IN);
    chmodSync(join(bin, name), 0o755);
  }
  const bare = join(dir, "bare");
  mkdirSync(join(bare, HERE), { recursive: true });
  copyFileSync(join(ROOT, HERE, "chay.sh"), join(bare, HERE, "chay.sh"));

  for (const id of EVALS) {
    const whole = run(ROOT, id, 0);
    tries += 1;
    if (whole.status !== 0) wrong.push(`${id}: leaves with ${whole.status} though nothing is red`);
    // Its tests and its red side, or the log of the trial.
    if (whole.ran.length < 2) wrong.push(`${id}: runs only ${whole.ran.length} command(s)`);
    whole.ran.forEach((command, i) => {
      const { status, ran } = run(ROOT, id, i + 1);
      tries += 1;
      if (status === 0) wrong.push(`${id}: leaves with 0 though this is red: ${command}`);
      else if (ran.length !== i + 1) wrong.push(`${id}: goes on after this is red: ${command}`);
    });
    const missing = run(bare, id, 0);
    tries += 1;
    if (missing.status === 0) wrong.push(`${id}: leaves with 0 though its files are not there`);
    if (missing.ran.length > 0) wrong.push(`${id}: runs ${missing.ran[0]} though its files are not there`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
for (const line of wrong) console.error(line);
console.log(`${tries} tries, ${wrong.length} wrong`);
process.exit(wrong.length === 0 ? 0 : 1);
