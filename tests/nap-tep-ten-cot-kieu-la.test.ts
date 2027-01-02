// A phone number, an account number or a mail address typed in an odd form in a column's name does not leave the machine (row
// nap-tep-ten-cot-kieu-la). What goes out is read from the real call, as the model would get it. Sample numbers only.
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { readTable } from "@/modules/imports";
import { redactText } from "@/modules/imports/redact";
import { headerToSend, valuesToSend } from "@/modules/imports/send-rule";

import { sentFor } from "./support/ask-call";

vi.mock("server-only", () => ({}));

const NUMBER = "0900000012";
const ch = (...codes: number[]) => String.fromCodePoint(...codes);
const each = (say: (d: number) => string) => [...NUMBER].map((d) => say(Number(d))).join("");
const from = (zero: number) => each((d) => ch(zero + d));
const split = (by: string) => ["0900", "000", "012"].join(by);

type Form = readonly [name: string, typed: string];
const DIGITS: Form[] = [
  ["plain", NUMBER],
  ...[
    0xff10, 0x1d7ce, 0x1d7d8, 0x1d7e2, 0x1d7ec, 0x1d7f6, 0x660, 0x6f0, 0x966, 0xe50, 0x17e0, 0xed0,
    0x1fbf0, 0x2080,
  ].map((zero): Form => [`digits from U+${zero.toString(16)}`, from(zero)]),
  ...[
    "⁰¹²³⁴⁵⁶⁷⁸⁹",
    "⓪①②③④⑤⑥⑦⑧⑨",
    "⓿❶❷❸❹❺❻❼❽❾",
    "🄌➊➋➌➍➎➏➐➑➒",
    "⓪⓵⓶⓷⓸⓹⓺⓻⓼⓽",
    "0⑴⑵⑶⑷⑸⑹⑺⑻⑼",
    "🄀⒈⒉⒊⒋⒌⒍⒎⒏⒐",
    "🄁🄂🄃🄄🄅🄆🄇🄈🄉🄊",
  ].map((row): Form => [`digits ${row}`, each((d) => [...row][d]!)]),
  ["keycaps", each((d) => `${d}\ufe0f\u20e3`)],
  ["Chinese digits", each((d) => [..."〇一二三四五六七八九"][d]!)],
  ["Chinese digits, plain 0", each((d) => [..."0一二三四五六七八九"][d]!)],
  ["Roman IX", "0Ⅸ00 000 0ⅠⅡ"],
];
const UNSEEN = [
  0x200b, 0x200c, 0x200d, 0x2060, 0xfeff, 0xad, 0x200e, 0x200f, 0x202e, 0x2066, 0x180e, 0x34f,
  0xfe0f, 0xe0020, 0x3164, 0xffa0, 0x115f, 0x1160, 0x17b4, 0x2800,
];
const SPACES = [0xa0, 0x2009, 0x200a, 0x2007, 0x202f, 0x3000, 9, 10, 0x1680];
const SIGNS = [
  0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212, 0xff0d, 0xfe63, 0xb7, 0x30fb, 0x2022,
  0x318d, 0x30fc, 0xff70, 0x3161, 0x4e00, 0x640, 0x2d7, 0x2c9, 0x2d1, 0x2bc, 0x1c0, 0x1f4de,
];
const GAPS: Form[] = [
  ...UNSEEN.flatMap((c): Form[] => [
    [`unseen U+${c.toString(16)}`, split(ch(c))],
    [`unseen U+${c.toString(16)} at every digit`, [...NUMBER].join(ch(c))],
  ]),
  ...SPACES.map((c): Form => [`space U+${c.toString(16)}`, split(ch(c))]),
  ...SIGNS.map((c): Form => [`sign U+${c.toString(16)}`, split(ch(c))]),
  ["x between", split("x")],
];
const LETTERS: Form[] = [
  ["Latin O", "O9OO OOO O12"],
  ["Latin o", "o9oo ooo o12"],
  ["Cyrillic O", "О9ОО ООО О12"],
  ["omicron", "ο9οο οοο ο12"],
  ["mathematical O", "𝐎9𝐎𝐎 𝐎𝐎𝐎 𝐎12"],
  ["one O", "0900 00O 012"],
  ["l for 1", "0900 000 0l2"],
  ["I for 1", "0900 000 0I2"],
  ["Ø", "Ø900000012"],
  ["in words", "không chín không không không không không không một hai"],
];
const PREFIXES: Form[] = ["＋84", "+𝟖𝟒 ", "﹢84", "⁺84"].map((p): Form => [
  `prefix ${p}`,
  `${p}900000012`,
]);
const AFTER_A_NAME: Form[] = [
  ..."chị Mẫu|chị 𝐌𝐚𝐮|chị ℕam|chị Μau|chị Мau|chị Ｍau|chị Ⓜau|CHỊ 𝐌𝐀𝐔|𝐜𝐡𝐢 𝐌𝐚𝐮|a. 𝐌𝐚𝐮".split("|"),
  "chị Mẫu".normalize("NFD"),
].map((name): Form => [`after ${name}`, `${name}${NUMBER}`]);
const MAILS: Form[] = [
  "mau@example.com",
  "mau＠example.com",
  "mau﹫example.com",
  "mau@example．com",
  "mau@example。com",
  "mau\u200b@\u200bexample.com",
  "mau @ example.com",
  "mau@example. com",
  "mau(at)example.com",
  "mau [at] example [dot] com",
  "𝐦𝐚𝐮@𝐞𝐱𝐚𝐦𝐩𝐥𝐞.𝐜𝐨𝐦",
  "mаu@exаmple.com",
  "mauⓐexample.com",
  "mau@example\u200b.\u200bcom",
].map((typed): Form => [`mail ${typed}`, typed]);
const FORMS = [...DIGITS, ...GAPS, ...LETTERS, ...PREFIXES, ...AFTER_A_NAME, ...MAILS];
const PLACES = [
  "",
  "S1 ",
  "S1, chị Mẫu",
  "S1, chị 𝐌𝐚𝐮 ",
  "S1 - ",
  "Ghi chú ",
  "Gọi ",
  "Giá ",
  "ĐT ",
];

