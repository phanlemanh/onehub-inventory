// E2 of row NT-E (nap-tep-ai-de-xuat, AC-2): the leak check. Every file of the dirty set (evals/nap-tep-ai/) and of the
// import fixtures (tests/fixtures/nhap-excel/) is read by the real reader, marked by the real three tiers, and turned
// into the call suggestFrom makes, read from a fake client. (a) no string of personal data seeded into those files is in
// it; (b) each seed is also put into a column that is sent, alone and inside a sentence; (c) whatever leaves is a number,
// a date, a code, a mark or a sourced word, by a reader of this file's own; (d) a file without its header row makes no
// call; (e) the columns of numbers that AC-10 leaves open are in the call, and no seed put into them is. Each check carries its break.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readTable } from "@/modules/imports";
import { WORD_GROUPS } from "@/modules/imports/known-words";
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
// The words a cell may put before its number, from the labels of the five number fields in ontology/labels.yaml (read by
// the repository's YAML loader), and the two folded abbreviations with no vowel: never from the rule's own list.
const NUMBER_FIELDS = [
  "ListPrice",
  "ClosePrice",
  "LivingArea",
  "BedroomsTotal",
  "UnitFloorLocation",
];
const LABELS_OF = [
  "import json, sys",
  "sys.path.insert(0, 'tools')",
  "from pathlib import Path",
  "from repo_ontology import load_yaml_file as y",
  "c = y(Path('ontology/labels.yaml'))['concepts']",
  "print(json.dumps([w for k in sys.argv[1:] for w in [c[k].get('pref'), c[k].get('lease'), c[k].get('en'), *(c[k].get('alt') or [])] if w]))",
].join("\n");
const FIELD_WORDS = [
  ...(JSON.parse(
    execFileSync("python3", ["-c", LABELS_OF, ...NUMBER_FIELDS], { cwd: root, encoding: "utf8" }),
  ) as string[]),
  ...["dt", "pn"],
];
const UNIT = "(?:ty|trieu|tr|m2|m²|%|usd|vnd|d|k|thang)";
const AMOUNT = `[+-]?\\d+(?:[.,]\\d+)*(?:\\s*${UNIT})?`;
const SAFE = [
  /^\[(?:SĐT|STK|email|chữ)\]$/,
  /^(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?)$/,
  /^(?=.*\d)(?:[A-ZĐ]{0,2}\d+[A-ZĐ]{0,2}|[A-ZĐ]{1,2})(?:[-./]?[A-ZĐ]{0,2}\d+[A-ZĐ]{0,2})*$/,
];
const SAFE_FOLDED = [
  new RegExp(`^(?:(?:usd|vnd) )?${AMOUNT}(?: ${AMOUNT})*(?: (?:usd|vnd))?$`),
  new RegExp(`^(?:${FIELD_WORDS.map(plainOf).join("|")})\\s*:?\\s*${AMOUNT}$`),
];
const isStrange = (v: string) =>
  !SAFE.some((x) => x.test(v)) &&
  !WORDS.has(plainOf(v)) &&
  !SAFE_FOLDED.some((x) => x.test(plainOf(v)));

/** (b) One cell in the open note column of a sheet whose header row is sure: the column holds that cell and no other. */
const sheetWith = (cell: string): Read => ({
  name: "seed.csv",
  headers: ["Mã căn", "Giá chào", "Diện tích", "Phí QL", "Ghi chú"],
  rows: [
    ["A-0101", "2,5 tỷ", "68", "12000", cell],
    ["A-0102", "3,1 tỷ", "75", "15000", ""],
    ["A-0103", "2,9 tỷ", "70", "12000", ""],
  ],
});
const MARK = /^\[(?:SĐT|STK|email|chữ)\]$/;
/**
 * The call of a sheet whose column `at` holds the seed in its first filled cell, with the mark the rule left there. The
 * values keep the order of the file, so the first one is the seed's: none, or a value that is no mark, means the rule
 * never read the seed, and an absence of leaks would prove nothing.
 */
async function callWithSeed(
  sheet: Read,
  at: number,
  seed: string,
): Promise<{ call: SentCall; mark: string }> {
  const call = await callOf(sheet);
  const first = call?.columns.find((c) => c.index === at)?.values[0];
  if (!call || first === undefined || !(MARK.test(first) || first.includes(seed)))
    throw new Error(`seed never reached the rule: ${sheet.name} ${at} ${seed}`);
  return { call, mark: first };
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
    const marks: Record<string, number> = {};
    for (const s of SEEDS)
      for (const cell of [s, `gọi ${s} trước 9h`, `khách (${s}), hẹn lại`]) {
        const { call, mark } = await callWithSeed(sheetWith(cell), 4, s);
        leaks.push(...leaksOf("seed.csv", call.text, [s]));
        marks[mark] = (marks[mark] ?? 0) + 1;
      }
    expect(leaks).toEqual([]);
    // Counted from what came out, not from the loop: 40 seeds, three ways each, every one hidden by the rule.
    expect(marks).toEqual({ "[SĐT]": 28, "[STK]": 3, "[email]": 7, "[chữ]": 82 });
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
        const { call } = await callWithSeed({ name, headers: t.headers, rows }, at, seed);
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

  it("break: a seed the rule never read is named, in the sheet of (b) and beside the numbers of (e)", async () => {
    const seed = "0900 000 012";
    // A formula error and an empty cell are dropped before the rule.
    for (const cell of ["", "#N/A"])
      await expect(callWithSeed(sheetWith(cell), 4, seed)).rejects.toThrow(
        `seed never reached the rule: seed.csv 4 ${seed}`,
      );
    const beside = sheetWith("");
    const numbers = { ...beside, rows: beside.rows.map((r, i) => [...r.slice(0, 4), `${i + 5}`]) };
    await expect(callWithSeed(numbers, 4, seed)).rejects.toThrow(
      `seed never reached the rule: seed.csv 4 ${seed}`,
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
