// AC-5: between v3.5.0 and v3.6.0 exactly the files of the matrix change under plugins/, and the three CI-layer files
// the 3.6.0 notes say to re-copy together are among them: scripts/khong-can-nguoi.mjs and scripts/so-khoa.cjs were
// already at v3.5.0, scripts/doc-ci-trang-thai.cjs is new. The INIT-CI-COPY-LIST of v3.6.0 is the list of v3.5.0 (40
// entries) plus exactly that new file (41). This repo keeps no copy of any INIT-CI-COPY-LIST file: the gate job of
// ci.yml fetches the whole kit by refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout, so the three files
// always travel together and the file CI runs is the tag's own. Each kit executor of _acceptance/config.yaml runs a
// file under the core's scripts/ or lib/ that exists at v3.6.0.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cacheUsable, cli, fetchTag, git, repoRoot, short } from "./kit.mjs";
import {
  CI_LAYER_NEW,
  CI_LAYER_RECOPY,
  COPY_LIST,
  CORE_RUN_DIRS,
  KIT_CHANGED,
  KIT_EXECUTORS,
  NEW_KIT,
  OLD_KIT,
} from "./matrix.mjs";

const KITS = [OLD_KIT, NEW_KIT];

// The two tags in one shallow repo in os.tmpdir(), so their trees can be compared.
export function kitPair() {
  const dir = join(tmpdir(), `nk360-pair-${KITS.map((k) => k.tag).join("-")}`);
  const ok = () => {
    try {
      return KITS.every((k) => cacheUsable(dir, k));
    } catch {
      return false;
    }
  };
  if (ok()) return dir;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  git(dir, "init", "-q");
  for (const k of KITS) fetchTag(dir, k);
  if (!ok()) throw new Error(`kit-diff: tags of ${NEW_KIT.repo} are not ${KITS.map((k) => short(k.sha)).join(", ")}`);
  return dir;
}

export function changedFiles(dir, from = OLD_KIT, to = NEW_KIT, path = "plugins/") {
  return git(dir, "diff", "--name-only", from.sha, to.sha, "--", path).split("\n").filter(Boolean).sort();
}

export function filesAt(dir, sha) {
  return new Set(git(dir, "ls-tree", "-r", "--name-only", sha, "--", NEW_KIT.core).split("\n").filter(Boolean));
}

// INIT-CI-COPY-LIST of acceptance-init.md: [{src: "lib/evidence-core.cjs", dest: "lib/evidence-core.cjs"}].
export function copyList(initText) {
  const block = initText.match(/<<<INIT-CI-COPY-LIST -->([\s\S]*?)<!-- INIT-CI-COPY-LIST>>>/)?.[1] ?? "";
  return [...block.matchAll(/^\s*- `\$\{CLAUDE_PLUGIN_ROOT\}\/([^`]+)` → `([^`]+)`/gm)].map((m) => ({
    src: m[1],
    dest: `${m[2]}${m[1].split("/").pop()}`,
  }));
}

// The gate job block of ci.yml (from `  gate:` to the next job).
export function gateJob(ciText) {
  const lines = ciText.split("\n");
  const start = lines.findIndex((l) => /^ {2}gate:\s*$/.test(l));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l));
  return lines.slice(start, end < 0 ? lines.length : end).join("\n");
}

// [{key: "design.floor", file: "scripts/design-floor-s4.mjs"}] for executor lines that join a path to the kit root.
export function kitExecutors(configText) {
  const found = [];
  let inExecutors = false;
  let section = null;
  for (const line of configText.split("\n")) {
    if (/^\S/.test(line)) {
      inExecutors = /^executors:\s*$/.test(line);
      section = null;
      continue;
    }
    if (!inExecutors) continue;
    const sec = line.match(/^ {2}([A-Za-z0-9_-]+):\s*$/);
    if (sec) {
      section = sec[1];
      continue;
    }
    const entry = line.match(/^ {4}([A-Za-z0-9_-]+):\s*(.*)$/);
    const value = entry?.[2].match(/^"((?:[^"\\]|\\.)*)"/)?.[1] ?? "";
    if (!section || !/CLAUDE_PLUGIN_ROOT|node tools\/kit-root\.mjs/.test(value)) continue;
    const file = value.match(/(?:\$R|\})\/([A-Za-z0-9._/-]+)/)?.[1] ?? null;
    found.push({ key: `${section}.${entry[1]}`, file });
  }
  return found;
}

const RECOPY_OLD = CI_LAYER_RECOPY.filter((f) => !CI_LAYER_NEW.includes(f));

function judgeDiff({ changed, oldCoreFiles }) {
  if (changed.join("\n") !== [...KIT_CHANGED].sort().join("\n"))
    return `kit-diff: changed files differ from the matrix (${changed.length} files, want ${KIT_CHANGED.length})`;
  const missing = CI_LAYER_RECOPY.find((f) => !changed.includes(`${NEW_KIT.core}/${f}`));
  if (missing) return `kit-diff: ${missing} did not change between ${OLD_KIT.tag} and ${NEW_KIT.tag}`;
  const absent = RECOPY_OLD.find((f) => !oldCoreFiles.has(`${NEW_KIT.core}/${f}`));
  if (absent) return `kit-diff: ${absent} is not at ${OLD_KIT.tag}, want a changed file`;
  const notNew = CI_LAYER_NEW.find((f) => oldCoreFiles.has(`${NEW_KIT.core}/${f}`));
  if (notNew) return `kit-diff: ${notNew} is already at ${OLD_KIT.tag}, want a new file`;
  return null;
}