/** The forms still sent, as the contract declares them, and the number of places of nine where each is. */
const DECLARED_OPEN = { "x between": 9, "in words": 9 };

/** Every way of breaking ten digits up into one to five groups. */
const GROUPINGS: number[][] = [];
for (let cuts = 0; cuts < 1 << 9; cuts += 1) {
  const at = Array.from({ length: 9 }, (_, i) => i + 1).filter((i) => (cuts >> (i - 1)) & 1);
  if (at.length < 5) GROUPINGS.push(at);
}
const inGroups = (digits: string, at: readonly number[]) =>
  [0, ...at].map((from, i) => digits.slice(from, at[i] ?? digits.length));

/** The letters of the contract that stand for 0 and for 1: Latin, Cyrillic, Greek, Armenian, and mathematical ones. */
const LIKE_0 = [..."0OoОоӦӧΟοΌόՕօ𝐎𝐨ℴＯ〇"];
const LIKE_1 = [..."1IilІіЇїӀӏΙιΊίլ𝐈𝐥ℐℓ𝚤Ｉ一"];
/** The words redact.ts takes for the name of an account, and the ways people place their marks. */
const ACCOUNT_LABELS = [
  ..."STK|stk|TK|Tài khoản|Tài khỏan|Taì khoản|TÀI KHOẢN|tai khoan|Tài khoản số|STK số|STK so|stk no|Acct no|Account|acc".split(
    "|",
  ),
  "Tài khoản".normalize("NFD"),
];
/** Letters that only stand for a sign, and may stand between that word and its number. */
const SIGN_LETTERS = [
  0x318d, 0x30fc, 0xff70, 0x3161, 0x640, 0x2d7, 0x2c9, 0x2d1, 0x2bc, 0x1c0,
].filter((c) => /\p{L}/u.test(ch(c)));
const BEHIND_A_LABEL = [
  ...[" ", ": ", ". ", " - ", " (", " – ", " = ", "  "],
  ...[...UNSEEN, ...SPACES, ...SIGN_LETTERS].map((c) => ch(c)),
];
const ODD_ACCOUNTS = [
  ...LIKE_0.slice(1).map((o) => `12${o}${o}34`),
  ...LIKE_0.slice(1).map((o) => `${o}12${o} 34`),
  ...LIKE_1.slice(1).map((i) => `${i}2003${i}`),
  ..."12ー00ー34|12ㅤ0034|一二三四五六|①②③④⑤⑥|⑫О⑭1|𝟏𝟐𝟎𝟎𝟑𝟒|12О034".split("|"),
];

