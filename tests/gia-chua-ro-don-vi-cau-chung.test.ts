// Row gia-chua-ro-don-vi (AC-10): what must hold of the one question of a price column in EVERY state a person can reach,
// not in a list of examples. Files are drawn and then walked at random from a fixed seed: the column's button, an answer
// for one price, an answer taken back, another unit for the file, rows left out, the column confirmed as another price.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  aboutOf,
  markTable,
  matchColumns,
  NO_CHOICES,
  valueKey,
  type CellMark,
  type Choices,
  type PriceUnit,
} from "@/modules/imports";
import {
  COUNTED_UNITS,
  pressAll,
  priceQuestionsOf,
  type CountedUnit,
} from "@/modules/imports/price-question";

import { BASE, LAYER } from "./support/doc-gia";

const LIST = "Listing.listPrice";
const CLOSE = "Listing.closePrice";
type Values = Choices["values"];

/** What a person has said of a file so far. */
interface Said {
  unit: PriceUnit | null;
  target: typeof LIST | typeof CLOSE;
  skipRows: readonly number[];
  values: Values;
}
const NOTHING_SAID: Said = { unit: null, target: LIST, skipRows: [], values: {} };

/** A file with one column of prices, read as the screen and the server read it. */
function fileOf(header: string, cells: readonly string[]) {
  const headers = [label("Unit"), header];
  const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
  const reading = ({ unit, target, skipRows, values }: Said) => {
    const choices: Choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { standard: target } } },
      skipRows: [...skipRows],
      values,
    };
    const contexts = unit
      ? [{ scope: "file" as const, priceUnit: unit, source: "person" as const }]
      : undefined;
    const about = aboutOf(
      { origin: { fileName: "a.xlsx", sheets: [] }, ...(contexts ? { contexts } : {}) },
      {
        columns: matchColumns(headers, LAYER, choices, rows),
        rows,
        units: new Map(),
        names: { projects: [], complexes: [], areas: [] },
      },
    );
    return markTable({ headers, rows }, { ...BASE, about }, choices);
  };
  // The rules look at one state many times over; the reading is worked out once for each.
  const known = new Map<string, ReturnType<typeof markTable>>();
  const marked = (said: Said) => {
    const key = JSON.stringify([said.unit, said.target, said.skipRows, said.values]);
    const table = known.get(key) ?? reading(said);
    known.set(key, table);
    return table;
  };
  return {
    read: (said: Said): CellMark[] => marked(said).cells.map((row) => row[1]!),
    question: (said: Said) => priceQuestionsOf(marked(said), rows, { values: said.values })[0],
  };
}

const own = (values: Values, raw: string) => values[valueKey(1, raw)]?.raw !== undefined;
const typed = (raw: string, value: string): Values => ({
  [valueKey(1, raw)]: { value, raw, remember: false },
});
/** «8,000» is 8 million or 8 billion. Reckoned here, never by the code that answers. */
const valueOf = (raw: string, unit: CountedUnit): number =>
  digits(raw) * (unit === "Million" ? 1_000 : 1_000_000);
const digits = (raw: string) => Number(raw.replace(/\D/g, ""));

const RULES = {
  stuck: "a price of the column's answer has no question left",
  other: "the column's answer settled a price that asks something else",
  old: "a price kept the unit of an earlier press",
  deaf: "a price does not follow the other button",
  group: "an answer for one price changed what the column's question is about",
  kind: "a price per square metre or in dollars was asked about as the price of a home",
} as const;
type Broken = Partial<Record<keyof typeof RULES, string>>;

