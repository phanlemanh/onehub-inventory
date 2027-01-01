// AC-7: the pre-merge gate says the same with both kits, on every record of main and on the branch; and on the branch it
// needs nothing of the kit but acceptance-gate, which is what a repository that copies only that folder has.
import { cpSync } from "node:fs";
import { join } from "node:path";

import { cli, coreOf, dropTemp, isMain, mergeBase, repoRoot, rulesRan, runGate, saveRun, sh, tempDir, workClone } from "./kit.mjs";
import { NEW_KIT, OLD_KIT, SLUG } from "./matrix.mjs";

export const KITS = { old: `${OLD_KIT.tag} full`, new: `${NEW_KIT.tag} full`, core: `${NEW_KIT.tag} core-only` };

// A folder holding only plugins/acceptance-gate of the new kit: [folder to drop, core].
export function coreOnly(core = coreOf(NEW_KIT)) {
  const dir = tempDir("core");
  cpSync(core, join(dir, NEW_KIT.core), { recursive: true });
  return [dir, join(dir, NEW_KIT.core)];
}

export const verdicts = (out) =>
  out
    .split("\n")
    .filter((l) => /^(OK|VIOLATION)\b/.test(l))
    .sort();

// One wide scan limit for the three cards: on a busy machine one of them could run out of time and print another flag.
async function card(core, root) {
  const r = await sh(process.execPath, [join(core, "scripts/gate-card.js"), "--root", root, "--slug", SLUG], {
    cwd: root,
    env: { ACCEPTANCE_SCAN_TIMEOUT_MS: "600000" },
  });
  if (r.status !== 0) throw new Error(`gate-control: gate-card.js exit ${r.status}: ${r.stderr.trim().slice(0, 200)}`);
  return r.stdout;
}

// Five gate runs and three cards, all independent and read-only on the two trees, so they go side by side.
export async function runAll(baseDir, headDir, { old = coreOf(OLD_KIT), new: next = coreOf(NEW_KIT), core } = {}) {
  const [dir, only] = core ? [null, core] : coreOnly(next);
  try {
    const gate = (c, root) => runGate(c, root, ["--base", "origin/main", "--recheck-all"]);
    const cores = [old, next, only];
    const [bOld, bNew, ...rest] = await Promise.all([
      gate(old, baseDir),
      gate(next, baseDir),
      ...cores.map((c) => gate(c, headDir)),
      ...cores.map((c) => card(c, headDir)),
    ]);
    const three = (at) => ({ old: rest[at], new: rest[at + 1], core: rest[at + 2] });
    return { base: { old: bOld, new: bNew }, head: three(0), cards: three(3) };
  } finally {
    if (dir) dropTemp(dir);
  }
}

// Why two gate outputs do not say the same, or null.
export function pairProblem(where, [a, outA], [b, outB]) {
  const [x, y] = [verdicts(outA), verdicts(outB)];
  if (x.join("\n") === y.join("\n")) return null;
  const only = (name, list, other) =>
    list
      .filter((l) => !other.includes(l))
      .slice(0, 1)
      .map((l) => `only ${name}: ${l.slice(0, 200)}`);
  return [`verdict lines on ${where} differ`, [...only(a, x, y), ...only(b, y, x)].join("; ") || "one line twice"];
}

export function judge({ base, head, cards }) {
  const red = (what) => ({ ok: false, line: `gate-control: ${what}` });
  for (const [outs, names] of [
    [base, { old: OLD_KIT.tag, new: NEW_KIT.tag }],
    [head, KITS],
  ])
    for (const [side, out] of Object.entries(outs)) {
      if (side !== "core" && rulesRan(out) === 0) return red(`kit ${outs === base ? `${names[side]} full` : names[side]} ran no rules`);
    }
  const onBase = pairProblem("origin/main", [OLD_KIT.tag, base.old], [NEW_KIT.tag, base.new]);
  if (onBase) return red(`${onBase[0]} (${onBase[1]})`);
  for (const [a, b] of [
    ["old", "new"],
    ["new", "core"],
  ]) {
    const onHead = pairProblem("HEAD", [KITS[a], head[a]], [KITS[b], head[b]]);
    if (onHead) return red(`${onHead[0]} between ${KITS[a]} and ${KITS[b]} (${onHead[1]})`);
    if (rulesRan(head[a]) !== rulesRan(head[b])) return red(`rules ran on HEAD differ between ${KITS[a]} and ${KITS[b]}`);
    if (cards[a] === "" || cards[a] !== cards[b]) return red(`gate card differs between ${KITS[a]} and ${KITS[b]}`);
  }
  if (rulesRan(base.old) !== rulesRan(base.new)) return red("rules ran on origin/main differ");
  const [m, m2, k] = [verdicts(base.new).length, verdicts(head.new).length, verdicts(base.new).filter((l) => l.startsWith("OK")).length];
  if (m === 0 || m2 === 0 || k === 0) return red(`${m} verdict lines and ${k} OK records on origin/main, ${m2} verdict lines on HEAD; want each above 0`);
  return {
    ok: true,
    line: [
      `gate-control: on origin/main with --recheck-all, kits ${OLD_KIT.tag} and ${NEW_KIT.tag} print the same ${m} verdict lines, ${k} OK records (rules ran=${rulesRan(base.new)})`,
      `gate-control: on HEAD, kits ${KITS.old}, ${KITS.new} and ${KITS.core} print the same ${m2} verdict lines (rules ran=${rulesRan(head.new)})`,
      `gate-control: gate cards of ${SLUG} are byte-identical for the three kits`,
    ],
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const base = mergeBase(root);
  const [baseDir, headDir] = await Promise.all([workClone(base, { root, main: base }), workClone("HEAD", { root, main: base })]);
  try {
    const runs = await runAll(baseDir, headDir);
    for (const [where, outs] of Object.entries(runs)) for (const [side, out] of Object.entries(outs)) saveRun(`gate-control-${where}-${side}.txt`, out);
    return judge(runs);
  } finally {
    dropTemp(baseDir);
    dropTemp(headDir);
  }
}

if (isMain(import.meta.url)) await cli(measure);
