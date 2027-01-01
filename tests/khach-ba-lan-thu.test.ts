// Row ZL-8a, eval E11: the reader of the three trials with the real Zalo that answer for the eleven steps of AC-11, on made-up logs.
// The real logs are read by _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh E11 with the same rules.
import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as three from "../_acceptance/ket-ban-va-nhan-tin-khach/rang/doc-ba-lan-thu.mjs";
// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/ket-ban-va-nhan-tin-khach/rang/doc-thu-that.mjs";

type Trial = { name: string; file: string; commit: string; steps: string[]; since: string[] };
type Tree = Record<string, string>;
type Case = { logs: Record<string, string | null>; trees: Record<string, Tree>; now: Tree };
const { TRIALS, SAYS, judge } = three as {
  TRIALS: Trial[];
  SAYS: string[];
  judge: (given: Case) => string[];
};
const { STEPS } = reader as { STEPS: string[] };
const [BUYER, ANSWER, OWNER] = TRIALS as [Trial, Trial, Trial];
type Line = Record<string, unknown>;

const COUNT: Record<string, number> = { "three-photos-sent": 3, "three-photos-shown": 3 };
const SOURCE: Record<string, string> = {
  "three-photos-shown": "screen",
  "card-sent": "screen",
};
/** The steps of one trial as its own script writes them. */
const linesOf = (trial: Trial): Line[] =>
  trial.steps.map((step, i) => {
    const at = new Date(Date.UTC(2026, 11, 30, 2, i)).toISOString();
    if (trial === OWNER)
      return {
        ...{ step, at, source: SOURCE[step] ?? "person", host: null },
        ...{ count: COUNT[step] ?? 1, env: "local", commit: trial.commit },
      };
    return {
      ...{ step, at, result: "đạt", adapter: "zca-js@2.4.0", commit: trial.commit },
      ...(["invited", "sent", "answered"].includes(step) ? { received: 1 } : {}),
    };
  });
const text = (lines: Line[]) => lines.map((line) => JSON.stringify(line) + "\n").join("");

const SERVICE = "services/zalo/src/zalo-adapter.ts";
/** What git calls the content of a file: the same, before, and any other. */
const SAME = "a".repeat(40);
const BEFORE = "b".repeat(40);
const OTHER = "c".repeat(40);
const FILES = [SERVICE, "src/modules/messaging/service-http.ts", ...OWNER.since];
const tree = (more: Tree = {}): Tree => ({
  ...Object.fromEntries(FILES.map((file) => [file, SAME])),
  ...more,
});
const good = (): Case => ({
  logs: Object.fromEntries(TRIALS.map((trial) => [trial.file, text(linesOf(trial))])),
  trees: Object.fromEntries(
    TRIALS.map((trial) => [
      trial.commit,
      tree(Object.fromEntries(trial.since.map((file) => [file, BEFORE]))),
    ]),
  ),
  now: tree(),
});
const withLog = (trial: Trial, lines: Line[]): Case => ({
  ...good(),
  logs: { ...good().logs, [trial.file]: text(lines) },
});
const withStep = (trial: Trial, step: string, more: Line) =>
  withLog(
    trial,
    linesOf(trial).map((line) => (line.step === step ? { ...line, ...more } : line)),
  );

