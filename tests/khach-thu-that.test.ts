// Row ZL-8a, eval E11: the rules of one whole trial with a buyer on the real Zalo, on a made-up trial. No real log is read by these
// rules: the trials that took place are read by doc-ba-lan-thu.mjs, which has rules of its own (tests/khach-ba-lan-thu.test.ts).
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/ket-ban-va-nhan-tin-khach/rang/doc-thu-that.mjs";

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
    ...(["invited", "sent", "card-received-once"].includes(step) ? { received: 1 } : {}),
  }));
const with_ = (step: string, more: Line) =>
  trial().map((line) => (line.step === step ? { ...line, ...more } : line));

const ELEVEN = [
  ...["found", "invited", "accepted", "found-again", "sent", "answered"],
  ...["three-photos-sent", "three-photos-shown"],
  ...["card-sent", "card-received-once", "card-words-match"],
];

describe("the trial of a buyer on the real Zalo", () => {
  it("has the eleven steps of the contract, and passes whole", () => {
    expect(STEPS).toEqual(ELEVEN);
    expect(problems(trial(), none)).toEqual([]);
  });

  it.each(ELEVEN)("is refused without the step «%s»", (step) => {
    const left = trial().filter((line) => line.step !== step);
    expect(problems(left, none)).toContain(`the step «${step}» is missing`);
  });

  it.each<[string, Line[], string]>([
    ["a step that failed", with_("sent", { result: "không đạt" }), "sent: «không đạt»"],
    [
      "a rehearsal with the fake Zalo",
      with_("sent", { adapter: "fake" }),
      "sent: not the real library",
    ],
    [
      "a library nobody named",
      with_("found", { adapter: undefined }),
      "found: not the real library",
    ],
    ["a result in other words", with_("sent", { result: "ổn" }), "sent: no result"],
    [
      "two invitations",
      with_("invited", { received: 2 }),
      "invited: the phone did not get exactly one",
    ],
    ["no message", with_("sent", { received: 0 }), "sent: the phone did not get exactly one"],
    [
      "nobody counted",
      with_("sent", { received: undefined }),
      "sent: the phone did not get exactly one",
    ],
    [
      "two cards on the phone",
      with_("card-received-once", { received: 2 }),
      "card-received-once: the phone did not get exactly one",
    ],
    ["a step with no hour", with_("found", { at: "sáng" }), "found: no hour"],
    [
      "a field off the list",
      with_("answered", { name: "[Tên]" }),
      "answered: a field nobody asked for",
    ],
    [
      "a count where nothing is counted, where a number would fit",
      with_("answered", { received: 900000011 }),
      "answered: a count nobody asked for",
    ],
    ["two commits", with_("answered", { commit: "b".repeat(40) }), "lines of more than one commit"],
    ["no commit", trial().map((line) => ({ ...line, commit: "main" })), "no commit"],
    ["steps in another order", trial().toReversed(), "the steps are not in their order"],
    ["a step twice", [...trial(), trial()[5]!], "the steps are not in their order"],
    [
      "a line of no step",
      [...trial(), { ...trial()[5]!, step: "called 0900000011" }],
      "a line of no step",
    ],
  ])("is refused: %s", (_, lines, want) => {
    expect(problems(lines, none)).toContain(want);
  });

  it("an hour that runs backwards is refused", () => {
    expect(problems(with_("sent", { at: "2026-12-28T07:00:00.000Z" }), none)).toContain(
      "sent: before the step above it",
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

  // Which photos stand together is drawn here, and was tried on what the real Zalo sends.
  const GROUP = "src/modules/messaging/ui/inbox/photo-group.tsx";
  // A sentence that changes on a screen must not send the owner back to the phones: only what is told to Zalo, and how its answer is
  // taken, was tried with the real one.
  it("watches what is told to Zalo and what is made of its answer, and no sentence, grading script or screen but the group of photos", () => {
    const files = watched();
    for (const file of [
      ...[
        "services/zalo/src/zalo-adapter.ts",
        "services/zalo/src/task-table.ts",
        "services/zalo/package-lock.json",
      ],
      ...["src/modules/messaging/service-protocol.ts", "src/modules/messaging/tasks.ts"],
      ...[
        "db/migrations/083_dau_khach_trong_hop_thu.sql",
        "db/migrations/084_tim_moi_nhan_khach.sql",
      ],
      ...["src/modules/messaging/photo-groups.ts", GROUP],
    ])
      expect(files, "a file that decides what Zalo is told is not watched").toContain(file);
    const beside = files.filter(
      (file) =>
        file !== GROUP &&
        /\/ui\/|src\/app\/\(app\)|copy|greeting|\.test\.|_acceptance|README/.test(file),
    );
    expect(beside, "a change of words would call for another trial").toEqual([]);
  });

  it.each<[string, Line[]]>([
    ["as a step", [...trial(), { ...trial()[5]!, step: "called 0900000011" }]],
    ["as the name of a field", with_("sent", { "0900000011": true })],
    ["as a count", with_("sent", { received: 900000011 })],
    ["as a result", with_("sent", { result: "0900000011" })],
    ["as an hour", with_("sent", { at: "0900000011" })],
    ["as a commit", with_("sent", { commit: "0900000011" })],
    ["as the library", with_("sent", { adapter: "0900000011" })],
  ])(
    "never repeats a number written %s, so it does not reach the log of the grading",
    (_, lines) => {
      const said = problems(lines, none);
      expect(said, "it was taken").not.toEqual([]);
      expect(said.join()).not.toContain("900000011");
    },
  );

  it.each([
    ["half a line", '{"step":"sent","phone":"0900000011'],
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
  const OWN = 84;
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
