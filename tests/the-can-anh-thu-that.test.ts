// Row ZL-7, eval E10: the reader of the owner's trial with the real chat app, on a made-up trial. The real one is read by
// _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E10 with the same rules.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/the-can-va-anh-chu-gui/rang/doc-thu-that.mjs";
// @ts-expect-error a plain .mjs grading script without types
import * as recorder from "../_acceptance/the-can-va-anh-chu-gui/rang/hinh-dang.mjs";
import { tempDir } from "./support/temp-dir";

type Line = Record<string, unknown>;
const {
  against,
  breaks,
  changedFiles,
  DAY_FILE,
  dayBreaks,
  dayProblems,
  DOORS,
  HOSTS,
  LARGE,
  movedDoors,
  NOT_BEFORE,
  NOT_TRIED,
  OUTSIDE,
  PATHS,
  problems,
  runOf,
  STEPS,
} = reader as {
  against: (commit: string, at?: string) => string[];
  changedFiles: (commit: string, at?: string) => string[];
  DAY_FILE: string;
  dayBreaks: (lines: Line[]) => [string, Line[], string][];
  dayProblems: (lines: Line[]) => string[];
  OUTSIDE: string;
  PATHS: string[];
  NOT_BEFORE: string;
  DOORS: string[];
  movedDoors: (before: [string, string][], after: [string, string][]) => string[];
  breaks: (lines: Line[]) => [string, Line[], () => string[], string, string][];
  HOSTS: string[];
  LARGE: [string, string][];
  NOT_TRIED: string;
  problems: (lines: Line[], changed: () => string[], printed: string) => string[];
  runOf: (
    day: Line[],
    lines: Line[] | null,
    changed: () => string[],
    declare?: (lines: Line[] | null) => string[],
  ) => { code: number; printed: string[]; wrong: string[] };
  STEPS: [string, string, number[]][];
};
const none = () => [];
const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 20, 8);
const line = (step: string, source: string, at: number, count: number, env = "local"): Line => ({
  ...{ step, source, count, env, at: new Date(at).toISOString(), commit: "0".repeat(40) },
  host: /photo/.test(step) ? "photo-1.zdn.vn" : null,
});
const trial = (ofThree = 1): Line[] =>
  STEPS.flatMap(([step, source, counts], i) => {
    const at = START + i * 60_000;
    const seen = line(step, source, at, counts[0]!);
    // Beside the three: whether one of them was over 5 MB.
    if (step !== "three-photos-shown") return [seen];
    return [seen, line("large-photo-shown", "screen", at, ofThree)];
  });
const onStaging = (): Line[] => [
  ...trial(),
  ...LARGE.map(([step, source], i) => line(step, source, START + (30 + i) * HOUR, 1, "staging")),
];

describe("the trial with the real chat app", () => {
  it("passes whole: with the large photo on staging, and with the words that it was not tried", () => {
    expect(problems(onStaging(), none, "")).toEqual([]);
    for (const ofThree of [0, 1]) expect(problems(trial(ofThree), none, NOT_TRIED)).toEqual([]);
  });

  it("names the nine steps of the one sitting the owner approved, in their order and from their source", () => {
    expect(STEPS.map(([step, source]) => `${step} (${source})`)).toEqual([
      "photo-then-words-sent (person)",
      "photo-shown (screen)",
      "words-shown (screen)",
      "three-photos-sent (person)",
      "three-photos-shown (screen)",
      "photo-added (service of record)",
      "card-sent (screen)",
      "card-received-once (person)",
      "card-words-match (person)",
    ]);
    expect(NOT_TRIED).toBe("ảnh trên 5 MB trên bản thử: chưa đo");
  });

  it("knows the photo hosts the product knows, and no other", () => {
    const product = readFileSync("src/modules/messaging/owner-pictures.ts", "utf8");
    expect(/hosts: (\[.*\])/.exec(product)?.[1]).toBe(`["${HOSTS.join('", "')}"]`);
  });

  it.each(breaks(onStaging()))("is refused: %s", (_, copy, changed, report, want) => {
    expect(problems(copy, changed, report).join("\n"), want).toContain(want);
    expect(problems(onStaging(), none, "").join("\n")).not.toContain(want);
  });
});

