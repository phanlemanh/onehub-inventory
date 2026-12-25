// Row nap-tep-giu-kin-chu-nha, evals E1 to E5 and E9: a header that names the owner, or a way to reach them, is known
// however it is typed, and an ordinary header is not taken for one. The headers are the kit's own spellings, no real
// file; the rule of before and the drafts that failed are in fixtures/giu-kin-chu-nha/phep-cu.ts and give each red.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fold } from "@/modules/company-config";
import {
  headersAt,
  isOwnerHeader,
  matchColumns,
  NO_CHOICES,
  type LayerView,
} from "@/modules/imports";

import { isPersonHeader } from "@/modules/imports/redact";
import { TEXT_MARK } from "@/modules/imports/send-rule";
import { columnsToAsk } from "@/modules/imports/suggest";

import {
  chuAnywhereRule,
  digitsAsSpacesRule,
  longPhrasesRule,
  NESTED_SPLIT,
  OLD_PHRASES,
  oldPersonRule,
  oldRule,
  spacesOutRule,
} from "./fixtures/giu-kin-chu-nha/phep-cu";
import { inParts, slicePart } from "./fixtures/giu-kin-chu-nha/chia-phan";
import { roundTwoRule } from "./fixtures/giu-kin-chu-nha/luat-vong-2";
import { SYLLABLES } from "./fixtures/giu-kin-chu-nha/am-tiet";

const FIXTURES = join(import.meta.dirname, "fixtures", "giu-kin-chu-nha");
const read = <T>(name: string) => JSON.parse(readFileSync(join(FIXTURES, name), "utf8")) as T;
const HEADERS = read<string[]>("tieu-de.json");
const PLAIN =
  read<Record<"toaHaySo" | "thuong" | "ganGiong" | "tangTren" | "cotDuoi", readonly string[]>>(
    "cot-thuong.json",
  );
/** The set of the session that reads the row before a round, written by it and not by who wrote the rule. */
const READER =
  read<Record<"phaiBo" | "phaiGiu", { tieuDe: string; goc: string }[]>>("bo-thu-pha.json");
const WRITTEN = read<{
  phienSoat: string[];
  la: string[];
  phanBien: string[];
  themDeBoKhoangTrang: string[];
  kyTuVoHinh: number[];
  cumVoHinh: string[];
  maVaToanKho: string[];
  tangTrenChu: string[];
  cotDuoiChu: string[];
  nguoiKhac: string[];
  cumChuNha: string[];
  cumNguoi: string[];
  chuDungCanh: string[];
  tuThuong: string[];
  tenPhongToa: string[];
  soatTruocVong2: string[];
  boThem: string[];
  cumQuenSauTen: string[];
  cumQuenChuNha: string[];
  chuaCum: string[];
  canhChuaCum: string[];
}>("cach-viet.json");

/** The ordinary words the rule lets in though the letters of a phone stand in them, written here in full. */
const ORDINARY = read<Record<"tel" | "phone" | "rieng", string[]>>("ten-thuong.json");

type Rule = (header: string) => boolean;
const missedBy = (rule: Rule, headers: readonly string[]) => headers.filter((h) => !rule(h));
const heldBy = (rule: Rule, headers: readonly string[]) => headers.filter(rule);

/** A header with its spaces dropped in every way, itself first. */
function spaceDrops(header: string): string[] {
  const [first = "", ...rest] = header.split(" ");
  return Array.from({ length: 2 ** rest.length }, (_, mask) =>
    rest.reduce((text, w, i) => text + ((mask >> i) & 1 ? "" : " ") + w, first),
  );
}

/** The header with one of its spaces dropped, in turn, and with all of them dropped. */
function oneSpaceOrAll(header: string): string[] {
  const parts = header.split(" ");
  const oneDropped = parts
    .slice(1)
    .map((_, i) => parts.slice(0, i + 1).join(" ") + parts.slice(i + 1).join(" "));
  return [...oneDropped, parts.join("")];
}

const plainLetters = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
/** The five ways a person types the same words: with marks, without them, each in capitals, in small letters. */
const TYPINGS = [
  (s: string) => s,
  plainLetters,
  (s: string) => s.toUpperCase(),
  (s: string) => s.toLowerCase(),
  (s: string) => plainLetters(s).toUpperCase(),
];
/**
 * AC-1 as a relation, not a list: every phrase with every word before or after it, and the space between them dropped
 * (then every space). Only what `before` holds when typed apart is asked for.
 */
function gluedToWords(phrases: readonly string[], before: Rule): string[] {
  const glued = TYPINGS.flatMap((as) =>
    phrases.flatMap((phrase) =>
      WRITTEN.chuDungCanh.flatMap((word) =>
        [
          [phrase, word],
          [word, phrase],
        ].flatMap(([a, b]) => {
          if (!before(as(`${a} ${b}`))) return [];
          const joined = as(a!) + as(b!);
          return [joined, joined.replaceAll(" ", "")];
        }),
      ),
    ),
  );
  return [...new Set(glued)];
}

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const NAMES = ["[Tên]", "[Tên]", "[Tên]"];
const PHONES = ["0900 000 001", "0900 000 002", "0900 000 003"];
/** What the import does with one column of its own accord: its target, mark and reason. */
function placed(header: string, cells: readonly string[]) {
  const rows = cells.map((cell, i) => [`A01-1${i}-01`, cell]);
  const { target, mark, why } = matchColumns(["Mã căn", header], LAYER, NO_CHOICES, rows)[1]!;
  return { target, mark, why };
}
const DROPPED = { target: { skip: true }, mark: "keep", why: "owner-column" };

const OWNER_HEADERS = [...new Set([...heldBy(oldRule, HEADERS), ...WRITTEN.themDeBoKhoangTrang])];
const GLUED = OWNER_HEADERS.flatMap((h) => spaceDrops(h));
/**
 * A phrase with letters nobody chose glued before it, after it or both: 40,000 draws for each way of typing, always the
 * same ones. A list of neighbours proves only the neighbours on it. Only what `before` holds typed apart is asked for.
 */
