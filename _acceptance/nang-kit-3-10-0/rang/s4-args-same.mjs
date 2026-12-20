// AC-6: outside any dãy of a batch, feature-loop v3.10.0 builds the same S4 args as v3.9.0 and grades the same way.
// (1) The out-of-batch context is a standalone clone of HEAD in os.tmpdir(): its git common dir is its own, so it sees
// no batch folder even when the grading session holds a spare slot of the batch. trong-dot.mjs of v3.10.0 must print
// nothing there (JSON = a worker of a dãy: exit 2, not green); then
// s4-args.mjs of each tag, with the acceptance-gate core of the same tag, runs on that clone; the two args files are
// equal once the fields that carry the time or a package path are dropped, and neither has mayPhuS4.
// (2) The MAY-PHU-S4 block of acceptance-verify.js at v3.10.0, cut between its markers from the real file, runs in
// node:vm with the real args (no mayPhuS4): each of the real suite commands keeps its plain frame and no may_chay is
// added. And the v3.9.0..v3.10.0 change of that file is only the block and the lines that call it.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { fetchKit, git, repoRoot, saveRun } from "./kit.mjs";
import { MAY_PHU_KEY, MAY_PHU_MARKERS, NEW_KIT, OLD_KIT, S4_ARGS, SLUG, TRONG_DOT, VERIFY_WORKFLOW, VOLATILE_KEYS } from "./matrix.mjs";

// --- (1) the args of both tags ---------------------------------------------------------------------------------------

// What trong-dot.mjs of v3.10.0 prints for this session; JSON means the session is a worker of a dãy.
export function trongDot(root = repoRoot()) {
  const r = spawnSync(process.execPath, [join(fetchKit(NEW_KIT), TRONG_DOT), "--root", root, "--slug", SLUG], { cwd: root, encoding: "utf8" });
  return (r.stdout ?? "").trim();
}

