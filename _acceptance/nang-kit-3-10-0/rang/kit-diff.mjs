// AC-5: between v3.9.0 and v3.10.0 exactly the 22 files of the matrix change under plugins/, and in the core
// (acceptance-gate) only plugin.json and the two mailbox files scripts/hop-thu/{cau-hinh,hinh-dang}.mjs — so
// pre-merge-check.sh, lib/, gate-card.js and so-khoa.cjs are byte-identical. The INIT-CI-COPY-LIST of v3.10.0 is the
// list of v3.9.0 unchanged (41 entries) and carries the two mailbox files only for a repo that declares tin_hieu; this
// repo declares none and keeps no copy of any copy-list file: the gate job of ci.yml fetches the whole kit by
// refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout. Each kit executor of _acceptance/config.yaml runs a
// file under the core's scripts/ or lib/ that exists at v3.10.0 and is byte-identical to v3.9.0.
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cacheUsable, cli, fetchTag, git, repoRoot, sharedCache, short } from "./kit.mjs";
import {
  COPY_LIST,
  CORE_CHANGED,
  CORE_RUN_DIRS,
  CORE_SAME,
  KIT_CHANGED,
  KIT_EXECUTORS,
  MAILBOX_FILES,
  MAILBOX_KEY,
  NEW_KIT,
  OLD_KIT,
} from "./matrix.mjs";

const KITS = [OLD_KIT, NEW_KIT];
const CORE = `${NEW_KIT.core}/`;

// The two tags in one shallow repo in os.tmpdir(), so their trees can be compared.
export function kitPair() {
  const dir = join(tmpdir(), `nk3100-pair-${KITS.map((k) => k.tag).join("-")}`);
  return sharedCache(
    dir,
    (d) => KITS.every((k) => cacheUsable(d, k)),
    (d) => {
      git(d, "init", "-q");
      for (const k of KITS) fetchTag(d, k);
      if (!KITS.every((k) => cacheUsable(d, k))) throw new Error(`kit-diff: tags of ${NEW_KIT.repo} are not ${KITS.map((k) => short(k.sha)).join(", ")}`);
    },
  );
}

export function changedFiles(dir, from = OLD_KIT, to = NEW_KIT, path = "plugins/") {
  return git(dir, "diff", "--name-only", from.sha, to.sha, "--", path).split("\n").filter(Boolean).sort();
}

export function filesAt(dir, sha) {
  return new Set(git(dir, "ls-tree", "-r", "--name-only", sha, "--", NEW_KIT.core).split("\n").filter(Boolean));
}

