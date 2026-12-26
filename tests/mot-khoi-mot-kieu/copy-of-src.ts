// A broken copy of the product's source, so a check of row NQ-B is seen going red without touching the checkout.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { BrokenCopy } from "./reader";

export const ROOT = process.cwd();

/**
 * `src` with the edits applied, held in memory: a copy on disk for every case was slow on GitHub. A path that is not
 * there yet is a new file, whose edit starts from "". An edit that changes nothing throws: its case would prove nothing.
 */
export function brokenCopy(edits: Record<string, (text: string) => string>): BrokenCopy {
  const changed = new Map<string, string>();
  for (const [file, edit] of Object.entries(edits)) {
    const path = join(ROOT, file);
    const before = existsSync(path) ? readFileSync(path, "utf8") : "";
    const after = edit(before);
    if (after === before) throw new Error(`the edit changed nothing: ${file}`);
    changed.set(file, after);
  }
  return { root: ROOT, changed };
}

/** One replacement that must find its text exactly once. */
export const swap =
  (from: string, to: string) =>
  (text: string): string => {
    const found = text.split(from).length - 1;
    if (found !== 1) throw new Error(`found ${found} times, not once: ${from}`);
    return text.replace(from, () => to);
  };
