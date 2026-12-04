// The length warning of wiki/index.md is for an index kept by hand: a drawn index has one line per wiki page,
// so no edit of it can make it shorter.
import { spawnSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(__dirname, "..");
const INDEX = join("wiki", "index.md");
const LONG_INDEX_LINES = 110;

/** A copy of the repository where only wiki/ is a real copy; everything else links back, so page links resolve. */
function copyRepo(): string {
  const dir = tempDir("wiki-index-length-");
  for (const name of readdirSync(ROOT)) {
    if (name === "wiki" || name === ".git") continue;
    symlinkSync(join(ROOT, name), join(dir, name));
  }
  cpSync(join(ROOT, "wiki"), join(dir, "wiki"), { recursive: true });
  return dir;
}

function lengthWarnings(root: string): string[] {
  const r = spawnSync("python3", [join(ROOT, "tools", "wiki_lint.py"), "--root", root, "--json"], {
    encoding: "utf8",
  });
  const out = JSON.parse(r.stdout) as { warnings: { path: string; message: string }[] };
  return out.warnings
    .filter((w) => w.message.includes("keep the entry page short"))
    .map((w) => `${w.path}: ${w.message}`);
}

describe("wiki_lint · length of the entry page", () => {
  it("a drawn index is not held to the length: it lists every page", () => {
    const dir = copyRepo();
    expect(readFileSync(join(dir, INDEX), "utf8").split("\n").length).toBeGreaterThan(80);
    expect(lengthWarnings(dir)).toEqual([]);
  });

  it("break: an index kept by hand, longer than 80 lines, is still warned", () => {
    const dir = copyRepo();
    const body = ["---", "type: index", "title: Wiki", "---", "", "# Wiki", ""];
    while (body.length < LONG_INDEX_LINES) body.push(`- line ${body.length}`);
    writeFileSync(join(dir, INDEX), body.join("\n") + "\n");
    expect(lengthWarnings(dir)).toEqual([
      `wiki/index.md: ${LONG_INDEX_LINES} lines; keep the entry page short (< 80)`,
    ]);
  });
});
