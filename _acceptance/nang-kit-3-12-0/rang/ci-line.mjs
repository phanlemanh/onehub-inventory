// AC-3: ci.yml differs from where the branch leaves main in one line, KIT_TAG of the gate job, and the patch kept in the
// record gives that file. The owner applies the patch, so until then this measure is red with its first pinned line.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { ciTag, wrongTag } from "./ci-tag.mjs";
import { changedLines, cli, dropTemp, gitShow, isMain, mergeBase, repoRoot, tempDir } from "./kit.mjs";
import { CI, CI_CHANGED, CI_PATCH, NEW_KIT, OLD_KIT } from "./matrix.mjs";

// The base ci.yml with the patch applied, or null when git apply refuses it.
export function applyPatch(baseText, patchText) {
  const dir = tempDir("ci");
  try {
    mkdirSync(dirname(join(dir, CI)), { recursive: true });
    writeFileSync(join(dir, CI), baseText);
    execFileSync("git", ["apply", "-"], { cwd: dir, input: patchText, stdio: ["pipe", "pipe", "pipe"] });
    return readFileSync(join(dir, CI), "utf8");
  } catch {
    return null;
  } finally {
    dropTemp(dir);
  }
}

export function judge({ text, baseText, patchText }) {
  const red = (what) => ({ ok: false, line: `ci-line: ${what}` });
  const tag = ciTag(text);
  if (tag !== NEW_KIT.tag) return red(text.includes(CI_CHANGED.to) ? `KIT_TAG ${NEW_KIT.tag} sits outside the gate job` : wrongTag(tag));
  const diff = changedLines(baseText, text);
  if (diff?.length !== 1 || diff[0][0] !== CI_CHANGED.from || diff[0][1] !== CI_CHANGED.to)
    return red(`ci.yml differs from origin/main in ${diff?.length ?? "a different number of"} lines, want only ${CI_CHANGED.from} -> ${CI_CHANGED.to}`);
  if (applyPatch(baseText, patchText) !== text) return red("ci-kit-tag.patch does not give the ci.yml of HEAD");
  return {
    ok: true,
    line: `ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, ${OLD_KIT.tag} -> ${NEW_KIT.tag}; ci-kit-tag.patch applied to the base gives HEAD`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge({
    text: readFileSync(join(root, CI), "utf8"),
    baseText: gitShow(root, mergeBase(root), CI),
    patchText: readFileSync(join(root, CI_PATCH), "utf8"),
  });
}

if (isMain(import.meta.url)) await cli(measure);