function gluedToRandomLetters(phrases: readonly string[], before: Rule) {
  let state = 20261225;
  const below = (n: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) % n;
  };
  const LETTERS = "abcdefghiklmnopqrstuvxyzđ";
  const some = () =>
    below(3) === 0
      ? ""
      : Array.from({ length: 1 + below(6) }, () => LETTERS[below(LETTERS.length)]).join("");
  // All the draws first, in one order, whichever way of typing is asked for first.
  const draws = TYPINGS.map(() =>
    Array.from({ length: 40_000 }, () => {
      const phrase = phrases[below(phrases.length)]!;
      const [a, b] = [some(), some()];
      const inside = below(2) === 0 ? phrase : phrase.replaceAll(" ", "");
      return [`${a} ${phrase} ${b}`, a + inside + b] as const;
    }),
  );
  return inParts(TYPINGS.length, (k) => {
    const as = TYPINGS[k]!;
    const kept = draws[k]!.filter(([apart]) => before(as(apart)));
    return [...new Set(kept.map(([, glued]) => as(glued)))];
  });
}
const NEAR_OWNER = inParts(1, () => gluedToRandomLetters(WRITTEN.cumChuNha, oldRule));
const NEAR_PERSON = inParts(1, () => gluedToRandomLetters(WRITTEN.cumNguoi, oldPersonRule));
/** The owner headers that, glued to a name, a room or one letter, are letter for letter another word: all of them. */
const LETTER_FOR_LETTER = [
  // Ordinary columns of AC-4, with their marks or without: a file, a body of the state, the developer, a new town.
  ...["HSĐT", "TSĐT", "CSĐT", "CĐTCHỦ", "KĐTCHỦ", "CĐTCN", "KĐTCN"],
  ...["HSDT", "TSDT", "CSDT", "CDTCHU", "KDTCHU", "CDTCN", "KDTCN"],
];
/** Syllables spelling allows and no sheet writes, which an ordinary «Số», «Tên» or «DT» would lose. */
const NOT_WORDS = [
  ..."chua chui chum chun chuy chuyu chuya chuynh chuyết chuyệt chủa chủi chủm chủn chủy chũi chũm chũn chũy".split(
    " ",
  ),
  ..."cang canh căng nhai nham nhang nhanh nhao nhau nhay nhài nhàm nhàn nhàng nhành nhào nhàu nhày"
    .split(" ")
    .map((s) => `Chủ ${s}`),
  // «HSĐT chủ» with nothing after it: «H» and the owner's phone.
  "chu",
  "chủ",
  // The owner by another word, held on its own.
  "Chủ nhân",
];
/** The ordinary words a phrase can run into letter for letter, each up to its end: what gets through holds one. */
const RUNS_INTO = [
  /(?<!\p{L})(?:[htc]s[đd]t|sdtxd)(?!\p{L})/iu, // hồ sơ điện tử, tổng số, cảnh sát điều tra; «S DTXD», an area
  /(?<!\p{L})(?:[ck]|[ht]s)[đd]t ?(?:ch[uủ]|cn)/iu, // chủ đầu tư, khu đô thị
  /(?:đt|ten|tên|số|so) ?chủng|(?:dt|ten|so) ?chung/iu,
  /(?<!\p{L})(?:ho|mo|in|mat|man|pas|car|office)tel(?!\p{L})/iu,
  /(?<!\p{L})usdt(?!\p{L})/iu, // a currency
];
/** How many ways the ordinary headers have to drop their spaces, counted once and written here. */
const GLUED_ORDINARY = 25_000;
// Glued in capitals, «NHÀT» is the start of another word; the number after it says that it is a month.
const PRICE_WITH_MONTH = "Giá bán kỳ vọng của chủ nhà T12/2026".toUpperCase();
const REVIEWED = [...WRITTEN.phienSoat, ...WRITTEN.la, ...WRITTEN.phanBien];

