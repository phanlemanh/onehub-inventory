// Row ZL-8a: the paid measure runs once more under one ceiling with what row ZL-6 already spent, and writes nothing into the
// record of that row. What was spent there is read; when it cannot be read, nothing is sent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  CALLS,
  CALLS_NOW,
  EVIDENCE_NOW,
  ledgerOf,
  ownerOf,
  RECORD_NOW,
} from "../evals/tra-loi-thanh-ket-qua-goi/run";
import { ceilingFrom, Purse } from "../evals/tra-loi-thanh-ket-qua-goi/tran";
import { tempDir } from "./support/temp-dir";

/** The owner's word of 2026-12-29 for this row. */
const LINE = "d-20261229T062831Z-130";
const OURS = "_acceptance/ket-ban-va-nhan-tin-khach/";

let own: string;
let before: string;
beforeEach(() => {
  const dir = tempDir("khach-tran-");
  own = join(dir, "own.jsonl");
  before = join(dir, "before.jsonl");
});
const lines = (...entries: object[]) => entries.map((e) => `${JSON.stringify(e)}\n`).join("");
const purse = (usd: number, calls: number) => new Purse(own, { usd, calls }, [before]);

describe("one ceiling over two rows", () => {
  it("counts what both ledgers hold, by calls and by money, and writes only into its own", () => {
    const spent = lines({ call: "a", most: 1, at: "x" }, { call: "a", cost: 0.5 });
    writeFileSync(before, spent + lines({ call: "b", cost: 1.5 }));
    writeFileSync(own, lines({ call: "c", cost: 2 }));
    const kept = readFileSync(before, "utf8");
    expect(purse(5, 10).spent()).toEqual({ usd: 4, calls: 3 });
    expect(purse(5, 10).take("d", 1.01), "a call past the money allowed").toBe(false);
    expect(purse(5, 3).take("d", 0.1), "a call past the number allowed").toBe(false);
    expect(purse(5, 4).take("d", 1)).toBe(true);
    expect(purse(5, 4).spent()).toEqual({ usd: 5, calls: 4 });
    expect(purse(5, 4).take("e", 0), "a call past the number allowed").toBe(false);
    expect(readFileSync(before, "utf8"), "wrote into the ledger of the other row").toBe(kept);
  });

  it("counts a call of one ledger beside a call of the same name in the other", () => {
    writeFileSync(before, lines({ call: "a", cost: 1 }));
    writeFileSync(own, lines({ call: "a", cost: 2 }));
    expect(purse(5, 10).spent()).toEqual({ usd: 3, calls: 2 });
  });

  it.each([
    ["missing", null, /does not say what was spent/],
    ["empty", "", /does not say what was spent/],
    ["cut off in the middle", '{"call":"a","co', /JSON/],
    ["without a cost", lines({ call: "a" }), /names no call or no cost/],
    ["with a cost that is no number", lines({ call: "a", cost: null }), /names no call or no cost/],
    ["with a cost under nothing", lines({ call: "a", cost: -9 }), /names no call or no cost/],
    ["without a call", lines({ cost: 1 }), /names no call or no cost/],
  ])("sends nothing when the earlier ledger is %s", (_, text, says) => {
    if (text !== null) writeFileSync(before, text);
    expect(() => purse(5, 10).take("d", 0.1), "taken for nothing spent").toThrow(says);
    expect(existsSync(own), "a call was written down").toBe(false);
  });

  it("sends nothing when its own ledger has a line without a cost", () => {
    writeFileSync(before, lines({ call: "a", cost: 1 }));
    writeFileSync(own, lines({ call: "c" }));
    expect(() => purse(5, 10).take("d", 0.1)).toThrow(/names no call or no cost/);
  });
});

describe("the measure of this row", () => {
  it("is allowed by the owner's line of this record, under what was spent before", () => {
    const allowed = ceilingFrom(ledgerOf(RECORD_NOW), LINE, ownerOf(RECORD_NOW));
    expect(allowed).toEqual({ usd: 8.8, calls: 1200 });
    const spent = new Purse(join(tempDir("khach-tran-"), "none"), allowed, [CALLS]).spent();
    expect(spent.calls).toBe(501);
    expect(spent.usd).toBeCloseTo(3.7947, 3);
  });

  it("writes into this record and not into that of ZL-6", () => {
    const root = resolve(import.meta.dirname, "..");
    for (const path of [EVIDENCE_NOW, CALLS_NOW])
      expect(relative(root, path).startsWith(OURS), path).toBe(true);
    const run = readFileSync(join(root, "evals/tra-loi-thanh-ket-qua-goi/run.ts"), "utf8");
    expect(run).toContain("let out = EVIDENCE_NOW;");
    expect(run).toContain("purse = new Purse(CALLS_NOW, ceiling, [CALLS]);");
  });
});