const withoutMarks = (text: string) => text.replace(/\[(?:SĐT|STK|Tên|email)\]/g, " ");
const AS_A_FIGURE = /[\p{N}OoОоΟοØlI一二三四五六七八九]|\u{1D40E}/gu;
const figuresLeft = (text: string) => withoutMarks(text).match(AS_A_FIGURE)?.length ?? 0;
/** Whether a reader of `out` still has the number or the address. Told by this file alone, by no rule of the product. */
function isReadable(name: string, out: string): boolean {
  if (name === "in words") return out.includes("chín không không");
  if (!name.startsWith("mail")) return figuresLeft(out) >= 7;
  const text = withoutMarks(out).normalize("NFKC");
  return /m[aа]u/i.test(text) && /ex[aа]mple/i.test(text);
}

describe("E1 · a column name with an odd form", () => {
  it("E1 · the measure reads every form when nothing is masked", () => {
    expect(FORMS.length, "so-kieu: thiếu kiểu viết").toBe(140);
    expect(FORMS.filter(([name, typed]) => !isReadable(name, typed))).toEqual([]);
  });
  it("E1 · of 140 forms in nine places, only the declared ones leave in the call", async () => {
    const open: Record<string, number> = {};
    for (const [name, typed] of FORMS)
      for (const place of PLACES) {
        const { header } = await sentFor(["a", "b"], `${place}${typed}`);
        if (isReadable(name, header)) open[name] = (open[name] ?? 0) + 1;
      }
    expect(open, "kieu-la: còn đi nguyên").toEqual(DECLARED_OPEN);
  });
  it("E1 · odd letters, odd signs and any grouping together leave no number", () => {
    const signs = [" ", ".", "-", "", ...[...UNSEEN, ...SIGNS].map((c) => ch(c))];
    let tried = 0;
    for (const zero of ["0", "О", "о", "ο", "𝐎", "O", "〇"])
      for (const by of signs)
        for (const groups of GROUPINGS) {
          const typed = inGroups(NUMBER, groups).join(by).replace(/0/g, zero);
          tried += 1;
          const out = headerToSend(`Sđt ${typed}`);
          expect(figuresLeft(out), `kieu-tron: ${typed}: ${out}`).toBeLessThan(4);
        }
    expect(tried, "so-tron: thiếu cách trộn").toBe(86_016);
  });
  it("E1 · every letter for 0 with every letter for 1 leaves no phone", () => {
    let tried = 0;
    for (const zero of LIKE_0)
      for (const one of LIKE_1)
        for (const by of [" ", "", ".", "ー"])
          for (const groups of GROUPINGS.filter((_, i) => i % 8 === 0)) {
            const typed = inGroups(NUMBER, groups).join(by).replace(/0/g, zero).replace(/1/g, one);
            tried += 1;
            expect(headerToSend(`Sđt ${typed}`), `chu-giong-so: ${typed}`).toMatch(
              /^Sđt \[(?:SĐT|STK)\]$/,
            );
          }
    expect(tried, "so-tron: thiếu cách trộn").toBe(LIKE_0.length * LIKE_1.length * 4 * 32);
  });
  it("E1 · an account of six digits in an odd form leaves behind no word that names an account", () => {
    let tried = 0;
    for (const label of ACCOUNT_LABELS)
      for (const by of BEHIND_A_LABEL)
        for (const typed of ODD_ACCOUNTS) {
          const out = headerToSend(`${label}${by}${typed}`);
          tried += 1;
          expect(out.endsWith("[STK]"), `tai-khoan: ${label}${by}${typed}: ${out}`).toBe(true);
          expect(out.normalize("NFC").startsWith(label.normalize("NFC")), `mat-nhan: ${out}`).toBe(
            true,
          );
        }
    expect(tried, "so-tron: thiếu cách trộn").toBe(
      ACCOUNT_LABELS.length * BEHIND_A_LABEL.length * ODD_ACCOUNTS.length,
    );
  });
  it("E1 · an odd number is an account wherever the signed rule takes the plain one for one", () => {
    const words =
      "Lô|Mã|Số|xtk|Atk|STK VCB|Ngân hàng|Bank acc|khoản|STK|Số TK|Tài khoản|acct".split("|");
    let accounts = 0;
    for (const word of words)
      for (const by of [" ", ": ", "-", ". "])
        for (const digits of ["12003", "120034"])
          for (const zero of LIKE_0.slice(3)) {
            const signed = redactText(`${word}${by}${digits}`).includes("[STK]");
            const out = headerToSend(`${word}${by}${digits.replace(/0/g, zero)}`);
            if (signed) accounts += 1;
            expect(out.includes("[STK]"), `hai-cua: ${word}${by}${digits}: ${out}`).toBe(signed);
          }
    expect(accounts, "hai-cua: không có số nào là tài khoản").toBeGreaterThan(200);
  });
  it("E1 · what nobody sees behind an address does not let it out", () => {
    for (const next of ["\u200bxin", "\u3164Gọi"])
      expect(
        isReadable("mail", headerToSend(`mau @ example.com${next}`)),
        "dia-chi-khac: còn đi",
      ).toBe(false);
  });
  it("E1 · a plain account behind an odd sign does not leave", () => {
    for (const label of ACCOUNT_LABELS)
      for (const sign of [...UNSEEN, ...SIGN_LETTERS].map((c) => ch(c)))
        for (const by of [sign, ` ${sign} `, `: ${sign}`]) {
          const out = headerToSend(`${label}${by}120034`);
          expect(out.endsWith("[STK]"), `tai-khoan: ${label}${by}120034: ${out}`).toBe(true);
        }
  });
  it.each([
    "О9ОО ООО О12 О9ОО ООО О13",
    "О9ОО ООО О12 (2)",
    "О9ОО ООО О12 hoặc О9ОО ООО О13",
    "О24 3825 ОО12",
    "+84 9ОО ООО О12",
    "STK 1234ー56",
    "Tàiㅤkhoản 12ОО34",
    "Tàiㅤkhoản 120034",
    "STK 12 34 ОО\ufe0f",
    "STK 12 34 ОО\u0301",
    "STK soІ 20034",
    "stk noО 12034",
    `STK${" ".repeat(45)}12О034`,
    "STKㅤ120034 khách",
    "STKー12 00 34",
    "0900ￚ000ￚ012",
    "О9О￣ОООО￣О12",
    "Sđt 3825 ОО II",
    "3825ー00ーII",
    "0900ーOOOーOOOkhách",
    "STK 1234 ООkhách",
    "STKー12-00-34",
    "0900ㅣ000ㅣ012",
    "0900 ООО ОООー",
    "Sđt: о28І ооооІІー",
    "STK (12\u200b00\u200b34)",
    "MẫuО 9ОО ООО О12",
    "ĐT: 零23I2.8.零9一期",
    "Giá О899ОllОơi",
    "Tài khoản 1OОО 2ООО 3ООО",
    "STK 一二三四五六七八九",
    "〇九〇〇 〇〇〇 〇一二",
    "О9І2345678",
  ])("E1 · two numbers, longer numbers and accounts · «%s»", (typed) => {
    expect(figuresLeft(headerToSend(typed)), "so-khac: còn đọc được").toBeLessThan(4);
  });
  it.each([
    "ｍａｕ＠ｅｘａｍｐｌｅ．ｃｏｍ",
    "mau {at} example {dot} com {dot} vn",
    "MAU @ EXAMPLE.COM.VN",
    "mẫu.thử (at) example.com",
    "mau＠example.dev",
    "mau (at) example.co",
    "mau @ example .com",
    "mau(at)example(.)com",
    "mau @ exаmple.com",
    "mau @\u200bexample.com",
    "mau (at)\u200bexample.com",
    "mau@example [dot] dev",
    "mau @\u2800example.com",
    "mau @ example1\u200b2.com",
    "mau@example.  com",
    "mau @ gmail.сom",
    "mau﹫gmail｡io",
    "mau﹫example.dev",
    "mau(at)example.cоm",
    "mau@example·com",
    "mau @ gmail.cοm",
    "mau @ example.оrg",
    "mau <at> example <dot> com",
  ])("E1 · other addresses · «%s»", (typed) => {
    expect(headerToSend(`Email ${typed} chủ nhà`), "dia-chi-khac: còn đi").toBe(
      "Email [email] chủ nhà",
    );
  });
});

