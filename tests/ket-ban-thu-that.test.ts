// Row ZL-4, eval E11: the reader of the owner's trial with the real Zalo, on a made-up trial. The real one is read by
// _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E11 with the same rules.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/so-co-zalo-va-ket-ban/rang/doc-thu-that.mjs";
// @ts-expect-error a plain .mjs grading script without types
import { keeping } from "../_acceptance/so-co-zalo-va-ket-ban/rang/thu-that-ghi.mjs";

const { breaks, changedSince, problems, says, STEPS, WAITING } = reader;
type Line = Record<string, string | number>;
const trial = (): Line[] =>
  (STEPS as [string, string, number][]).map(([step, source], i) => ({
    step,
    source,
    at: new Date(Date.UTC(2026, 11, 25, 8, 0, i * 5)).toISOString(),
    adapter: "zca-js@2.4.0",
    env: "trial",
    product: "0".repeat(40),
    service: "0".repeat(40),
    ...(step === WAITING && { isFriend: 0, isRequested: 1, isRequesting: 0 }),
  }));
const none = () => [];

describe("the trial of an invitation with the real Zalo", () => {
  it("passes whole, and holds each of the owner's six steps", () => {
    expect(problems(trial(), none)).toEqual([]);
    const steps = (STEPS as [string, string, number][]).map(([, , of]) => of);
    expect([...new Set(steps)]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it.each(breaks(trial()) as [string, Line[], () => string[], string][])(
    "is refused: %s",
    (_, copy, changed, want) => {
      expect(says(problems(copy, changed), want), want).toBe(true);
    },
  );

  it("says every one of its refusals only when the rule is broken", () => {
    const found = problems(trial(), none);
    for (const [, , , want] of breaks(trial())) expect(says(found, want)).toBe(false);
  });

  it("a trial of no commit is not taken for one whose files stayed", () => {
    expect(changedSince("")).toEqual(["no commit"]);
  });
});

// The invitation went to a real person: what was seen must outlive everything that can still fail (the record of the owner's
// trial itself is never touched here).
describe("what is kept of a trial", () => {
  let folder: string;
  let file: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "ket-ban-ghi-"));
    file = join(folder, "evidence/thu-that.jsonl");
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const kept = () =>
    readFileSync(file, "utf8")
      .trimEnd()
      .split("\n")
      .map((l) => JSON.parse(l) as Line);
  const end = (lines: Line[], run: () => Promise<void>, clean: () => Promise<void>) =>
    (keeping as (f: string, l: Line[], r: typeof run, c: typeof clean) => Promise<void>)(
      file,
      lines,
      run,
      clean,
    );
  const fine = () => Promise.resolve();
  const fails = (why: string) => () => Promise.reject(new Error(why));

  it("whole, in the order of time", async () => {
    await end([...trial()].reverse(), fine, fine);
    expect(kept()).toEqual(trial());
  });

  it("the cleaning fails: the record is there, and the failure is still told", async () => {
    await expect(end(trial(), fine, fails("no cleaning"))).rejects.toThrow("no cleaning");
    expect(kept()).toEqual(trial());
  });

  it("the cleaning never ends, or the window is closed on it: the record is there already", async () => {
    let there = false;
    const clean = async () => {
      there = existsSync(file);
    };
    await end(trial(), fine, clean);
    expect(there, "cleaned before the record was kept").toBe(true);
  });

  it("the record cannot be written: it is told, and the cleaning is done all the same", async () => {
    mkdirSync(file, { recursive: true });
    const clean = vi.fn(fine);
    await expect(end(trial(), fine, clean)).rejects.toThrow();
    expect(clean).toHaveBeenCalledOnce();
  });

  it("the trial stops and the cleaning fails too: why it stopped is told first", async () => {
    const seen = trial().slice(0, 9);
    await expect(end(seen, fails("215"), fails("no cleaning"))).rejects.toThrow(
      /215[^]*no cleaning/,
    );
    expect(kept()).toEqual(seen);
  });

  it("stopped before Zalo's numbers were read: nothing is kept, and it is cleaned", async () => {
    const clean = vi.fn(fine);
    await expect(end(trial().slice(0, 3), fails("closed"), clean)).rejects.toThrow("closed");
    expect(existsSync(file)).toBe(false);
    expect(clean).toHaveBeenCalledOnce();
  });
});
