// A broken copy of the product's source, so a check of row NQ-B is seen going red without touching the checkout.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { tempDir } from "../support/temp-dir";

export const ROOT = process.cwd();

/**
 * Copies `src` to a temporary directory, applies the edits, returns the new root. A path that is not there yet is a new
 * file, whose edit starts from "". An edit that changes nothing throws: its case would prove nothing.
 */
export function brokenCopy(edits: Record<string, (text: string) => string>): string {
  const root = tempDir("mot-khoi-mot-kieu-");
  cpSync(join(ROOT, "src"), join(root, "src"), { recursive: true });
  for (const [file, edit] of Object.entries(edits)) {
    const path = join(root, file);
    const before = existsSync(path) ? readFileSync(path, "utf8") : "";
    const after = edit(before);
    if (after === before) throw new Error(`the edit changed nothing: ${file}`);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, after);
  }
  return root;
}

/** One replacement that must find its text exactly once. */
export const swap =
  (from: string, to: string) =>
  (text: string): string => {
    const found = text.split(from).length - 1;
    if (found !== 1) throw new Error(`found ${found} times, not once: ${from}`);
    return text.replace(from, () => to);
  };