describe("E1 · an owner header with its spaces dropped", () => {
  it("E1 · every way to drop the spaces of 54 headers is held, a month behind «NHÀ» included", () => {
    expect([OWNER_HEADERS.length, GLUED.length]).toEqual([54, 3392]);
    expect(missedBy(isOwnerHeader, GLUED)).toEqual([]);
    const inCapitals = spaceDrops(PRICE_WITH_MONTH);
    expect(inCapitals.filter((h) => h.includes("NHÀT12"))).toHaveLength(64);
    expect(missedBy(isOwnerHeader, inCapitals)).toEqual([]);
  });

  it("E1 · each phrase glued to 177 words, before it and after it, typed five ways, is held", () => {
    expect([WRITTEN.cumChuNha.length, WRITTEN.chuDungCanh.length]).toEqual([16, 177]);
    const glued = gluedToWords(WRITTEN.cumChuNha, oldRule);
    expect(glued.length).toBeGreaterThan(20_000);
    // Typed so, the office's «Tel» and «họ» + «tel» are letter for letter «Officetel» and «Hotel», kinds of property.
    expect(missedBy(isOwnerHeader, glued)).toEqual(["OFFICETEL", "officetel", "HOTEL"]);
    expect(isOwnerHeader("OfficeTel")).toBe(true);
    // Without marks «chủ ông» is letter for letter «chuong»: the owner's, unless an ordinary word follows it.
    for (const h of ["Ten chuong", "Tenchuong", "SDT chuong", "DT chuong", "So chuong A"])
      expect([h, isOwnerHeader(h)]).toEqual([h, true]);
    // Red: a rule that knows only Vietnamese syllables opening with a consonant missed these (round 1).
    for (const h of [
      "SĐTanh/chị",
      "SĐTKH",
      "Tên chủông",
      "Chủ nhàở",
      "EmailSĐT",
      "Telkhách",
      "XYZTel",
    ])
      expect([h, isOwnerHeader(h), oldRule(h)]).toEqual([h, true, false]);
  });

  it("E1 · a phrase glued to a word on each side is held", () => {
    const words = ["anh", "ông", "khách", "người", "sale", "Email", "Facebook", "Website", "nghề"];
    const glued = WRITTEN.cumChuNha.flatMap((phrase) =>
      words.flatMap((a) => words.map((b) => a + phrase + b)),
    );
    expect(glued).toHaveLength(1296);
    expect(missedBy(isOwnerHeader, [...glued, ...glued.map((h) => h.toUpperCase())])).toEqual([]);
  });

  const besideNames = inParts(TYPINGS.length, (k) => {
    const as = TYPINGS[k]!;
    const glued = new Set(
      [...OWNER_HEADERS, ...WRITTEN.cumChuNha].flatMap((h) =>
        WRITTEN.tenPhongToa
          .flatMap((x) => [as(`${h} ${x}`), as(`${x} ${h}`)])
          .filter(oldRule)
          .flatMap(oneSpaceOrAll),
      ),
    );
    return { glued, missed: missedBy(isOwnerHeader, [...glued]) };
  });
  // What still gets through is this list and nothing else: each is letter for letter another word.
  const lastWords = (missed: readonly string[]) =>
    missed
      .map((h) => h.replaceAll(" ", "").toUpperCase())
      .map((h) => h.replace(/^.*(?=LIENHEM$|LIENLACH$|GHICHUNHAN$|CHUNHAT$)/, ""));
  it.each(besideNames.each)(
    "E1 · the headers and phrases with a name, a room, a month or a building beside them, way %i of %i",
    (_n, _of, k) => {
      const missed = lastWords(besideNames.part(k).missed);
      expect(missed.filter((h) => !LETTER_FOR_LETTER.includes(h))).toEqual([]);
    },
  );
  it("E1 · the 54 headers and 16 phrases with a name, a room, a month or a building beside them are held glued", () => {
    expect(WRITTEN.tenPhongToa).toHaveLength(104);
    const parts = besideNames.all();
    expect(new Set(parts.flatMap((part) => [...part.glued])).size).toBeGreaterThan(100_000);
    expect(new Set(lastWords(parts.flatMap((part) => part.missed)))).toEqual(
      new Set(LETTER_FOR_LETTER),
    );
    for (const h of [
      "CHU NHAP1203",
      "CHU NHAP.1203",
      "LIEN HEM2",
      "ĐT CNC3",
      "Số ĐTM2",
      "TEN CHUAN",
      "SO CHUA THANH",
    ])
      expect([h, isOwnerHeader(h)]).toEqual([h, true]);
    // A name of the owner's beside an ordinary word is no ordinary word; found by the reader before round 2.
    for (const h of WRITTEN.soatTruocVong2) expect([h, isOwnerHeader(h)]).toEqual([h, true]);
    for (const h of ["Chủ nhân", "Chủnhân", "CHU NHAN"])
      expect([h, isOwnerHeader(h)]).toEqual([h, true]);
  });

  const randomOwner = inParts(TYPINGS.length, (k) =>
    missedBy(isOwnerHeader, NEAR_OWNER.part(0).part(k)),
  );
  it.each(randomOwner.each)(
    "E1 · glued to letters drawn at random, way of typing %i of %i",
    (_n, _of, k) => {
      const missed = randomOwner.part(k);
      expect(missed.filter((h) => !RUNS_INTO.some((word) => word.test(h)))).toEqual([]);
    },
  );
  it("E1 · glued to letters drawn at random, only what runs into an ordinary word gets through", () => {
    const glued = new Set(NEAR_OWNER.part(0).all().flat());
    expect(glued.size).toBeGreaterThan(160_000);
    const missed = new Set(randomOwner.all().flat());
    // The number itself, so a rule that lets more through under the same words is seen.
    expect([glued.size, missed.size]).toEqual([167_597, 114]);
  });

  const SYLLABLE_PARTS = 8;
  /** The phrases of one part before and after every syllable, the space between them and their own dropped. */
  const gluedToSyllables = (phrases: readonly string[], syllables: readonly string[]) =>
    phrases.flatMap((phrase) => {
      const whole = phrase.replaceAll(" ", "");
      return syllables.flatMap((s) => [whole + s, s + whole]);
    });
  it("E1 · each phrase is held apart from a syllable, so each may be asked for glued to one", () => {
    expect(SYLLABLES).toHaveLength(20_388);
    expect(new Set(SYLLABLES.filter((s) => s.includes(" ")))).toEqual(new Set());
    const [first, last] = [SYLLABLES[0]!, SYLLABLES.at(-1)!];
    const apart = WRITTEN.cumChuNha.flatMap((p) => [`${p} ${first}`, `${last} ${p}`]);
    expect(missedBy(oldRule, apart)).toEqual([]);
  });
  it.each(inParts(SYLLABLE_PARTS, () => []).each)(
    "E1 · phrases glued to every syllable of Vietnamese, before it and after it, are held, part %i of %i",
    (_n, _of, k) => {
      const phrases = slicePart(WRITTEN.cumChuNha, k, SYLLABLE_PARTS);
      expect(phrases).toHaveLength(2);
      expect(missedBy(isOwnerHeader, gluedToSyllables(phrases, SYLLABLES))).toEqual([]);
    },
  );
  it("E1 · each phrase glued to every syllable in capitals without marks is held, but for six words", () => {
    const capitals = (all: readonly string[]) => [
      ...new Set(all.map((s) => plainLetters(s).toUpperCase())),
    ];
    const glued = gluedToSyllables(capitals(WRITTEN.cumChuNha), capitals(SYLLABLES));
    expect(new Set(missedBy(isOwnerHeader, [...new Set(glued)]))).toEqual(
      new Set(["HOTEL", "MOTEL", "INTEL", "MANTEL", "MATTEL", "USDT"]),
    );
  });

  it("E1 · the 91 spellings of the reader's set are held, words cut short with a stop or a slash among them", () => {
    expect(READER.phaiBo).toHaveLength(91);
    const letters = (h: string) => fold(h).replace(/[^a-z0-9]/g, "");
    for (const { tieuDe, goc } of READER.phaiBo) {
      expect([goc, oldRule(goc), letters(goc)]).toEqual([goc, true, letters(tieuDe)]);
      expect([tieuDe, isOwnerHeader(tieuDe)]).toEqual([tieuDe, true]);
    }
  });

  const bareSyllables = inParts(1, () => [...new Set(SYLLABLES.map((s) => plainLetters(s)))]);
  // What can stand right after «chu»: any letter alone, and the words a person is called by.
  const next = [
    ..."abcdefghiklmnopqrstuvxy",
    ..."ong ba anh chi em co chu bac cau di an yen".split(" "),
  ];
  const sweep = (before: string, listed: readonly string[], heads: readonly string[]) => {
    const beyond = new Set(
      listed.filter((l) => l.split(" ").length - before.split(" ").length === 2),
    );
    const middles = [...new Set([...beyond].map((l) => l.split(" ").slice(0, -1).join(" ")))];
    const tried = [
      ...heads.flatMap((h) => bareSyllables.part(0).map((s) => `${before}${h} ${s}`)),
      ...middles.flatMap((m) => bareSyllables.part(0).map((s) => `${m} ${s}`)),
    ];
    return tried;
  };
  const through = (first: string, tried: readonly string[]) =>
    new Set(
      missedBy(
        isOwnerHeader,
        tried.map((x) => first + x),
      ).map((h) => h.slice(first.length)),
    );
  // «chung …» is no phrase of the list: «Tên chung cư», «Số chung» are read as one word whatever follows.
  it.each(["Ten ", "So ", "DT "])(
    "E1 · typed without marks, only the phrases of the closed list get through after «%s», and every one of them",
    (first) => {
      const after = sweep(
        "chu",
        WRITTEN.cumQuenSauTen,
        next.filter((h) => h !== "ng"),
      );
      expect(through(first, after)).toEqual(new Set(WRITTEN.cumQuenSauTen));
    },
  );
  it("E1 · typed without marks, only the phrases of the closed list get through after «Ghi chu nha», and every one", () => {
    const noted = through("Ghi ", sweep("chu nha", WRITTEN.cumQuenChuNha, next));
    expect(noted).toEqual(new Set(WRITTEN.cumQuenChuNha));
  });

  it("E1 · the 19, 12 and 11 spellings found by review are held", () => {
    expect(REVIEWED).toHaveLength(42);
    expect(missedBy(isOwnerHeader, REVIEWED)).toEqual([]);
  });

  it("E1 · such a column is dropped by itself, whether its cells are names or numbers", () => {
    // Target, mark and reason together: a column that waits for an answer has the same reason and is not dropped.
    const held = [...new Set([...REVIEWED, ...GLUED])];
    const same = JSON.stringify(DROPPED);
    const wrong = held.filter((h) =>
      [NAMES, PHONES].some((cells) => JSON.stringify(placed(h, cells)) !== same),
    );
    expect(wrong).toEqual([]);
    expect(placed("Ngân hàng", NAMES)).not.toEqual(DROPPED);
  });

  /** The header with each letter in turn in the other case, over three typings; every way there is up to nine letters. */
  function casings(header: string): string[] {
    const letters = [...header];
    const at = letters.flatMap((c, i) => (/\p{L}/u.test(c) ? [i] : []));
    const swap = (c: string) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
    if (at.length > 9)
      return [header, header.toLowerCase(), header.toUpperCase()].flatMap((typed) =>
        at.map((i) => [...typed].map((c, k) => (k === i ? swap(c) : c)).join("")),
      );
    return Array.from({ length: 2 ** at.length }, (_, mask) =>
      letters
        .map((c, i) =>
          (mask >> at.indexOf(i)) & 1 && at.includes(i) ? c.toUpperCase() : c.toLowerCase(),
        )
        .join(""),
    );
  }

  it("E1 · an owner header typed in any mix of capitals is held", () => {
    const beside = ["chủ", "khách", "KH", "1", "số", "so", "của chủ"].flatMap((word) =>
      [...OLD_PHRASES, ...WRITTEN.cumChuNha].flatMap((p) =>
        [`${p} ${word}`, `${word} ${p}`].flatMap((h) => [h, h.replaceAll(" ", "")]),
      ),
    );
    const persons = [
      "Hotel khách",
      "Khách hàng Hotel",
      "Stella chính chủ",
      "Hotel tenant",
      "USDT owner",
    ];
    const held = [
      ...OWNER_HEADERS.flatMap(oneSpaceOrAll),
      ...WRITTEN.phienSoat,
      ...WRITTEN.la,
      ...beside,
      ...persons,
    ].filter((h) => [h, h.toLowerCase(), h.toUpperCase()].every(isOwnerHeader));
    const typed = [...new Set(held.flatMap(casings))];
    expect(typed.length).toBeGreaterThan(50_000);
    expect(missedBy(isOwnerHeader, typed)).toEqual([]);
    const FOUND =
      "TeL1|TElchủ|tELchủ|SốTeL|SoTeL|TeLKH|TeLanh|SốTeLanh|cHủ nhà|SđT|ĐiệnThoạI|kHách Hotel|Hotel ngườIbán|đạIdiện Hotel|Ten cHuong Long|T.TsĐt";
    expect(missedBy(isOwnerHeader, FOUND.split("|"))).toEqual([]);
  });

  it("E1 · red: the rule of before holds 3 of the 19, and a search of long phrases misses «Sốđiện thoại»", () => {
    expect(heldBy(oldRule, WRITTEN.phienSoat)).toHaveLength(3);
    expect(heldBy(oldRule, [...WRITTEN.la, ...WRITTEN.phanBien])).toEqual([]);
    expect(missedBy(longPhrasesRule, WRITTEN.phanBien)).toContain("Sốđiện thoại");
  });
});

