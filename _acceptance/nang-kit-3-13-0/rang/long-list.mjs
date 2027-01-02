// AC-6: the reason for this upgrade. On a copy of the repository whose list of files is under 1 MiB, the check before the
// card says the same with both kits. On the same copy with the list grown past 1 MiB, the old kit stops with ENOBUFS and the
// new one still gives the answer of the short list. The gate of CI is the same file in both kits, so it is run on the long
// list too: with every record checked again it says what it says on the short one.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { cli, commitAll, coreOf, dropTemp, fetchKit, git, gitList, isMain, mergeBase, repoRoot, rulesRan, runGate, saveRun, sh, workClone } from "./kit.mjs";
import { FRESH_CHECK, LIMIT, NEW_KIT, OLD_KIT } from "./matrix.mjs";

const PAD = "_acceptance/nk3130-pad";
export const listBytes = (dir) => gitList(dir, "ls-files").reduce((n, f) => n + Buffer.byteLength(f) + 1, 0);

async function ask(kit, kitDir, dir, slug) {
  const args = [join(kitDir, FRESH_CHECK), "--root", dir, "--slug", slug, "--chi-xet", "--ag-root", join(kitDir, kit.core)];
  const r = await sh(process.execPath, args, { cwd: dir });
  return { status: r.status, last: (r.stdout.trim() || r.stderr.trim()).split("\n").pop() };
}

// What the gate of the new kit says on `dir`, every record checked again; the padding is no record of this repository.
async function gate(dir) {
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) git(dir, "update-ref", ref, "HEAD");
  const out = await runGate(coreOf(NEW_KIT), dir, ["--base", "origin/main", "--recheck-all"]);
  const said = out.split("\n").filter((l) => /^(OK|VIOLATION)\b/.test(l) && !l.includes(PAD.split("/")[1]));
  return { rules: rulesRan(out), said: said.sort() };
}

// The check reads two lists: the files changed since the record was graded, then every file. This measure is about the
// second, so the record it asks about has a first list that stays far under the limit once the padding is added. A record
// graded long ago stops the old kit at the first list, with another exit code.
const changedBytes = (dir, report) => {
  const pin = /^verified_commit: *"?([0-9a-f]{40})/m.exec(report)?.[1];
  return pin ? gitList(dir, "diff", "--name-only", pin, "HEAD").reduce((n, f) => n + Buffer.byteLength(f) + 1, 0) : Infinity;
};

// The first signed record, by name, whose evidence the new kit calls fresh on `dir`.
async function freshRecord(newDir, dir) {
  for (const slug of gitList(dir, "ls-tree", "-d", "--name-only", "HEAD:_acceptance")) {
    let report;
    try {
      report = readFileSync(join(dir, "_acceptance", slug, "evidence-report.md"), "utf8");
    } catch {
      continue;
    }
    if (!/^human_signoff: *\S/m.test(report) || changedBytes(dir, report) > LIMIT / 2) continue;
    if ((await ask(NEW_KIT, newDir, dir, slug)).status === 0) return slug;
  }
  throw new Error("long-list: no signed record of main has fresh evidence and a short list of changes");
}

// Empty files with long names, in a folder no measure of the record names, until the list is `bytes` long.
function pad(dir, bytes) {
  const step = "x".repeat(200);
  for (let i = 0, have = listBytes(dir); have <= bytes; i++) {
    const file = `${PAD}/${step}/${step}/${step}/${i}.txt`;
    if (i === 0) mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), "");
    have += file.length + 1;
  }
  commitAll(dir, "a longer list of files");
}

// Under the limit: the records last in name order leave the copy until the list fits. Their files count as record files,
// so no evidence grows old by it.
function shorten(dir) {
  const files = gitList(dir, "ls-files", "--", "_acceptance/*/*").reverse();
  let over = listBytes(dir) - (LIMIT - 20_000);
  const gone = [];
  for (const f of files) {
    if (over <= 0) break;
    gone.push(f);
    over -= Buffer.byteLength(f) + 1;
  }
  for (let i = 0; i < gone.length; i += 500) git(dir, "rm", "-q", "--", ...gone.slice(i, i + 500));
  if (gone.length > 0) commitAll(dir, "a shorter list of files");
}

export function judge({ slug, short, long }) {
  const red = (what) => ({ ok: false, line: `long-list: ${what}` });
  if (short.bytes >= LIMIT || long.bytes <= LIMIT) return red(`the lists are ${short.bytes} and ${long.bytes} bytes, want one under and one over ${LIMIT}`);
  const same = (a, b) => a.status === b.status && a.last === b.last;
  if (!same(short.old, short.new)) return red(`on the short list the kits answer differently: ${short.old.last} / ${short.new.last}`);
  if (long.old.status !== 3 || !long.old.last.includes("ENOBUFS")) return red(`${OLD_KIT.tag} does not stop on the long list (exit ${long.old.status}): nothing shows the fix`);
  if (!same(long.new, short.new)) return red(`${NEW_KIT.tag} on the long list exits ${long.new.status}: ${long.new.last}`);
  const moved = [...long.gate.said, ...short.gate.said].find((l) => !long.gate.said.includes(l) || !short.gate.said.includes(l));
  if (long.gate.rules === 0 || short.gate.rules === 0 || short.gate.said.length === 0) return red("the gate ran no rules");
  if (moved) return red(`the gate of ${NEW_KIT.tag} says something else on the long list: ${moved.slice(0, 200)}`);
  return {
    ok: true,
    line: [
      `long-list: with a list of ${short.bytes} bytes both kits exit ${short.new.status} on ${slug}: ${short.new.last}`,
      `long-list: with ${long.bytes} bytes ${OLD_KIT.tag} exits 3 (ENOBUFS) and ${NEW_KIT.tag} gives the answer of the short list`,
      `long-list: the gate of ${NEW_KIT.tag} with --recheck-all says the same ${short.gate.said.length} lines on both lists (rules ran=${short.gate.rules})`,
    ],
  };
}

export async function readInput(root, oldDir, newDir) {
  const base = mergeBase(root);
  const dir = workClone(base, { root, main: base });
  try {
    shorten(dir);
    const slug = await freshRecord(newDir, dir);
    const both = async () => ({ bytes: listBytes(dir), old: await ask(OLD_KIT, oldDir, dir, slug), new: await ask(NEW_KIT, newDir, dir, slug), gate: await gate(dir) });
    const short = await both();
    pad(dir, LIMIT + 20_000);
    return { slug, short, long: await both() };
  } finally {
    dropTemp(dir);
  }
}

export async function measure({ root = repoRoot() } = {}) {
  const input = await readInput(root, fetchKit(OLD_KIT), fetchKit(NEW_KIT));
  saveRun("long-list.json", JSON.stringify(input, null, 1));
  return judge(input);
}

if (isMain(import.meta.url)) await cli(measure);
