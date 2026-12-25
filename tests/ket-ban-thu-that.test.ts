// Row ZL-4, eval E11: the reader of the owner's trial with the real Zalo, on a made-up trial. The real one is read by
// _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E11 with the same rules.
import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/so-co-zalo-va-ket-ban/rang/doc-thu-that.mjs";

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