describe("E2 · an owner header with a character nobody sees", () => {
  const hidden = WRITTEN.kyTuVoHinh.map((code) => {
    const sign = String.fromCodePoint(code);
    const headers = WRITTEN.cumVoHinh.flatMap((h) =>
      Array.from({ length: h.length + 1 }, (_, i) => h.slice(0, i) + sign + h.slice(i)),
    );
    return { code, headers };
  });

  it("E2 · 17 characters at every place of 14 phrases: none gets through", () => {
    expect([hidden.length, hidden.flatMap((c) => c.headers).length]).toEqual([17, 1700]);
    for (const { code, headers } of hidden)
      expect([code.toString(16), missedBy(isOwnerHeader, headers)]).toEqual([
        code.toString(16),
        [],
      ]);
  });

  it("E2 · the codes Excel writes for a character, and full-width letters, are read as typed", () => {
    expect(missedBy(isOwnerHeader, WRITTEN.maVaToanKho)).toEqual([]);
  });

  it("E2 · red: the rule of before misses 15 of the characters; folding already drops the other two", () => {
    const missed = hidden.map((c) => [c.code, missedBy(oldRule, c.headers).length] as const);
    expect(missed.filter(([, n]) => n === 0).map(([code]) => code)).toEqual([0x34f, 0xfe0f]);
    expect(missed.filter(([, n]) => n === 50)).toHaveLength(15);
  });
});

