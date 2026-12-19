#!/usr/bin/env node
// E9 of dong-hop-xoa-ca-lop (row 18f, AC-9): the tests of rows 18b and 18e are not loosened. Each file is compared with
// the branch point of main: no fewer cases (it/test calls), no fewer `expect`, no new .skip/.todo/.only/.fails, and a
// file whose lines were changed (not only added to) is named in a `fix` line of the record's ledger.
//
// Usage: node _acceptance/dong-hop-xoa-ca-lop/rang/khong-noi.mjs [--base <commit>]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const LEDGER = "_acceptance/dong-hop-xoa-ca-lop/decisions.jsonl";
export const FILES = [
  "src/modules/contacts/ui/erase-paths.test.tsx",
  "src/modules/contacts/ui/erase-item.test.tsx",
  "src/modules/contacts/ui/erase-dialog.test.tsx",
  "src/modules/contacts/ui/contacts-door.test.ts",
  "src/modules/contacts/contacts-http.test.ts",
  "tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts",
  "tests/sua-go-xoa-du-lieu-mo-hinh.test.ts",
  "tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts",
  "tests/e2e-db/sua-go-xoa-du-lieu.spec.ts",
  "tests/e2e/sua-go-xoa-du-lieu.spec.ts",
];

/** What a test file promises, counted from its source. */
export function countOf(source) {
  const n = (re) => (source.match(re) ?? []).length;
  return {
    cases: n(/\b(?:it|test)(?:\.each\s*(?:<[^>]*>)?\s*\([\s\S]*?\))?\s*\(\s*[`"']/g),
    expects: n(/\bexpect(?:\.poll|\.soft)?\s*\(/g),
    loose: n(/\b(?:it|test|describe)\.(?:skip|todo|only|fails)\b/g),
  };
}

/** What is wrong with `head` against `base` for `file`, in pinned words; empty when nothing was loosened. */
export function compare(file, base, head, { changed = false, named = true } = {}) {
  const name = basename(file);
  const [b, h] = [countOf(base), countOf(head)];
  const wrong = [];
  if (h.cases < b.cases) wrong.push(`fewer cases: ${name} (${b.cases} → ${h.cases})`);
  if (h.expects < b.expects) wrong.push(`fewer expect: ${name} (${b.expects} → ${h.expects})`);
  if (h.loose > b.loose) wrong.push(`new skip/todo/only/fails: ${name}`);
  if (changed && !named) wrong.push(`changed without a fix line: ${name}`);
  return wrong;
}

function main() {
  const at = process.argv.indexOf("--base");
  const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8" });
  const base = at > 0 ? process.argv[at + 1] : git("merge-base", "HEAD", "origin/main").trim();
  const fixes = readFileSync(join(ROOT, LEDGER), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return {};
      }
    })
    .filter((d) => d.type === "fix")
    .map((d) => `${d.decision ?? ""} ${d.why ?? ""}`)
    .join("\n");
  const wrong = [];
  for (const file of FILES) {
    const before = git("show", `${base}:${file}`);
    const now = readFileSync(join(ROOT, file), "utf8");
    const removed = Number(git("diff", "--numstat", base, "--", file).split("\t")[1] ?? 0);
    const b = countOf(before);
    const h = countOf(now);
    console.log(
      `khong-noi: ${file} · ca ${b.cases}→${h.cases} · expect ${b.expects}→${h.expects} · dòng bỏ/đổi ${removed}`,
    );
    wrong.push(
      ...compare(file, before, now, {
        changed: removed > 0,
        named: fixes.includes(basename(file)),
      }),
    );
  }
  for (const w of wrong) console.log(`DO ${w}`);
  process.exitCode = wrong.length === 0 ? 0 : 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