describe("the three trials with the real Zalo", () => {
  it("answer for the eleven steps of the contract, each step from one of them", () => {
    expect(TRIALS.flatMap((trial) => trial.steps)).toEqual(STEPS);
    expect(judge(good())).toEqual([]);
  });

  it("count five steps as done on this code, and print the other six as limits", () => {
    expect(BUYER.steps).toHaveLength(5);
    const said = SAYS.join("\n");
    expect(SAYS[0]).toBe("5 of the 11 steps were done whole with the real Zalo on this code");
    expect(said).toContain("limit, 1 step in part: answered");
    expect(said).toContain("not in the inbox");
    expect(said).toContain(`limit, 5 steps on an earlier version: ${OWNER.steps.join(", ")}`);
    expect(said, "why the trial stopped is not in its log").toContain(
      "told by the run, not by the log",
    );
    for (const file of OWNER.since) expect(said, "a changed file nobody names").toContain(file);
    expect(said).not.toMatch(/eleven|11 of the 11/);
  });

  it.each(TRIALS.flatMap((trial) => trial.steps.map((step) => [step, trial] as const)))(
    "are refused without the step «%s»",
    (step, trial) => {
      const left = linesOf(trial).filter((line) => line.step !== step);
      expect(judge(withLog(trial, left))).toContain(`${trial.name}: the step «${step}» is missing`);
    },
  );

  it.each(TRIALS.map((trial) => [trial.file, trial] as const))(
    "are refused without the log %s",
    (file, trial) => {
      const found = judge({ ...good(), logs: { ...good().logs, [file]: null } });
      expect(found).toContain(`${trial.name}: its log is missing`);
    },
  );

  it.each(TRIALS.map((trial) => [trial.name, trial] as const))(
    "are refused when the service that talks to Zalo changed since %s",
    (_, trial) => {
      const given = good();
      const trees = { ...given.trees, [trial.commit]: tree({ [SERVICE]: OTHER }) };
      expect(judge({ ...given, trees })).toEqual([
        `${trial.name}: changed since the trial: ${SERVICE}`,
      ]);
    },
  );

  it("are refused when a file beside the named ones changed, came or went", () => {
    const other = "src/modules/messaging/service-http.ts";
    const came = "db/migrations/084_moi.sql";
    const { [other]: _, ...without } = tree();
    for (const [now, file] of [
      [tree({ [other]: OTHER }), other],
      [tree({ [came]: OTHER }), came],
      [without, other],
    ] as const)
      expect(judge({ ...good(), now })).toEqual(
        TRIALS.map((trial) => `${trial.name}: changed since the trial: ${file}`),
      );
  });

  it("name what may differ trial by trial: a file named for one is refused for another", () => {
    const file = OWNER.since.find((name) => !ANSWER.since.includes(name))!;
    const now = tree({ [file]: OTHER });
    expect(judge({ ...good(), now })).toEqual(
      [BUYER, ANSWER].map((trial) => `${trial.name}: changed since the trial: ${file}`),
    );
  });

  it("are refused when nobody wrote down what the files were", () => {
    const { [ANSWER.commit]: _, ...trees } = good().trees;
    expect(judge({ ...good(), trees })).toContain(`${ANSWER.name}: no record of its files`);
  });

  it.each<[string, Case, string]>([
    ["a step that failed", withStep(BUYER, "sent", { result: "không đạt" }), "sent: no «đạt»"],
    [
      "a rehearsal",
      withStep(ANSWER, "answered", { adapter: "fake" }),
      "answered: not the real library",
    ],
    [
      "two invitations",
      withStep(BUYER, "invited", { received: 2 }),
      "invited: not the right count",
    ],
    ["two answers", withStep(ANSWER, "answered", { received: 2 }), "answered: not the right count"],
    [
      "two photos",
      withStep(OWNER, "three-photos-shown", { count: 2 }),
      "three-photos-shown: not the right count",
    ],
    [
      "two cards",
      withStep(OWNER, "card-received-once", { count: 2 }),
      "card-received-once: not the right count",
    ],
    [
      "a count nobody asked for",
      withStep(BUYER, "found", { received: 900000011 }),
      "found: a field nobody asked for",
    ],
    [
      "a field off the list",
      withStep(OWNER, "card-sent", { name: "[Tên]" }),
      "card-sent: a field nobody asked for",
    ],
    ["another commit", withStep(BUYER, "sent", { commit: "b".repeat(40) }), "sent: another commit"],
    ["no hour", withStep(BUYER, "sent", { at: "0900000011" }), "sent: no hour"],
    [
      "an hour that runs backwards",
      withStep(BUYER, "sent", { at: "2026-12-28T07:00:00.000Z" }),
      "sent: before the step above it",
    ],
    [
      "a step twice",
      withLog(BUYER, [...linesOf(BUYER), linesOf(BUYER)[4]!]),
      "the step «sent» stands twice",
    ],
  ])("are refused: %s", (_, given, want) => {
    const found = judge(given);
    expect(found.map((line) => line.slice(line.indexOf(": ") + 2))).toContain(want);
    expect(found.join()).not.toContain("900000011");
  });

  // What a log may hold is a closed list, value by value: a name or a number has no place on any line, whichever step it says it is of.
  const NUMBER = "0900000011";
  const NAME = "[Tên] Khách";
  const added = (trial: Trial, raw: string): Case => {
    const given = good();
    return { ...given, logs: { ...given.logs, [trial.file]: given.logs[trial.file] + raw + "\n" } };
  };
  describe.each(TRIALS.map((trial) => [trial.name, trial] as const))(
    "%s: never green with",
    (_, trial) => {
      const first = trial.steps[0]!;
      const raw = JSON.stringify(linesOf(trial)[0]);
      it.each<[string, Case]>([
        [
          "a line of no step",
          added(trial, JSON.stringify({ step: "ghi-chu", ten: NAME, so: NUMBER })),
        ],
        [
          "a number as a step",
          added(trial, JSON.stringify({ ...linesOf(trial)[0], step: NUMBER })),
        ],
        ["a line without a step", added(trial, JSON.stringify({ ten: NAME, so: NUMBER }))],
        ["a name in a field of its own", withStep(trial, first, { ten: NAME })],
        ["a number in a field of its own", withStep(trial, first, { so: NUMBER })],
        [
          "a field said twice",
          {
            ...good(),
            logs: {
              ...good().logs,
              [trial.file]: good().logs[trial.file]!.replace(
                raw,
                raw.replace("{", `{"at":"${NUMBER}",`),
              ),
            },
          },
        ],
        ...Object.keys(linesOf(trial)[0]!).flatMap((field): [string, Case][] => [
          [`a number in «${field}»`, withStep(trial, first, { [field]: NUMBER })],
          [`a bare number in «${field}»`, withStep(trial, first, { [field]: 900000011 })],
          [`a name in «${field}»`, withStep(trial, first, { [field]: NAME })],
        ]),
      ])("%s", (_, given) => {
        const found = judge(given).join();
        expect(found, "it was taken").not.toBe("");
        expect(found, "it was said again").not.toMatch(/900000011|Tên/);
      });
    },
  );

  it.each([
    ["a number in the version of the library", BUYER, { adapter: `zca-js@${NUMBER}.0.0` }],
    ["a number in the host of a photo", OWNER, { host: `photo-${NUMBER}.zdn.vn` }],
    ["a name in the source", OWNER, { source: NAME }],
  ] as const)("are never green with %s", (_, trial, more) => {
    const found = judge(withStep(trial, trial.steps[0]!, more)).join();
    expect(found, "it was taken").not.toBe("");
    expect(found, "it was said again").not.toMatch(/900000011|Tên/);
  });

  it.each<[string, Case, string]>([
    [
      "photos nobody counted",
      withLog(
        OWNER,
        linesOf(OWNER).map(({ count, ...line }) =>
          line.step === "three-photos-shown" ? line : { count, ...line },
        ),
      ),
      OWNER.name,
    ],
    [
      "photos written down as the buyer's steps are",
      withLog(
        OWNER,
        linesOf(OWNER).map((line) =>
          line.step === "three-photos-shown"
            ? {
                step: line.step,
                at: line.at,
                result: "đạt",
                adapter: "zca-js@2.4.0",
                commit: OWNER.commit,
              }
            : line,
        ),
      ),
      OWNER.name,
    ],
    [
      "an invitation nobody counted",
      withStep(BUYER, "invited", { received: undefined }),
      BUYER.name,
    ],
    [
      "an answer nobody counted",
      withStep(ANSWER, "answered", { received: undefined }),
      ANSWER.name,
    ],
  ])("are refused with %s", (_, given, name) => {
    expect(judge(given).join("\n")).toContain(name);
  });

  it("take the other steps of the two borrowed logs, and only those", () => {
    const more: [Trial, Line][] = [
      [ANSWER, { ...linesOf(ANSWER)[0], step: "three-units", at: "2026-12-30T01:00:00.000Z" }],
      [
        OWNER,
        {
          ...linesOf(OWNER)[0],
          step: "words-shown",
          source: "screen",
          count: 1,
          at: "2026-12-30T01:00:00.000Z",
        },
      ],
    ];
    for (const [trial, line] of more) {
      expect(judge(withLog(trial, [line, ...linesOf(trial)]))).toEqual([]);
      expect(judge(withLog(BUYER, [line, ...linesOf(BUYER)])), "a step of another log").not.toEqual(
        [],
      );
    }
  });

  it("are refused when the record of the files holds anything else", () => {
    const given = good();
    for (const trees of [
      { ...given.trees, [NUMBER]: {} },
      { ...given.trees, [BUYER.commit]: tree({ [NAME]: SAME }) },
    ]) {
      const found = judge({ ...given, trees }).join();
      expect(found, "it was taken").not.toBe("");
      expect(found, "it was said again").not.toMatch(/900000011|Tên/);
    }
  });

  it("say which line cannot be read, and not what is on it", () => {
    const given = good();
    const logs = { ...given.logs, [BUYER.file]: given.logs[BUYER.file] + '{"phone":"0900000011\n' };
    expect(judge({ ...given, logs })).toEqual([`${BUYER.name}: line 6 is not a record`]);
  });
});
