// AC-5: what changes under plugins/ between the two tags is the matrix, row for row in the contract; the repository keeps
// no copy of a file the kit tells a repository to copy, so the new file of that list reaches it with the kit; the gate job
// runs the gate of the kit it fetches by tag; and the kit files the executors run did not change.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { gateJob, readYaml } from "./ci-tag.mjs";
import { cli, fetchKit, gitList, isMain, repoRoot, sh } from "./kit.mjs";
import { CI, CONFIG, COPY_LIST, CORE_CHANGED_COUNT, KIT_CHANGED, KIT_EXECUTORS, MAILBOX_KEY, NEW_KIT, OLD_KIT, RECORD } from "./matrix.mjs";

const CORE = `${NEW_KIT.core}/`;

// The files that differ between two folders, sorted; `git diff --no-index` exits 1 when there are some.
async function changedFiles(oldDir, newDir) {
  const { stdout } = await sh("git", ["diff", "--no-index", "--no-renames", "--name-status", "-z", join(oldDir, "plugins"), join(newDir, "plugins")]);
  const fields = stdout.split("\0").filter(Boolean);
  const files = fields.filter((_, i) => i % 2 === 1);
  return files.map((f) => f.replace(`${oldDir}/`, "").replace(`${newDir}/`, "")).sort();
}

// [{src, dest}] of the INIT-CI-COPY-LIST block of acceptance-init.md.
export function copyList(text) {
  const block = text.match(/<<<INIT-CI-COPY-LIST -->([\s\S]*?)<!-- INIT-CI-COPY-LIST>>>/)?.[1] ?? "";
  return [...block.matchAll(/^\s*- `\$\{CLAUDE_PLUGIN_ROOT\}\/([^`]+)` → `([^`]+)`/gm)].map(([, src, to]) => ({ src, dest: `${to}${src.split("/").pop()}` }));
}

