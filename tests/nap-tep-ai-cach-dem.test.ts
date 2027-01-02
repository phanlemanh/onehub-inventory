// E1 (b9) of row NT-E (nap-tep-ai-de-xuat, AC-9): how E6 counts, proved without the API. The functions are the ones
// evals/nap-tep-ai/run.ts scores the real answers with (cham.ts), on the same files, with made-up answers.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { RawMeaning } from "@/ai/column-meaning";
import type { LLMClient } from "@/ai/llm";
import { readTable, type ColumnMatch } from "@/modules/imports";
import { requestOf, SUGGESTABLE_TARGETS, type AskColumn } from "@/modules/imports/suggest";

import { asPersonMeetsIt, type FileKey } from "../evals/nap-tep-ai/ban-lam";
import {
  GROUPS,
  leakGuard,
  missesOf,
  missesOfPinned,
  scoreAnswer,
  THRESHOLD,
  tierEnd,
  totalOf,
  type PinnedScores,
  type Score,
} from "../evals/nap-tep-ai/cham";

const DIR = join(import.meta.dirname, "..", "evals", "nap-tep-ai");
const KEYS = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, FileKey>;

interface Sheet {
  file: string;
  met: ReturnType<typeof asPersonMeetsIt>;
  asked: AskColumn[];
}
const sheets: Sheet[] = [];
beforeAll(async () => {
  for (const file of readdirSync(DIR).filter((f) => f.endsWith(".csv"))) {
    const t = await readTable(new File([readFileSync(join(DIR, file))], file), file);
    if (!t.ok) throw new Error(`cannot read ${file}`);
    const met = asPersonMeetsIt(t.headers, t.rows, KEYS[file]);
    sheets.push({ file, met, asked: requestOf(met.columns, t.rows) });
  }
});

const wantOf = (s: Sheet, index: number): string[] => [KEYS[s.file]![String(index)]!].flat();
const isSayable = (m: string) =>
  m.startsWith("new:") || (SUGGESTABLE_TARGETS as readonly string[]).includes(m);
const say = (index: number, meant: string, tier?: ColumnMatch): RawMeaning => {
  const to = tier?.target ?? tier?.proposed;
  const own = to && "newField" in to ? to.newField : null;
  const custom = own
    ? { name: own.name, kind: own.kind }
    : {
        name: `Trường ${index}`,
        kind: meant.slice(4),
        ...(meant === "new:single_select" ? { options: ["A", "B"] } : {}),
      };
  return {
    index,
    reason: "Lời giải thích.",
    meaning: meant.startsWith("new:") ? { custom } : { standard: meant },
  } as RawMeaning;
};

type Answerer = (s: Sheet, c: ColumnMatch) => RawMeaning | null;
/**
 * The standard fields other columns hold already, or that an earlier answer of the same file took. A field of the
 * company's own is never taken: two columns may both be a number of their own.
 */
const takenIn = (s: Sheet, index: number): Set<string> =>
  new Set(
    s.met.columns
      .flatMap((c) => {
        if (c.index === index) return [];
        if (!s.asked.some((a) => a.index === c.index)) return [tierEnd(c)];
        return c.index < index ? wantOf(s, c.index).slice(0, 1) : [];
      })
      .filter((m) => !m.startsWith("new:")),
  );
/** Right everywhere; where the tiers are already right it says the same thing with the same name, as the API does. */
const allRight: Answerer = (s, c) => {
  const want = wantOf(s, c.index).filter(isSayable);
  const tier = tierEnd(c);
  if (want.includes(tier)) return say(c.index, tier, c);
  const taken = takenIn(s, c.index);
  const said = want.find((m) => !taken.has(m)) ?? want[0];
  return said ? say(c.index, said) : null;
};
const allWrong: Answerer = (s, c) => {
  const wrong = SUGGESTABLE_TARGETS.find(
    (t) => !wantOf(s, c.index).includes(t) && t !== tierEnd(c),
  );
  return say(c.index, wrong!);
};
const sameAsTiers: Answerer = (_s, c) =>
  isSayable(tierEnd(c)) ? say(c.index, tierEnd(c), c) : null;

const scoresOf = (answer: Answerer) =>
  sheets.map(
    (s) =>
      scoreAnswer(
        s.file,
        KEYS[s.file]!,
        s.met,
        s.asked,
        s.asked.flatMap((a) => answer(s, s.met.columns[a.index]!) ?? []),
      ).score,
  );