/** The rule before this row: the same module, with the odd forms left as typed. */
async function ruleBefore(): Promise<typeof headerToSend> {
  vi.resetModules();
  vi.doMock("@/modules/imports/odd-forms", () => ({
    plainForms: (text: string) => text,
    plainFigure: (figure: string) => figure,
    isSignLetter: () => false,
    GLUE: "\uE000",
  }));
  const before = (await import("@/modules/imports/send-rule")).headerToSend;
  vi.doUnmock("@/modules/imports/odd-forms");
  return before;
}

const FOLDERS = ["tests/fixtures/nhap-excel", "evals/nap-tep-ai"];
/** Names the signed rule sends as typed: dates, prices, signs, a letter O that is a letter. */
const PLAIN = [
  ..."Mã căn|Tầng 12|ОАО 12|Giá (tỷ)|DT 75,5 m2|Ngày 09/10/2026|2025-2026|View sông - hồ|Ghi chú / Note".split(
    "|",
  ),
  ..."Số 12 lô 3456789|Căn A·B|75\u200b5|Giá @ 2.5 tỷ|mail (at) cửa|www.example.com|3楼12室|12月1208 75平|2026年12月31日|2025ー2026|2026ー10ー09|二〇二六年|Ｇｉá ｂáｎ|Общая площадь 12".split(
    "|",
  ),
  // A word that names an account, and no number of six digits behind it: the letter that starts the next word is no figure.
  ..."STK 12345 oanh|TK 12345 in|STK 12345 loại|STK so 12345|stk no 12345|TK – 12/2025|Tài khoản (2025-2026)|Tài khoản 12ОО|Mai 12345 một|TK 2025 II|Tài khoản 2025 II|Số TK 2025 (II)|TK 12345 I|TKー12/2025|Tài khoản\u200b (2025-2026)|TK\u200b(125.000đ)|2025-2026 一期|第一 2025-2026|2025-2026 Общая|2026ㆍ10ㆍ09|TK II/2026|TK II 2026|Tài khoản II/2026|TK II (2026)|TK O1-1205|Tài khoản O1-1205|TK I1.1205|TK lo 1205|TK I.1, I.2, I.3|Studio三 / 2026|TK 12/2025 O|Kho 12/10/2026 oanh|Báo cáo – II/2026|Bàn giao – II/2026|Báo cáo – 2026 (II)|Báo cáo\u00a0II/2026|O1-1205 – lô góc|2025\u00a0-\u00a02026|Giá thuê 2025 -\u00a02026|２０２５　-　２０２６|Giá \ue000 x|12\ue00034|Kho: 2025-2026 II|Loại 12/10/2026|Hội 2025-2026 Общая|𝐆𝐢𝐚\u0301 𝐛𝐚\u0301𝐧|Giá 𝐛𝐚\u0301𝐧|x-[at]ㅤ·STK  (at) Ghi chú".split(
    "|",
  ),
];

