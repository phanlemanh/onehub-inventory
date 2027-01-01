// AC-12: after the upgrade the design gate holds the same decisions with one check more, and nothing else that reads the
// ledgers says anything new: each decision's state, the determinism rate, the audit, the mark of each waiting question,
// and the three readers the kit runs on this repository. Both sides are clones with their derived files drawn.
// The four parts all run, and every red line is printed.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { cli, dropTemp, fetchDa, fetchKit, isMain, mergeBase, repoRoot, saveRun, sh, workClone } from "./kit.mjs";
import { DA, NEW_KIT, TOOL, WAITING } from "./matrix.mjs";

const READERS = [
  ["so-man.cjs --dien", "so-man.cjs", ["--dien"]],
  ["design-floor-bac.mjs", "design-floor-bac.mjs", []],
  ["design-floor-khuon.mjs --dem", "design-floor-khuon.mjs", ["--dem"]],
];
const STATE = /^ {2}(held|claimed|recorded|not held|FAILING|BYPASSED)\s+(?:standard|closed|judgment|formula)\s+(\S+)/;
const find = (out, re) =>
  out
    .split("\n")
    .find((l) => re.test(l))
    ?.trim() ?? "";

export function readRate(out) {
  return {
    rate: find(out, /determinism rate: /),
    states: Object.fromEntries(
      out
        .split("\n")
        .map((l) => l.match(STATE))
        .filter(Boolean)
        .map(([, state, id]) => [id, state]),
    ),
  };
}
export function readGate({ status, out }) {
  const m = out.match(/^design-assembly: (\d+) decisions held by (\d+) checks, each seen failing on a changed copy$/m);
  return { status, decisions: Number(m?.[1] ?? 0), checks: Number(m?.[2] ?? 0), last: find(out.trimEnd().split("\n").reverse().join("\n"), /\S/) };
}

// The coverage line of the audit of the plugin at the pinned commit.
export async function readAudit(dir, daDir) {
  return find((await sh(process.execPath, [join(daDir, DA.dir, "scripts/audit.mjs"), "--target", dir], { cwd: dir })).out, /^coverage: /);
}

export const readers = (dir, kitDir) =>
  Promise.all(
    READERS.map(async ([name, script, args]) => {
      const r = await sh(process.execPath, [join(kitDir, NEW_KIT.core, "scripts", script), "--root", dir, ...args], { cwd: dir });
      return { name, status: r.status, out: r.out.replaceAll(dir, "<root>") };
    }),
  );

// The questions of `dir` with the mark the tool of `dir` gives each, and the problems it finds.
export async function questions(dir, rowsOf = dir) {
  const tool = await import(pathToFileURL(join(dir, TOOL, "waiting.mjs")).href);
  return readdirSync(join(rowsOf, WAITING))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const [file, row] = [`${WAITING}/${f}`, JSON.parse(readFileSync(join(rowsOf, WAITING, f), "utf8"))];
      return { file, mark: tool.filedMark(row), problems: tool.rowProblems(row, file) };
    });
}

// Everything read on one clone; the commands do not depend on each other.
export async function readSide(dir, { kitDir, daDir }) {
  const node = (...args) => sh(process.execPath, args, { cwd: dir });
  const [gate, rate, coverage, read] = await Promise.all([
    node(`${TOOL}/check.mjs`),
    node(`${TOOL}/check.mjs`, "--rate"),
    readAudit(dir, daDir),
    readers(dir, kitDir),
  ]);
  return { gate: readGate(gate), ...readRate(rate.out), coverage, readers: read };
}

