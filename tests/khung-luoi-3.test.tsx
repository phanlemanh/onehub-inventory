// Row VP10-3 (record _acceptance/khung-luoi-va-ngan-chi-tiet-3): the guards that need no browser.
// «busy words» — rule (e) (owner, 27/11): a save button reads exactly «Đang lưu…» while it writes, so no string in src/
// is the old busy words. String literals only (read by the TypeScript parser), so a comment quoting the old words is
// not a finding.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Busy words no save button may read any more: without the ellipsis, three dots, or the cell's old «Đang đổi». */
const OLD_BUSY_WORDS: readonly string[] = ["Đang lưu", "Đang lưu...", "Đang đổi"];

/** Vendor folders installed by the CLI, never edited (rules/ui.md). */
const VENDOR = ["src/components/ui/", "src/components/reui/"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Every string literal of a source that is exactly one of the old busy words. */
export function oldBusyWords(source: string, file: string): string[] {
  const found: string[] = [];
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const visit = (node: ts.Node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      OLD_BUSY_WORDS.includes(node.text)
    ) {
      found.push(node.text);
    }
    if (ts.isJsxText(node) && OLD_BUSY_WORDS.includes(node.text.trim()))
      found.push(node.text.trim());
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind));
  return found;
}

describe("busy words", () => {
  it("finds the old words in a literal and not in a comment or the new words (same fixture, both ways)", () => {
    const fixture = (busy: string) =>
      `// was «Đang lưu»\nexport const COPY = { busy: "${busy}" };\n`;
    expect(oldBusyWords(fixture("Đang lưu"), "copy.ts")).toEqual(["Đang lưu"]);
    expect(oldBusyWords(fixture("Đang lưu..."), "copy.ts")).toEqual(["Đang lưu..."]);
    expect(oldBusyWords(fixture("Đang đổi"), "copy.ts")).toEqual(["Đang đổi"]);
    expect(oldBusyWords(fixture("Đang lưu…"), "copy.ts")).toEqual([]);
    expect(oldBusyWords("export const B = () => <b>Đang lưu</b>;", "b.tsx")).toEqual(["Đang lưu"]);
  });

  it("no source under src/ holds an old busy word", () => {
    const files = sourceFiles(join(ROOT, "src"))
      .map((path) => relative(ROOT, path).split(sep).join(posix.sep))
      .filter((path) => !VENDOR.some((vendor) => path.startsWith(vendor)));
    expect(files.length).toBeGreaterThan(100);
    const findings = files.flatMap((path) =>
      oldBusyWords(readFileSync(join(ROOT, path), "utf8"), path).map(
        (word) => `${path}: «${word}»`,
      ),
    );
    expect(findings).toEqual([]);
  });
});
