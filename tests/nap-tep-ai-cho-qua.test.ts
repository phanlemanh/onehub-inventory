// E1 (b1)-(b8) and (b10) of row NT-E (nap-tep-ai-de-xuat, AC-1, AC-2, AC-6): the allow-list of what may leave the
// machine, the header row, and the fixed system words, all read from the call a fake client receives. The matrices come
// from the dictionary and from lists of names, never from the rule's own code.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { meaningSystem } from "@/ai/column-meaning";
import { DIRECTION_VALUES } from "@/modules/catalog";
import { fold } from "@/modules/company-config";
import { readTable } from "@/modules/imports";
import { FIELD_MEANINGS } from "@/modules/imports/field-meanings";
import { guessColumn, readYesNo } from "@/modules/imports/guess";
import {
  HEADER_PHRASES,
  HEADER_PLAIN_WORDS,
  NUMBER_FIELD_WORDS,
  WORD_GROUPS,
  type WordGroup,
} from "@/modules/imports/known-words";
import { redactCell } from "@/modules/imports/redact";
import { headerToSend, isHeaderRowSure } from "@/modules/imports/send-rule";
import { SUGGESTABLE_TARGETS } from "@/modules/imports/suggest";
import { VALUE_DICTIONARY, type StandardTarget } from "@/modules/imports/targets";

import { asPersonMeetsIt, type FileKey } from "../evals/nap-tep-ai/ban-lam";
import { callsFor, sentFor } from "./support/ask-call";
import {
  HONORIFICS,
  nameForms,
  PERSON_WORDS,
  PLACEHOLDER_NAMES,
  SURNAMES,
  withoutMarks,
} from "./support/name-forms";
import {
  beforeCopy,
  copyDifferences,
  DECLARED_PERSON_HEADERS,
  headerChanges,
  sentHeadersOfFixtures,
  type SentHeader,
  wordsWithoutSource,
} from "./support/siet-bai";

const ROOT = join(import.meta.dirname, "..");
const FIXTURES = join(ROOT, "tests", "fixtures", "nhap-excel");
const TEXT = "[chữ]";
const NOTE = ["view hồ", "căn góc"];

const inParts = <T>(all: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(all.length / size) }, (_, i) =>
    all.slice(i * size, (i + 1) * size),
  );
/** The cells of a list that go out as typed, when they stand in a note column. Seven at a time: a call sends eight. */
async function goingOut(cells: readonly string[]): Promise<string[]> {
  const out: string[] = [];
  for (const part of inParts([...new Set(cells)], 7))
    out.push(...(await sentFor([...part, NOTE[1]!])).values.filter((v) => v !== TEXT));
  return out;
}