describe("E3 · nothing held before is let go", () => {
  const SIGNS = [" ", "-", "/", ".", "_", ":", " (", "\n"];
  const around = OLD_PHRASES.flatMap((p) =>
    SIGNS.flatMap((s) => [`${p}${s}abc`, `abc${s}${p}${s}xyz`, `abc${s}${p}`]),
  );
  const lost = (rule: Rule) => [...HEADERS, ...around].filter((h) => oldRule(h) && !rule(h));

  it("E3 · every header the rule of before holds is held, the eight price headers among them", () => {
    expect(heldBy(oldRule, HEADERS)).toHaveLength(38);
    expect(missedBy(oldRule, around)).toEqual([]);
    expect(lost(isOwnerHeader)).toEqual([]);
    const prices = HEADERS.filter((h) => /^(?:gia|tong tien) .*chu nha/.test(fold(h)));
    expect(prices).toHaveLength(8);
    expect(missedBy(isOwnerHeader, prices)).toEqual([]);
  });

  it("E3 · a phrase of before with any mark on any vowel, in any capitals, is held as it was", () => {
    const MARKS = ["\u0300", "\u0301", "\u0303", "\u0309", "\u0323", "\u0302", "\u0306", "\u031b"];
    const marked = OLD_PHRASES.flatMap((p) =>
      [...p].flatMap((c, i) =>
        /[aeiou]/.test(c)
          ? MARKS.map((m) => (p.slice(0, i + 1) + m + p.slice(i + 1)).normalize("NFC"))
          : [],
      ),
    );
    const typed = marked.flatMap((p) =>
      [p, `${p} chủ`, `Số ${p}`, `${p} 1`].flatMap((h) => [
        h,
        h.toUpperCase(),
        h.charAt(0).toUpperCase() + h.slice(1),
        h.slice(0, -1) + h.slice(-1).toUpperCase(),
        [...h].map((c, i) => (i % 2 ? c.toUpperCase() : c)).join(""),
      ]),
    );
    expect(typed).toContain("Tél chủ");
    expect(typed).toContain("Số tél");
    expect(missedBy(oldRule, typed)).toEqual([]);
    expect(missedBy(isOwnerHeader, typed)).toEqual([]);
  });

  it("E3 · a header of two levels held before is held, a price or a unit code under the owner's heading among them", () => {
    // Read on its own the new rule lets every column of the closed list in, whatever stands over it.
    const under = ["Mã căn", "Giá bán", "Diện tích"].flatMap((c) =>
      [...HEADERS, ...OLD_PHRASES].map((h) => `${h} · ${c}`),
    );
    const before = heldBy(oldRule, under);
    expect(before).toHaveLength(3 * (heldBy(oldRule, HEADERS).length + OLD_PHRASES.length));
    expect(missedBy(isOwnerHeader, before), "cột dưới tiêu đề chủ nhà nay lọt vào").toEqual([]);
  });

  it("E3 · red: a rule blind to one phrase names the headers it lets go", () => {
    const blind = lost((h) => isOwnerHeader(h.replace(/zalo/giu, "")));
    expect(blind).toContain("abc-zalo");
    expect(blind.every((h) => /zalo/iu.test(h))).toBe(true);
  });
});