export const parts = {
  gate(a, b) {
    for (const [side, g] of [
      ["the merge-base", a.gate],
      ["HEAD", b.gate],
    ])
      if (g.status !== 0 || g.decisions === 0) return { red: `the gate is red at ${side}: ${g.last}` };
    if (b.gate.checks !== a.gate.checks + 1) return { red: `the gate holds ${b.gate.checks} checks at HEAD, want ${a.gate.checks + 1}` };
    if (b.gate.decisions !== a.gate.decisions) return { red: `the gate holds ${b.gate.decisions} decisions at HEAD, want ${a.gate.decisions}` };
    return {
      green: `the gate holds ${a.gate.decisions} decisions by ${a.gate.checks} checks at the merge-base and ${b.gate.decisions} by ${b.gate.checks} at HEAD, both green`,
    };
  },
  states(a, b) {
    const ids = [...new Set([...Object.keys(a.states), ...Object.keys(b.states)])];
    if (ids.length === 0) return { red: "the tool printed no decision state" };
    const moved = ids.find((id) => a.states[id] !== b.states[id]);
    if (moved) return { red: `${moved} is ${a.states[moved] ?? "absent"} at the merge-base and ${b.states[moved] ?? "absent"} at HEAD` };
    if (!a.rate || a.rate !== b.rate) return { red: `the determinism rate differs: «${a.rate}» at the merge-base, «${b.rate}» at HEAD` };
    return null;
  },
  audit(a, b) {
    if (a.coverage && a.coverage === b.coverage) return null;
    return { red: `the audit coverage differs: «${a.coverage}» at the merge-base, «${b.coverage}» at HEAD` };
  },
  waiting({ marks }, { questions: rows }) {
    if (rows.length === 0) return { red: `${WAITING} holds no question` };
    const moved = rows.find((q) => q.mark !== marks.find((m) => m.file === q.file)?.mark);
    if (moved) return { red: `the mark of ${moved.file} changes` };
    const wrong = rows.find((q) => q.problems.length > 0);
    if (wrong) return { red: `${wrong.file} has a problem at HEAD: ${wrong.problems[0]}` };
    return { green: `each of the ${rows.length} questions of ${WAITING} keeps its mark and has no problem at HEAD` };
  },
  readers(a, b) {
    for (const [i, r] of b.readers.entries()) {
      if (!isDeepStrictEqual(r, a.readers[i])) return { red: `${r.name.split(" ")[0]} of kit ${NEW_KIT.tag} prints differently at HEAD` };
      if (r.status !== 0 || r.out.trim() === "")
        return { red: `${r.name} of kit ${NEW_KIT.tag} exit ${r.status}, ${r.out.trim() === "" ? "no line" : "with lines"}` };
    }
    return { green: `${READERS[0][0]}, ${READERS[1][0]} and ${READERS[2][0]} of kit ${NEW_KIT.tag} print the same on both sides` };
  },
};

export function judge(base, head) {
  const found = Object.values(parts).map((part) => part(base, head));
  const reds = found.map((f) => f?.red).filter(Boolean);
  const greens = found.map((f) => f?.green).filter(Boolean);
  greens.splice(1, 0, `each of the ${Object.keys(head.states).length} decisions has the same state on both sides; ${head.rate}; ${head.coverage}`);
  return { ok: reds.length === 0, line: (reds.length > 0 ? reds : greens).map((l) => `da-states: ${l}`) };
}

// `marks` are what the tool of the merge-base gives the questions as they stand at HEAD: a question main gained is one too.
export async function readInput(baseDir, headDir, sources) {
  const [base, head, marks, rows] = await Promise.all([
    readSide(baseDir, sources),
    readSide(headDir, sources),
    questions(baseDir, headDir),
    questions(headDir),
  ]);
  return [
    { ...base, marks },
    { ...head, questions: rows },
  ];
}

export async function measure({ root = repoRoot() } = {}) {
  const sources = { kitDir: fetchKit(NEW_KIT), daDir: fetchDa() };
  const base = mergeBase(root);
  const [baseDir, headDir] = await Promise.all([workClone(base, { root, tool: true }), workClone("HEAD", { root, tool: true })]);
  try {
    const sides = await readInput(baseDir, headDir, sources);
    saveRun("da-states.json", JSON.stringify(sides, null, 1));
    return judge(...sides);
  } finally {
    dropTemp(baseDir);
    dropTemp(headDir);
  }
}

if (isMain(import.meta.url)) await cli(measure);