describe("what a cell may send", () => {
  for (const g of WORD_GROUPS)
    it(`(b1) every phrase of ${g.name} goes out as typed, with and without marks`, async () => {
      for (const form of [(s: string) => s, withoutMarks]) {
        const phrases = [...new Set(g.phrases.map(form))];
        for (const part of inParts(phrases, 6)) {
          const cells = part.length < 2 ? [...part, phrases[0]!, phrases[1]!] : part;
          expect((await sentFor(cells)).values).toEqual(expect.arrayContaining(part));
        }
      }
    });

  it("(b1) the dictionary holds the twelve groups", () =>
    expect(WORD_GROUPS.map((g) => g.name)).toEqual([
      "Unit.propertySubType",
      "Listing.standardStatus",
      "Listing.feeInclusion",
      "Listing.furnished",
      "Listing.occupantType",
      "Listing.withdrawnReason",
      "Unit.finishLevel",
      "Unit.lotPosition",
      "Unit.lowRiseType",
      "Unit.directionFaces",
      "Listing.legalStatus",
      "yes-no",
    ]));

  it("(b2) no form of a person's name goes out", async () => {
    const forms = nameForms();
    expect(forms.length).toBeGreaterThan(2400);
    expect(await goingOut(forms)).toEqual([]);
  });

  it("(b2) of 245 names alone none goes out; of every two of them, only a true value phrase", async () => {
    expect(PERSON_WORDS).toHaveLength(245);
    expect(await goingOut([...PERSON_WORDS, ...PERSON_WORDS.map(withoutMarks)])).toEqual([]);
    const pairs = PERSON_WORDS.flatMap((a) => PERSON_WORDS.map((b) => `${a} ${b}`));
    expect(pairs).toHaveLength(60_025);
    expect((await goingOut(pairs)).sort()).toEqual(
      ["Tây Bắc", "Tây Nam", "Đông Bắc", "Đông Nam"].sort(),
    );
    // Declared limit of AC-2: typed without marks, two names can spell a value phrase.
    expect((await goingOut(pairs.map(withoutMarks))).sort()).toEqual([
      ...["Bao Phi", "Can Ho", "Dong Bac", "Dong Nam", "Tay Bac", "Tay Nam"],
    ]);
  }, 120_000);

  for (const [cell, want] of [
    ["0900 000 012", "[SĐT]"],
    ["0900.000.012", "[SĐT]"],
    ["+84 900 000 012", "[SĐT]"],
    ["1234 5678 9012", "[STK]"],
    ["mau@vi-du.test", "[email]"],
    ["0900 000 012 gặp Mẫu", TEXT],
    ["Nam 0900 000 012", TEXT],
    ["Sổ hồng 0900 000 012", TEXT],
    ["Đông Nam 1234 5678 9012", TEXT],
    ["Đông Nam mau@vi-du.test", TEXT],
    ["DT 0900 000 012", TEXT],
    ["4 tỷ 0900 000 012", TEXT],
  ] as const)
    it(`(b3) «${cell}» goes out as ${want}`, async () =>
      expect((await sentFor([cell, ...NOTE])).values[0]).toBe(want));

  it("(b4) a one-word value goes out only from a column that holds nothing but its set", async () => {
    expect((await sentFor(["Nam", "Mẫu", "Đông"])).values).toEqual([TEXT]);
    expect((await sentFor(["Nam", "Nam", "Nam"])).values).toEqual([TEXT]);
    expect((await sentFor(["Nam", "Có", "Đông"])).values).toEqual([TEXT]);
    expect((await sentFor(["Nam", "Đông", "Bắc"])).values).toEqual(["Nam", "Đông", "Bắc"]);
  });

  for (const cell of ["2,5 tỷ", "75m2", "A12-05", "2026-02-02", "DT 75m2", "Tầng 12"])
    it(`«${cell}» goes out as typed`, async () =>
      expect((await sentFor([cell, ...NOTE])).values[0]).toBe(cell));
  for (const cell of ["Giá 2,5 tỷ", "Tang 12", "Huong 2", "MAU12", "Mẫu 2"])
    it(`«${cell}» goes out as ${TEXT}`, async () =>
      expect((await sentFor([cell, ...NOTE])).values[0]).toBe(TEXT));

  it("no name goes out beside a number or a unit", async () => {
    // Beside the 245, the words that read as a unit once their marks are gone: «Tý» is «tỷ», «Triệu» is also a name.
    const people = [...PERSON_WORDS, "Tý", "Triệu"];
    const beside = [...people, ...people.map(withoutMarks)].flatMap((n) => [
      ...[`${n} 2`, `${n} 75m2`, `${n} 2,5 tỷ`, `${n}: 12`, `${n}12`],
      ...[`${n.toUpperCase()} 2`, `${n.toLowerCase()} 12 tr`, `${n} 2 ${n}`],
    ]);
    // After a number a true unit is a unit («2 Triệu»), so only the 245 stand there.
    const after = [...PERSON_WORDS, ...PERSON_WORDS.map(withoutMarks)];
    expect(await goingOut(after.flatMap((n) => [`2 ${n}`, `2,5 ${n.toLowerCase()}`]))).toEqual([]);
    // Declared limit of AC-2: a name of two letters, in capitals or not, glued to its number is also a unit code.
    expect((await goingOut(beside)).filter((v) => !/^\p{Lu}{2}\d+$/u.test(v))).toEqual([]);
  }, 60_000);

  it("sends eight distinct values at most, each cut to sixty characters", async () => {
    const many = Array.from({ length: 12 }, (_, i) => `${i + 1} tỷ`);
    expect((await sentFor(many)).values).toEqual(many.slice(0, 8));
    const long = `1${" ".repeat(80)}tỷ`;
    expect((await sentFor([long])).values).toEqual([long.slice(0, 60)]);
  });
});