describe("E2 · a column name with nothing to hide", () => {
  it("E2 · every column name of the sample files goes out as before", async () => {
    const before = await ruleBefore();
    const seen = new Set<string>();
    for (const folder of FOLDERS)
      for (const file of readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((f) =>
        /\.(csv|xlsx|tsv)$/.test(f),
      )) {
        const table = await readTable(
          new File([readFileSync(join(folder, file))], basename(file)),
          basename(file),
        );
        if (!("headers" in table)) continue; // a sample of a file nobody can read
        for (const header of table.headers) {
          seen.add(header);
          expect(headerToSend(header), `doi-chu: «${header}»`).toBe(before(header));
        }
      }
    expect(seen.size, "so-ten: đọc được quá ít tên cột").toBeGreaterThanOrEqual(650);
  });
  it("E2 · dates, prices, signs and other alphabets go out as before", async () => {
    const before = await ruleBefore();
    for (const header of PLAIN.flatMap((h) => [h, h.normalize("NFD")]))
      expect(headerToSend(header), `doi-chu: «${header}»`).toBe(before(header));
  });
});

const PIECES = [
  ..."Sđt |chị Mẫu|Anh Mẫu|Ghi chú|Giá |LH |STK |chủ nhà|tầng 12|m2|75,5|S1.01-0905|09/10/2026|2025-2026".split(
    "|",
  ),
  ..."0900|000|012|О9ОО|ООО|О12|ο9οο|٠٩|1.250.000.000|ー|ㅤ|·|ˉ|一|월|楼| |-|.| / |x".split("|"),
  ..."@|mau|example|．com|[at]|[dot]| (at) |com|vn|chữ dài cho quá sáu mươi ký tự |".split("|"),
];
/** The same sequence each run: mulberry32. */
function dice(seed: number): (sides: number) => number {
  let s = seed;
  return (sides) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * sides);
  };
}
/** Letters and figures as they are written: a letter turned into the figure it stands for counts as a new one. */
const shownIn = (text: string) => withoutMarks(text).match(/[\p{L}\p{N}]/gu) ?? [];
function isWithin(few: readonly string[], many: readonly string[]): boolean {
  let at = 0;
  return few.every((c) => (at = many.indexOf(c, at) + 1) > 0);
}

