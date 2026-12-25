// Reads `leftEdit` out of tests/e2e/sua-ca-ho-so.spec.ts, as it stands in the tree or at a revision, so the bench runs
// the very function the spec runs and never a copy of it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

export const SPEC = "tests/e2e/sua-ca-ho-so.spec.ts";
export const NAME = "leftEdit";
export const git = (...a) =>
  execFileSync("git", a, {
    encoding: "utf8",
    maxBuffer: 64 << 20,
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();
export const ROOT = git("rev-parse", "--show-toplevel");

/** The commit that rewrote the function: the first one after which it is read in one `page.evaluate`. */
export const fixCommit = () =>
  git(
    "-C",
    ROOT,
    "log",
    "--reverse",
    "--format=%H",
    `-S(page: Page): Promise<boolean> =>\n  page.evaluate(`,
    "--",
    SPEC,
  ).split("\n")[0];

/**
 * The spec before the row: what this branch met main with, or, once that already holds the row, the parent of its commit.
 * Read from the function itself and not from where HEAD stands: a later row's branch is not in main, and its base has it.
 */
export function baseRev() {
  const base = git("-C", ROOT, "merge-base", "HEAD", "origin/main");
  return consts(specAt(base)).get(NAME)?.text.includes("page.evaluate(") ? `${fixCommit()}^` : base;
}

export const specAt = (rev) =>
  rev ? git("-C", ROOT, "show", `${rev}:${SPEC}`) + "\n" : readFileSync(join(ROOT, SPEC), "utf8");

/** The top-level `const` statements of the spec, by name: their text and where it stands. */
export function consts(text) {
  const src = ts.createSourceFile("spec.ts", text, ts.ScriptTarget.Latest, true);
  return new Map(
    src.statements
      .filter(ts.isVariableStatement)
      .map((s) => [
        s.declarationList.declarations[0].name.getText(src),
        { text: s.getText(src), from: s.getStart(src), to: s.end },
      ]),
  );
}

/** The spec's own function with the locators it names, ready to call, and the id of the record it asks about. */
export function load(rev) {
  const all = consts(specAt(rev));
  const need = ["INCOMPLETE", "MIDDLE", "panel", "foot", "leave", NAME];
  const code = need.map((n) => {
    if (!all.has(n)) throw new Error(`ham: không có ${n} trong ${SPEC}`);
    return all.get(n).text;
  });
  const js = ts.transpileModule(code.join("\n"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return new Function(`${js}\nreturn { leftEdit, MIDDLE };`)();
}