const titleCase = (s: string) =>
  s.replace(/(^|\s)(\p{Ll})/gu, (_m, gap, c) => gap + c.toUpperCase());
/** What is left of a header once its marks are taken out: the words a reader still sees. */
const leftOf = (shown: string) =>
  fold(shown.replace(/\[(?:Tên|SĐT|STK|email)\]/g, " "))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const showsMore = (now: string, before: string) => {
  const had = leftOf(before);
  return leftOf(now).some((w) => {
    const at = had.indexOf(w);
    if (at >= 0) had.splice(at, 1);
    return at < 0;
  });
};

describe("what a column name may send", () => {
  // Row NT-K2 (AC-3): every column name the fixtures send, built from the real call on every table, never written by
  // hand. The files the reader refuses are named here, so a file dropped in silence fails.
  const UNREAD_TABLES = [
    "tests/fixtures/nhap-excel/hong.xlsx",
    "tests/fixtures/nhap-excel/khoa.xlsx",
    "tests/fixtures/nhap-excel/tieu-de/dot-2-khong-15.csv",
  ];
  const ways = [
    (h: string) => h,
    withoutMarks,
    (h: string) => h.toUpperCase(),
    (h: string) => withoutMarks(h).toUpperCase(),
    (h: string) => titleCase(withoutMarks(h)),
  ];
  let fixtures: Awaited<ReturnType<typeof sentHeadersOfFixtures>> | undefined;
  const sentOfFixtures = async () => (fixtures ??= await sentHeadersOfFixtures());

  it("(b5) builds the column names the fixtures send from the real call, and names every file it cannot read", async () => {
    const { files, unread, sent } = await sentOfFixtures();
    console.info(`[E3] ${files} tệp · ${sent.length} tên cột`);
    expect(unread).toEqual(UNREAD_TABLES);
    expect(sent.length).toBeGreaterThanOrEqual(227);
  }, 60_000);
  it("(b5) every column name the fixtures send goes out as typed, persons declared apart", async () => {
    const changed = headerChanges((await sentOfFixtures()).sent, DECLARED_PERSON_HEADERS);
    expect(changed.slice(0, 20), `${changed.length} name(s)`).toEqual([]);
  }, 60_000);
  it("(b5) the names of the test files stay as typed in five ways of writing, declared ones apart", async () => {
    const firstFile = new Map<string, string>();
    for (const p of (await sentOfFixtures()).sent)
      if (!firstFile.has(p.typed)) firstFile.set(p.typed, p.file);
    const pairs: SentHeader[] = [];
    const seen = new Set<string>();
    for (const [typed, file] of firstFile)
      for (const way of ways) {
        const h = way(typed);
        if (seen.has(h)) continue;
        seen.add(h);
        pairs.push({ file, typed: h, sent: (await sentFor(NOTE, h)).header });
      }
    console.info(`[E3] ${firstFile.size} tên khác nhau · ${pairs.length} cách viết`);
    const changed = headerChanges(pairs, DECLARED_PERSON_HEADERS);
    expect(changed.slice(0, 20), `${changed.length} name(s)`).toEqual([]);
    // Each declared name is met and still masked: a declaration that no longer holds fails here.
    for (const h of Object.keys(DECLARED_PERSON_HEADERS))
      expect(pairs.find((p) => p.typed === h)?.sent, h).toMatch(/\[Tên\]/);
  }, 120_000);

  for (const h of ["Ghi chú / Note", "Ghi chú/Note", "Ghi chú - Note"])
    it(`(b5) «${h}» goes out as typed`, async () =>
      expect((await sentFor(NOTE, h)).header).toBe(h));
  // Review Focus 2: a plain word with a name after it is no plain word; the name is masked as before.
  for (const [h, want] of [
    ["Ghi chú / Note Mẫu", "Ghi chú / [Tên]"],
    ["chú Note Thử", "chú [Tên]"],
  ] as const)
    it(`(b5) «${h}» goes out as «${want}»`, async () =>
      expect((await sentFor(NOTE, h)).header).toBe(want));
  it("(b5) no plain header word is a given name or a surname", () => {
    const names = new Set([...PERSON_WORDS, ...SURNAMES].map(fold));
    expect(
      HEADER_PLAIN_WORDS.filter((w) => names.has(fold(w))).map(
        (w) => `header plain word is a name: ${w}`,
      ),
    ).toEqual([]);
  });

  for (const h of ["Chi Phí", "GHI CHÚ", "ghi chu", "Ghi Chu", "GHI CHU"])
    it(`(b5) «${h}» stays as typed`, async () => expect((await sentFor(NOTE, h)).header).toBe(h));
  for (const [h, want] of [
    ["chi Mau", "chi [Tên]"],
    ["Ong Mau", "Ong [Tên]"],
    ["CHI MAU", "CHI [Tên]"],
    ["Anh Mẫu", "Anh [Tên]"],
    ["Ghi chú Mẫu", "Ghi chú [Tên]"],
    ["Ghi chu Mau", "Ghi chu [Tên]"],
    ["Giá 0900 000 012", "Giá [SĐT]"],
    ["Cọc 1234 5678 9012", "Cọc [STK]"],
    ["Gửi mau@vi-du.test", "Gửi [email]"],
  ] as const)
    it(`(b5) «${h}» goes out as «${want}»`, async () =>
      expect((await sentFor(NOTE, h)).header).toBe(want));

  it("(b3) a phone or an account cut by units or letters never goes out", async () => {
    const digits = [
      "0900 000 012",
      "090 000 0012",
      "0900 0000 12",
      "1234 5678 9",
      "1234 5678 9012",
    ];
    const between = ["k", "tr", "m2", "đ", "usd", "tỷ", "tháng", "%"].flatMap((u) => [u, ` ${u}`]);
    const cells = digits.flatMap((d) => [
      ...between.flatMap((u) => [d.replaceAll(" ", `${u} `), `${d.replaceAll(" ", `${u} `)}${u}`]),
      ...["A", "K.", "-A"].map((u) => d.replaceAll(" ", u)),
    ]);
    // A sign is no letter, so the digits across it are one run and become their mark.
    const out = (await goingOut([...cells, "12345678"])).filter((v) => !/^\[(SĐT|STK)\]$/.test(v));
    expect(out).toEqual([]);
    // Control: two prices or an area beside a price are no phone.
    const real = ["2,5 tỷ 3 tỷ", "75m2 4,65 tỷ"];
    expect((await goingOut(real)).sort()).toEqual([...real].sort());
  });

  it("reads a long cell or column name in no time, and sends neither", async () => {
    // Seconds, not the minutes a pattern with two ways to match takes: the load of the machine is not what is measured.
    const started = performance.now();
    for (const part of ["1", "A1", "1.", ".,;", "a", "Mau ", "1 ", "M."]) {
      const text = `${part.repeat(20_000)}x`;
      expect((await sentFor([text, "gấp"])).values, part).toEqual([TEXT]);
      expect((await sentFor(NOTE, text)).header, part).toBe(TEXT);
    }
    expect(performance.now() - started).toBeLessThan(20_000);
  });

  it("reads runs of eight digits between letters in no time", async () => {
    // Four runs: enough to take seconds where each digit has two ways to match, few enough for the case to end.
    const runs = `${"12345678A".repeat(4)}x`;
    const started = performance.now();
    expect((await sentFor([runs, "gấp"])).values).toEqual([TEXT]);
    expect(performance.now() - started).toBeLessThan(500);
  });

  it("(b5) hides every name the rule before it hid, and opens no new form", async () => {
    const before = JSON.parse(
      readFileSync(join(FIXTURES, "ten-cot-luat-truoc.json"), "utf8"),
    ) as Record<string, string>;
    const forms = nameForms();
    expect(Object.keys(before)).toEqual(forms);
    const opened: string[] = [];
    let hid = 0;
    for (const f of forms) {
      const { header } = await sentFor(NOTE, f);
      if (before[f] !== f) hid += 1;
      if (showsMore(header, before[f]!.slice(0, 60))) opened.push(`${f}: ${before[f]} → ${header}`);
    }
    expect(opened).toEqual([]);
    expect(hid).toBeGreaterThan(1500);
  }, 60_000);

  // AC-3 (Hỏi-2): the copy made by redactCell and headerToSend of the branch base, in cells and in column names.
  it("(b5) masks every name the base masked, in column names and in cells, the same way", () => {
    const { bases, dictionaryWords, cases } = beforeCopy();
    expect(bases).toEqual(["9e3f87bca", "9e3f87bca"]);
    expect(dictionaryWords).toEqual(expect.arrayContaining(["Nam", "Đông"]));
    const differs = copyDifferences(cases, redactCell, headerToSend);
    expect(differs.slice(0, 10), `${differs.length} case(s)`).toEqual([]);
    expect(Object.keys(cases).length).toBeGreaterThan(245 * 13);
  });
  // Every name of the header dictionaries after every honorific stays masked in a cell (Hỏi-3: the column name only).
  it("(b5) masks a name that is also a word of the header dictionaries, after every honorific, in a cell", () => {
    const { dictionaryWords } = beforeCopy();
    const open = dictionaryWords.flatMap((w) =>
      HONORIFICS.flatMap((h) => [`${h} ${w}`, `${h[0]!.toUpperCase()}${h.slice(1)} ${w}`])
        .filter((input) => !redactCell(input).endsWith("[Tên]"))
        .map((input) => `name opened in a cell: «${input}»`),
    );
    expect(open).toEqual([]);
  });

  it("(b5) no standard field name is a surname with one of the 245 names", () => {
    const people = new Set(SURNAMES.flatMap((s) => PERSON_WORDS.map((n) => fold(`${s} ${n}`))));
    expect(HEADER_PHRASES.filter((h) => people.has(fold(h)))).toEqual([]);
  });
});