describe("E4 · an ordinary header is not taken for the owner's", () => {
  const letters = (header: string) => fold(header).replace(/[^a-z]/g, "");
  /** The quickest of three runs, so a pause of the machine is not read as the rule's time. */
  const quickest = (run: () => void) =>
    Math.min(
      ...[1, 2, 3].map(() => {
        const start = performance.now();
        run();
        return performance.now() - start;
      }),
    );
  const long = (unit: string, tail: string, length: number) =>
    unit.repeat(Math.ceil(length / unit.length)).slice(0, length - tail.length) + tail;

  it("E4 · 84 headers with a tower or a number, typed and glued: none is held but «S DT» run into «SDT»", () => {
    expect(PLAIN.toaHaySo).toHaveLength(84);
    expect(heldBy(isOwnerHeader, PLAIN.toaHaySo)).toEqual([]);
    const glued = PLAIN.toaHaySo.flatMap((h) => spaceDrops(h));
    expect(glued).toContain("Giá thực tếL1");
    // Without its space «S DT» (an area) is letter for letter the unaccented «SĐT»: no rule on the header can tell.
    expect(heldBy(isOwnerHeader, glued)).toEqual(glued.filter((h) => /SDT/.test(h)));
    expect(PLAIN.toaHaySo.filter((h) => /S DT/.test(h))).toHaveLength(4);
  });

  it("E4 · 1,317 headers and 151 ordinary ones, typed and glued: what is held more is written here", () => {
    expect([HEADERS.length, PLAIN.thuong.length]).toEqual([1317, 151]);
    const typed = [...HEADERS, ...PLAIN.ganGiong, ...PLAIN.thuong];
    const heldMore = heldBy(isOwnerHeader, typed).filter((h) => !oldRule(h));
    const glued = missedBy(isOwnerHeader, typed).flatMap((h) => spaceDrops(h));
    expect([...new Set([...heldMore, ...heldBy(isOwnerHeader, glued)])].sort()).toEqual(
      ["Automobile", "ContactPhones", "SDT", "SDT sàn", "SDTsàn", "Tên 1", "Tên 2"].sort(),
    );
    // Every space of the longest header too: a cap on the spaces tried would leave its end untested.
    expect(glued).toHaveLength(GLUED_ORDINARY);
    const alley = PLAIN.thuong.filter((h) => /liền hẻm/iu.test(h));
    expect(alley).toHaveLength(4);
    expect(heldBy(isOwnerHeader, alley)).toEqual([]);
  });

  it("E4 · an ordinary word that holds the letters of a phrase by chance is not taken for it", () => {
    expect(WRITTEN.tuThuong).toHaveLength(191);
    expect(heldBy(isOwnerHeader, WRITTEN.tuThuong)).toEqual([]);
  });

  it("E4 · a word or a project whose letters hold «tel», «sdt» or «phone» is left alone, its neighbours held", () => {
    expect([WRITTEN.chuaCum.length, WRITTEN.canhChuaCum.length]).toEqual([107, 125]);
    expect(heldBy(oldRule, WRITTEN.chuaCum)).toEqual([]);
    // The red direction: the rule graded in round two held nearly all of them.
    expect(heldBy(roundTwoRule, WRITTEN.chuaCum)).toHaveLength(92);
    expect(heldBy(isOwnerHeader, WRITTEN.chuaCum)).toEqual([]);
    // The same words beside a phone, run into one, or typed so that the phone shows.
    expect(missedBy(isOwnerHeader, WRITTEN.canhChuaCum)).toEqual([]);
    // What the import loses when it is wrong: the price of a file whose merged heading names the project.
    for (const h of ["Stella Mega City · Giá bán", "Giá USDT"])
      expect([h, placed(h, ["3,2 tỷ", "4 tỷ", "5 tỷ"]).why]).not.toEqual([h, "owner-column"]);
  });

  it("E4 · each word of the written list goes in on its own, typed three ways, and never beside a word for a person", () => {
    const words = [...ORDINARY.tel, ...ORDINARY.phone];
    expect([ORDINARY.tel.length, ORDINARY.phone.length]).toEqual([195, 29]);
    const typed = words.flatMap((w) => [w, w.toUpperCase(), w[0]!.toUpperCase() + w.slice(1)]);
    const ways = [...typed, ...ORDINARY.rieng].flatMap((w) => [w, `Giá ${w}`, `${w} · Giá bán`]);
    expect(heldBy(isOwnerHeader, ways)).toEqual([]);
    // A phrase that names nobody beside it changes nothing; a name of the same letters does.
    const nobody = [
      "chủ đầu tư",
      "chủ quyền",
      "chủ trì",
      "chủ động",
      "chủ đề",
      "chu kỳ",
      "chu vi",
      "khách sạn",
    ];
    const withNobody = [...typed, ...ORDINARY.rieng].flatMap((w) =>
      nobody.flatMap((n) => [
        `${w} ${n}`,
        `${w} · ${n[0]!.toUpperCase()}${n.slice(1)}`,
        `${w} ${n.toUpperCase()}`,
      ]),
    );
    expect(heldBy(isOwnerHeader, withNobody)).toEqual([]);
    const people = [
      "chủ",
      "Chủ",
      "CHỦ",
      "chu",
      "khách",
      "KHACH",
      "owner",
      "Tenant",
      "anh",
      "chị",
      "seller",
      "người bán",
      "BÊN BÁN",
      "bên A",
    ];
    const telWords = [...typed, ...ORDINARY.rieng];
    const beside = telWords.flatMap((w) =>
      people.flatMap((p) =>
        [" ", ": ", "/", ...(/tels?$/i.test(w) ? [" · "] : [])].flatMap((by) => [
          w + by + p,
          p + by + w,
        ]),
      ),
    );
    // A name that starts like «chủ trì», «chủ quyền» or «khách sạn» is a name.
    const called = [
      "Trung",
      "Triều",
      "Triết",
      "Trí",
      "Sanh",
      "San",
      "Quyên",
      "Quyền",
      "Đông",
      "Động",
      "Vinh",
      "Kỳ",
    ];
    const files = ["HSĐT", "TSĐT", "CSĐT"];
    beside.push(
      ...[...telWords, ...files].flatMap((w) =>
        called.flatMap((n) => [`${w} chủ ${n}`, `${w} chu ${n}`]),
      ),
      ...telWords.flatMap((w) => called.flatMap((n) => [`${w} khách ${n}`, `${w} owner ${n}`])),
      ...[...telWords, ...files].flatMap((w) => [
        `${w} CHỦ TRUNG`,
        `${w} chủ triều`,
        `${w} CHU QUYÊN`,
        `${w} CHU VINH`,
        `${w} chu trinh`,
      ]),
      ...telWords.map((w) => `${w} khach sanh`),
    );
    // The owner may stand further off, and a guest may be said in two words.
    beside.push(
      ...telWords.flatMap((w) => [
        `${w} chính chủ`,
        `chủ mới ${w}`,
        `${w} GIA CHỦ`,
        `Chủ hộ: căn ${w}`,
        `khách mua ${w}`,
        `KHÁCH HÀNG ${w}`,
        `${w} · Căn của chủ`,
      ]),
    );
    expect(beside.length).toBeGreaterThan(20_000);
    expect(missedBy(isOwnerHeader, beside)).toEqual([]);
    expect(isOwnerHeader("Stella · Khách thuê")).toBe(false);
    for (const h of ["Stella · Chủ", "Chủ · Stella", "Stella · Owner", "Hotel · Khách"])
      expect([h, isOwnerHeader(h)]).toEqual([h, true]);
  });

  it("E4 · a project's name over a column opens nothing, and a column about guests stays as it is alone", () => {
    const columns = [
      ...HEADERS,
      ...PLAIN.thuong,
      ...PLAIN.toaHaySo,
      ...WRITTEN.chuaCum,
      ...REVIEWED,
    ];
    const guests = [
      "Khách",
      "Khách thuê",
      "Khách xem",
      "Số khách",
      "Tên khách",
      "SĐT khách",
      "Ghi chú khách",
      "Khách hàng",
    ];
    const names = ["Stella", "STELLA", "Estella Heights", "Satellite", "Saigon Intela", "Artelia"];
    for (const name of names) {
      const under = (x: string) => isOwnerHeader(`${name} · ${x}`);
      expect(columns.filter((x) => isOwnerHeader(x) && !under(x))).toEqual([]);
      expect(guests.filter((x) => under(x) !== roundTwoRule(x))).toEqual([]);
      // What is held under a name only is a column with a word for the owner in it.
      const more = columns.filter((x) => under(x) && !isOwnerHeader(x));
      expect(more.filter((x) => !/chủ|(?<!\p{L})chu|owner/iu.test(x))).toEqual([]);
    }
    expect(isOwnerHeader("Stella · Chủ")).toBe(true);
  });

  const named = new RegExp(
    `(?<!\\p{L})(?:${[...ORDINARY.tel, ...ORDINARY.phone, "usdt"].join("|")})(?!\\p{L})`,
    "iu",
  );
  const CONTACTS = ["SĐT", "Tel", "tel", "TEL", "Phone", "Zalo", "chủ", "Chủ nhà", "khách"];
  const joinedTyped = (as: (s: string) => string) =>
    [...ORDINARY.tel, ...ORDINARY.phone, ...ORDINARY.rieng].flatMap((w) =>
      CONTACTS.flatMap((c) =>
        ["", " ", "-", " · "].flatMap((by) => [as(w + by + c), as(c + by + w)]),
      ),
    );
  // Asked of the rule of today first: what it holds was never opened, whatever the rule of round two said of it.
  const openedSince = inParts(2 * TYPINGS.length + 1, (k) => {
    const n = TYPINGS.length;
    const all =
      k < n
        ? NEAR_OWNER.part(0).part(k)
        : k < 2 * n
          ? joinedTyped(TYPINGS[k - n]!)
          : [
              ...gluedToWords(WRITTEN.cumChuNha, oldRule),
              ...GLUED,
              ...READER.phaiBo.map((h) => h.tieuDe),
              ...WRITTEN.canhChuaCum,
              ...WRITTEN.chuaCum,
            ];
    const opened = [...new Set(all)].filter((h) => !isOwnerHeader(h) && roundTwoRule(h));
    return { asked: all.length, opened };
  });
  const asTyped = new RegExp(`(?<!\\p{L})(?:${ORDINARY.rieng.join("|")})(?!\\p{L})`, "u"); // «Hometel», not «HOMETEL»
  const isNamed = (h: string) => named.test(h) || asTyped.test(h);
  it.each(openedSince.each)(
    "E4 · what the rule of round two dropped, part %i of %i, goes in only with a word of the list",
    (_n, _of, k) => expect(openedSince.part(k).opened.filter((h) => !isNamed(h))).toEqual([]),
  );
  it("E4 · what the rule of round two dropped goes in only with a word of the written list in it", () => {
    expect(openedSince.all().reduce((n, part) => n + part.asked, 0)).toBeGreaterThan(200_000);
    const opened = openedSince.all().flatMap((part) => part.opened);
    expect(opened.length).toBeGreaterThan(50); // the red direction: a rule that opens nothing would prove nothing
    expect(opened.filter((h) => !isNamed(h))).toEqual([]);
    // Beside a phone or a word for the owner nothing was opened, but for a project's heading over a column of its own.
    const phoneToo = opened.filter(
      (h) =>
        /chủ|khách|(?<!\p{L})(?:sđt|tel|phone|zalo)(?!\p{L})/iu.test(h) &&
        !/ · khách(?: thuê)?$/i.test(h),
    );
    expect(phoneToo).toEqual([]);
  });

  it("E4 · an ordinary column with a capital for each word, or an abbreviation before it, is left alone", () => {
    const COLUMNS =
      "GiaThucTeLo|ThucTeLauDai|KinhTeLon|QuocTeLo|YTeLienKe|TienTeLe|SiteLink|WebsiteLink|UpdateLại|ViewHotel|HotelView|MasteriHotel|ListPriceHometel|DTchuaVAT|DTchuyenNHUONG|ChuDauTu|ChủĐầuTư|KháchSạnHotel|HotelChuLai|SốTầng|iPhúc|mSàn";
    expect(heldBy(isOwnerHeader, COLUMNS.split("|"))).toEqual([]);
  });

  it("E4 · the 49 ordinary headers of the reader's set are left alone", () => {
    expect(READER.phaiGiu).toHaveLength(49);
    expect(
      heldBy(
        isOwnerHeader,
        READER.phaiGiu.map((h) => h.tieuDe),
      ),
    ).toEqual([]);
  });

  it("E4 · what reads both ways without its marks or its space is dropped, and written here", () => {
    expect(missedBy(isOwnerHeader, WRITTEN.boThem)).toEqual([]);
    expect(heldBy(oldRule, WRITTEN.boThem)).toEqual([]);
  });

  const STARTS = "Ghi chú,Chú,Chủ,Số,Tên,Hồ sơ,DT,Liền,Căn,HSĐT,TSĐT,CSĐT,CĐT,KĐT".split(",");
  const START_PARTS = 7;
  const takenBy = inParts(START_PARTS, (k) => {
    const typed = slicePart(STARTS, k, START_PARTS).flatMap((a) =>
      SYLLABLES.map((s) => `${a} ${s}`),
    );
    const taken = heldBy(isOwnerHeader, typed).filter((h) => !oldRule(h));
    return taken.map((h) => h.replace(/^(?:Số|Tên|Hồ sơ|DT|[HTC]SĐT) /, ""));
  });
  it.each(takenBy.each)(
    "E4 · ordinary words before every syllable of Vietnamese, part %i of %i",
    (_n, _of, k) => expect(takenBy.part(k).filter((left) => !NOT_WORDS.includes(left))).toEqual([]),
  );
  it("E4 · an ordinary word before every syllable of Vietnamese, with its marks, is left alone", () => {
    // Only a syllable that starts with «chu» or «chủ» as «chủ» does; none of them is a word of a sheet.
    expect(new Set(takenBy.all().flat())).toEqual(new Set(NOT_WORDS));
  });

  it("E4 · a glued header of 200 letters is read under 100 ms, 500 of them under 2 s, a full cell under 1 s", () => {
    const units = [
      ...[
        "an",
        "chunha",
        "tenchu",
        "lienhe",
        "sdt",
        "dt",
        "ngh",
        "a",
        "chun",
        "thongtincuanguoiban",
      ],
      ...["sochua", "telchu", "Ð", "\u00ad", "1", "chủ nhà ", "_x00AD_", "_x0", "cn", "nghieng"],
    ];
    const kinds = units.flatMap((u) =>
      ["", "x", "bxsđt", "n", "chunhan"].map((tail) => long(u, tail, 200)),
    );
    expect(kinds).toHaveLength(100);
    const slow = kinds.filter((h) => quickest(() => isOwnerHeader(h)) >= 100);
    expect(slow).toEqual([]);
    const columns = Array.from({ length: 500 }, (_, i) => kinds[i % kinds.length]!);
    expect(quickest(() => columns.forEach(isOwnerHeader))).toBeLessThan(2000);
    for (const unit of ["chunha", "sdtchu", "lienhe", "hotel", "xtel", "email"])
      expect(quickest(() => isOwnerHeader(long(unit, "x", 32_767)))).toBeLessThan(1000);
  });

  it("E4 · red: each draft that was dropped holds an ordinary header, or takes too long on 90 letters", () => {
    expect(spacesOutRule("Chủ nhận")).toBe(true);
    expect(digitsAsSpacesRule("Lô số 1 · DT")).toBe(true);
    expect([isOwnerHeader("Chủ nhận"), isOwnerHeader("Lô số 1 · DT")]).toEqual([false, false]);
    // One fixed word of 90 letters: longer ones run for minutes, and Vitest cannot stop a running expression.
    const word =
      letters("Thôngtincủangườibán" + "giánhàbánkèmnộithất".repeat(4)).slice(0, 89) + "x";
    NESTED_SPLIT.test("an"); // the first run of an expression is interpreted, some fifteen times slower
    const start = performance.now();
    NESTED_SPLIT.test(word);
    expect(performance.now() - start).toBeGreaterThan(100);
    expect(quickest(() => isOwnerHeader(word))).toBeLessThan(100);
  });
});

