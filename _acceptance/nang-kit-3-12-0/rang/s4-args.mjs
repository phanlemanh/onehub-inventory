// AC-8: the arguments of a grading run, built for this record by both kits in two clones outside every batch. With main
// at origin/main they are the same but for the name of the main branch; with main one commit behind, the old kit
// compares against the stale local main and the new one against origin/main.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { cli, dropTemp, fetchKit, git, isMain, mergeBase, repoRoot, saveRun, sh, tempDir, workClone } from "./kit.mjs";
import { ARGS_BUILDER, MAIN_BRANCH_KEY, NEW_KIT, OLD_KIT, SLUG, TRONG_DOT, VOLATILE_KEYS } from "./matrix.mjs";

const SIDES = [
  ["old", OLD_KIT],
  ["new", NEW_KIT],
];

// {status, args, err} of one kit's builder on `root`. --no-carry: a record with a graded round asks for that choice.
export async function build(kit, kitDir, root) {
  const dir = tempDir("args");
  const out = join(dir, "args.json");
  const r = await sh(
    process.execPath,
    [join(kitDir, ARGS_BUILDER), "--slug", SLUG, "--root", root, "--ag-root", join(kitDir, kit.core), "--out", out, "--no-carry"],
    {
      cwd: root,
      env: { CLAUDE_PLUGIN_ROOT: join(kitDir, kit.core) },
    },
  );
  const args = r.status === 0 ? JSON.parse(readFileSync(out, "utf8")) : null;
  dropTemp(dir);
  return { status: r.status, args, err: r.stderr.trim().split("\n").pop() };
}

export function judge({ batch, fresh, stale, mainSha, staleSha }) {
  const red = (what) => ({ ok: false, line: `s4-args: ${what}` });
  if (batch) return { ...red("this tree is inside a batch"), code: 2 };
  for (const runs of [fresh, stale])
    for (const [side, kit] of SIDES) if (runs[side].status !== 0) return red(`s4-args.mjs of ${kit.tag} exit ${runs[side].status}: ${runs[side].err}`);
  const [a, b] = [fresh.old.args, fresh.new.args];
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !VOLATILE_KEYS.includes(k));
  const differs = keys.find((k) => k !== MAIN_BRANCH_KEY && !isDeepStrictEqual(a[k], b[k]));
  if (differs) return red(`args differ at ${differs}`);
  if (b.suiteCommands.length === 0 || b.evals.length === 0) return red(`${b.suiteCommands.length} suites and ${b.evals.length} evals, want each above 0`);
  if (stale.new.args.diffBase === staleSha) return red(`${NEW_KIT.tag} takes diffBase from the stale local main`);
  for (const [side, kit, want] of [
    ["old", OLD_KIT, staleSha],
    ["new", NEW_KIT, mainSha],
  ])
    if (stale[side].args.diffBase !== want) return red(`${kit.tag} takes diffBase ${stale[side].args.diffBase} with main one commit behind, want ${want}`);
  return {
    ok: true,
    line: [
      `s4-args: with main = origin/main, s4-args.mjs of ${OLD_KIT.tag} and ${NEW_KIT.tag} on ${SLUG} outside any dãy build the same args (${keys.length} keys; volatile dropped: ${VOLATILE_KEYS.join(", ")}; only ${MAIN_BRANCH_KEY} may differ)`,
      `s4-args: with main one commit behind, ${OLD_KIT.tag} takes diffBase from main and ${NEW_KIT.tag} from origin/main`,
    ],
  };
}

// Whether the kit takes `root` for a tree of a batch: trong-dot.mjs prints JSON for one, and a line or nothing otherwise.
export async function inBatch(kitDir, root) {
  const r = await sh(process.execPath, [join(kitDir, TRONG_DOT), "--root", root, "--slug", SLUG], { cwd: root });
  return r.stdout.trim().startsWith("{");
}

// The commit of main one behind `sha`: of its parents, the one closest in content. The other parent of a merge is a whole
// pull request behind, and the screens that one changed would make the old kit ask this record for a pattern eval.
export function oneBehind(root, sha) {
  const [, ...parents] = git(root, "rev-list", "--parents", "-n", "1", sha).split(" ");
  const changed = (p) => git(root, "diff", "--name-only", p, sha).split("\n").filter(Boolean).length;
  return parents.map((p) => [changed(p), p]).sort((x, y) => x[0] - y[0])[0][1];
}

export async function readInput(root, oldDir, newDir) {
  const mainSha = mergeBase(root);
  const staleSha = oneBehind(root, mainSha);
  const [fresh, stale] = await Promise.all([workClone("HEAD", { root, main: mainSha }), workClone("HEAD", { root, main: mainSha })]);
  try {
    git(stale, "update-ref", "refs/heads/main", staleSha);
    if (await inBatch(newDir, fresh)) return { batch: true };
    const both = async (dir) => {
      const [old, next] = await Promise.all([build(OLD_KIT, oldDir, dir), build(NEW_KIT, newDir, dir)]);
      return { old, new: next };
    };
    const [f, s] = await Promise.all([both(fresh), both(stale)]);
    return { batch: false, fresh: f, stale: s, mainSha, staleSha };
  } finally {
    dropTemp(fresh);
    dropTemp(stale);
  }
}

export async function measure({ root = repoRoot() } = {}) {
  const input = await readInput(root, fetchKit(OLD_KIT), fetchKit(NEW_KIT));
  saveRun("s4-args.json", JSON.stringify(input, null, 1));
  return judge(input);
}

if (isMain(import.meta.url)) await cli(measure);