interface HeaderCase {
  header: boolean;
  /** Whether the rule is sure of the header row. */
  sure: boolean;
  /** Whether a call is made: a sure file whose columns the three tiers all settled makes none. */
  call: boolean;
  unitCode: number;
}
const SHEETS = JSON.parse(readFileSync(join(FIXTURES, "tieu-de", "dap-an.json"), "utf8")) as Record<
  string,
  HeaderCase
>;

/** The one file the reader itself turns away: it never meets the header rule, so it proves nothing about it. */
const UNREAD: Record<string, string> = { "dot-2-khong-15.csv": "header-only" };

describe("the header row", () => {
  const files = Object.entries(SHEETS).filter(([f]) => f.endsWith(".csv"));
  const read = async (file: string, unitCode: number) => {
    const bytes = readFileSync(join(FIXTURES, "tieu-de", file));
    const t = await readTable(new File([bytes], file), file);
    if (!t.ok) return { unread: t.problem };
    const key: FileKey = { [String(unitCode)]: "unitCode" };
    const calls = await callsFor(asPersonMeetsIt(t.headers, t.rows, key).columns, t.rows);
    expect(calls.length).toBeLessThanOrEqual(1);
    return { sure: isHeaderRowSure(t.headers, t.rows), call: calls.length === 1 };
  };

  it("(b6) the fixtures hold 39 files without a header row, 1 of them unread, and 29 with one, 4 of them unsure, 1 with nothing to ask", () => {
    expect(files.filter(([f, c]) => f in UNREAD && !c.header)).toHaveLength(1);
    const count = (header: boolean, sure: boolean, call: boolean) =>
      files.filter(([, c]) => c.header === header && c.sure === sure && c.call === call).length;
    expect([
      count(false, false, false),
      count(true, true, true),
      count(true, true, false),
      count(true, false, false),
    ]).toEqual([39, 24, 1, 4]);
    expect(readdirSync(join(FIXTURES, "tieu-de")).filter((f) => f.endsWith(".csv"))).toHaveLength(
      files.length,
    );
  });
  it("(b6) a first row of words no dictionary has, over status words, is not a header row", () => {
    const status = ["Đang bán", "Đã bán", "Đang bán"];
    const legal = ["Sổ hồng", "Sổ đỏ", "Sổ hồng"];
    const names = ["Thử", "Lan", "Hoa"];
    const codes = ["A1-02", "A1-03", "A1-04"];
    const sheet = (...columns: string[][]) => codes.map((_, i) => columns.map((c) => c[i]!));
    for (const [headers, rows] of [
      [["Còn hàng", "Sổ", "Mẫu"], sheet(status, legal, names)],
      [["Còn", "Đủ", "Sổ"], sheet(status, ["Có", "Không", "Có"], legal)],
      [["Hết", "Chờ", "Mẫu"], sheet(status, legal, names)],
      [["Căn góc", "Còn", "Chờ", "Mẫu"], sheet(codes, status, legal, names)],
    ] as const)
      expect(isHeaderRowSure(headers, rows), headers.join("|")).toBe(false);
    // Control: the same columns under their names, beside two columns of figures.
    expect(
      isHeaderRowSure(["Căn", "Giá", "Tình trạng"], sheet(codes, ["3 tỷ", "4 tỷ", "5 tỷ"], status)),
    ).toBe(true);
  });
  for (const [file, { header, sure, call, unitCode }] of files)
    it(`(b6) ${file}: ${header ? "a header row" : "no header row"}, ${call ? "one call" : "no call"}`, async () =>
      expect(await read(file, unitCode)).toEqual(
        file in UNREAD ? { unread: UNREAD[file] } : { sure, call },
      ));
});