describe("E5 · a column under a merged heading that names the owner", () => {
  /** A sheet whose first row is `upper` merged over two columns, as headersAt reads it. */
  const under = (upper: string, lower: string) =>
    headersAt(
      {
        rows: [
          ["Mã căn", upper, ""],
          ["", lower, "Ghi chú"],
          ["A01-10-01", "[Tên]", ""],
        ],
        merges: [{ r0: 0, c0: 1, r1: 0, c1: 2 }],
      },
      1,
    )[1]!;
  const pairs = (uppers: readonly string[], lowers: readonly string[]) =>
    uppers.flatMap((u) => lowers.map((l) => under(u, l)));

  it("E5 · 15 headings of the owner over 12 columns: every column is dropped", () => {
    const headers = pairs(WRITTEN.tangTrenChu, WRITTEN.cotDuoiChu);
    expect([headers.length, headers[0]]).toEqual([180, "Chủ · Tên"]);
    expect(missedBy(isOwnerHeader, headers)).toEqual([]);
    expect(placed("Thông tin chủ · Họ tên", NAMES)).toEqual(DROPPED);
  });

  it("E5 · 28 ordinary headings, the developer's among them, change nothing", () => {
    for (const name of ["Chủ đầu tư", "Thông tin chủ đầu tư", "TT chủ đầu tư", "Ghi chú"])
      expect(PLAIN.tangTren).toContain(name);
    const headers = pairs(PLAIN.tangTren, PLAIN.cotDuoi);
    expect(headers).toHaveLength(196);
    expect(headers.filter((h) => isOwnerHeader(h) !== oldRule(h))).toEqual([]);
  });

  it("E5 · an area under «Chính chủ», the kind of source, keeps its place", () => {
    const area = under("Chính chủ", "DT");
    expect(area).toBe("Chính chủ · DT");
    expect(placed(area, ["75", "82,5", "60"]).target).not.toEqual({ skip: true });
    // The control, on the same column: under «Chủ» it is the owner's phone, and dropped.
    expect(placed(under("Chủ", "DT"), PHONES)).toEqual(DROPPED);
    // The known limit of the contract: a name or a phone there is not taken for the owner's.
    expect(["Tên", "ĐT", "Số"].filter((h) => isOwnerHeader(under("Chính chủ", h)))).toEqual([]);
  });

  it("E5 · red: the rule of before makes a field of it, and «chu» anywhere drops «Ghi chú · Tên»", () => {
    expect(oldRule("Thông tin chủ · Họ tên")).toBe(false);
    expect(chuAnywhereRule("Ghi chú · Tên")).toBe(true);
    expect(isOwnerHeader("Ghi chú · Tên")).toBe(false);
  });
});

