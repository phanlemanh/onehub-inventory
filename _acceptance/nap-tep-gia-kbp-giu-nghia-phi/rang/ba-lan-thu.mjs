// The three lanes of E8 (ba-lan.mjs), tried with a made-up docker and a made-up npx put first in PATH: no Postgres, no vitest.
// Run: node --test _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/ba-lan-thu.mjs
// What a made-up test file does is in its name: xanh green, do red, chet killed, cam ends 0 and says nothing, rong ends 0 with no
// case passed, khac reports another file, loi-ngoai ends 1 with every case green, cham never ends.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const RUNNER = join(dirname(fileURLToPath(import.meta.url)), "ba-lan.mjs");
const worlds = [];
// A case that goes red leaves its made-up files running, as it should: they are taken away here, by the folder in their name.
after(() => {
  for (const dir of worlds) {
    for (const pid of ran({ dir }).map((r) => Number(r[3])))
      if (spawnSync("ps", ["-o", "command=", "-p", String(pid)], { encoding: "utf8" }).stdout.includes(dir))
        process.kill(pid, "SIGKILL");
    rmSync(dir, { recursive: true, force: true });
  }
});

const DOCKER = `#!/bin/bash
# run keeps a mark for the container and one for its volume; only "rm -f -v" takes both away.
say() { echo "$*" >> "$FAKE/docker.log"; }
case "$1" in
  run) while [ $# -gt 0 ]; do [ "$1" = --name ] && name="$2"; shift; done
       n=$(ls "$FAKE/asked" | wc -l); touch "$FAKE/asked/$name"
       if [ "$n" -eq "\${FAKE_NO_START:-99}" ]; then echo "no room for $name" >&2; exit 125; fi
       sleep "\${FAKE_SLOW:-0}"; say "run $name"; touch "$FAKE/up/$name" "$FAKE/volume/$name" ;;
  port) echo "127.0.0.1:$((6000 + $(ls "$FAKE/asked" | grep -n "^$2$" | cut -d: -f1)))" ;;
  exec) [ -z "\${FAKE_NEVER_READY:-}" ] ;;
  rm) shift; v=""; for a in "$@"; do case "$a" in -v) v=1 ;; -*) ;; *) say "rm $a"; rm -f "$FAKE/up/$a"; [ -n "$v" ] && rm -f "$FAKE/volume/$a" ;; esac; done; exit 0 ;;
esac`;

const NPX = `#!/usr/bin/env node
const { appendFileSync, writeFileSync } = require("node:fs");
const args = process.argv.slice(2);
const file = args.find((a) => a.endsWith(".db.test.ts"));
const out = args.find((a) => a.startsWith("--outputFile.json="))?.split("=")[1];
const is = (kind) => file.includes("/" + kind + "-");
const say = (name, passed, failed) =>
  writeFileSync(out, JSON.stringify({ numPassedTests: passed, numFailedTests: failed, numPendingTests: 0, testResults: [{ name: process.cwd() + "/" + name }] }));
appendFileSync(process.env.FAKE + "/npx.log", [file, process.env.DB_LANE, process.env.DB_PORT, process.pid].join(" ") + "\\n");
if (is("cham")) setInterval(() => {}, 1000);
else if (is("chet")) process.kill(process.pid, "SIGKILL");
else if (is("do")) { say(file, 2, 1); console.log("the red case of " + file); process.exitCode = 1; }
else if (is("cam")) process.exitCode = 0;
else if (is("rong")) say(file, 0, 0);
else if (is("khac")) say("tests/db/another.db.test.ts", 3, 0);
else if (is("loi-ngoai")) { say(file, 3, 0); process.exitCode = 1; }
else setTimeout(() => say(file, 3, 0), 30);`;

function world(kinds) {
  const dir = mkdtempSync(join(tmpdir(), "ba-lan-thu-"));
  worlds.push(dir);
  for (const d of ["bin", "asked", "up", "volume", "tests/db"]) mkdirSync(join(dir, d), { recursive: true });
  for (const [name, text] of [["docker", DOCKER], ["npx", NPX]]) {
    writeFileSync(join(dir, "bin", name), text);
    chmodSync(join(dir, "bin", name), 0o755);
  }
  const files = kinds.map((kind, i) => `tests/db/${kind}-${i}.db.test.ts`);
  files.forEach((f) => writeFileSync(join(dir, f), "//\n"));
  return { dir, files };
}

