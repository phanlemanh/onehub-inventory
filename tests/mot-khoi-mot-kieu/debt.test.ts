// Row NQ-B, AC-10 (decision:one-block-one-look): the principle is in the design ledger with what holds it, and the five
// differences left over belong to a row of the roadmap that is not done. Each direction goes red on texts in memory.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "./copy-of-src";
import { DATES, DEBT_COUNT, DEBTS, SKIP } from "./declared";
import {
  debtProblems,
  ledgerRow,
  principleProblems,
  roadmapProblems,
  type RoadmapRow,
} from "./debt-rule";
import { checkDates, readTree } from "./reader";

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const LEDGER = read("design/decisions.yaml");
const ROWS = (JSON.parse(read("docs/plan/lo-trinh.json")) as { hang: RoadmapRow[] }).hang;
const exists = (path: string) => existsSync(join(ROOT, path));
const statusOf = (slug: string) => {
  const path = `_acceptance/${slug}/contract.md`;
  return exists(path) ? (/^status: *(\S+)/m.exec(read(path))?.[1] ?? null) : null;
};

describe("the principle in the ledger", () => {
  it("stands there, names what holds it and what no machine holds yet", () => {
    expect(principleProblems(LEDGER, exists)).toEqual([]);
    // The two rules the owner answered keep their own rows as they are; this row names them.
    for (const id of ["leave-unsaved-asks", "submit-not-disabled"]) {
      expect(ledgerRow(LEDGER, id), id).not.toBeNull();
      expect(ledgerRow(LEDGER, "one-block-one-look")).toContain(id);
    }
  });

  it("a ledger without it, one that names a file not there, and one silent about the two checks are red", () => {
    const row = ledgerRow(LEDGER, "one-block-one-look")!;
    expect(principleProblems(LEDGER.replace(`  - ${row}`, ""), exists)).toEqual([
      "no one-block-one-look in design/decisions.yaml",
    ]);
    const gone = "tests/mot-khoi-mot-kieu/head.test.ts";
    expect(principleProblems(LEDGER, (p) => p !== gone && exists(p))).toEqual([
      `one-block-one-look names a file that is not there: ${gone}`,
    ]);
    const silent = LEDGER.replace(row, row.replaceAll("NQ-D", "later"));
    expect(principleProblems(silent, exists)).toEqual([
      "one-block-one-look does not say what no machine holds yet: NQ-D",
    ]);
  });
});

describe("the debts", () => {
  const problems = (debts = DEBTS, rows = ROWS, status = statusOf) =>
    debtProblems(debts, DEBT_COUNT, rows, status);
  const [first, ...rest] = DEBTS;
  const of = (row: string) => [{ ...first!, row }, ...rest];

  it("are the five approved, each of a row that is there and not done", () => {
    expect(DEBTS).toHaveLength(5);
    expect(new Set(DEBTS.map((d) => d.row))).toEqual(new Set(["NQ-C"]));
    expect(problems()).toEqual([]);
  });

  it("without a row, of a row nobody planned, or a sixth one are red", () => {
    expect(problems(of(""))).toEqual([`debt without a row: ${first!.file}`]);
    expect(problems(of("NQ-Z"))).toEqual([
      `debt of a row that is not in the roadmap: ${first!.file} NQ-Z`,
    ]);
    expect(problems([...DEBTS, first!])).toEqual(["6 debts, pinned at 5"]);
  });

  it.each(["signed-off", "machine-cleared"])("left when their row is %s are red", (status) => {
    expect(problems(DEBTS, ROWS, () => status)).toEqual(
      DEBTS.map((d) => `debt of a row that is done: ${d.file} NQ-C`),
    );
  });

  it.each([null, "draft", "approved", "implemented"])("of a row at %s are green", (status) => {
    expect(problems(DEBTS, ROWS, () => status)).toEqual([]);
  });

  it("repaid in the code and still in the list are red (a button's: head.test.ts)", () => {
    const debt = DEBTS.find((d) => d.file.endsWith("admin-log.ts"))!;
    const paid = brokenCopy({ [debt.file]: swap(debt.what, "iso") });
    expect(checkDates(readTree(paid, SKIP), DATES).problems).toEqual([
      `stale exemption: ${debt.file} ${debt.what}`,
    ]);
  });
});

describe("the roadmap", () => {
  const without = (ma: string) => ROWS.filter((r) => r.ma !== ma);

  it("gives NQ-C its eight places, one row the two checks, one row the words kept", () => {
    expect(roadmapProblems(ROWS)).toEqual([]);
  });

  it("a place not named, and a row missing, are red", () => {
    const quiet = ROWS.map((r) =>
      r.ma === "NQ-C" ? { ...r, ghi_chu: r.ghi_chu?.replace("bàn phím ở phần Chủ nhà", "") } : r,
    );
    expect(roadmapProblems(quiet)).toEqual(["NQ-C does not name: bàn phím ở phần Chủ nhà"]);
    expect(roadmapProblems(without("NQ-D"))).toEqual(["0 rows, not one: the two checks"]);
    expect(roadmapProblems(without("NQ-E"))).toEqual([
      "0 rows, not one: words kept when a record is drawn again",
    ]);
  });
});
