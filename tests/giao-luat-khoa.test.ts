// Row ZL-3 (hop-thu-giao-va-quyen, E7 and E13): who may be sent a message is one rule, written in the acceptance record
// and carried into SQL by migration 076. This asks the quick part of its questions on every `make test`, so that nobody
// changes the rule without seeing it. The long orders of events stay in `rang/khoa/duyet.mjs`, which takes four minutes.
import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as orders from "../_acceptance/hop-thu-giao-va-quyen/rang/khoa/duong.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as judge from "../_acceptance/hop-thu-giao-va-quyen/rang/khoa/xet.mjs";

type Off = Record<string, boolean>;
const table = judge.table as (off?: Off) => { faults: string[]; played: number };
const cases = judge.cases as (off?: Off) => string[];
const walk = orders.walk as (from: unknown, depth: number) => { steps: number; faults: string[] };
const starts = Object.entries(orders.STARTS as Record<string, unknown>);
const clauses = judge.CLAUSES as string[];

describe("who may be sent a message", () => {
  it("answers every combination of the table as the contract does", () => {
    const { faults, played } = table();
    expect(faults).toEqual([]);
    // Counted, so that an emptied table is not read as a good one.
    expect(played).toBe(3111);
  });

  it("answers every story of E7 and E13 as written", () => {
    expect(told.CASES).toHaveLength(172);
    expect(cases()).toEqual([]);
  });

  it("has thirteen states to start from", () => {
    expect(starts).toHaveLength(13);
  });

  it.each(starts)("holds after every order of two events, from: %s", (_name, from) => {
    const { faults, steps } = walk(from, 2);
    expect(faults).toEqual([]);
    expect(steps).toBeGreaterThan(0);
  });

  it("is made of twenty-three clauses", () => {
    expect(clauses).toHaveLength(23);
  });

  it.each(clauses)("is noticed when the clause %s is left out", (clause) => {
    expect(cases({ [clause]: true })).not.toEqual([]);
  });
});
