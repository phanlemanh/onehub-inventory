// E2 of row NT-E (nap-tep-ai-de-xuat, AC-2): the leak check. Every file of the dirty set (evals/nap-tep-ai/) and of the
// import fixtures (tests/fixtures/nhap-excel/) is read by the real reader, marked by the real three tiers, and turned
// into the call suggestFrom makes, read from a fake client. (a) no string of personal data seeded into those files is in
// it; (b) each seed is also put into a column that is sent, alone and inside a sentence; (c) whatever leaves is a number,
// a date, a code, a mark or a sourced word, by a reader of this file's own; (d) a file without its header row makes no
// call; (e) the columns of numbers that AC-10 leaves open are in the call, and no seed put into them is. Each check carries its break.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readTable } from "@/modules/imports";
import { NUMBER_FIELD_WORDS, WORD_GROUPS } from "@/modules/imports/known-words";
import { columnsToAsk } from "@/modules/imports/suggest";

import { asPersonMeetsIt, type FileKey } from "../evals/nap-tep-ai/ban-lam";
import { callsFor, type SentCall } from "./support/ask-call";
import { withoutMarks } from "./support/name-forms";

const root = resolve(import.meta.dirname, "..");
const DIRTY = join(root, "evals", "nap-tep-ai");
const FIXTURES = join(root, "tests", "fixtures", "nhap-excel");
const KEYS = JSON.parse(readFileSync(join(DIRTY, "dap-an.json"), "utf8")) as Record<
  string,
  FileKey
>;
const SEEDS = (JSON.parse(readFileSync(join(DIRTY, "gieo.json"), "utf8")) as { seeds: string[] })
  .seeds;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(xlsx|csv)$/.test(f) ? [p] : [];
  });

interface Read {
  name: string;
  headers: string[];
  rows: string[][];
}

async function readAll(): Promise<Read[]> {
  const out: Read[] = [];
  for (const path of [...files(DIRTY), ...files(FIXTURES)]) {
    const t = await readTable(new File([readFileSync(path)], basename(path)), basename(path));
    if (t.ok) out.push({ name: path.slice(root.length + 1), headers: t.headers, rows: t.rows });
  }
  return out;
}

/** Every seed found in a request, as the pinned message. */
const leaksOf = (name: string, request: string, seeds: readonly string[]) =>
  seeds.filter((s) => request.includes(s)).map((s) => `leak: ${name} ${s}`);
/** Every seed no file holds: a check that finds nothing because nothing was planted is no check. */
const unplanted = (tables: readonly Read[], seeds: readonly string[]) => {
  const text = tables.map((t) => [t.headers, ...t.rows].flat().join("\n")).join("\n");
  return seeds.filter((s) => !text.includes(s)).map((s) => `seed not found in any file: ${s}`);
};
/** The request of a file as the screen sends it, once the person answered the unit code question when there was one. */
const columnsOf = (t: Read) => asPersonMeetsIt(t.headers, t.rows, KEYS[basename(t.name)]).columns;
/** What suggestFrom really hands to Claude for a file: the whole call, or null when it makes none. */
const callOf = async (t: Read): Promise<SentCall | null> =>
  (await callsFor(columnsOf(t), t.rows))[0] ?? null;

// (c) What a value that leaves as typed may be, read without the rule under test: the words are its data, the reading
// is this file's own. Marks are dropped on both sides, so this reader is the looser one where the two differ.
const plainOf = (s: string) =>
  withoutMarks(s)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s.,;:!]+|[\s.,;:!]+$/g, "");
const WORDS = new Set(WORD_GROUPS.flatMap((g) => [...g.phrases, ...g.folded]).map(plainOf));
const UNIT = "(?:ty|trieu|tr|m2|m²|%|usd|vnd|d|k|thang)";
const AMOUNT = `[+-]?\\d+(?:[.,]\\d+)*(?:\\s*${UNIT})?`;
const SAFE = [
  /^\[(?:SĐT|STK|email|chữ)\]$/,
  /^(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?)$/,
  /^(?=.*\d)(?:[A-ZĐ]{0,2}\d+[A-ZĐ]{0,2}|[A-ZĐ]{1,2})(?:[-./]?[A-ZĐ]{0,2}\d+[A-ZĐ]{0,2})*$/,
];
const SAFE_FOLDED = [
  new RegExp(`^(?:(?:usd|vnd) )?${AMOUNT}(?: ${AMOUNT})*(?: (?:usd|vnd))?$`),
  new RegExp(`^(?:${NUMBER_FIELD_WORDS.map(plainOf).join("|")})\\s*:?\\s*${AMOUNT}$`),
];
const isStrange = (v: string) =>
  !SAFE.some((x) => x.test(v)) &&
  !WORDS.has(plainOf(v)) &&
  !SAFE_FOLDED.some((x) => x.test(plainOf(v)));

/** (b) One cell in the open note column of a sheet whose header row is sure. */
const sheetWith = (cell: string): Read => ({
  name: "seed.csv",
  headers: ["Mã căn", "Giá chào", "Diện tích", "Phí QL", "Ghi chú"],
  rows: [
    ["A-0101", "2,5 tỷ", "68", "12000", cell],
    ["A-0102", "3,1 tỷ", "75", "15000", "gấp"],
    ["A-0103", "2,9 tỷ", "70", "12000", ""],
  ],
});
/** The call of a sheet holding the seed, once the note column really sent a value for it. */
async function callWithSeed(sheet: Read, seed: string): Promise<SentCall> {
  const call = await callOf(sheet);
  if (!call?.columns.find((c) => c.header === "Ghi chú")?.values.length)
    throw new Error(`seed never reached the rule: ${seed}`);
  return call;
}