describe("E9 · what Claude is asked about a column of a person", () => {
  const CELLS = ["mẫu một", "mẫu hai", "mẫu ba"];
  /** The question the import would send for these headers, each column holding the same three plain cells. */
  const asked = (headers: readonly string[]) => {
    const rows = CELLS.map((cell, i) => [`A01-1${i}-01`, ...headers.map(() => cell)]);
    return columnsToAsk(matchColumns(["Mã căn", ...headers], LAYER, NO_CHOICES, rows), rows);
  };

  it("E9 · no spelling of an owner header is in the question", () => {
    expect(asked(REVIEWED)).toEqual([]);
    expect(asked([...new Set(GLUED)])).toEqual([]);
    // The control: a column of anything else sends what the send rule makes of its cells.
    expect(asked(["Ngân hàng"]).map((c) => c.values)).toEqual([[TEXT_MARK]]);
  });

  it("E9 · a glued header of another person is asked by its name, with no value", () => {
    const got = WRITTEN.nguoiKhac.map((h) => asked([h]).map((c) => c.values));
    expect(got).toEqual(WRITTEN.nguoiKhac.map(() => [[]]));
  });

  it("E9 · a person's words with any run of blanks between them send no value beside an ordinary word", () => {
    const blanks = [" ", "  ", "\n", "\t", "_x000D_\n", "\u00a0 "];
    const people = ["Bên bán", "Bên mua", "Bên A", "Đại diện", "Bên cho thuê"];
    const sent = people.flatMap((p) =>
      blanks.flatMap((b) => [`Hotel ${p.replaceAll(" ", b)}`, `${p.replaceAll(" ", b)} Stella`]),
    );
    expect(sent.filter((h) => !isPersonHeader(h))).toEqual([]);
    expect(isPersonHeader("Hotel  Giá\nbán")).toBe(false);
  });

  it("E9 · a header that sent no value before still sends none, and one of the kit's own sends none more", () => {
    const all = [...HEADERS, ...PLAIN.thuong, ...REVIEWED];
    expect(all.filter((h) => oldPersonRule(h) && !isPersonHeader(h))).toEqual([]);
    expect(HEADERS.filter((h) => isPersonHeader(h) && !oldPersonRule(h))).toEqual(["LotEndUnit"]);
    // Glued every way, a header that sent no value still sends none; «Tenant» and «Tennis» are no name.
    const glued = all.filter(oldPersonRule).flatMap((h) => spaceDrops(h));
    expect(glued.length).toBeGreaterThan(2000);
    expect(missedBy(isPersonHeader, glued)).toEqual([]);
    expect(["Tenant occupied", "Sân tennis", "Content"].filter(isPersonHeader)).toEqual([]);
  });

  it("E9 · a word about a person, glued to 177 words before it or after it, sends no value", () => {
    const glued = gluedToWords(WRITTEN.cumNguoi, oldPersonRule);
    expect(glued.length).toBeGreaterThan(10_000);
    expect(missedBy(isPersonHeader, glued)).toEqual([]);
  });

  const randomPerson = inParts(TYPINGS.length, (k) =>
    missedBy(isPersonHeader, NEAR_PERSON.part(0).part(k)),
  );
  const ENGLISH = /exten[dst]|tenan[ct]|tennis|tender/i;
  it.each(randomPerson.each)(
    "E9 · glued to letters drawn at random, way of typing %i of %i",
    (_n, _of, k) => expect(randomPerson.part(k).filter((h) => !ENGLISH.test(h))).toEqual([]),
  );
  it("E9 · glued to letters drawn at random, only what holds an English word sends its values", () => {
    expect(new Set(NEAR_PERSON.part(0).all().flat()).size).toBeGreaterThan(150_000);
    const missed = new Set(randomPerson.all().flat());
    expect([...missed].filter((h) => !ENGLISH.test(h))).toEqual([]);
    expect(missed.size).toBeLessThan(10);
  });

  it("E9 · a word about a person with a character nobody sees, at any place of it, sends no value", () => {
    const hidden = WRITTEN.cumNguoi.flatMap((w) =>
      WRITTEN.kyTuVoHinh.flatMap((code) =>
        Array.from(
          { length: w.length + 1 },
          (_, i) => w.slice(0, i) + String.fromCodePoint(code) + w.slice(i),
        ),
      ),
    );
    expect(hidden.length).toBeGreaterThan(800);
    expect(missedBy(isPersonHeader, hidden)).toEqual([]);
    expect(asked(hidden).flatMap((c) => c.values)).toEqual([]);
  });

  it("E9 · red: under the rule of before, «Tênkhách» would send its values", () => {
    expect(oldPersonRule("Tênkhách")).toBe(false);
    expect(heldBy(oldPersonRule, WRITTEN.nguoiKhac)).not.toContain("Sốtàikhoản");
  });
});
