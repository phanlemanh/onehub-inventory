// Row VP13, AC-10 (E10): the design ledger points at this row's tests. Each of the five rows the row fixes, and the two
// rows the owner chose at the scope gate, names at least one test file of the row in `check` or `note`; that file exists
// and carries `decision:<id>`, so a person reading either side finds the other. The two new rows say who answered and
// when. decision:labels
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");

/** The test files that belong to row VP13. */
const ROW_TESTS = [
  "tests/vp13-trong.test.tsx",
  "tests/vp13-moi-nguoi.test.tsx",
  "tests/vp13-so-thiet-ke.test.ts",
  "tests/e2e-db/vp13.spec.ts",
  "src/modules/company-config/ui/fee-part.test.tsx",
] as const;

const FIXED = [
  "empty-state-actions",
  "commit-place-by-container",
  "errors-after-input",
  "labels",
  "error-copy",
] as const;
const CHOSEN = ["second-column-only-places", "not-found-in-shell"] as const;

interface Row {
  id: string;
  check?: string | null;
  note?: string | null;
}

const LOAD = [
  "import json, sys",
  "sys.path.insert(0, 'tools')",
  "from pathlib import Path",
  "from repo_ontology import load_yaml_file",
  "print(json.dumps(load_yaml_file(Path('design/decisions.yaml'))))",
].join("\n");

function ledger(): Row[] {
  const doc = JSON.parse(
    execFileSync("python3", ["-c", LOAD], { cwd: ROOT, encoding: "utf8" }),
  ) as {
    decisions: Row[];
  };
  return doc.decisions;
}

/** What is wrong with one ledger row against the row's test files, read through `read`. */
export function problems(
  row: Row | undefined,
  id: string,
  read: (path: string) => string | null,
): string[] {
  if (!row) return [`${id} is not in design/decisions.yaml`];
  const text = `${row.check ?? ""} ${row.note ?? ""}`;
  const named = ROW_TESTS.filter((t) => text.includes(t));
  if (named.length === 0) return [`${id} names no test of row VP13`];
  const out: string[] = [];
  for (const t of named) {
    const body = read(t);
    if (body === null) out.push(`${id} points to a missing test ${t}`);
    else if (!body.includes(`decision:${id}`))
      out.push(`${id} points to a test without decision:${id} (${t})`);
  }
  return out;
}

const readFile = (path: string): string | null =>
  existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), "utf8") : null;

describe("sổ thiết kế — the design ledger points at the row's tests (E10)", () => {
  const rows = new Map(ledger().map((r) => [r.id, r]));

  for (const id of [...FIXED, ...CHOSEN]) {
    it(`${id} names a test of the row, and that test carries decision:${id}`, () => {
      expect(problems(rows.get(id), id, readFile)).toEqual([]);
    });
  }

  for (const id of CHOSEN) {
    it(`${id} says who answered and when`, () => {
      const note = rows.get(id)?.note ?? "";
      expect(note, `${id} has no owner's answer`).toMatch(/Manh Phan on 2026-12-05/);
    });
  }

  it("break: a test without its tag turns the row red with the pinned message", () => {
    const row = rows.get("errors-after-input");
    const stripped = (path: string) =>
      readFile(path)?.replaceAll("decision:errors-after-input", "") ?? null;
    expect(problems(row, "errors-after-input", stripped)).toContain(
      "errors-after-input points to a test without decision:errors-after-input (src/modules/company-config/ui/fee-part.test.tsx)",
    );
  });

  it("break: a row that names no test of the row is red", () => {
    expect(problems({ id: "x", note: "a person reviews it" }, "x", readFile)).toEqual([
      "x names no test of row VP13",
    ]);
  });
});