// INIT-CI-COPY-LIST of acceptance-init.md: [{src, dest, only, raw}] — `only` is the key of `[only-if-declared: <key>]`.
export function copyList(initText) {
  const block = initText.match(/<<<INIT-CI-COPY-LIST -->([\s\S]*?)<!-- INIT-CI-COPY-LIST>>>/)?.[1] ?? "";
  return [...block.matchAll(/^\s*- `\$\{CLAUDE_PLUGIN_ROOT\}\/([^`]+)` → `([^`]+)`(.*)$/gm)].map((m) => ({
    src: m[1],
    dest: `${m[2]}${m[1].split("/").pop()}`,
    only: m[3].match(/\[only-if-declared: ([^\]]+)\]\s*$/)?.[1] ?? null,
    raw: m[0].trim(),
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

// true when a YAML text declares `key:` at any level (block or flow mapping), comments left out.
export function declaresKey(yamlText, key) {
  const re = new RegExp(`(^|[\\s{,])["']?${key}["']?\\s*:`);
  return yamlText.split("\n").some((l) => re.test(l.replace(/(^|\s)#.*$/, "")));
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

// The files of the «Ma trận tệp đổi» table of contract.md (first column, relative to plugins/), in table order.
export function contractRows(contractText) {
  const section = contractText.match(/^### Ma trận tệp đổi[^\n]*\n([\s\S]*?)(?=^#{1,3} |(?![\s\S]))/m)?.[1] ?? "";
  return [...section.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
}

// null when each file of the matrix has exactly one row in the table and the table has no other row; else the red line.
export function judgeContractRows(rows, matrix = KIT_CHANGED) {
  const want = matrix.map((f) => f.replace(/^plugins\//, ""));
  const missing = want.find((f) => !rows.includes(f));
  if (missing) return `matrix: ${missing} has no row in the contract`;
  const extra = rows.find((f) => !want.includes(f));
  if (extra) return `matrix: contract row ${extra} is not in the matrix`;
  const twice = want.find((f) => rows.filter((r) => r === f).length > 1);
  if (twice) return `matrix: ${twice} has ${rows.filter((r) => r === twice).length} rows in the contract`;
  return null;
}

const inCore = (f) => f.startsWith(CORE);
const coreRel = (f) => f.slice(CORE.length);
const hasUnder = (files, rel) => [...files].some((f) => (rel.endsWith("/") ? f.startsWith(`${CORE}${rel}`) : f === `${CORE}${rel}`));

// The core first (a core file outside the three is named), then the whole changed set against the matrix.
function judgeDiff({ changed, oldCoreFiles, coreFiles }) {
  const outside = changed.filter(inCore).map(coreRel).filter((f) => !CORE_CHANGED.includes(f));
  if (outside.length) return `kit-diff: acceptance-gate changes outside the ${CORE_CHANGED.length} files of the matrix: ${outside.join(", ")}`;
  const absent = CORE_SAME.find((f) => !hasUnder(oldCoreFiles, f) || !hasUnder(coreFiles, f));
  if (absent) return `kit-diff: ${absent} is not in acceptance-gate at both ${OLD_KIT.tag} and ${NEW_KIT.tag}`;
  if (changed.join("\n") !== [...KIT_CHANGED].sort().join("\n"))
    return `kit-diff: changed files differ from the matrix (${changed.length} files, want ${KIT_CHANGED.length})`;
  return null;
}

function judgeExecutors({ executors, coreFiles, oldCoreFiles, changed }) {
  const keys = executors.map((e) => e.key);
  if (keys.join(",") !== KIT_EXECUTORS.join(","))
    return `kit-diff: kit executors are ${keys.join(", ") || "none"}, want ${KIT_EXECUTORS.join(", ")}`;
  for (const e of executors) {
    if (!e.file || !CORE_RUN_DIRS.some((d) => e.file.startsWith(d)))
      return `kit-diff: executor ${e.key} runs ${e.file ?? "no file"}, outside acceptance-gate/scripts and lib`;
    if (!coreFiles.has(`${CORE}${e.file}`)) return `kit-diff: executor ${e.key} runs ${e.file}, missing in ${NEW_KIT.tag}`;
    if (!oldCoreFiles.has(`${CORE}${e.file}`) || changed.includes(`${CORE}${e.file}`))
      return `kit-diff: executor ${e.key} runs ${e.file}, which differs between ${OLD_KIT.tag} and ${NEW_KIT.tag}`;
  }
  return null;
}

function judgeCopies({ copies, oldCopies, repoFiles, ciText, configText }) {
  if (copies.length !== COPY_LIST.count) return `kit-diff: INIT-CI-COPY-LIST has ${copies.length} entries, want ${COPY_LIST.count}`;
  const unlabelled = MAILBOX_FILES.find((f) => copies.find((c) => c.src === f)?.only !== MAILBOX_KEY);
  if (unlabelled) return `kit-diff: ${unlabelled} is not only-if-declared: ${MAILBOX_KEY} in INIT-CI-COPY-LIST`;
  const i = copies.findIndex((c, k) => c.raw !== oldCopies[k]?.raw);
  if (i >= 0 || oldCopies.length !== copies.length) {
    const at = i >= 0 ? i : copies.length;
    return `kit-diff: INIT-CI-COPY-LIST of ${NEW_KIT.tag} is not the list of ${OLD_KIT.tag} (first difference at entry ${at + 1}: ${(copies[at] ?? oldCopies[at])?.src ?? "?"})`;
  }
  if (declaresKey(configText, MAILBOX_KEY)) return `kit-diff: _acceptance/config.yaml declares ${MAILBOX_KEY}`;
  const copy = copies.find((c) => repoFiles.has(c.dest) || repoFiles.has(`scripts/${c.dest}`));
  if (copy) return `kit-diff: repo carries a copy of ${copy.dest} from INIT-CI-COPY-LIST`;
  const job = gateJob(ciText);
  if (!/refs\/tags\/\$KIT_TAG/.test(job)) return "kit-diff: the gate job does not fetch the kit by refs/tags/$KIT_TAG";
  if (!/\$CLAUDE_PLUGIN_ROOT\/scripts\/pre-merge-check\.sh/.test(job) || !/CLAUDE_PLUGIN_ROOT=.*RUNNER_TEMP\/kit/.test(job))
    return "kit-diff: the gate job does not run pre-merge-check.sh of the fetched kit";
  return null;
}

const shown = (f) => (f === ".claude-plugin/plugin.json" ? "plugin.json" : f);
const shownSame = (f) => (f.startsWith("scripts/") ? f.slice("scripts/".length) : f);

export function judge(input) {
  const red = judgeDiff(input) ?? judgeExecutors(input) ?? judgeCopies(input);
  if (red) return { ok: false, line: red };
  return {
    ok: true,
    line: [
      `kit-diff: ${OLD_KIT.tag}..${NEW_KIT.tag} changes the ${KIT_CHANGED.length} files of the matrix under plugins/; in acceptance-gate only ${CORE_CHANGED.map(shown).join(", ")} — ${CORE_SAME.map(shownSame).join(", ")} byte-identical`,
      `kit-diff: INIT-CI-COPY-LIST of ${NEW_KIT.tag} is the list of ${OLD_KIT.tag} unchanged (${COPY_LIST.count} entries); the ${MAILBOX_FILES.length} hop-thu files are only-if-declared: ${MAILBOX_KEY} and the repo declares no ${MAILBOX_KEY}; no copy of any copy-list file in the repo; the gate job fetches refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout`,
      `kit-diff: ${input.executors.length} kit executors (${input.executors.map((e) => e.key).join(", ")}) run files under acceptance-gate/scripts or lib, present in ${NEW_KIT.tag} and byte-identical to ${OLD_KIT.tag}`,
    ],
  };
}

export function readInput(root = repoRoot()) {
  const dir = kitPair();
  return {
    changed: changedFiles(dir),
    oldCoreFiles: filesAt(dir, OLD_KIT.sha),
    coreFiles: filesAt(dir, NEW_KIT.sha),
    executors: kitExecutors(readFileSync(join(root, "_acceptance/config.yaml"), "utf8")),
    copies: copyList(git(dir, "show", `${NEW_KIT.sha}:${COPY_LIST.file}`)),
    oldCopies: copyList(git(dir, "show", `${OLD_KIT.sha}:${COPY_LIST.file}`)),
    repoFiles: new Set(git(root, "ls-files").split("\n").filter(Boolean)),
    ciText: readFileSync(join(root, ".github/workflows/ci.yml"), "utf8"),
    configText: readFileSync(join(root, "_acceptance/config.yaml"), "utf8"),
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(readInput(root));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
