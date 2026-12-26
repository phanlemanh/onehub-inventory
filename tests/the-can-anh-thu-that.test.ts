// Row ZL-7, eval E10: the reader of the owner's trial with the real chat app, on a made-up trial. The real one is read by
// _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E10 with the same rules.
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/the-can-va-anh-chu-gui/rang/doc-thu-that.mjs";

type Line = Record<string, unknown>;
const { breaks, DOORS, HOSTS, LARGE, movedDoors, NOT_TRIED, problems, STEPS } = reader as {
  DOORS: string[];
  movedDoors: (before: [string, string][], after: [string, string][]) => string[];
  breaks: (lines: Line[]) => [string, Line[], () => string[], string, string][];
  HOSTS: string[];
  LARGE: [string, string][];
  NOT_TRIED: string;
  problems: (lines: Line[], changed: () => string[], report: string) => string[];
  STEPS: [string, string, number[]][];
};
const none = () => [];
const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 20, 8);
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

// The functions of the database the messages of the trial went through, on the real migrations. The trial names its commit, so what
// they said then is read from git; a rule beside them in the same file may change, and nobody has to try again.
describe("the functions a trial went through", () => {
  const real = readdirSync("db/migrations")
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name): [string, string] => [name, readFileSync(`db/migrations/${name}`, "utf8")]);
  const start = (door: string) => new RegExp(`^create (?:or replace )?function ${door}\\(`, "m");
  const lastOf = (door: string) => real.findLastIndex(([, sql]) => start(door).test(sql));
  const edited = (index: number, change: (sql: string) => string) =>
    real.with(index, [real[index]![0], change(real[index]![1])]);
  /** The same with one statement more at the start of the last body of `door`. */
  const inside = (door: string) => (sql: string) => {
    const at = sql.search(start(door));
    return sql.slice(0, at) + sql.slice(at).replace(/^begin$/m, "begin\n  perform 1;");
  };

  it("finds each of them, and says nothing while they stay", () => {
    expect(DOORS).toHaveLength(5);
    expect(movedDoors(real, real)).toEqual([]);
  });
  it.each(DOORS)("%s: another body is said, by its name alone", (door) => {
    expect(movedDoors(real, edited(lastOf(door), inside(door)))).toEqual([
      `${door} says other things`,
    ]);
  });
  it.each(DOORS)("%s: a later migration that defines it again is said", (door) => {
    const [, sql] = real[lastOf(door)]!;
    const from = sql.slice(sql.search(start(door)));
    const again = inside(door)(from.slice(0, from.search(/^end \$/m) + "end $f$;".length));
    expect(movedDoors(real, [...real, ["999_later.sql", again]])).toEqual([
      `${door} says other things`,
    ]);
  });
  it.each(DOORS)("%s: an older body, replaced since, is not said", (door) => {
    const old = real.findIndex(([, sql]) => start(door).test(sql));
    expect(old).toBeLessThan(lastOf(door));
    expect(movedDoors(real, edited(old, inside(door)))).toEqual([]);
  });
  it.each(DOORS)("%s: gone, or never there, is said", (door) => {
    const without = real.filter(([, sql]) => !start(door).test(sql));
    const lost = `${door}: no definition found`;
    expect(movedDoors(real, without)).toContain(lost);
    expect(movedDoors(without, without)).toContain(lost);
    const dropped: [string, string] = ["999_later.sql", `drop function ${door}(uuid);\n`];
    expect(movedDoors(real, [...real, dropped])).toEqual([lost]);
  });
  it("another function of the same file may change", () => {
    const refusal = "app.messaging_refusal";
    for (const [i, [, sql]] of real.entries())
      if (start(refusal).test(sql))
        expect(movedDoors(real, edited(i, inside(refusal)))).toEqual([]);
  });
});