function start(w, files, env = {}) {
  const child = spawn(process.execPath, [RUNNER, join(w.dir, "out"), ...files], {
    cwd: w.dir,
    env: { ...process.env, PATH: `${join(w.dir, "bin")}:${process.env.PATH}`, FAKE: w.dir, ...env },
  });
  let text = "";
  child.stdout.on("data", (d) => (text += d));
  child.stderr.on("data", (d) => (text += d));
  const done = new Promise((resolve) =>
    child.on("close", (code, signal) => resolve({ code, signal, text })),
  );
  return { child, done };
}
const run = (w, files = w.files, env) => start(w, files, env).done;

const lines = (w, log) =>
  existsSync(join(w.dir, log)) ? readFileSync(join(w.dir, log), "utf8").trim().split("\n") : [];
const ran = (w) => lines(w, "npx.log").map((l) => l.split(" "));
const left = (w) => [...readdirSync(join(w.dir, "up")), ...readdirSync(join(w.dir, "volume"))];
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
async function until(what, check, ms = 15_000) {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 50)))
    if (check()) return;
  assert.fail(`waited ${ms} ms: ${what}`);
}
const green = (n) => Array(n).fill("xanh");

test("54 green files: each runs once, over three Postgres of their own, and all three go with their volume", async () => {
  const w = world(green(54));
  const { code, text } = await run(w);
  assert.equal(code, 0, text);
  assert.deepEqual(ran(w).map((r) => r[0]).sort(), [...w.files].sort());
  assert.equal(new Set(ran(w).map((r) => r[1])).size, 3, "three lane names");
  assert.equal(new Set(ran(w).map((r) => r[2])).size, 3, "three ports");
  assert.match(text, /E8: 54 of 54 files green, 162 cases passed/);
  assert.equal(lines(w, "docker.log").filter((l) => l.startsWith("run ")).length, 3);
  assert.deepEqual(left(w), []);
});

for (const [kind, says] of [
  ["do", /RED tests\/db\/do-4\.db\.test\.ts: 1 case failed/],
  ["chet", /RED tests\/db\/chet-4\.db\.test\.ts: died \(SIGKILL\)/],
  ["cam", /RED tests\/db\/cam-4\.db\.test\.ts: no result/],
  ["rong", /RED tests\/db\/rong-4\.db\.test\.ts: no case passed/],
  ["khac", /RED tests\/db\/khac-4\.db\.test\.ts: the result is of another file/],
  ["loi-ngoai", /RED tests\/db\/loi-ngoai-4\.db\.test\.ts: ended with 1/],
])
  test(`one file that is «${kind}» turns the whole run red, and the others still run`, async () => {
    const w = world([...green(4), kind, ...green(4)]);
    const { code, text } = await run(w);
    assert.equal(code, 1, text);
    assert.match(text, says);
    assert.match(text, /E8: 8 of 9 files green/);
    assert.equal(ran(w).length, 9);
    assert.deepEqual(left(w), []);
  });

test("a lane that cannot run a file stops, and every file without a result is red by name", async () => {
  const w = world(green(4));
  rmSync(join(w.dir, "bin", "npx"));
  const { code, text } = await run(w, w.files, { PATH: `${join(w.dir, "bin")}:/usr/bin:/bin` });
  assert.equal(code, 1, text);
  assert.match(text, /RED a lane stopped: spawn npx ENOENT/);
  for (const f of w.files) assert.ok(text.includes(`RED ${f}: never ran`), text);
  assert.match(text, /E8: 0 of 4 files green/);
  assert.deepEqual(left(w), []);
});

test("what a red file printed is shown", async () => {
  const { text } = await run(world(["do"]));
  assert.match(text, /the red case of tests\/db\/do-0/);
});

test("a Postgres that does not start: nothing is measured, and the ones already up go", async () => {
  const w = world(green(6));
  const { code, text } = await run(w, w.files, { FAKE_NO_START: "2" });
  assert.equal(code, 3, text);
  assert.match(text, /E8: NOT MEASURED, .*no room for/);
  assert.deepEqual(ran(w), []);
  assert.deepEqual(left(w), []);
});