/** Which rules one state breaks, each with the first price that shows it. `last`: the button pressed last. */
function brokenIn(
  file: ReturnType<typeof fileOf>,
  header: string,
  cells: readonly string[],
  said: Said,
  last: CountedUnit | null,
): Broken {
  const { values } = said;
  const now = file.read(said);
  const bare = file.read({ ...said, values: {} });
  const q = file.question(said);
  const asked = new Set(q?.texts.map((t) => t.raw));
  const held = cells.filter((raw, i) => now[i]!.why === "chosen" && !own(values, raw));
  const first = (found: string | undefined, rule: keyof typeof RULES): Broken =>
    found === undefined ? {} : { [rule]: found };
  const deaf = q
    ? COUNTED_UNITS.flatMap((unit) => {
        const after = file.read({ ...said, values: pressAll(values, q, unit) });
        const open = q.texts.filter((t) => !t.isOwn).map((t) => t.raw);
        return [...new Set([...held, ...open])].filter(
          (raw) => Number(after[cells.indexOf(raw)]!.value) !== valueOf(raw, unit),
        );
      })
    : [];
  // The same file with the answers for one price taken out: what the question is about must not hang on them.
  const shared = Object.fromEntries(Object.entries(values).filter(([, v]) => v.raw === undefined));
  const without = file.question({ ...said, values: shared });
  const words = (of: typeof q) => of?.texts.map((t) => t.raw).join(" ; ") ?? "none";
  return {
    ...first(
      held.find((raw) => !asked.has(raw)),
      "stuck",
    ),
    ...first(
      held.find((raw) => bare[cells.indexOf(raw)]!.why !== "price-unread"),
      "other",
    ),
    ...first(
      held.find(
        (raw) => last === null || Number(now[cells.indexOf(raw)]!.value) !== valueOf(raw, last),
      ),
      "old",
    ),
    ...first(deaf[0], "deaf"),
    ...first(
      NOT_HOMES.test(header) || said.unit === "MillionPerSqm"
        ? words(q).replace("none", "") || undefined
        : undefined,
      "kind",
    ),
    ...(words(q) === words(without) ? {} : { group: `${words(without)} → ${words(q)}` }),
  };
}

const spell = (n: number, how: string) =>
  how === "" ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, how);
const MARKS = ["", ".", ","];
const HEADERS = [
  "Giá",
  "Giá",
  "Giá",
  "Giá thuê",
  "Giá bán",
  "Giá lạ",
  "Giá (triệu)",
  "Giá/m2",
  "Giá (USD)",
];
/** No answer of the column is one of theirs, whatever unit a person picked for the file. */
const NOT_HOMES = /m2|USD/;
const UNITS: readonly (PriceUnit | null)[] = [null, "Billion", "Million", "Dong", "MillionPerSqm"];
const PLAIN = [[], [], ["4650", "4660", "4670", "4680", "4690"], ["4,65 tỷ", "4,8 tỷ"], ["5,2"]];
const NEAR = [
  [3000, 3100, 3200],
  [4650, 4700],
  [4650, 4700, 4800],
  [4650, 4700, 5200, 8000],
  [8000, 9000, 12000],
  [45000, 52000, 48000],
];
const FAR = [[], [], [25000], [25000, 26000], [80000, 85000], [40000, 41000, 42000]];
const FILES = 1500;
const STEPS = 6;
const SEED = 7;