describe("E3 · nothing that was hidden is let through", () => {
  it("E3 · of 60,000 made-up names, each goes out as before or shows less", async () => {
    const before = await ruleBefore();
    const roll = dice(20270101);
    let changed = 0;
    for (let n = 0; n < 60_000; n += 1) {
      const name = Array.from({ length: 1 + roll(8) }, () => PIECES[roll(PIECES.length)]).join("");
      const [was, is] = [before(name), headerToSend(name)];
      if (is.trim() === "" && was.trim() !== "") expect.fail(`ten-rong: «${name}» đi là «${is}»`);
      if (was === is) continue;
      changed += 1;
      const [few, many] = [shownIn(is), shownIn(was)];
      if (is.length > 60 || few.length >= many.length || !isWithin(few, many))
        expect.fail(`noi-long: «${name}» đi là «${is}», trước là «${was}»`);
    }
    expect(changed, "so-cap: quá ít tên đổi").toBeGreaterThan(500);
  });
  it.each([
    "Trần Mẫu (at) example.com",
    "О9ОО ООО О12",
    "ー0900ー000ー012ー",
    "Lê О9ОО ООО О12",
    "mau @ example.com",
  ])("E3 · a name that is all masked still says there is a column · «%s»", (name) => {
    expect(headerToSend(name), "ten-rong: không còn dấu che").toMatch(
      /\[(?:SĐT|STK|Tên|email|chữ)\]/,
    );
  });
  it("E3 · a number that no mask hides is not made easier to read", () => {
    for (const [name, sent] of [
      ["Giá 1.250.000.000О12 gọi О9ОО ООО О12", "Giá [STK]О12 gọi [STK]"],
      ["Lô 一二三四五六 nhà О9ОО ООО О12", "Lô 一二三四五六 nhà [STK]"],
      ["Email mau＠example.com ｃhủ nhà", "Email [email] ｃhủ nhà"],
      ["Lô 123\u200b456 gọi О9ОО ООО О12", "Lô 123\u200b456 gọi [STK]"],
    ] as const)
      expect(headerToSend(name), "de-doc-hon: đổi chữ đã gõ").toBe(sent);
  });
  it("E3 · a mark that the cut breaks off takes no words with it", () => {
    const words = "Thông tin liên hệ của bộ phận kinh doanh khu đô thị mới Mẫu";
    for (let long = 48; long <= 60; long += 1)
      for (const odd of ["0900ー000ー012", "mau @ example.com"]) {
        const sent = headerToSend(`${words.slice(0, long)} ${odd}`);
        expect(sent, `cho-cat: mất phần chữ: ${long}`).toContain("Thông tin liên hệ của bộ phận");
        expect(sent.length, "cho-cat: dài quá 60").toBeLessThanOrEqual(60);
      }
  });
  it("E3 · a mark broken off behind long letters lets no piece of the address out", () => {
    for (let long = 20; long <= 30; long += 1) {
      const sent = headerToSend(`${"𝐚".repeat(long)} mau @ example.com xin`);
      expect(sent, `cho-cat: mẩu email đi theo: ${long}`).not.toContain("mau");
      expect(sent.length, "cho-cat: dài quá 60").toBeLessThanOrEqual(60);
    }
  });
  it("E3 · a bracket a person typed is no broken mark", () => {
    expect(headerToSend("Ｇｉá [T"), "cho-cat: mất chữ đã gõ").toBe("Ｇｉá [T");
    // A styled digit goes out plain, by the signed rule; that alone hides nothing.
    expect(headerToSend("Ｇｉá ① [T"), "cho-cat: mất chữ đã gõ").toBe("Ｇｉá 1 [T");
  });
  it("E3 · what stands behind the cut stays behind it", () => {
    const name = `Liên hệ 0900ー000ー012 ${"khu đô thị mẫu ".repeat(3)}cổng sau`;
    const cut = name.slice(0, 60).replace("0900ー000ー012", "[SĐT]");
    expect(headerToSend(name), "cho-cat: chữ sau chỗ cắt đi theo").toBe(cut);
  });
  it("E3 · no cell of a column sends a number in any of the 140 forms", () => {
    for (const [name, typed] of FORMS)
      for (const place of PLACES)
        for (const out of valuesToSend(0, [[`${place}${typed}`], ["12"], ["A12-05"]]))
          expect(isReadable(name, out), `o-trong-tep: ${name}: ${out}`).toBe(false);
  });
});