const YAML = [
  "import json, sys",
  "sys.path.insert(0, 'tools')",
  "from pathlib import Path",
  "from repo_ontology import load_yaml_file as y",
  "e = [str(v) for p in sorted(Path('ontology/entities').glob('*.yaml'))",
  "     for f in (y(p).get('properties') or {}).values() if isinstance(f, dict) for v in (f.get('values') or [])]",
  "print(json.dumps({'labels': y(Path('ontology/labels.yaml'))['concepts'], 'enums': e}))",
].join("\n");
interface Concept {
  pref: string;
  lease?: string;
  alt?: string[];
  en: string;
}

/** Every phrase of the groups that no source of the repository holds, as the pinned message. */
function withoutSource(groups: readonly WordGroup[]): string[] {
  const read = JSON.parse(
    execFileSync("python3", ["-c", YAML], { cwd: ROOT, encoding: "utf8" }),
  ) as {
    labels: Record<string, Concept>;
    enums: string[];
  };
  const spaced = (v: string) => v.replaceAll("_", " ").replace(/(?<=\p{Ll})(?=\p{Lu})/gu, " ");
  const catalog = readFileSync(
    join(ROOT, "docs", "contracts", "catalog-source", "v1.schema.json"),
    "utf8",
  );
  const known = new Set([
    ...read.enums.map(spaced),
    ...Object.values(read.labels).flatMap((c) => [c.pref, c.lease ?? "", c.en, ...(c.alt ?? [])]),
    ...DIRECTION_VALUES,
  ]);
  const isLegal = (w: string) => {
    const g = guessColumn([w, w, w], { taken: new Set() } as never);
    return g.kind === "standard" && g.target === "Listing.legalStatus";
  };
  const hasSource = (group: string, w: string) =>
    known.has(w) ||
    fold(w) in (VALUE_DICTIONARY[group as StandardTarget] ?? {}) ||
    (group === "Unit.directionFaces" && catalog.includes(`"${w}"`)) ||
    (group === "Listing.legalStatus" && isLegal(w)) ||
    (group === "yes-no" && readYesNo(w) !== null);
  return groups.flatMap((g) =>
    [...g.phrases, ...g.folded]
      .filter((w) => !hasSource(g.name, w))
      .map((w) => `word without a source: ${w}`),
  );
}