// The owner's word of 26/12: that a photo still opens a day later is read from the five photos of the morning of 25/12, once, outside
// the inbox and on an older version. The real record is what is read here.
describe("the five photos a day later", () => {
  const real = readFileSync(DAY_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((text) => JSON.parse(text) as Line);

  it("the record is whole, and names no address", () => {
    expect(dayProblems(real)).toEqual([]);
    expect(readFileSync(DAY_FILE, "utf8")).not.toMatch(/https?:|\.jpe?g|\d{8}/i);
    expect(OUTSIDE).toBe("ảnh sau một ngày: đo ngoài màn Hộp thư, trên bản mã cũ hơn bản chấm");
  });

  it("with no record at all, the step is missing", () => {
    expect(dayProblems([])).toContain("missing step photo-after-24h");
  });

  it("how many opened without a session is only written down", () => {
    for (const count of [0, 5]) {
      const lines = real.map((l) => (l["step"] === "photo-without-sign-in" ? { ...l, count } : l));
      expect(dayProblems(lines)).toEqual([]);
    }
  });

  it.each(dayBreaks(real))("is refused: %s", (_, copy, want) => {
    expect(dayProblems(copy).join("\n"), want).toContain(want);
  });
});

// The owner chose to try a photo over 5 MB after the merge: until then E10 says so by itself, for the card to carry.
describe("what E10 prints of the photo over 5 MB", () => {
  const day = readFileSync(DAY_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((text) => JSON.parse(text) as Line);
  const half = (step: string) =>
    onStaging().filter((l) => l["step"] !== step || l["env"] !== "staging");
  const refused = "large photo neither tried nor declared";

  it("not tried on staging: it says so, and passes; no trial at all: it says so, and does not pass", () => {
    expect(runOf(day, trial(), none)).toMatchObject({ code: 0, wrong: [] });
    expect(runOf(day, trial(), none).printed).toContain(NOT_TRIED);
    expect(runOf(day, null, none).code).toBe(1);
    expect(runOf(day, null, none).printed).toContain(NOT_TRIED);
  });
  it("tried on staging: it does not say it was not", () => {
    expect(runOf(day, onStaging(), none)).toMatchObject({ code: 0, wrong: [] });
    expect(runOf(day, onStaging(), none).printed.join()).not.toContain(NOT_TRIED);
  });
  it("not tried, and it kept silent: refused", () => {
    const silent = runOf(day, trial(), none, () => []);
    expect(silent).toMatchObject({ code: 1, wrong: [refused] });
  });
  it.each(LARGE.map(([step]) => step))("half a try, without %s: refused, said or not", (step) => {
    for (const declare of [undefined, () => [], () => [NOT_TRIED]])
      expect(runOf(day, half(step), none, declare)).toMatchObject({ code: 1, wrong: [refused] });
  });
  it("tried, and it did not come out: refused", () => {
    const lost = onStaging().map((l) => (l["env"] === "staging" ? { ...l, count: 0 } : l));
    expect(runOf(day, lost, none)).toMatchObject({ code: 1, wrong: [refused] });
  });
});

// The owner tries again only when what takes a photo in, puts it into a unit or sends a card changes.
describe("the files a trial answers for", () => {
  const plain = PATHS.map((path) => path.replace(/^:\(literal\)/, ""));
  /** One file under each entry. */
  const under = plain.map((path) => {
    if (path.startsWith(":(glob)")) return path.slice(7).replace("*", "081");
    return /\.\w+$/.test(path) ? path : `${path}/x.ts`;
  });
  const others = [
    ..."conversation-pane.tsx write-box.tsx unit-card.tsx drafts.tsx press.ts use-inbox.ts entry.tsx"
      .split(" ")
      .map((name) => `src/modules/messaging/ui/inbox/${name}`),
    "src/modules/messaging/conversation-store.ts",
    "src/app/api/v1/messaging/conversations/[id]/notes/x.ts",
    "tests/the-can-anh-thu-that.test.ts",
    "_acceptance/the-can-va-anh-chu-gui/rang/chay.sh",
  ];

  it("each of them says so when it changes, new or old, and no other file does", () => {
    const at = tempDir("the-can-tep-");
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", at, "-c", "user.name=x", "-c", "user.email=x@x", ...args], {
        encoding: "utf8",
      }).trim();
    const write = (path: string, text: string) => {
      mkdirSync(dirname(join(at, path)), { recursive: true });
      writeFileSync(join(at, path), text);
    };
    git("init", "-q");
    for (const path of [...under, ...others]) write(path, "1");
    git("add", "-A");
    git("commit", "-q", "--no-verify", "-m", "tried");
    const tried = git("rev-parse", "HEAD");
    expect(changedFiles(tried, at)).toEqual([]);
    for (const path of others) write(path, "2");
    expect(changedFiles(tried, at), "a file it does not go through asks for another").toEqual([]);
    for (const path of under) {
      write(path, "2");
      expect(changedFiles(tried, at)).toEqual([path]);
      write(path, "1");
    }
    write("src/app/api/v1/messaging/photos/new.ts", "1");
    expect(changedFiles(tried, at)).toEqual(["src/app/api/v1/messaging/photos/new.ts"]);
  });

  it("every one of them is in this repository, and in the paths of E10", () => {
    const known = (path: string) =>
      execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", path], {
        encoding: "utf8",
      });
    for (const path of PATHS) expect(known(path), path).not.toBe("");
    const evals = readFileSync("_acceptance/the-can-va-anh-chu-gui/evals.yaml", "utf8");
    const e10 = /- id: E10\n[^]*?paths: (\[.*\])/.exec(evals)![1]!;
    const listed = (JSON.parse(e10) as string[]).map((glob) => glob.replace("/*/", "/[id]/"));
    for (const path of plain.map((p) => p.replace(/^:\(glob\)/, "")))
      expect(listed, path).toContain(/\.\w+$/.test(path) ? path : `${path}/**`);
  });
});