describe("E4 · what stays open, pinned as declared", () => {
  it.each([
    ["0900x000x012", "0900x000x012"],
    ["không chín không không", "không chín không không"],
    ["0900年000年012", "0900年000年012"],
    ["mau a còng example chấm com", "mau a còng example chấm com"],
    ["mau @ example.dev", "mau @ example.dev"],
    ["mau at example.com", "mau at example.com"],
    ["mau@example,com", "mau@example,com"],
    ["STK VCB 123456", "STK VCB 123456"],
    ["STK 12345", "STK 12345"],
    ["mau@example .dev", "mau@example .dev"],
    ["mau@example。dev", "mau@example。dev"],
    ["一 2025-2026", "[STK]"],
    ["Giá @ căn (.) hai", "[email]"],
    ["STK 壹贰叁肆伍陆柒捌玖", "STK 壹贰叁肆伍陆柒捌玖"],
    ["О 09/10/2026", "[STK]"],
    ["Tầng 一 120000", "Tầng [STK]"],
    ["mã S1.01ー0905", "mã S[STK]"],
    ["Giá @ Mau.com", "[email]"],
    ["Tin đăng (at) example.com", "Tin [email]"],
    // A unit code typed with the O of another alphabet reads as a number, as one typed with the Latin O does.
    ["ОО-ОО-ОО-1208", "[STK]"],
    ["OO-OO-OO-1208", "[STK]"],
    // Groups A to F of the contract: open by the owner's word, for the row after this one.
    ["STK (120034)", "STK (120034)"],
    ["STK – 120034", "STK – 120034"],
    ["STK = 120034", "STK = 120034"],
    ["STK/120034", "STK/120034"],
    ["S.T.K 120034", "S.T.K 120034"],
    ["Tài-khoản 120034", "Tài-khoản 120034"],
    ["Tài khoản là 120034", "Tài khoản là 120034"],
    ["Tài khoản ngân hàng 120034", "Tài khoản ngân hàng 120034"],
    ["STK 12OO-34", "STK 12OO-34"],
    ["STK 12𝐎𝐎34 – lô", "STK 12𝐎𝐎34 – lô"],
    ["mau @ gmail.comkhách", "mau @ gmail.comkhách"],
    ["mau @ gmail.com0900000012", "mau @ gmail.com[SĐT]"],
    ["mau@example.com/0900 ООО 012", "[email] ООО 012"],
    ["mau\u200b @ example.com\u200bxin", "mau\u200b @ example.com\u200bxin"],
    ["mau                      @ example.com", "mau                      @ example.com"],
    ["O.938.O.IOkhách", "O.938.O.IOkhách"],
    ["3825 – 𝐎𝐎 – 𝐈𝐈khách", "3825 – 𝐎𝐎 – 𝐈𝐈khách"],
    ["º9ºº ººº º12", "º9ºº ººº º12"],
    ["Ø9ØØ ØØØ Ø12", "Ø9ØØ ØØØ Ø12"],
    // Masked for nothing, as declared.
    ["Báo cáo II/2026 Общая", "Báo cá[STK]бщая"],
    ["Kho O1-1205 Общая", "Kh[STK]бщая"],
    ["TK 1205 O2", "TK [STK]"],
    ["TK – 12/\u200b2025", "TK – [STK]"],
  ])("E4 · «%s»", (header, out) => expect(headerToSend(header), "da-khai: đổi").toBe(out));
});