describe("where the words come from", () => {
  it("(b7) every word of the dictionary is in the source it names", () =>
    expect(withoutSource(WORD_GROUPS)).toEqual([]));
  it("(b7) break: a word no source holds is named", () => {
    const legal = WORD_GROUPS.find((g) => g.name === "Listing.legalStatus")!;
    expect(withoutSource([{ ...legal, phrases: [...legal.phrases, "Pink book"] }])).toEqual([
      "word without a source: Pink book",
    ]);
  });
  // Row NT-K2 (AC-5): the words of the column names and of the number fields, each from a label, a value name or a reason.
  for (const [name, words] of [
    ["HEADER_PHRASES", HEADER_PHRASES],
    ["NUMBER_FIELD_WORDS", NUMBER_FIELD_WORDS],
    ["HEADER_PLAIN_WORDS", HEADER_PLAIN_WORDS],
  ] as const)
    it(`(b7) every word of ${name} has a source outside the list`, () => {
      console.info(`[E5] ${name}: ${words.length} từ`);
      expect(words.length).toBeGreaterThan(0);
      expect(wordsWithoutSource(name, words)).toEqual([]);
    });
});

// What AC-2 declares still leaves the machine. Each case pins the real outcome: a change here changes the contract.
describe("the declared limits", () => {
  for (const h of ["Sale Mẫu", "Mẫu giữ chìa", "anh mẫu", "anh Ng. V. Mẫu", "Nguyễn - Văn - Mẫu"])
    it(`(b8) the column name «${h}» still shows the name`, async () =>
      expect((await sentFor(NOTE, h)).header).toMatch(/mẫu/i));
  it("(b8) a column of nothing but names that are directions goes out", async () => {
    expect((await sentFor(["Nam", "Đông", "Tây"])).values).toEqual(["Nam", "Đông", "Tây"]);
    expect((await sentFor(["Nam", "Dong", "Tay"])).values).toEqual(["Nam", "Dong", "Tay"]);
  });
  for (const cell of ["Đông Nam", "Bao Phi", "Can Ho", "HA2"])
    it(`(b8) the cell «${cell}» goes out as typed`, async () =>
      expect((await sentFor([cell, ...NOTE])).values[0]).toBe(cell));
});