// A standalone clone of `rev` outside every batch, with origin/main of `root` as its own origin/main and the same
// origin URL.
export function outsideBatch(fn, root = repoRoot(), rev = "HEAD") {
  const dir = mkdtempSync(join(tmpdir(), "nk3100-out-"));
  try {
    const sha = git(root, "rev-parse", rev).trim();
    git(dir, "clone", "-q", "--no-checkout", root, "tree");
    const tree = join(dir, "tree");
    git(tree, "fetch", "-q", root, "+refs/remotes/origin/main:refs/remotes/origin/main");
    // s4-args asks the remote for its default branch, as in the real worktree: origin points at the repo's own origin.
    git(tree, "remote", "set-url", "origin", git(root, "remote", "get-url", "origin"));
    git(tree, "checkout", "-q", "--detach", sha);
    return fn(tree);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function runArgs(kit, root = repoRoot(), saveRoot = repoRoot()) {
  const kitDir = fetchKit(kit);
  const out = saveRun(`s4-args-${kit.tag}.json`, "", saveRoot);
  const r = spawnSync(
    process.execPath,
    // --no-carry: once the record has a graded round, s4-args refuses to run without an explicit carry choice. Both
    // tags get the same flag, so the comparison stays like for like.
    [join(kitDir, S4_ARGS), "--slug", SLUG, "--root", root, "--ag-root", join(kitDir, kit.core), "--out", out, "--no-carry"],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  return { status: r.status, text: r.status === 0 ? readFileSync(out, "utf8") : "", err: `${r.stderr ?? ""}`.trim().split("\n").pop() ?? "" };
}

const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x));
// s4-args writes the invocation time twice: `invokedAt`, and `generated_at` built from the same value. generated_at is
// dropped with invokedAt, once each file shows the two are one value.
const TIME_COPY = "generated_at";
const dropVolatile = (a) => Object.fromEntries(Object.entries(a).filter(([k]) => !VOLATILE_KEYS.includes(k) && k !== TIME_COPY));

// runs: {old: {status, text}, new: {status, text}} -> {ok, line, keys}.
export function judgeArgs(runs) {
  for (const [side, kit] of [
    ["old", OLD_KIT],
    ["new", NEW_KIT],
  ])
    if (runs[side].status !== 0) return { ok: false, line: `s4-args-same: s4-args.mjs of ${kit.tag} exit ${runs[side].status}${runs[side].err ? `: ${runs[side].err}` : ""}` };
  const a = { old: JSON.parse(runs.old.text), new: JSON.parse(runs.new.text) };
  for (const [side, kit] of [
    ["old", OLD_KIT],
    ["new", NEW_KIT],
  ])
    if (MAY_PHU_KEY in a[side]) return { ok: false, line: `s4-args-same: ${kit.tag} args carry ${MAY_PHU_KEY}` };
  for (const [side, kit] of [
    ["old", OLD_KIT],
    ["new", NEW_KIT],
  ])
    if (a[side][TIME_COPY] !== a[side].invokedAt)
      return { ok: false, line: `s4-args-same: ${kit.tag} args have ${TIME_COPY} ${a[side][TIME_COPY]}, not invokedAt ${a[side].invokedAt}` };
  const o = dropVolatile(a.old);
  const n = dropVolatile(a.new);
  const keys = [...new Set([...Object.keys(n), ...Object.keys(o)])];
  const differ = keys.find((k) => stable(o[k]) !== stable(n[k]));
  if (differ) return { ok: false, line: `s4-args-same: args differ at ${differ}` };
  return {
    ok: true,
    keys: keys.length,
    line: `s4-args-same: s4-args.mjs of ${OLD_KIT.tag} and ${NEW_KIT.tag} on ${SLUG} outside any dãy give the same args (${keys.length} keys, volatile keys dropped: ${VOLATILE_KEYS.join(", ")}); no ${MAY_PHU_KEY}`,
  };
}

// --- (2) the MAY-PHU-S4 block ------------------------------------------------------------------------------------------

// [start, end] line indexes of the marker block (both markers included), or null.
function blockRange(lines) {
  const i = lines.findIndex((l) => l.trim() === MAY_PHU_MARKERS.open);
  const j = lines.findIndex((l, k) => k > i && l.trim() === MAY_PHU_MARKERS.close);
  return i < 0 || j < 0 ? null : [i, j];
}

export function cutBlock(text) {
  const lines = text.split("\n");
  const r = blockRange(lines);
  if (!r) throw new Error("s4-args-same: acceptance-verify.js of v3.10.0 has no MAY-PHU-S4 block");
  return lines.slice(r[0], r[1] + 1).join("\n");
}

// The lines outside the block that call it, and how each read before the block existed.
const CALL = /\b(thanLenh|mayChayCua)\(/;
const UNDO_CALLS = [
  [/^\s*\.\.\.mayChayCua\(m\),.*$/, null],
  [/\$\{thanLenh\(cmd\)\}/, "${envTrongCua(cmd)}${cmd}"],
];

// The v3.10.0 file with the block (and the blank line that follows it) cut and the call lines put back as they were.
export function undoBlock(newText) {
  const lines = newText.split("\n");
  const r = blockRange(lines);
  if (!r) return { text: newText, calls: 0 };
  const end = lines[r[1] + 1] === "" ? r[1] + 1 : r[1];
  const rest = [...lines.slice(0, r[0]), ...lines.slice(end + 1)];
  let calls = 0;
  const back = [];
  for (const l of rest) {
    if (!CALL.test(l)) {
      back.push(l);
      continue;
    }
    calls++;
    const undo = UNDO_CALLS.find(([re]) => re.test(l));
    if (!undo) back.push(l);
    else if (undo[1] !== null) back.push(l.replace(undo[0], () => undo[1]));
  }
  return { text: back.join("\n"), calls };
}

// The context the block reads in acceptance-verify.js, built from real args the way the workflow builds it.
export function blockContext(args, logs = []) {
  const SUITE_SET = new Set(args.suiteCommands || []);
  const byCmd = new Map();
  for (const e of args.evals || []) if (e && typeof e.cmd === "string") byCmd.set(e.cmd, [...(byCmd.get(e.cmd) || []), e.id]);
  const CHAY_RIENG = new Set((Array.isArray(args.evalsChayRieng) ? args.evalsChayRieng : []).filter((id) => typeof id === "string" && id));
  const blank = (Array.isArray(args.evalBlankEnv) ? args.evalBlankEnv : []).filter((k) => typeof k === "string" && /^[A-Za-z_][A-Za-z0-9_]*$/.test(k));
  const ENV_TRONG = blank.length ? `export ${blank.map((k) => `${k}=`).join(" ")} && ` : "";
  return {
    args,
    SUITE_SET,
    laChayRieng: (c) => (byCmd.get(c) || []).some((id) => CHAY_RIENG.has(id)),
    envTrongCua: (c) => (ENV_TRONG && !SUITE_SET.has(c) && (byCmd.get(c) || []).length > 0 ? ENV_TRONG : ""),
    log: (m) => logs.push(m),
  };
}

export const ORIGIN_LINE = "may-phu-xuat-xu: Mini M6 phu";

// Runs `block` in node:vm on `args` and returns the red line, or null when every suite command keeps its plain frame
// and no may_chay is added. A block that throws on a command counts as wrapping it.
export function judgeBlock(block, args) {
  const ctx = blockContext(args);
  const fns = vm.runInNewContext(`${block}\n;({ thanLenh, mayChayCua })`, ctx, { filename: "MAY-PHU-S4" });
  const cmds = args.suiteCommands || [];
  if (!cmds.length) return "s4-args-same: args have no suite command to run the MAY-PHU-S4 block on";
  for (const cmd of cmds) {
    let framed;
    try {
      framed = fns.thanLenh(cmd);
    } catch {
      framed = null;
    }
    if (framed !== `${ctx.envTrongCua(cmd)}${cmd}`) return `s4-args-same: MAY-PHU-S4 wraps ${cmd} without ${MAY_PHU_KEY}`;
  }
  for (const cmd of cmds) {
    let extra;
    try {
      extra = fns.mayChayCua({ cmd, outputTail: ORIGIN_LINE });
    } catch {
      extra = { may_chay: "threw" };
    }
    if (stable(extra) !== "{}") return `s4-args-same: MAY-PHU-S4 adds may_chay without ${MAY_PHU_KEY}`;
  }
  return null;
}

// oldText/newText: acceptance-verify.js at the two tags; block: the block that runs (the real one, or a broken copy).
export function judgeWorkflow({ oldText, newText, block, args }) {
  const undone = undoBlock(newText);
  if (undone.text !== oldText) return { ok: false, line: "s4-args-same: acceptance-verify.js changes outside the MAY-PHU-S4 block" };
  const red = judgeBlock(block, args);
  if (red) return { ok: false, line: red };
  return {
    ok: true,
    line: `s4-args-same: acceptance-verify.js ${OLD_KIT.tag}..${NEW_KIT.tag} differs only by the MAY-PHU-S4 block and ${undone.calls} call lines; the block run without ${MAY_PHU_KEY} leaves every command unwrapped and adds no may_chay`,
  };
}

export function workflowTexts() {
  const read = (kit) => readFileSync(join(fetchKit(kit), VERIFY_WORKFLOW), "utf8");
  return { oldText: read(OLD_KIT), newText: read(NEW_KIT) };
}

export function readRuns(root = repoRoot(), saveRoot = repoRoot()) {
  return { old: runArgs(OLD_KIT, root, saveRoot), new: runArgs(NEW_KIT, root, saveRoot) };
}

// trong-dot output and both args runs, taken in the out-of-batch clone of HEAD.
export function outsideRuns(root = repoRoot()) {
  return outsideBatch((tree) => {
    const dong = trongDot(tree);
    return dong.startsWith("{") ? { dong } : { dong, runs: readRuns(tree, root) };
  }, root);
}

export async function measure({ root = repoRoot() } = {}) {
  const { dong, runs } = outsideRuns(root);
  if (dong.startsWith("{")) return { ok: false, code: 2, line: "s4-args-same: this session is a worker of a dãy, want outside the batch" };
  const first = judgeArgs(runs);
  if (!first.ok) return first;
  const texts = workflowTexts();
  const second = judgeWorkflow({ ...texts, block: cutBlock(texts.newText), args: JSON.parse(runs.new.text) });
  return { ok: second.ok, line: [first.line, second.line] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const r = await measure();
    for (const l of [].concat(r.line)) process.stdout.write(`${l}\n`);
    process.exit(r.ok ? 0 : (r.code ?? 1));
  } catch (e) {
    process.stdout.write(`${e.message}\n`);
    process.exit(1);
  }
}
