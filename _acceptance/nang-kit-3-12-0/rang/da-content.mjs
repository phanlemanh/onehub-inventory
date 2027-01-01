// AC-11: what the upgrade of design-assembly wrote is the release at the pinned commit and nothing else, and the branch
// changes only the files of the matrix, with the two parts in separate commits so one can be taken back alone.
// Everything is read from git at HEAD and at where the branch leaves main, so main may gain entries meanwhile.
import { isDeepStrictEqual } from "node:util";

import { cli, fetchDa, git, gitList, gitShow, isMain, mergeBase, repoRoot, short } from "./kit.mjs";
import { DA, GATE_STEP, KIT_PART, MAY_CHANGE, NOTES, STAMP, THEME, TOOL } from "./matrix.mjs";

const STEP = `<!-- design-assembly: upgrade ${DA.from} -> ${DA.version} -->`;

// The base release notes when `text` is them plus one entry of this upgrade, else a text that is not them.
function withoutEntry(text) {
  const [head, ...entries] = text.split(/^(?=## )/m);
  const ours = entries.filter((e) => e.includes(STEP));
  const says = (l) => ours[0].split("\n").includes(l);
  if (ours.length !== 1 || !says(`- tool files: ${DA.notedToolFiles}`) || !says(`- plugin: design-assembly ${DA.version}`)) return null;
  return [head, ...entries.filter((e) => e !== ours[0])].join("");
}

function withCheck(theme) {
  const { decision, check } = DA.addedCheck;
  return { ...theme, checks: { ...theme.checks, [decision]: [...(theme.checks[decision] ?? []), check] } };
}

export const allowed = (file) => MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));

export function judge({ pluginTree, tool, stamp, gateStep, theme, notes, changed, commits }, want = DA) {
  const red = (what) => ({ ok: false, line: `da-content: ${what}` });
  if (pluginTree !== want.pluginTree) return red(`${want.dir} at ${short(want.sha)} is tree ${pluginTree.slice(0, 12)}, want ${want.pluginTree}`);
  if (tool.template !== want.toolTree) return red(`the tool of ${want.version} at ${short(want.sha)} is tree ${tool.template}, want ${want.toolTree}`);
  if (tool.tree !== want.toolTree) return red(`${TOOL} is tree ${tool.tree}, want ${want.toolTree}`);
  if (tool.files !== want.toolFiles) return red(`${TOOL} holds ${tool.files} files, want ${want.toolFiles}`);
  if (stamp.version !== want.version) return red(`the stamp says ${stamp.version}, want ${want.version}`);
  if (stamp.tree !== want.toolTree) return red(`the stamp names tree ${stamp.tree}, want ${want.toolTree}`);
  if (gateStep.head !== gateStep.template) return red(`${GATE_STEP} is not the gate step of ${want.version}`);
  if (!isDeepStrictEqual(theme.head, withCheck(theme.base))) return red(`${THEME} changes more than ${want.addedCheck.check.kind}`);
  if (withoutEntry(notes.head) !== notes.base) return red(`${NOTES} is not the merge-base file plus one entry`);
  const outside = changed.find((f) => !allowed(f));
  if (outside) return red(`the branch changes ${outside}, outside the matrix`);
  const missing = want.upgradeFiles.find((f) => !changed.includes(f));
  if (missing) return red(`the branch does not change ${missing}`);
  const mixed = commits.find((c) => c.files.some((f) => KIT_PART.includes(f)) && c.files.some((f) => want.upgradeFiles.includes(f)));
  if (mixed) return red(`commit ${short(mixed.sha)} changes both parts`);
  return {
    ok: true,
    line: [
      `da-content: ${TOOL} is design-assembly ${want.version} (${short(want.sha)}), ${tool.files} files, tree ${tool.tree.slice(0, 12)}; the stamp says the same; ${GATE_STEP} is its gate step`,
      `da-content: ${THEME} gains only ${want.addedCheck.check.kind}; ${NOTES} is the merge-base file plus one entry, ${want.from} -> ${want.version}, ${want.notedToolFiles} tool files`,
      `da-content: the branch changes ${changed.length} files, all in the matrix, ${want.upgradeFiles.length} of them the upgrade; no commit but a merge of origin/main changes both parts`,
    ],
  };
}

const isAncestor = (root, a, b) => {
  try {
    git(root, "merge-base", "--is-ancestor", a, b);
    return true;
  } catch {
    return false;
  }
};

// The commits of the branch with the files each changes against its first parent, without the merges of main into it.
function branchCommits(root, base) {
  return gitList(root, "rev-list", "--parents", `${base}..HEAD`)
    .map((l) => l.split(" "))
    .filter(([, , merged]) => !merged || !isAncestor(root, merged, "origin/main"))
    .map(([sha, first]) => ({ sha, files: gitList(root, "diff", "--name-only", "--no-renames", first, sha) }));
}

export function readInput(root, daDir) {
  const base = mergeBase(root);
  const template = (rel) => `HEAD:${DA.dir}/templates/${rel}`;
  const theme = (rev) => JSON.parse(gitShow(root, rev, THEME));
  return {
    pluginTree: git(daDir, "rev-parse", `HEAD:${DA.dir}`),
    tool: {
      tree: git(root, "rev-parse", `HEAD:${TOOL}`),
      files: gitList(root, "ls-tree", "-r", "--name-only", "HEAD", "--", TOOL).length,
      template: git(daDir, "rev-parse", template(TOOL)),
    },
    stamp: JSON.parse(gitShow(root, "HEAD", STAMP)),
    gateStep: { head: gitShow(root, "HEAD", GATE_STEP), template: gitShow(daDir, "HEAD", `${DA.dir}/templates/${GATE_STEP}`) },
    theme: { base: theme(base), head: theme("HEAD") },
    notes: { base: gitShow(root, base, NOTES), head: gitShow(root, "HEAD", NOTES) },
    changed: gitList(root, "diff", "--name-only", "--no-renames", base, "HEAD"),
    commits: branchCommits(root, base),
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(readInput(root, fetchDa()));
}

if (isMain(import.meta.url)) await cli(measure);