test("a Postgres that never answers: nothing is measured", async () => {
  const w = world(green(3));
  const { code, text } = await run(w, w.files, { FAKE_NEVER_READY: "1", BA_LAN_READY_S: "1" });
  assert.equal(code, 3, text);
  assert.match(text, /E8: NOT MEASURED, .*does not answer/);
  assert.deepEqual(left(w), []);
});

for (const [signal, want] of [
  ["SIGTERM", 143],
  ["SIGINT", 130],
  ["SIGHUP", 129],
])
  test(`stopped by ${signal}: the running files and the three Postgres go`, async () => {
    const w = world(["cham", "cham", "cham", ...green(3)]);
    const { child, done } = start(w, w.files);
    await until("three files running", () => ran(w).length === 3);
    child.kill(signal);
    const { code } = await done;
    assert.equal(code, want);
    assert.deepEqual(left(w), []);
    await until("no file left running", () => ran(w).every((r) => !alive(Number(r[3]))));
    assert.equal(ran(w).length, 3, "no new file starts after the stop");
  });

for (const signal of ["SIGTERM", "SIGKILL"])
  test(`${signal} while a Postgres is still being made: it goes too, and no other is made`, async () => {
    const w = world(green(3));
    const { child, done } = start(w, w.files, { FAKE_SLOW: "2" });
    await until("a Postgres asked for", () => readdirSync(join(w.dir, "asked")).length === 1);
    child.kill(signal);
    await done;
    // A stop it can hear: it has waited for the slow one, and nothing is left for the watcher.
    if (signal === "SIGTERM") {
      assert.equal(lines(w, "docker.log").filter((l) => l.startsWith("run ")).length, 1);
      assert.deepEqual(left(w), []);
    }
    await until("the slow one made", () => lines(w, "docker.log").some((l) => l.startsWith("run ")));
    await until("no Postgres left", () => left(w).length === 0);
    assert.equal(readdirSync(join(w.dir, "asked")).length, 1);
    assert.deepEqual(ran(w), []);
  });

test("killed outright: the running files and the three Postgres still go", async () => {
  const w = world(["cham", "cham", "cham"]);
  const { child, done } = start(w, w.files);
  await until("three files running", () => ran(w).length === 3);
  child.kill("SIGKILL");
  await done;
  await until("no Postgres left", () => left(w).length === 0);
  await until("no file left running", () => ran(w).every((r) => !alive(Number(r[3]))));
});

test("E8 hands its shell over to the three lanes, so that a stop of the shell reaches them", () => {
  const shell = readFileSync(join(dirname(RUNNER), "chay.sh"), "utf8");
  const calls = shell.split("\n").filter((l) => l.includes("/ba-lan.mjs"));
  assert.equal(calls.length, 1);
  assert.match(calls[0], /^\s*exec node /);
});

test("the number of lanes can be set for a smaller machine; a number that is no count is refused", async () => {
  const two = world(green(5));
  const { code, text } = await run(two, two.files, { BA_LAN_LANES: "2" });
  assert.equal(code, 0, text);
  assert.equal(lines(two, "docker.log").filter((l) => l.startsWith("run ")).length, 2);
  assert.equal(ran(two).length, 5);
  for (const wrong of ["0", "x", "1.5", ""]) {
    const w = world(green(2));
    const r = await run(w, w.files, { BA_LAN_LANES: wrong });
    assert.equal(r.code, 2, r.text);
    assert.match(r.text, /BA_LAN_LANES/);
    assert.deepEqual(lines(w, "docker.log"), []);
  }
});

test("two runs at once share no Postgres", async () => {
  const [a, b] = [world(green(3)), world(green(3))];
  await Promise.all([run(a), run(b)]);
  const names = [a, b].flatMap((w) => readdirSync(join(w.dir, "asked")));
  assert.equal(new Set(names).size, 6);
});

test("a list that is empty, repeats a file or names one that is not there is refused before any Postgres", async () => {
  const w = world(green(2));
  for (const [files, says] of [
    [[], /no file/],
    [[w.files[0], w.files[0]], /twice/],
    [["tests/db/khong-co.db.test.ts"], /not there/],
  ]) {
    const { code, text } = await run(w, files);
    assert.equal(code, 2, text);
    assert.match(text, says);
  }
  assert.deepEqual(lines(w, "docker.log"), []);
});