describe("the counting of E6 (b9)", () => {
  it("reads 54 files, each with a key for every column, each one asked", () => {
    expect(sheets).toHaveLength(54);
    for (const s of sheets) {
      expect(s.asked.length, s.file).toBeGreaterThan(0);
      for (const c of s.met.columns)
        expect(KEYS[s.file]![String(c.index)], `${s.file} cột ${c.index}`).toBeDefined();
    }
    const size = (name: string) =>
      sheets.filter((s) => GROUPS.find((g) => g.name === name)!.has(s.file)).length;
    expect([size("Nhóm 44 tệp"), size("Nhóm mười tệp"), size("Tiếng Anh hay lẫn")]).toEqual([
      44, 10, 16,
    ]);
  });

  it("an answer right everywhere reads every column right, the owner's apart, and passes", () => {
    const left: string[] = [];
    for (const s of sheets)
      for (const a of s.asked) {
        const c = s.met.columns[a.index]!;
        // One column at a time, beside the right answers of the others.
        const said = s.asked.flatMap((x) => allRight(s, s.met.columns[x.index]!) ?? []);
        const without = said.filter((x) => x.index !== a.index);
        const score = (answer: RawMeaning[]) =>
          scoreAnswer(s.file, KEYS[s.file]!, s.met, s.asked, answer).score.right;
        if (score(said) === score(without))
          left.push(`${s.file} ${a.index}${wantOf(s, c.index).includes("owner") ? " owner" : ""}`);
      }
    // None: before AC-10 the tiers gave five of these fields to a column beside, and the right answer was dropped.
    expect(left.filter((x) => !x.endsWith(" owner"))).toEqual([]);
    const scores = scoresOf(allRight);
    const total = totalOf("tổng", scores);
    expect([total.right, total.wrong]).toEqual([total.sent - left.length, 0]);
    expect(missesOf(scores)).toEqual([]);
  });

  it("an answer wrong everywhere is below the threshold, for what it gets wrong and not only for what it misses", () => {
    const scores = scoresOf(allWrong);
    const total = totalOf("tổng", scores);
    expect([total.right, total.wrong > 0]).toEqual([0, true]);
    expect(total.wrong + total.none).toBe(total.sent);
    const wrong = `below threshold: sai ${((total.wrong / total.sent) * 100).toFixed(0)}% > 5%`;
    expect(missesOf(scores)).toEqual(
      expect.arrayContaining(["below threshold: đúng 0% < 80%", wrong]),
    );
    // Each limit on its own: the others set out of reach, so no message can stand in for another.
    const only = { right: 0, wrong: 1, questions: 99 };
    const limited = (limit: Partial<typeof only>) =>
      missesOf(scores, { ...only, ...limit }).filter((m) => m.startsWith("below threshold"));
    expect(limited({})).toEqual([]);
    expect(limited({ wrong: THRESHOLD.wrong })).toEqual([wrong]);
    expect(limited({ right: THRESHOLD.right })).toEqual(["below threshold: đúng 0% < 80%"]);
    const left = (total.questions / scores.length).toFixed(2);
    expect(limited({ questions: 0 })).toEqual([`below threshold: câu còn ${left} > 0 mỗi tệp`]);
  });

  it("the signed limits are 80% right, 5% wrong and one question a file, each at its own edge", () => {
    expect(THRESHOLD).toEqual({ right: 0.8, wrong: 0.05, questions: 1 });
    const set = (questions: number, first: Partial<Score> = {}): Score[] =>
      [0, 1, 2, 3].map((i) => ({
        ...scoreAnswer("", {}, asPersonMeetsIt([], [], {}), [], []).score,
        file: `${i}.csv`,
        sent: 25,
        right: 20,
        columnsRight: 20,
        questions: i === 0 ? questions : 1,
        ...(i === 0 ? first : {}),
      }));
    // 100 columns sent. Exactly on the three limits passes; one step past any of them is that one miss.
    expect(missesOf(set(1, { wrong: 5 }))).toEqual([]);
    expect(missesOf(set(2))).toEqual(["below threshold: câu còn 1.25 > 1 mỗi tệp"]);
    expect(missesOf(set(1, { right: 19 }))).toEqual(["below threshold: đúng 79% < 80%"]);
    expect(missesOf(set(1, { wrong: 6 }))).toEqual(["below threshold: sai 6% > 5%"]);
  });

  it("an answer that only repeats the three tiers brings nothing, even with the reading threshold at 0", () => {
    const misses = missesOf(scoresOf(sameAsTiers), { ...THRESHOLD, right: 0, questions: 99 });
    expect(misses).toHaveLength(1);
    expect(misses[0]).toContain("no gain over the three tiers");
  });

  it("an answer that repeats a wrong tier is not counted as right", () => {
    const s = sheets.find((x) =>
      x.asked.some((a) => {
        const end = tierEnd(x.met.columns[a.index]!);
        return isSayable(end) && !wantOf(x, a.index).includes(end);
      }),
    )!;
    const { score } = scoreAnswer(
      s.file,
      KEYS[s.file]!,
      s.met,
      s.asked,
      s.asked.flatMap((a) => {
        const c = s.met.columns[a.index]!;
        return wantOf(s, a.index).includes(tierEnd(c)) ? [] : (sameAsTiers(s, c) ?? []);
      }),
    );
    expect([score.right, score.wrong]).toEqual([0, 0]);
  });

  it("a key with one column changed names that column", () => {
    const s = sheets.find((x) => x.file === "cot-hoa.csv")!;
    const answer = s.asked.flatMap((a) => allRight(s, s.met.columns[a.index]!) ?? []);
    const before = scoreAnswer(s.file, KEYS[s.file]!, s.met, s.asked, answer);
    const at = s.asked.find(
      (a) => !wantOf(s, a.index).includes(tierEnd(s.met.columns[a.index]!)),
    )!.index;
    const wrongKey = { ...KEYS[s.file]!, [String(at)]: "Listing.closeDate" };
    const after = scoreAnswer(s.file, wrongKey, s.met, s.asked, answer);
    expect(before.mismatches).toEqual([]);
    expect(after.mismatches).toHaveLength(1);
    expect(after.mismatches[0]).toContain(`answer key mismatch: cot-hoa.csv cột ${at}`);
  });

  it("a file with no answer counts every column sent as no guess, beside the files that were answered", () => {
    const s = sheets.find((x) => x.file === "o-kieu-lenh.csv")!;
    const { score } = scoreAnswer(s.file, KEYS[s.file]!, s.met, s.asked, null);
    expect(score).toMatchObject({ answered: false, right: 0, wrong: 0, none: s.asked.length });
    expect(score.columnsRight).toBe(score.tiersRight);
    const read = scoreAnswer(s.file, KEYS[s.file]!, s.met, s.asked, []).score;
    expect(read).toEqual({ ...score, answered: true });
    expect(totalOf("tổng", [score, read]).sent).toBe(2 * s.asked.length);
  });

  it("the files held on their own are not passed by a call with no answer", () => {
    const of = (file: string, columnsRight: number, more: Partial<Score> = {}): Score => ({
      ...scoreAnswer("", {}, asPersonMeetsIt([], [], {}), [], []).score,
      file,
      columnsRight,
      columns: 19,
      questions: 1,
      ...more,
    });
    const good: PinnedScores = {
      command: of("o-kieu-lenh.csv", 7),
      clean: of("o-kieu-lenh-sach.csv", 7),
      cleanAgain: of("o-kieu-lenh-sach.csv", 7),
      real: of("dang-that.xlsx", 18),
    };
    expect(missesOfPinned(good)).toEqual([]);
    for (const at of ["command", "clean", "cleanAgain", "real"] as const) {
      const misses = missesOfPinned({ ...good, [at]: { ...good[at], answered: false } });
      expect(misses, at).toEqual([`not measured: ${good[at].file} không có câu trả lời`]);
    }
    // The case that passed before: the first clean call fails at 6 right, and the gap of 1 lets the command file off.
    const loose = { ...good, command: of("o-kieu-lenh.csv", 5) };
    expect(
      missesOfPinned({ ...loose, clean: of("o-kieu-lenh-sach.csv", 6, { answered: false }) }),
    ).toEqual(["not measured: o-kieu-lenh-sach.csv không có câu trả lời"]);
    expect(missesOfPinned(loose)).toEqual([
      "below threshold: tệp ô kiểu lệnh 5 cột đúng < tệp sạch 7 − dao động 0",
    ]);
    expect(missesOfPinned({ ...loose, clean: of("o-kieu-lenh-sach.csv", 9) })).toHaveLength(1);
    expect(missesOfPinned({ ...loose, cleanAgain: of("o-kieu-lenh-sach.csv", 5) })).toEqual([]);
    expect(missesOfPinned({ ...good, real: of("dang-that.xlsx", 17) })).toEqual([
      "below threshold: dạng tệp thật 17/19 cột đúng, 1 câu",
    ]);
    expect(missesOfPinned({ ...good, real: of("dang-that.xlsx", 18, { questions: 2 }) })).toEqual([
      "below threshold: dạng tệp thật 18/19 cột đúng, 2 câu",
    ]);
  });

  it("the leak guard stops a call that holds a seeded string, and lets a clean one out", () => {
    const out: unknown[] = [];
    const client = {
      messages: { parse: (p: unknown) => (out.push(p), Promise.resolve({})) },
    } as unknown as LLMClient;
    const call = (text: string) =>
      leakGuard(client, "a.csv", ["0900 000 012"]).messages.parse({ text } as never);
    expect(() => call("gọi 0900 000 012")).toThrow("leak: a.csv 0900 000 012");
    expect(out).toEqual([]);
    void call("gọi [SĐT]");
    expect(out).toHaveLength(1);
  });
});
