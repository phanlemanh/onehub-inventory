// Row ZL-8, eval E10: the reader of the owner's trial of units sent on the real Zalo, on a made-up trial. The real one is read by
// _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E10 with the same rules.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/gui-can-qua-zalo-cua-san/rang/doc-thu-that.mjs";

const { linesOf, problems, STEPS, PATHS } = reader as {
  linesOf: (text: string) => { lines: Line[]; broken: string[] };
  PATHS: string[];
  problems: (lines: Line[], changed: (commit: string) => string[]) => string[];
  STEPS: string[];
};
type Line = Record<string, unknown>;
const COMMIT = "a".repeat(40);
const none = () => [];
const watched = () =>
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...PATHS], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean);
const trial = (): Line[] =>
  STEPS.map((step, i) => ({
    step,
    at: new Date(Date.UTC(2026, 11, 28, 8, i)).toISOString(),
    result: "đạt",
    adapter: "zca-js@2.0.4",
    commit: COMMIT,
    received: 1,
  }));
const with_ = (step: string, more: Line) =>
  trial().map((line) => (line.step === step ? { ...line, ...more } : line));

describe("the trial of units sent on the real Zalo", () => {
  it("has the three steps of the contract, and passes whole", () => {
    expect(STEPS).toEqual(["three-units", "ten-units", "answered"]);
    expect(problems(trial(), none)).toEqual([]);
  });

  it.each(["three-units", "ten-units", "answered"])("is refused without the step «%s»", (step) => {
    const left = trial().filter((line) => line.step !== step);
    expect(problems(left, none)).toContain(`the step «${step}» is missing`);
  });

  it.each<[string, Line[], string]>([
    ["a step that failed", with_("ten-units", { result: "không đạt" }), "ten-units: «không đạt»"],
    [
      "a rehearsal with the fake Zalo",
      with_("ten-units", { adapter: "fake" }),
      "ten-units: not the real library",
    ],
    [
      "a library nobody named",
      with_("three-units", { adapter: undefined }),
      "three-units: not the real library",
    ],
    ["a result in other words", with_("ten-units", { result: "ổn" }), "ten-units: no result"],
    [
      "two messages at one press",
      with_("three-units", { received: 2 }),
      "three-units: the phone did not get exactly one",
    ],
    [
      "no message",
      with_("ten-units", { received: 0 }),
      "ten-units: the phone did not get exactly one",
    ],
    [
      "nobody counted",
      with_("ten-units", { received: undefined }),
      "ten-units: the phone did not get exactly one",
    ],
    ["a step with no hour", with_("three-units", { at: "sáng" }), "three-units: no hour"],
    [
      "a field off the list",
      with_("answered", { name: "[Tên]" }),
      "answered: a field nobody asked for",
    ],
    [
      "a phone number where the count stands",
      with_("answered", { received: 900000011 }),
      "answered: the phone did not get exactly one",
    ],
    ["two commits", with_("answered", { commit: "b".repeat(40) }), "lines of more than one commit"],
    ["no commit", trial().map((line) => ({ ...line, commit: "main" })), "no commit"],
    ["steps in another order", trial().toReversed(), "the steps are not in their order"],
    ["a step twice", [...trial(), trial()[2]!], "the steps are not in their order"],
    [
      "a line of no step",
      [...trial(), { ...trial()[2]!, step: "called 0900000011" }],
      "a line of no step",
    ],
  ])("is refused: %s", (_, lines, want) => {
    expect(problems(lines, none)).toContain(want);
  });

  it("an hour that runs backwards is refused", () => {
    expect(problems(with_("ten-units", { at: "2026-12-28T07:00:00.000Z" }), none)).toContain(
      "ten-units: before the step above it",
    );
  });

  it("a file of the Zalo path changed since is named", () => {
    const changed = (commit: string) => (commit === COMMIT ? ["services/zalo/src/main.ts"] : []);
    expect(problems(trial(), changed)).toEqual([
      "changed since the trial: services/zalo/src/main.ts",
    ]);
  });

  it.each(PATHS)("watches files that are there: %s", (path) => {
    const args = ["ls-files", "--cached", "--others", "--exclude-standard", "--", path];
    expect(execFileSync("git", args, { encoding: "utf8" }), "a path of no file").not.toBe("");
  });

  // A sentence that changes on a screen must not send the owner back to the phones: only what is told to Zalo, and how its answer is
  // taken, was tried with the real one.
  it("watches what is told to Zalo and what is made of its answer, and no screen or grading script", () => {
    const files = watched();
    for (const file of [
      ...[
        "services/zalo/src/zalo-adapter.ts",
        "services/zalo/src/task-table.ts",
        "services/zalo/package-lock.json",
      ],
      ...["src/modules/messaging/service-protocol.ts", "src/modules/messaging/tasks.ts"],
      ...["src/modules/messaging/send-units.ts", "src/modules/sharing/units-message.ts"],
      ...[
        "db/migrations/083_dau_khach_trong_hop_thu.sql",
        "db/migrations/084_tim_moi_nhan_khach.sql",
        "db/migrations/086_gui_can_qua_zalo.sql",
      ],
    ])
      expect(files, "a file that decides what Zalo is told is not watched").toContain(file);
    const beside = files.filter((file) =>
      /\/ui\/|src\/app\/\(app\)|copy|greeting|\.test\.|_acceptance|README/.test(file),
    );
    expect(beside, "a change of words would call for another trial").toEqual([]);
  });

  it.each<[string, Line[]]>([
    ["as a step", [...trial(), { ...trial()[2]!, step: "called 0900000011" }]],
    ["as the name of a field", with_("ten-units", { "0900000011": true })],
    ["as a count", with_("ten-units", { received: 900000011 })],
    ["as a result", with_("ten-units", { result: "0900000011" })],
    ["as an hour", with_("ten-units", { at: "0900000011" })],
    ["as a commit", with_("ten-units", { commit: "0900000011" })],
    ["as the library", with_("ten-units", { adapter: "0900000011" })],
  ])(
    "never repeats a number written %s, so it does not reach the log of the grading",
    (_, lines) => {
      const said = problems(lines, none);
      expect(said, "it was taken").not.toEqual([]);
      expect(said.join()).not.toContain("900000011");
    },
  );

  // A number has no place on any line, also where the field is one of ours and the rest of its value is right.
  it.each<[string, Line]>([
    ["beside the hour", { at: "2026-12-28 08:01:00 UTC (0900000011)" }],
    ["after the hour", { at: "2026-12-28T08:01:00.000Z 0900000011" }],
    ["in the version of the library", { adapter: "zca-js@0900000011.0.0" }],
    ["split over the version of the library", { adapter: "zca-js@090.000.0011" }],
    ["behind the version of the library", { adapter: "zca-js@2.0.4 0900000011" }],
  ])("refuses a number %s, and does not repeat it", (_, more) => {
    const said = problems(with_("ten-units", more), none);
    expect(said, "it was taken").not.toEqual([]);
    expect(said.join()).not.toMatch(/900000011|0011/);
  });

  it("refuses a field said twice, whose first value reading alone would hide", () => {
    const twice = JSON.stringify(trial()[1]).replace("{", '{"at":"0900000011",');
    const { lines, broken } = linesOf(`${JSON.stringify(trial()[0])}\n${twice}\n`);
    expect(lines).toEqual([trial()[0]]);
    expect(broken).toEqual(["line 2 is not a record"]);
  });

  it("reads every line as the trial writes it", () => {
    const text = trial()
      .map((line) => `${JSON.stringify(line)}\n`)
      .join("");
    expect(linesOf(text)).toEqual({ lines: trial(), broken: [] });
  });

  it.each([
    ["half a line", '{"step":"ten-units","phone":"0900000011'],
    ["a bare number", "900000011"],
    ["nothing at all", "null"],
    ["a list", '["0900000011"]'],
  ])("says which line it cannot read, and not what is on it: %s", (_, bad) => {
    const { lines, broken } = linesOf(`${JSON.stringify(trial()[0])}\n${bad}\n`);
    expect(lines).toEqual([trial()[0]]);
    expect(broken).toEqual(["line 2 is not a record"]);
  });

  // The functions of the database that decide what Zalo is told and what is made of its answer. A later row that writes one of them again
  // does not call for another trial of this one (G-2512, 26/12): only the bodies this row stands on are watched.
  const OWN = 86;
  it.each([
    ...["service_work", "take_result", "store_message", "attach", "place_task", "refusal"],
    ...["may_reach", "mark_buyer_task", "buyer_full", "stamp_side"],
  ])("watches the migration this row takes app.messaging_%s from", (name) => {
    const made = readdirSync("db/migrations")
      .filter((file) => Number(file.slice(0, 3)) <= OWN)
      .toSorted()
      .findLast((file) =>
        new RegExp(`create (or replace )?function app\\.messaging_${name}\\(`).test(
          readFileSync(`db/migrations/${file}`, "utf8"),
        ),
      );
    expect(made, "no such function").toBeDefined();
    expect(watched(), "its migration may change and the trial still counts").toContain(
      `db/migrations/${made}`,
    );
  });
});
