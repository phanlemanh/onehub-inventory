// Row ZL-5, eval E12: the reader of the owner's trial with the real Zalo, on a made-up trial. The real one is read by
// _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E12 with the same rules.
import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/nhan-chu-nha-tu-hom-nay/rang/doc-thu-that.mjs";

const { breaks, problems, says, STEPS } = reader;
type Line = Record<string, string>;
const trial = (): Line[] =>
  (STEPS as [string, string][]).map(([step, source], i) => ({
    step,
    source,
    at: new Date(Date.UTC(2026, 11, 24, 8, 0, i * 5)).toISOString(),
    adapter: "zca-js@2.4.0",
    env: "trial",
    commit: "0".repeat(40),
  }));
const none = () => [];

describe("the trial with the real Zalo", () => {
  it("passes whole", () => {
    expect(problems(trial(), none)).toEqual([]);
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
});
