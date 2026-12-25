// Row ZL-7, eval E10: the reader of the owner's trial with the real chat app, on a made-up trial. The real one is read by
// _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E10 with the same rules.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/the-can-va-anh-chu-gui/rang/doc-thu-that.mjs";

type Line = Record<string, unknown>;
const { breaks, HOSTS, LARGE, NOT_TRIED, problems, STEPS } = reader as {
  breaks: (lines: Line[]) => [string, Line[], () => string[], string, string][];
  HOSTS: string[];
  LARGE: [string, string][];
  NOT_TRIED: string;
  problems: (lines: Line[], changed: () => string[], report: string) => string[];
  STEPS: [string, string, number[]][];
};
const none = () => [];
const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 26, 8);
const line = (step: string, source: string, at: number, count: number, env = "local"): Line => ({
  ...{ step, source, count, env, at: new Date(at).toISOString(), commit: "0".repeat(40) },
  host: /photo/.test(step) ? "photo-1.zdn.vn" : null,
});
const trial = (): Line[] =>
  STEPS.map(([step, source, counts], i) =>
    line(step, source, START + i * 60_000 + (i >= 8 ? 24 * HOUR : 0), counts[0]!),
  );
const onStaging = (): Line[] => [
  ...trial(),
  ...LARGE.map(([step, source], i) => line(step, source, START + (30 + i) * HOUR, 1, "staging")),
];

describe("the trial with the real chat app", () => {
  it("passes whole: with the large photo on staging, and with a report that says it was not tried", () => {
    expect(problems(onStaging(), none, "")).toEqual([]);
    expect(problems(trial(), none, `Giới hạn: ${NOT_TRIED}.`)).toEqual([]);
  });

  it("names the ten steps the owner approved, in their order and from their source", () => {
    expect(STEPS.map(([step, source]) => `${step} (${source})`)).toEqual([
      "photo-with-words-sent (person)",
      "photo-shown (screen)",
      "three-photos-sent (person)",
      "three-photos-shown (screen)",
      "photo-added (service of record)",
      "card-sent (screen)",
      "card-received-once (person)",
      "card-words-match (person)",
      "photo-after-24h (screen)",
      "photo-without-sign-in (service of record)",
    ]);
    expect(NOT_TRIED).toBe("ảnh trên 5 MB trên bản thử: chưa đo");
  });

  it("knows the photo hosts the product knows, and no other", () => {
    const product = readFileSync("src/modules/messaging/owner-pictures.ts", "utf8");
    expect(/hosts: (\[.*\])/.exec(product)?.[1]).toBe(`["${HOSTS.join('", "')}"]`);
  });

  it("either way a photo opens without a session is only written down", () => {
    const [last] = STEPS.at(-1)!;
    for (const count of [0, 1]) {
      const lines = onStaging().map((l) => (l["step"] === last ? { ...l, count } : l));
      expect(problems(lines, none, "")).toEqual([]);
    }
  });

  it.each(breaks(onStaging()))("is refused: %s", (_, copy, changed, report, want) => {
    expect(problems(copy, changed, report).join("\n"), want).toContain(want);
    expect(problems(onStaging(), none, "").join("\n")).not.toContain(want);
  });
});
