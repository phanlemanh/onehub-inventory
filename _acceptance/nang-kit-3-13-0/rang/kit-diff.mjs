// AC-5: what changes under plugins/ between the two tags is the matrix; in the scripts of acceptance-gate and feature-loop
// the only thing added is the room for the output of git; the copy list of CI is the same and the repository keeps no copy of
// it; the gate job runs the gate of the kit it fetches by tag; and the kit files the executors run did not change.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { gateJob, readYaml } from "./ci-tag.mjs";
import { cli, fetchKit, gitList, isMain, repoRoot, sh } from "./kit.mjs";
import { BUFFER, CI, CONFIG, COPY_LIST, KIT_CHANGED, KIT_EXECUTORS, NEW_KIT, OLD_KIT, ONLY_BUFFER } from "./matrix.mjs";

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

export function judge({ changed, scripts, repoFiles, job, copies, executors }) {
  const red = (what) => ({ ok: false, line: `kit-diff: ${what}` });
  const matrix = [...KIT_CHANGED].sort();
  const off = [...changed.filter((f) => !matrix.includes(f)), ...matrix.filter((f) => !changed.includes(f))];
  if (off.length > 0) return red(`changed files differ from the matrix (${off.join(", ")})`);
  const more = scripts.find((s) => s.old.replace(BUFFER, "") !== s.new.replace(BUFFER, ""));
  if (more) return red(`${more.file} changes more than the room for the output of git`);
  const moved = copies.new.filter((c, i) => c.text !== copies.old[i]?.text || c.src !== copies.old[i].src);
  if (copies.old.length !== COPY_LIST.entries || copies.new.length !== COPY_LIST.entries || moved.length > 0)
    return red(`INIT-CI-COPY-LIST changes: ${copies.old.length} to ${copies.new.length} entries, ${moved.map((c) => c.src).join(", ") || "none"} changed`);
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
      `kit-diff: ${OLD_KIT.tag}..${NEW_KIT.tag} changes the ${changed.length} files of the matrix under plugins/; in the ${scripts.length} scripts of acceptance-gate and feature-loop only the room for the output of git is added`,
      `kit-diff: the ${copies.new.length} files of INIT-CI-COPY-LIST are byte-identical, the gate among them, and the repo keeps no copy of any; the gate job fetches refs/tags/$KIT_TAG and runs pre-merge-check.sh of that checkout`,
      `kit-diff: ${executors.length} kit files run by the repo executors are byte-identical in ${OLD_KIT.tag} and ${NEW_KIT.tag}`,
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
  const copied = (dir) => copyList(text(dir, COPY_LIST.file)).map((c) => ({ ...c, text: orNull(dir, c.src) }));
  return {
    changed: await changedFiles(oldDir, newDir),
    scripts: ONLY_BUFFER.map((file) => ({ file, old: text(oldDir, file), new: text(newDir, file) })),
    repoFiles: gitList(root, "ls-files"),
    job: gateJob(text(root, CI)),
    copies: { old: copied(oldDir), new: copied(newDir) },
    executors: executorFiles(readYaml(text(root, CONFIG))).map((file) => ({ file, old: orNull(oldDir, file), new: orNull(newDir, file) })),
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(await readInput(root, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
}

if (isMain(import.meta.url)) await cli(measure);
