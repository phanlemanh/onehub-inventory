// The entry page of the wiki stays short where a person can shorten it: the hand-written head of a drawn index,
// or an index kept by hand. A drawn index has one line per wiki page, so its own length is not held to the ceiling.
import { spawnSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(__dirname, "..");
const INDEX = join("wiki", "index.md");
const HEAD = join("wiki", "index.head.md");
const MAX_LINES = 80;
const LONG_HEAD_LINES = 90;
const LONG_INDEX_LINES = 110;

function lines(count: number): string {
  return Array.from({ length: count }, (_, i) => `line ${i + 1}`).join("\n") + "\n";
}

function handIndex(count: number): string {
  const body = ["---", "type: index", "title: Wiki", "---", "", "# Wiki", ""];
  while (body.length < count) body.push(`- line ${body.length}`);
  return body.join("\n") + "\n";
}

function git(dir: string, ...args: string[]): void {
  const r = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
}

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

  it("break: the hand-written head of a drawn index, 90 lines, is warned", () => {
    const dir = copyRepo();
    writeFileSync(join(dir, HEAD), lines(LONG_HEAD_LINES));
    expect(lengthWarnings(dir)).toEqual([
      `wiki/index.head.md: ${LONG_HEAD_LINES} lines; keep the entry page short (< 80)`,
    ]);
    writeFileSync(join(dir, HEAD), lines(MAX_LINES));
    expect(lengthWarnings(dir)).toEqual([]);
  });

  it("break: an index kept by hand, longer than 80 lines, is still warned", () => {
    const dir = copyRepo();
    // An older repository keeps its index by hand and has no head file: the check must not need one.
    rmSync(join(dir, HEAD));
    writeFileSync(join(dir, INDEX), handIndex(LONG_INDEX_LINES));
    expect(lengthWarnings(dir)).toEqual([
      `wiki/index.md: ${LONG_INDEX_LINES} lines; keep the entry page short (< 80)`,
    ]);
  });

  it("break: an index kept by hand and tracked in git is still warned", () => {
    const dir = copyRepo();
    writeFileSync(join(dir, INDEX), handIndex(LONG_INDEX_LINES));
    git(dir, "init", "-q");
    git(dir, "add", "-f", INDEX);
    expect(lengthWarnings(dir)).toEqual([
      `wiki/index.md: ${LONG_INDEX_LINES} lines; keep the entry page short (< 80)`,
    ]);
  });
});