describe("the commit of a trial", () => {
  it("one that is not before what is graded is said, and one that is, is not", () => {
    const at = tempDir("the-can-thu-");
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", at, "-c", "user.name=x", "-c", "user.email=x@x", ...args], {
        encoding: "utf8",
      }).trim();
    git("init", "-q");
    const commit = (name: string) => {
      git("commit", "-q", "--no-verify", "--allow-empty", "-m", name);
      return git("rev-parse", "HEAD");
    };
    commit("first");
    git("switch", "-q", "-c", "aside");
    const aside = commit("aside");
    git("switch", "-q", "-");
    commit("graded");
    expect(against(aside, at), "a trial of another line of work is taken").toEqual([NOT_BEFORE]);
    const here = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    expect(against(here)).not.toContain(NOT_BEFORE);
    expect(against("0".repeat(39))).toEqual(["no commit"]);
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

// The trial writes down what the messages of the real app look like. The owner was told that no word, number or address is in it.
describe("the shape of a message", () => {
  const { shapeLine } = recorder as { shapeLine: (message: unknown) => Record<string, unknown> };
  const MARK = "chuoi-danh-dau";
  const NUMBER = "0900 000 001";
  const said = (content: unknown, more: object = {}) =>
    shapeLine({
      isSelf: false,
      data: { msgType: "chat.photo", uidFrom: NUMBER, content, ...more },
    });

  it("names the fields and how long each is, inside `params` too", () => {
    const params = JSON.stringify({ width: 3, hd: MARK });
    expect(said({ title: "", description: MARK, params })).toEqual({
      type: "chat.photo",
      own: false,
      content: {
        title: 0,
        description: MARK.length,
        params: { text: params.length, holds: { width: "number", hd: MARK.length } },
      },
    });
  });

  it.each([
    ["the words", { description: MARK }],
    ["the address", { href: `https://p1.zdn.vn/${MARK}` }],
    ["words that look like an object", { description: JSON.stringify({ [NUMBER]: MARK }) }],
    ["a name of a field", { [NUMBER]: 1, [MARK]: 1 }],
    ["a name inside `params`", { params: JSON.stringify({ [NUMBER]: 1, deep: { [MARK]: 1 } }) }],
    ["a list", { all: [MARK, NUMBER] }],
  ])("holds nothing of %s", (_, content) => {
    const quote = { [NUMBER]: 1, ownerId: NUMBER, msg: MARK };
    for (const line of [said(content), said(content, { quote, msgType: `${MARK} ${NUMBER}` })]) {
      expect(JSON.stringify(line)).not.toContain(MARK);
      expect(JSON.stringify(line)).not.toMatch(/0900/);
    }
  });
});