/** Numbers from 0 to 1 off a seed (mulberry32), in whole 32-bit steps: a plain product loses digits and soon repeats. */
function drawsFrom(seed: number): () => number {
  let at = seed;
  return () => {
    at = (at + 0x6d2b79f5) | 0;
    let t = Math.imul(at ^ (at >>> 15), 1 | at);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

describe("the one question of a price column, in every state a person reaches (AC-10)", () => {
  it("keeps a place to change each answer it gave, for exactly the prices it asked about", () => {
    const draw = drawsFrom(SEED);
    const pick = <T>(of: readonly T[]): T => of[Math.floor(draw() * of.length)]!;
    const broken: Broken = {};
    const met = { states: 0, held: 0, asked: 0, answered: 0 };
    const files = new Set<string>();
    const walks = new Set<string>();
    const states = new Set<string>();
    /** How often each step changed what was said. */
    const done: Record<string, number> = {};

    for (let f = 0; f < FILES; f++) {
      const isMixed = draw() < 0.4;
      const [near, far] = [pick(MARKS), pick(MARKS)];
      const cells = [
        ...new Set([
          ...pick(PLAIN),
          ...pick(NEAR).map((n) => spell(n, isMixed ? pick(MARKS) : near)),
          ...pick(FAR).map((n) => spell(n, far)),
        ]),
      ];
      const header = pick(HEADERS);
      const file = fileOf(header, cells);
      files.add(`${header}: ${cells.join(" ; ")}`);
      let said: Said = { ...NOTHING_SAID, unit: pick(UNITS) };
      let last: CountedUnit | null = null;
      const steps: string[] = [`unit ${said.unit}`];

      const DO: Record<string, () => void> = {
        press: () => {
          const q = file.question(said);
          if (!q) return;
          last = pick(COUNTED_UNITS);
          said = { ...said, values: pressAll(said.values, q, last) };
          steps.push(`press ${last}`);
        },
        answer: () => {
          const now = file.read(said);
          const inside = new Set(file.question(said)?.texts.map((t) => t.raw));
          const open = cells.filter((raw, i) => now[i]!.mark === "ask" || inside.has(raw));
          if (open.length === 0) return;
          const some = draw() < 0.5 ? open.filter((raw) => digits(raw) > 20_000) : [pick(open)];
          if (some.length === 0) return;
          // With its unit, in full with no unit, and in words that are no price.
          const word = pick(["tỷ", "triệu", "in full", "no price"]);
          for (const raw of some) {
            const value =
              word === "in full"
                ? String(digits(raw) * 1_000_000)
                : word === "no price"
                  ? "hỏi lại chủ"
                  : `${String(digits(raw) / 1000).replace(".", ",")} ${word}`;
            said = { ...said, values: { ...said.values, ...typed(raw, value) } };
          }
          steps.push(`answer ${some.join(" ")} in ${word}`);
        },
        takeBack: () => {
          const mine = Object.entries(said.values).filter(([, v]) => v.raw !== undefined);
          if (mine.length === 0) return;
          const gone = pick(mine)[0];
          const left = Object.entries(said.values).filter(([key]) => key !== gone);
          said = { ...said, values: Object.fromEntries(left) };
          steps.push(`take back ${gone}`);
        },
        unit: () => {
          said = { ...said, unit: pick(UNITS) };
          steps.push(`unit ${said.unit}`);
        },
        rows: () => {
          const some = cells.map((_, i) => i).filter(() => draw() < 0.4);
          said = { ...said, skipRows: said.skipRows.length > 0 ? [] : some };
          steps.push(`leave out ${said.skipRows.map((i) => cells[i]).join(" ")}`);
        },
        column: () => {
          said = { ...said, target: said.target === LIST ? CLOSE : LIST };
          steps.push(`column ${said.target}`);
        },
      };
      for (let s = 0; s < STEPS; s++) {
        const what = pick(["press", "answer", ...Object.keys(DO)]);
        const before = steps.length;
        DO[what]!();
        if (steps.length > before) done[what] = (done[what] ?? 0) + 1;
        met.states += 1;
        const now = file.read(said);
        const chosen = cells.filter((_, i) => now[i]!.why === "chosen");
        if (chosen.some((raw) => !own(said.values, raw))) met.held += 1;
        if (chosen.some((raw) => own(said.values, raw))) met.answered += 1;
        if (file.question(said)) met.asked += 1;
        const where = `${header}: ${cells.join(" ; ")} · ${steps.join(", ")}`;
        for (const [rule, price] of Object.entries(brokenIn(file, header, cells, said, last)))
          broken[rule as keyof typeof RULES] ??= `${price} · ${where}`;
        states.add(JSON.stringify([header, cells, said]));
        if (s === STEPS - 1) walks.add(where);
      }
    }
    // The count of what was really different, not of the turns taken.
    console.info(
      `seed ${SEED}: ${FILES} files drawn, ${files.size} different; ${walks.size} different walks; ${states.size} different states; steps ${JSON.stringify(done)}`,
    );
    expect(files.size, "the same files were drawn again and again").toBeGreaterThan(FILES / 2);
    expect(walks.size, "the same walks were taken again and again").toBeGreaterThan(FILES * 0.9);

    // A walk that never got there proves nothing.
    for (const [what, times] of Object.entries(met))
      expect(times, `the walk hardly met: ${what}`).toBeGreaterThan(1000);
    for (const step of ["press", "answer", "takeBack", "unit", "rows", "column"])
      expect(done[step] ?? 0, `the walk hardly took the step: ${step}`).toBeGreaterThan(300);
    for (const rule of Object.keys(RULES) as (keyof typeof RULES)[])
      expect.soft(broken[rule], RULES[rule]).toBeUndefined();
  });

  it("lets go of the column's answer when the file turns out to say a price per square metre", () => {
    const cells = ["45,000", "52,000", "48,000"];
    const file = fileOf("Giá", cells);
    const pressed = pressAll({}, file.question(NOTHING_SAID)!, "Million");
    const perSqm: Said = { ...NOTHING_SAID, unit: "MillionPerSqm", values: pressed };
    expect(file.question(perSqm)).toBeUndefined();
    expect(
      file.read(perSqm).map((c) => c.why),
      RULES.other,
    ).toEqual(["price-per-sqm", "price-per-sqm", "price-per-sqm"]);
    // An answer typed for one of them is about that price, and stays.
    const mine = { ...pressed, ...typed("45,000", "3,2 tỷ") };
    expect(file.read({ ...perSqm, values: mine })[0]).toMatchObject({ value: 3_200_000_000 });
  });

  it("offers no answer for a column of closing prices per square metre, so none is left behind in it", () => {
    // Pressed once, an answer in full for one price took the question away and left the others with a price of a home.
    const cells = ["45,000", "52,000", "48,000"];
    const file = fileOf("Giá/m2", cells);
    const closing: Said = { ...NOTHING_SAID, target: CLOSE };
    expect(file.read(closing).map((c) => c.why)).toEqual(cells.map(() => "price-unread"));
    expect(file.question(closing), RULES.kind).toBeUndefined();
    const after: Said = { ...closing, values: typed("45,000", "4650000000") };
    expect(file.question(after), RULES.kind).toBeUndefined();
    expect(file.read(after).filter((c) => c.why === "chosen").length, RULES.stuck).toBeLessThan(2);
  });

  it("keeps its question for one price left alone in it", () => {
    const file = fileOf("Giá", ["4,650", "4.700", "4.800"]);
    const pressed = pressAll({}, file.question(NOTHING_SAID)!, "Million");
    const alone: Said = { ...NOTHING_SAID, unit: "Million", values: pressed };
    const q = file.question(alone);
    expect(q, RULES.stuck).toMatchObject({ cells: 1, chosen: "Million" });
    const other = file.read({ ...alone, values: pressAll(pressed, q!, "Billion") });
    expect(
      other.map((c) => c.value),
      RULES.deaf,
    ).toEqual([4_650_000_000, 4_700_000_000, 4_800_000_000]);
  });

  it("keeps its question for a price that turns far from the others after another unit was picked", () => {
    const file = fileOf("Giá", ["3,000", "8.000", "9.000", "30,000"]);
    const pressed = pressAll({}, file.question(NOTHING_SAID)!, "Million");
    const inMillions: Said = { ...NOTHING_SAID, unit: "Million", values: pressed };
    const kept = file.question(inMillions)?.texts.map((t) => t.raw) ?? [];
    expect(file.read(inMillions)[0]!.why).toBe("chosen");
    expect(kept, RULES.stuck).toContain("3,000");
  });

  it("asks a row again that comes back after the other button was pressed", () => {
    const cells = ["8,000", "9,000", "12,000"];
    const file = fileOf("Giá", cells);
    const first = pressAll({}, file.question(NOTHING_SAID)!, "Million");
    const out: Said = { ...NOTHING_SAID, skipRows: [2], values: first };
    const second = pressAll(first, file.question(out)!, "Billion");
    const back: Said = { ...NOTHING_SAID, values: second };
    expect(
      file.read(back).map((c) => (c.mark === "ask" ? "asks" : c.value)),
      RULES.old,
    ).toEqual([8_000_000_000, 9_000_000_000, "asks"]);
    expect(file.question(back)).toMatchObject({ cells: 3, chosen: null });
  });
});