// The first column of the «Ma trận tệp kit đổi» table of contract.md.
export function contractRows(text) {
  const table = text.match(/^### Ma trận tệp kit đổi[^\n]*\n([\s\S]*?)(?=^#{1,3} |(?![\s\S]))/m)?.[1] ?? "";
  return [...table.matchAll(/^\| `([^`]+)` +\|/gm)].map((m) => `plugins/${m[1]}`);
}

const declares = (value, key) =>
  value !== null && typeof value === "object" && (Object.hasOwn(value, key) || Object.values(value).some((v) => declares(v, key)));

// The kit files the executors run: each command that joins a path to the kit root.
export function executorFiles(config) {
  const commands = Object.values(config.executors ?? {}).flatMap((group) => (typeof group === "string" ? [group] : Object.values(group ?? {})));
  return commands
    .filter((c) => typeof c === "string" && c.includes("CLAUDE_PLUGIN_ROOT"))
    .map((c) => c.match(/(?:\$R|\)\}|\})\/((?:scripts|lib)\/[A-Za-z0-9._/-]+)/)?.[1] ?? `no file in: ${c}`);
}

// Why the gate job does not run the gate of the kit it fetches by tag, or null. The two steps are tied by the one
// CLAUDE_PLUGIN_ROOT the first writes to GITHUB_ENV: nothing after it may set that name again.
export function gateJobProblem(job) {
  const steps = job.steps ?? [];
  const runs = steps.map((s) => s.run ?? "");
  const fetch = runs.findIndex(
    (r) =>
      /git -C "\$RUNNER_TEMP\/kit" fetch [^\n]*phanlemanh\/delivery-loop "refs\/tags\/\$KIT_TAG"/.test(r) &&
      /git -C "\$RUNNER_TEMP\/kit" checkout [^\n]*FETCH_HEAD/.test(r),
  );
  if (fetch < 0) return "the gate job does not fetch refs/tags/$KIT_TAG";
  const sets = (i) => /CLAUDE_PLUGIN_ROOT=/.test(runs[i]) || steps[i].env?.CLAUDE_PLUGIN_ROOT !== undefined || steps[i].env?.KIT_TAG !== undefined;
  const gate = runs.findIndex((r, i) => i > fetch && /bash "\$CLAUDE_PLUGIN_ROOT\/scripts\/pre-merge-check\.sh"/.test(r));
  const ties = runs[fetch].includes('echo "CLAUDE_PLUGIN_ROOT=$RUNNER_TEMP/kit/plugins/acceptance-gate" >> "$GITHUB_ENV"');
  if (gate < 0 || !ties || steps.some((_, i) => i > fetch && i <= gate && sets(i))) return "the gate job does not run pre-merge-check.sh of the fetched kit";
  return null;
}

export function judge({ changed, rows, config, repoFiles, job, copies, executors }) {
  const red = (what) => ({ ok: false, line: `kit-diff: ${what}` });
  const matrix = [...KIT_CHANGED].sort();
  const off = (list) => [...list.filter((f) => !matrix.includes(f)), ...matrix.filter((f) => !list.includes(f))];
  if (changed.join("\n") !== matrix.join("\n")) return red(`changed files differ from the matrix (${off(changed).join(", ")})`);
  const core = changed.filter((f) => f.startsWith(CORE)).length;
  if (core !== CORE_CHANGED_COUNT) return red(`${core} changed files in acceptance-gate, want ${CORE_CHANGED_COUNT}`);
  if ([...rows].sort().join("\n") !== matrix.join("\n")) return red(`contract table differs from the matrix (${off(rows).join(", ") || "a row twice"})`);
  const old = copies.old.map((c) => c.src);
  const added = copies.new.map((c) => c.src).filter((f) => !old.includes(f));
  if (copies.old.length !== COPY_LIST.from || copies.new.length !== COPY_LIST.to || added.join() !== COPY_LIST.added)
    return red(`INIT-CI-COPY-LIST goes from ${copies.old.length} to ${copies.new.length} entries, new: ${added.join(", ") || "none"}`);
  if (declares(config, MAILBOX_KEY)) return red(`${CONFIG} declares ${MAILBOX_KEY}`);
  const copy = copies.new.find((c) => repoFiles.includes(c.dest));
  if (copy) return red(`repo carries a copy of ${copy.dest} from INIT-CI-COPY-LIST`);
  const wrong = gateJobProblem(job);
  if (wrong) return red(wrong);
  if (executors.map((e) => e.file).join() !== KIT_EXECUTORS.join())
    return red(`the executors run ${executors.map((e) => e.file).join(", ")}; want ${KIT_EXECUTORS.join(", ")}`);
  const differs = executors.find((e) => e.old === null || e.old !== e.new);
  if (differs) return red(`executor file ${differs.file} differs between ${OLD_KIT.tag} and ${NEW_KIT.tag}`);
  return {
    ok: true,
    line: [
      `kit-diff: ${OLD_KIT.tag}..${NEW_KIT.tag} changes the ${changed.length} files of the matrix under plugins/, ${core} of them in acceptance-gate; the contract table has the same rows`,
      `kit-diff: INIT-CI-COPY-LIST goes from ${copies.old.length} to ${copies.new.length} entries, the new one is ${added[0]}; the repo keeps no copy of any entry and declares no ${MAILBOX_KEY}; the gate job fetches refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout`,
      `kit-diff: ${executors.length} kit files run by the repo executors (${executors.map((e) => e.file.split("/").pop()).join(", ")}) are byte-identical in ${OLD_KIT.tag} and ${NEW_KIT.tag}`,
    ],
  };
}

export async function readInput(root, oldDir, newDir) {
  const text = (dir, rel) => readFileSync(join(dir, rel), "utf8");
  const orNull = (dir, rel) => {
    try {
      return text(join(dir, NEW_KIT.core), rel);
    } catch {
      return null;
    }
  };
  const config = readYaml(text(root, CONFIG));
  return {
    changed: await changedFiles(oldDir, newDir),
    rows: contractRows(text(root, `${RECORD}/contract.md`)),
    config,
    repoFiles: gitList(root, "ls-files"),
    job: gateJob(text(root, CI)),
    copies: { old: copyList(text(oldDir, COPY_LIST.file)), new: copyList(text(newDir, COPY_LIST.file)) },
    executors: executorFiles(config).map((file) => ({ file, old: orNull(oldDir, file), new: orNull(newDir, file) })),
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(await readInput(root, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
}

if (isMain(import.meta.url)) await cli(measure);