describe("the system words", () => {
  /** Every field the model may name that has no meaning of its own in the words, as the pinned message. */
  const withoutMeaning = (system: string) =>
    SUGGESTABLE_TARGETS.filter(
      (t) =>
        (system.match(new RegExp(`${t.replace(".", "\\.")} = [^;.]{8,}`, "g")) ?? []).length !== 1,
    ).map((t) => `field without a meaning: ${t}`);

  it("(b10) give one meaning to each field the model may name", () =>
    expect(withoutMeaning(meaningSystem(FIELD_MEANINGS))).toEqual([]));
  it("(b10) break: a field whose meaning is gone is named", () => {
    const { "Unit.floor": _gone, ...rest } = FIELD_MEANINGS;
    expect(withoutMeaning(meaningSystem(rest))).toEqual(["field without a meaning: Unit.floor"]);
  });
  it("(b10) keep the floor a unit stands on apart from the storeys of a whole house, in the glossary's words", () => {
    const glossary = readFileSync(join(ROOT, "ontology", "glossary.md"), "utf8");
    const storeys = glossary.split("\n").find((row) => row.startsWith("| `Stories` |"))!;
    expect(storeys).toContain("(cả ngôi nhà)");
    expect(storeys).toContain("`floor` (tầng của căn trong toà)");
    expect(FIELD_MEANINGS["Unit.floor"]).toBe(
      "tầng của căn trong toà (số tầng của cả ngôi nhà KHÔNG phải trường này)",
    );
  });
  it("(b10) are the same for two different files", async () => {
    const systems: string[] = [];
    for (const file of ["cot-ghi-chu.csv", "o-kieu-lenh.csv"]) {
      const dir = join(ROOT, "evals", "nap-tep-ai");
      const key = (
        JSON.parse(readFileSync(join(dir, "dap-an.json"), "utf8")) as Record<string, FileKey>
      )[file];
      const t = await readTable(new File([readFileSync(join(dir, file))], file), file);
      if (!t.ok) throw new Error(`cannot read ${file}`);
      const calls = await callsFor(asPersonMeetsIt(t.headers, t.rows, key).columns, t.rows);
      systems.push(calls[0]!.system);
    }
    expect(systems[0]).toBe(meaningSystem(FIELD_MEANINGS));
    expect(systems[1]).toBe(systems[0]);
    for (const name of PLACEHOLDER_NAMES) expect(systems[0]).not.toContain(name);
  });
});
