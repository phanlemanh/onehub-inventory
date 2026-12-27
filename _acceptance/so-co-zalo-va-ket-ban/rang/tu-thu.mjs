#!/usr/bin/env node
// Says whether chay.sh hears a red: `node tu-thu.mjs`. Every command that an eval runs is a stand-in here (npx, node, bash,
// python3, make), so nothing of the product runs. Each eval runs once with all of them green, then once for each command
// it called with that one red: chay.sh must exit other than 0, and must call nothing after it. Then the same on chay.sh
// with one stop taken out, which has to be caught.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "chay.sh");
const EVALS = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10", "E11", "E12", "anh", "dien-lai"];
/** What each command is, in the words of the list below. */
const FAKE = `#!/bin/sh
case "$(basename "$0") $*" in
  "npx vitest"*vitest.db.config.ts*) kind=database ;;
  "npx vitest"*) kind=unit ;;
  "npx playwright"*) kind=browser ;;
  "node "*) kind="node $(basename "$1")" ;;
  *) kind="$(basename "$0") $(basename "$1")" ;;
esac
echo "$kind" >> "$TU_THU_LOG"
[ "$kind" != "$TU_THU_RED" ]
`;
const KINDS = ["unit", "database", "browser", "node pha.mjs", "bash cach-ly.sh"];

const bash = process.env.PATH.split(delimiter)
  .map((dir) => join(dir, "bash"))
  .find((path) => existsSync(path));
const dir = mkdtempSync(join(tmpdir(), "tu-thu-"));
const log = join(dir, "log");
writeFileSync(join(dir, "fake"), FAKE);
chmodSync(join(dir, "fake"), 0o755);
for (const name of ["npx", "node", "bash", "python3", "make"]) symlinkSync("fake", join(dir, name));

/** One eval of the script `text`, with the command `red` failing: how it ended and what it called. */
function run(text, id, red = "") {
  writeFileSync(log, "");
  const r = spawnSync(bash, ["-c", text, SCRIPT, id], {
    encoding: "utf8",
    env: { ...process.env, PATH: dir + delimiter + process.env.PATH, TU_THU_LOG: log, TU_THU_RED: red },
  });
  return { status: r.status, called: readFileSync(log, "utf8").split("\n").filter(Boolean), err: r.stderr };
}

/** What chay.sh does not hear, one line each. */
function deaf(text) {
  const found = [];
  const seen = new Set();
  let runs = 0;
  for (const id of EVALS) {
    const green = run(text, id);
    if (green.status !== 0 || green.called.length === 0)
      found.push(`${id} does not end green with every command green: ${green.err.trim()}`);
    for (const kind of new Set(green.called)) {
      seen.add(kind);
      runs += 1;
      const { status, called } = run(text, id, kind);
      if (status === 0) found.push(`${id} exits 0 with «${kind}» red`);
      else if (called.at(-1) !== kind) found.push(`${id} goes on to «${called.at(-1)}» after «${kind}» was red`);
    }
  }
  for (const kind of KINDS) if (!seen.has(kind)) found.push(`no eval runs «${kind}»`);
  return { found, runs };
}

let ok;
try {
  const text = readFileSync(SCRIPT, "utf8");
  const { found, runs } = deaf(text);
  for (const line of found) console.error(line);
  ok = found.length === 0;
  console.log(`${EVALS.length} commands, ${runs} reds, ${found.length} not heard`);
  const stops = text.split(" || return 1\n").length - 1;
  for (let n = 1; ok && n <= stops; n += 1) {
    let at = 0;
    const without = text.replaceAll(" || return 1\n", (stop) => ((at += 1) === n ? "\n" : stop));
    const missed = deaf(without).found;
    if (missed.length === 0) ok = false;
    console.log(missed.length ? `without stop ${n}: red with «${missed[0]}»` : `without stop ${n}: STAYED GREEN`);
  }
  if (stops === 0) ok = false;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