function judgeCopies({ copies, oldCopies, repoFiles, ciText }) {
  if (copies.length !== COPY_LIST.count)
    return `kit-diff: INIT-CI-COPY-LIST has ${copies.length} entries, want ${COPY_LIST.count}`;
  if (oldCopies.length !== COPY_LIST.oldCount)
    return `kit-diff: INIT-CI-COPY-LIST of ${OLD_KIT.tag} has ${oldCopies.length} entries, want ${COPY_LIST.oldCount}`;
  const kept = copies.filter((c) => !CI_LAYER_NEW.includes(c.src));
  if (JSON.stringify(kept) !== JSON.stringify(oldCopies))
    return `kit-diff: INIT-CI-COPY-LIST of ${NEW_KIT.tag} is not the list of ${OLD_KIT.tag} plus ${CI_LAYER_NEW.join(", ")}`;
  const notListed = CI_LAYER_RECOPY.find((f) => !copies.some((c) => c.src === f));
  if (notListed) return `kit-diff: ${notListed} is not in INIT-CI-COPY-LIST of ${NEW_KIT.tag}`;
  const copy = copies.find((c) => repoFiles.has(c.dest) || repoFiles.has(`scripts/${c.dest}`));
  if (copy) return `kit-diff: repo carries a copy of ${copy.dest} from INIT-CI-COPY-LIST`;
  const job = gateJob(ciText);
  if (!/refs\/tags\/\$KIT_TAG/.test(job)) return "kit-diff: the gate job does not fetch the kit by refs/tags/$KIT_TAG";
  if (!/\$CLAUDE_PLUGIN_ROOT\/scripts\/pre-merge-check\.sh/.test(job) || !/CLAUDE_PLUGIN_ROOT=.*RUNNER_TEMP\/kit/.test(job))
    return "kit-diff: the gate job does not run pre-merge-check.sh of the fetched kit";
  return null;
}

function judgeExecutors({ executors, coreFiles }) {
  const keys = executors.map((e) => e.key);
  if (keys.join(",") !== KIT_EXECUTORS.join(","))
    return `kit-diff: kit executors are ${keys.join(", ") || "none"}, want ${KIT_EXECUTORS.join(", ")}`;
  for (const e of executors) {
    if (!e.file || !CORE_RUN_DIRS.some((d) => e.file.startsWith(d)))
      return `kit-diff: executor ${e.key} runs ${e.file ?? "no file"}, outside acceptance-gate/scripts and lib`;
    if (!coreFiles.has(`${NEW_KIT.core}/${e.file}`)) return `kit-diff: executor ${e.key} runs ${e.file}, missing in ${NEW_KIT.tag}`;
  }
  return null;
}

export function judge(input) {
  const red = judgeDiff(input) ?? judgeExecutors(input) ?? judgeCopies(input);
  if (red) return { ok: false, line: red };
  return {
    ok: true,
    line: [
      `kit-diff: ${OLD_KIT.tag}..${NEW_KIT.tag} changes the ${KIT_CHANGED.length} files of the matrix under plugins/; the ${CI_LAYER_RECOPY.length} re-copy files (${CI_LAYER_RECOPY.join(", ")}) are among them; ${CI_LAYER_NEW.join(", ")} is new, the other ${RECOPY_OLD.length} were already at ${OLD_KIT.tag}`,
      `kit-diff: INIT-CI-COPY-LIST of ${NEW_KIT.tag} is the ${COPY_LIST.oldCount} files of ${OLD_KIT.tag} plus ${CI_LAYER_NEW.join(", ")} (${COPY_LIST.count}); no copy of them in the repo; the gate job fetches refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout`,
      `kit-diff: ${input.executors.length} kit executors (${input.executors.map((e) => e.key).join(", ")}) run files under acceptance-gate/scripts or lib, all present in ${NEW_KIT.tag}`,
    ],
  };
}

export function readInput(root = repoRoot()) {
  const dir = kitPair();
  const configText = readFileSync(join(root, "_acceptance/config.yaml"), "utf8");
  return {
    changed: changedFiles(dir),
    oldCoreFiles: filesAt(dir, OLD_KIT.sha),
    executors: kitExecutors(configText),
    coreFiles: filesAt(dir, NEW_KIT.sha),
    copies: copyList(git(dir, "show", `${NEW_KIT.sha}:${COPY_LIST.file}`)),
    oldCopies: copyList(git(dir, "show", `${OLD_KIT.sha}:${COPY_LIST.file}`)),
    repoFiles: new Set(git(root, "ls-files").split("\n").filter(Boolean)),
    ciText: readFileSync(join(root, ".github/workflows/ci.yml"), "utf8"),
    configText,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(readInput(root));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
