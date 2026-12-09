// Each measure both ways on the same fixture: green on a copy of HEAD as it is, red with its pinned
// message on a copy where one thing is broken. `node two-way.mjs [--only <measure>]`.
// The copies are clones that share objects; the repository itself is never written.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  BREAK_CORE_ROW, BREAK_DECISION, BREAK_VERSION, GATE, OLD_VERSION, PIN, RELEASE, ROOT, STAMP, THEME, TOOL_FOLDER, git, gateLine,
  option, pinRed, run, workClone,
} from "./lib.mjs";

const DO = path.join(path.dirname(new URL(import.meta.url).pathname), "do.mjs");
const edit = (dir, file, fn) => writeFileSync(path.join(dir, file), fn(readFileSync(path.join(dir, file), "utf8")));
const dropCheck = (kind) => (text) => {
  const theme = JSON.parse(text);
  for (const [id, list] of Object.entries(theme.checks)) theme.checks[id] = list.filter((c) => c?.kind !== kind);
  return `${JSON.stringify(theme, null, 2)}\n`;
};
const dropDecisionChecks = (id) => (text) => {
  const theme = JSON.parse(text);
  delete theme.checks[id];
  return `${JSON.stringify(theme, null, 2)}\n`;
};
const commit = (dir, why) => git(dir, "-c", "user.name=probe", "-c", "user.email=probe@example.invalid", "commit", "-qam", why);


// Main moves on (a commit on top of origin/main that touches README.md) and the branch merges it.
const mergedMain = (d) => {
  const id = ["-c", "user.name=probe", "-c", "user.email=probe@example.invalid"];
  const tip = git(d, "rev-parse", "HEAD").trim();
  git(d, "checkout", "-q", "--detach", "refs/remotes/origin/main");
  writeFileSync(path.join(d, "README.md"), `${readFileSync(path.join(d, "README.md"), "utf8")}\nmain moved\n`);
  git(d, ...id, "commit", "-qam", "main moved", "--no-verify");
  const moved = git(d, "rev-parse", "HEAD").trim();
  git(d, "update-ref", "refs/remotes/origin/main", moved);
  git(d, "checkout", "-q", tip);
  git(d, ...id, "merge", "-q", "--no-edit", "--no-verify", moved);
};

// measure → break cases: what is broken in the copy, and the message the measure must print.
const CASES = {
  gate: [
    { why: "theme without icon-set-pin", brk: (d) => (edit(d, THEME, dropCheck(PIN.kind)), commit(d, "probe")), says: `gate: the gate did not say: ${gateLine(GATE)}` },
  ],
  tool: [
    { why: `stamp says ${OLD_VERSION}`, brk: (d) => edit(d, STAMP, (t) => t.replace(RELEASE.version, OLD_VERSION)), says: `tool: the stamp says version ${OLD_VERSION}, not ${RELEASE.version}` },
    { why: "one tool file changed", brk: (d) => edit(d, `${TOOL_FOLDER}/yaml.mjs`, (t) => `${t}\n// probe\n`), says: `tool: ${TOOL_FOLDER} differs from the plugin's version ${RELEASE.version}` },
    { why: "no plugin folder", env: { DA_PLUGIN: "/nonexistent/design-assembly" }, says: "tool: cannot read the installed plugin" },
  ],
  pin: [
    { why: "theme without icon-set-pin", brk: (d) => edit(d, THEME, dropCheck(PIN.kind)), says: `pin: ${THEME} holds 0 ${PIN.kind} checks, not 1` },
    {
      why: `lockfile pins ${BREAK_VERSION}`,
      brk: (d) =>
        edit(d, "package-lock.json", (t) => {
          const lock = JSON.parse(t);
          lock.packages[`node_modules/${PIN.pkg}`].version = BREAK_VERSION;
          return `${JSON.stringify(lock, null, 2)}\n`;
        }),
      says: `pin: the row pins ${PIN.version} and the lockfile ${BREAK_VERSION}, not both ${PIN.version}`,
    },
  ],
  audit: [
    { why: `the ledger without ${BREAK_CORE_ROW}`, brk: (d) => (edit(d, "design/decisions.yaml", (t) => t.replace(new RegExp(`  - id: ${BREAK_CORE_ROW}\n(    .*\n)+`), "")), commit(d, "probe")), says: "audit: HEAD says coverage: 52 of 71" },
  ],
  states: [
    { why: `HEAD loses the checks of ${BREAK_DECISION}`, brk: (d) => (edit(d, THEME, dropDecisionChecks(BREAK_DECISION)), commit(d, "probe")), says: `states: ${BREAK_DECISION} is held at BASE and` },
  ],
  changes: [
    { why: "main merged into the branch", brk: (d) => mergedMain(d), green: true, says: "changes: from where it leaves main the branch changes" },
    { why: "branch changes a file outside the matrix", brk: (d) => (edit(d, "README.md", (t) => `${t}\nprobe\n`), commit(d, "probe")), says: "changes: the branch changes README.md, outside the matrix" },
  ],
};

// The gate's own red for the new check, on the same fixture: the check is what turns the gate red.
const GATE_RED = {
  why: `gate itself, lockfile pins ${BREAK_VERSION}`,
  brk: (d) =>
    edit(d, "package-lock.json", (t) => {
      const lock = JSON.parse(t);
      lock.packages[`node_modules/${PIN.pkg}`].version = BREAK_VERSION;
      return `${JSON.stringify(lock, null, 2)}\n`;
    }),
  says: pinRed,
};

const only = option("--only");
let bad = 0;
const report = (ok, line) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "held" : "NOT HELD"}: ${line}`);
};

for (const [measure, cases] of Object.entries(CASES)) {
  if (only && only !== measure && !(only === "gate-red" && measure === "pin")) continue;
  if (only !== "gate-red") {
    const green = workClone(ROOT);
    try {
      const r = run("node", [DO, measure, "--root", green.dir], ROOT);
      report(r.status === 0, `${measure} as it is (${r.status === 0 ? "green" : `red: ${r.out.trim()}`})`);
    } finally {
      green.remove();
    }
    for (const c of cases) {
      const copy = workClone(ROOT);
      try {
        c.brk?.(copy.dir);
        const r = run("node", [DO, measure, "--root", copy.dir], ROOT, c.env ?? {});
        const ok = c.green ? r.status === 0 && r.out.includes(c.says) : r.status === 1 && r.out.includes(c.says);
        report(ok, `${measure} with ${c.why} (${c.green ? "green" : "red"}: ${r.out.trim().split("\n")[0]})`);
      } finally {
        copy.remove();
      }
    }
  }
  if (measure === "pin" && (!only || only === "gate-red" || only === "pin")) {
    const copy = workClone(ROOT);
    try {
      GATE_RED.brk(copy.dir);
      const r = run("node", ["tools/design-assembly/check.mjs"], copy.dir);
      report(r.status !== 0 && r.out.includes(GATE_RED.says), `the gate with ${GATE_RED.why} (red: ${r.out.trim().split("\n").slice(-1)[0]})`);
    } finally {
      copy.remove();
    }
  }
}
if (bad > 0) {
  console.error(`two-way: ${bad} case(s) not held`);
  process.exit(1);
}