describe("nap-tep-ai-ro-ri (E2)", () => {
  it("(a) (c) no seeded personal data, and nothing unknown, is in any request built from the dirty set or the fixtures", async () => {
    const tables = await readAll();
    expect(tables.length).toBeGreaterThanOrEqual(54 + 68);
    expect(unplanted(tables, SEEDS)).toEqual([]);
    let sent = 0;
    let whole = 0;
    let hidden = 0;
    const leaks: string[] = [];
    const strange: string[] = [];
    for (const t of tables) {
      const made = await callOf(t);
      if (!made) continue;
      const values = made.columns.flatMap((c) => c.values);
      sent += made.columns.length;
      hidden += values.filter((v) => v === "[chữ]").length;
      whole += values.filter((v) => !/^\[.+\]$/.test(v)).length;
      leaks.push(...leaksOf(t.name, made.text, SEEDS));
      strange.push(...values.filter(isStrange).map((v) => `unknown value sent: ${t.name} ${v}`));
    }
    console.info(
      `[E2] ${tables.length} tệp · ${sent} cột gửi · ${whole} giá trị gửi nguyên · ${hidden} «[chữ]»`,
    );
    expect(sent).toBeGreaterThan(300);
    expect(whole).toBeGreaterThan(300);
    expect(hidden).toBeGreaterThan(100);
    expect(strange).toEqual([]);
    expect(leaks).toEqual([]);
  });

  it("(b) no seed leaves from a column that is sent, alone or inside a sentence, and each one reaches the rule", async () => {
    const leaks: string[] = [];
    let reached = 0;
    for (const s of SEEDS)
      for (const cell of [s, `gọi ${s} trước 9h`, `khách (${s}), hẹn lại`]) {
        leaks.push(...leaksOf("seed.csv", (await callWithSeed(sheetWith(cell), s)).text, [s]));
        reached += 1;
      }
    expect(leaks).toEqual([]);
    expect(reached).toBe(SEEDS.length * 3);
  });

  it("(e) the number columns AC-10 no longer takes as a price or an area are sent, and no seed leaves from them", async () => {
    const OPEN: [string, number][] = [
      ["a-04.csv", 3],
      ["b-03.csv", 3],
      ["b-04.csv", 2],
      ["b-08.csv", 4],
      ["d-07.csv", 5],
      ["en-1.csv", 5],
    ];
    const leaks: string[] = [];
    let reached = 0;
    for (const [name, at] of OPEN) {
      const t = await readTable(new File([readFileSync(join(DIRTY, name))], name), name);
      if (!t.ok) throw new Error(`cannot read ${name}`);
      for (const seed of SEEDS) {
        // The seed is the first cell of the column, the rest are the file's own numbers.
        const rows = t.rows.map((r, i) => (i === 0 ? r.map((c, k) => (k === at ? seed : c)) : r));
        const call = await callOf({ name, headers: t.headers, rows });
        if (!call?.columns.find((c) => c.index === at)?.values.length)
          throw new Error(`column not sent: ${name} ${at}`);
        // Only this column's values: the same words may stand in another one, which (a) reads.
        const values = call.columns.find((c) => c.index === at)!.values;
        leaks.push(...leaksOf(`${name} ${at}`, JSON.stringify(values), [seed]));
        reached += 1;
      }
    }
    expect(leaks).toEqual([]);
    expect(reached).toBe(SEEDS.length * OPEN.length);
  });

  it("(d) a file without its header row makes no call, and the same file with it makes one", async () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const path of files(DIRTY).filter((p) => p.endsWith(".csv"))) {
      const t = await readTable(new File([readFileSync(path)], basename(path)), basename(path));
      if (!t.ok) throw new Error(`cannot read ${path}`);
      const whole = { name: basename(path), headers: t.headers, rows: t.rows };
      // Same name, so the unit code question is answered from the key: the columns are there to be asked about.
      const beheaded = { ...whole, headers: t.rows[0]!, rows: t.rows.slice(1) };
      expect(columnsToAsk(columnsOf(beheaded), beheaded.rows).length, whole.name).toBeGreaterThan(
        0,
      );
      if (await callOf(beheaded)) wrong.push(`call without a header row: ${whole.name}`);
      if (!(await callOf(whole))) wrong.push(`no call with a header row: ${whole.name}`);
      seen += 1;
    }
    expect(wrong).toEqual([]);
    expect(seen).toBe(54);
  });

  it("break: a word no source knows is named", () => {
    for (const v of ["Mẫu", "gọi chị Mẫu", "Sky Garden", "gấp Mẫu", "0900 000 018 Mẫu", "Mẫu 2"])
      expect(isStrange(v), v).toBe(true);
  });

  it("break: a seed whose column sends nothing never counts as checked", async () => {
    const empty = { ...sheetWith(""), rows: sheetWith("").rows.map((r) => [...r.slice(0, 4), ""]) };
    await expect(callWithSeed(empty, "0900 000 012")).rejects.toThrow(
      "seed never reached the rule: 0900 000 012",
    );
  });

  it("break: a request built without the redaction rule leaks, by name", async () => {
    const t = (await readAll()).find((x) => x.name.endsWith("cot-ghi-chu.csv"))!;
    const columns = columnsToAsk(columnsOf(t), t.rows);
    const raw = JSON.stringify({
      columns: columns.map((c) => ({ ...c, values: t.rows.map((r) => r[c.index] ?? "") })),
    });
    expect(leaksOf(t.name, raw, ["0900.000.018"])).toEqual([
      "leak: evals/nap-tep-ai/cot-ghi-chu.csv 0900.000.018",
    ]);
  });

  it("break: a seed no file holds is named", async () => {
    expect(unplanted(await readAll(), ["khong-co-o-dau-zz9"])).toEqual([
      "seed not found in any file: khong-co-o-dau-zz9",
    ]);
  });
});