describe("E5 · the time a name takes", () => {
  it("E5 · a name as long as the rule reads takes no time", () => {
    const units =
      "О|О年|一|O|l|0О|О-|Оー|0·|a@|a@a.|a(at)|a.|a- |a [dot] |(at)|[at] |@ |1 | |ー".split("|");
    // The best of three: a busy machine makes one run slow, a slow rule makes all of them slow.
    const best = (name: string) =>
      Math.min(
        ...[1, 2, 3].map(() => {
          const start = performance.now();
          headerToSend(name);
          return performance.now() - start;
        }),
      );
    /** Names of one piece again and again, and names of many signs and then many short numbers. */
    const shapes = [
      ...units.flatMap((unit) =>
        ["", "a", "@"].map((end) => ({
          name: `${unit}…${end}`,
          ofLength: (n: number) => unit.repeat(n).slice(0, n - end.length) + end,
        })),
      ),
      ...["ㅤ|a1", "-|bО", " |хІ", "ー|STK 12ОО34 ", "\u200b|12ОО34a", "О |楼"].map((pair) => {
        const [signs, run] = pair.split("|") as [string, string];
        return {
          name: pair,
          ofLength: (n: number) => (signs.repeat(n).slice(0, n / 2) + run.repeat(n)).slice(0, n),
        };
      }),
    ];
    // One character again and again behind a sign «at», or in the middle of a name: read two ways, it would never end.
    for (const sign of [...UNSEEN, ...SPACES, ...SIGN_LETTERS, 0x115f, 0x1160].map((c) => ch(c)))
      for (const start of ["a@", "a (at) ", "Giá @ căn", "STK "])
        shapes.push({
          name: `${start}${sign.codePointAt(0)!.toString(16)}`,
          ofLength: (n) => `${start}${sign.repeat(n)}`.slice(0, n - 4) + "1bán",
        });
    for (const space of [" ", "\u3000", "\u00a0"])
      shapes.push({
        name: `a.…a[.]${space.codePointAt(0)!.toString(16)}`,
        ofLength: (n) => `${"a.".repeat(n / 6)}a@a[.]${space.repeat(n)}`.slice(0, n),
      });
    for (const { name, ofLength } of shapes) {
      const [half, whole] = [best(ofLength(500)), best(ofLength(1000))];
      // Twice the length may cost four times as much, not eight. Below 50 ms the clock says too little to compare.
      const grows = whole > 50 && whole > 6 * half;
      if (grows || whole > 1000)
        expect.fail(`cham: ${name}: ${half.toFixed(1)} ms, ${whole.toFixed(1)} ms`);
    }
  });
});
