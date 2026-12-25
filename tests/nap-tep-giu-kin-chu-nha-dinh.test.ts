// Measures of the row nap-tep-giu-kin-chu-nha for words typed together, drawn from what the contract promises and not
// from the cases met so far: a heading that is dropped with its spaces is dropped without them. Each word for a person of
// the contract, alone or among other words, joined on the left, on the right or throughout, with marks or without,
// before and after one of the ordinary words, near it and far from it.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { isOwnerHeader } from "@/modules/imports/targets";

import { SYLLABLES } from "./fixtures/giu-kin-chu-nha/am-tiet";

const FIXTURES = join(import.meta.dirname, "fixtures", "giu-kin-chu-nha");
const read = <T>(name: string) => JSON.parse(readFileSync(join(FIXTURES, name), "utf8")) as T;

const NAMES = ["Stella", "Hotel", "Officetel", "Hometel", "USDT", "Interphone"];
/** The words as the contract writes them. */
const OWNERS = ["chủ", "owner", "landlord", "lessor", "seller", "vendor"];
const PEOPLE = [
  ..."khách|khách hàng|khách mua|khách thuê|khách cọc|buyer|client|customer|guest|tenant".split(
    "|",
  ),
  ..."contact|LH|Mr|Mrs|Ms|anh|chị|ông|bà|vợ|đại diện|bên A|bên B".split("|"),
  ...["người", "bên"].flatMap((who) =>
    "bán|mua|nhà|thuê|cho thuê|sở hữu|đại diện|đứng tên".split("|").map((what) => `${who} ${what}`),
  ),
];
/** What a sheet writes before and after such a word: every first letter a Vietnamese word may have, and some none has. */
const BEFORE = "tên|số|của|căn|giá|thông tin|ngày|mã|TT|HĐ|yêu cầu|đã gọi".split("|");
const AFTER =
  "báo|bán|cọc|chốt|dặn|đang ở|đồng ý|gửi|giao|giữ|hẹn|hộ|ký|không nghe|lấy về|mới|muốn bán|nhận|nhắn|nghỉ|ngại|phản hồi|quay lại|rao|sửa|trả|thuê lại|tự ở|xác nhận|về|yêu cầu|ở|ưu tiên|uỷ quyền|in sổ|im lặng|em gửi|ăn ở|Nam".split(
    "|",
  );
const FAR = "bảng hàng dự án khu đô thị mới phía Nam giai đoạn hai mở rộng cập nhật tháng này";

const bare = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const joined = (s: string) => s.replaceAll(" ", "");
const cases = (s: string) => [s, s.toUpperCase(), s[0]!.toUpperCase() + s.slice(1)];

interface Typed {
  /** The words with their spaces, and the ways of dropping them. */
  spaced: string;
  glued: readonly string[];
}
/** `before word after`, joined on the left, on the right, on both sides, and with every space gone. */
function typedWays(before: string, word: string, after: string): Typed {
  const [l, r] = [before && `${before} `, after && ` ${after}`];
  return {
    spaced: `${l}${word}${r}`,
    glued: [
      ...new Set([
        joined(`${l}${word}`) + r,
        l + joined(`${word}${r}`),
        `${before}${word}${after}`,
        joined(`${l}${word}${r}`),
      ]),
    ],
  };
}

/** Cells the contract does not promise: read without marks they are another word, or the two words are one. */
const NOT_PROMISED: readonly RegExp[] = [
  // «chu ky» is a period, with its space or without; «chủ ký» with its mark is the owner's.
  /chu ?ky/i,
  // «Rooms», «Forms», «Items» end in «ms»: the three titles joined to the word before them are not read.
  /\p{L}(?:mr|mrs|ms)(?!\p{L})/iu,
  // «Chịu», «bài», «vợi» are words: these three joined to a word that starts with a bare i, o, u or y.
  /(?:chị|bà|vợ)[iouy](?!ê)/iu,
  // «Số anh», «cho anh» joined and bare are one syllable, as «doanh» is; «nguoi nhau», «ben nhai» are no «nhà».
  /(?<![aeiouy])oanh(?!\p{L})|(?:nguoi|ben) ?nha[iou]/iu,
  // «Bên A», «Bên B» joined to a word that starts with a vowel: «bên ao», «bên bờ sông» are places.
  /(?:bên|ben) ?(?:[ab][oởuưiyeêă]|aa)/iu,
];
const isPromised = (h: string) => !NOT_PROMISED.some((re) => re.test(h));

/** A person as a whole word, with marks or without; «chuan» and «chuc trieu» typed bare are «chu an» and «chu c», held since round one. */
const NAMES_ONE =
  /(?<!\p{L})(?:chủ|chu|chuan|chua|chuc|chuyen|khách|khach|bên|ben|người|nguoi|anh|vợ|vo|owner|contact|tenant)(?!\p{L})|owner|contact| · /iu;

const beside = (name: string, phrase: string) => [
  `${name} ${phrase}`,
  `${phrase} ${name}`,
  `${name}: ${phrase}`,
];
const far = (name: string, phrase: string) => [
  `${name} · ${phrase}`,
  `${name} ${FAR} · ${phrase}`,
  `${phrase} ${FAR} ${name}`,
  `Giá ${phrase} ${name} m2`,
];

describe("nap-tep-giu-kin-chu-nha · words typed together", () => {
  it("E4 · a word for the owner shuts an ordinary word from anywhere, joined to any word on either side", () => {
    const missed: string[] = [];
    let count = 0;
    const check = (h: string) => {
      if (!isPromised(h)) return;
      count += 1;
      if (!isOwnerHeader(h)) missed.push(h);
    };
    const oneSide = [["", ""], ...BEFORE.map((b) => [b, ""]), ...AFTER.map((a) => ["", a])];
    const twoSides = BEFORE.flatMap((b) => AFTER.map((a) => [b, a]));
    for (const owner of OWNERS)
      for (const write of [(s: string) => s, bare]) {
        for (const [b, a] of oneSide) {
          const { spaced, glued } = typedWays(write(b!), write(owner), write(a!));
          for (const phrase of [spaced, ...glued].flatMap(cases))
            for (const name of NAMES)
              [...beside(name, phrase), ...far(name, phrase)].forEach(check);
        }
        for (const [b, a] of twoSides) {
          const { spaced, glued } = typedWays(write(b!), write(owner), write(a!));
          for (const phrase of [spaced, ...glued])
            [beside("Stella", phrase)[0]!, far("USDT", phrase)[1]!].forEach(check);
        }
      }
    expect(count).toBeGreaterThan(50_000);
    expect(missed.slice(0, 40)).toEqual([]);
  }, 60_000);

  it("E4 · a word for another person shuts the ordinary word it stands beside, joined to the word on its other side", () => {
    const missed: string[] = [];
    let count = 0;
    for (const person of PEOPLE)
      for (const write of [(s: string) => s, bare])
        for (const [before, after] of [
          ...BEFORE.map((b) => [b, ""]),
          ...AFTER.map((a) => ["", a]),
        ] as [string, string][]) {
          const { spaced, glued } = typedWays(write(before), write(person), write(after));
          for (const name of NAMES) {
            const place = (phrase: string) =>
              before === "" ? [`${name} ${phrase}`, `${name}: ${phrase}`] : [`${phrase} ${name}`];
            for (const at of place(spaced).keys()) {
              // Without marks «ong» and «ba» are other words too: the rule holds what it holds with the spaces.
              if (!isOwnerHeader(place(spaced)[at]!)) {
                if (write !== bare) missed.push(place(spaced)[at]!);
                continue;
              }
              for (const h of glued.flatMap(cases).map((g) => place(g)[at]!)) {
                if (!isPromised(h)) continue;
                count += 1;
                if (!isOwnerHeader(h)) missed.push(h);
              }
            }
          }
        }
    expect(count).toBeGreaterThan(50_000);
    expect(missed.slice(0, 40)).toEqual([]);
  }, 60_000);

  it("E4 · an ordinary column beside such a word goes in joined when it goes in with its spaces", () => {
    const { toaHaySo, thuong, ganGiong } =
      read<Record<"toaHaySo" | "thuong" | "ganGiong", string[]>>("cot-thuong.json");
    const columns = [...toaHaySo, ...thuong, ...ganGiong, ...read<string[]>("tieu-de.json")];
    const wrong: string[] = [];
    let count = 0;
    for (const column of new Set(columns.filter((c) => c.length < 60)))
      for (const spaced of [column, bare(column), column.toLowerCase()])
        for (const name of ["Stella", "USDT"])
          for (const place of [
            (c: string) => `${name} ${c}`,
            (c: string) => `${c} ${name}`,
            (c: string) => `${name} · ${c}`,
          ]) {
            const glued = joined(spaced);
            // With its marks and spaces a column is dropped only for a person it names, and never by chance.
            if (isOwnerHeader(place(spaced))) {
              if (!NAMES_ONE.test(spaced) && !isOwnerHeader(spaced)) wrong.push(place(spaced));
              continue;
            }
            // «SDT», «Sochuaban»: dropped on its own already, a limit the contract writes. «Chuathue» in front of the
            // name is read as the owner's: it cannot be told from «chu a Thue».
            if (isOwnerHeader(glued) || /(?<!\p{L})chu(?:a|c|ong|yen)/iu.test(glued)) continue;
            count += 1;
            if (isOwnerHeader(place(glued))) wrong.push(place(glued));
          }
    expect(count).toBeGreaterThan(15_000);
    expect(wrong).toEqual([]);
  }, 60_000);

  it("E4 · ordinary words that hold the letters of a person's go in beside such a word", () => {
    const ORDINARY =
      "Chủng loại|Phân chủng|Chuẩn bàn giao|Chuỗi cửa hàng|Chuông cửa|Bàn giao|Bàngiao|Giá trên mét vuông|m.vuông|Kinh doanh|Kinhdoanh|xung quanh|Tiện íchxungquanh|người nhập|nguoi nhap|nguoi bang|contactless|guesthouse|chuvanan|Ông Ích Khiêm|ôngíchkhiêm|Số chuông|Sốchuông|HotelChuLai|Ghi chú|Ghichú|Ghi chú nhanh|Bestseller|Brochure|Rooms|Forms|Chủ đầu tư|Chủđầutưchưaxácnhận|chudautuchuaxacnhan|giachuathue|giachuabaogomphi|chuky|Khách sạn|Kháchsạnmới|khachsan|Phòng khách|Chịu thuế|MST|MRT|bên nhận|bennhan".split(
        "|",
      );
    const shut = ORDINARY.flatMap((c) => [`Stella ${c}`, `${c} Stella`, `USDT ${c}`]).filter(
      isOwnerHeader,
    );
    expect(shut).toEqual([]);
    const PERSONS =
      "guest house|guest room|chuaban|chuabaogom|chuyennhuong|chugui|chudongy|chuyeucau|chudenghi|chudautuan|khachsang|kháchgửi|Têncủachủ|anhnam|bàlan|nguoinhanam".split(
        "|",
      );
    expect(
      [...PERSONS.map((c) => `Stella ${c}`), "TTLH Stella"].filter((h) => !isOwnerHeader(h)),
    ).toEqual([]);
  });

  it("E4 · any run of blanks between two words is one space, for a person's words and for ordinary ones", () => {
    const BLANKS = [
      "  ",
      "   ",
      "\n",
      "\r\n",
      "\t",
      "\u00a0",
      " \n ",
      "_x000D_\n",
      " _x000A_",
      "_x0009_",
    ];
    const spread = (phrase: string) => BLANKS.map((blank) => phrase.replaceAll(" ", blank));
    const people = PEOPLE.filter((p) => p.includes(" "));
    const ORDINARY = ["chủ đầu tư", "chủ quyền", "khách sạn", "chu kỳ", "Phòng khách", "Ghi chú"];
    expect([people.length, BLANKS.length]).toEqual([23, 10]);
    const at = (phrases: readonly string[]) =>
      NAMES.flatMap((n) =>
        phrases.flatMap(spread).flatMap((p) => [`${n} ${p}`, `${p} ${n}`, `${n}\n${p}`]),
      );
    expect(at(people).filter((h) => !isOwnerHeader(h))).toEqual([]);
    expect(at(ORDINARY).filter(isOwnerHeader)).toEqual([]);
    expect(isOwnerHeader("Stella  ·  Tên 1")).toBe(true);
  });

  it("E4 · of every Vietnamese syllable only a word for a person, or one read as «chủ», shuts the word beside it", () => {
    const alone = SYLLABLES.filter((s) => !isOwnerHeader(s));
    const shutBy = (place: (s: string) => string) =>
      alone.filter((s) => isOwnerHeader(place(s))).toSorted((a, b) => (a < b ? -1 : 1));
    const sorted = (words: string) => words.split(" ").toSorted((a, b) => (a < b ? -1 : 1));
    // The words themselves, then syllables no word has: «chủ» with a letter after it, «chua» typed for «chủ a».
    const WORDS = "chủ khách anh ông bà chị vợ chu chua chủa chủi chủm chủn chủy";
    expect(alone.length).toBeGreaterThan(20_000);
    for (const place of [
      (s: string) => `${s} Stella`,
      (s: string) => `Tiện ích ${s} Stella`,
      (s: string) => `USDT · giá ${s} Hotel`,
    ])
      expect(shutBy(place)).toEqual(sorted(WORDS));
    // Joined to a word before it, a syllable shuts nothing more than it does apart.
    expect(shutBy((s) => `xung${s} Stella`)).toEqual(sorted(WORDS));
    // «Người …» and «bên …»: the phrases of the contract, and four syllables that go on from «nhà».
    const PHRASES = `chu chủ chua chủa chủi chủm chủn chủy ban bán mua nha nhà thuê nhài nhào nhàu nhày`;
    expect(shutBy((s) => `Stella người ${s}`)).toEqual(sorted(PHRASES));
    expect(shutBy((s) => `Stella bên ${s}`)).toEqual(sorted(`${PHRASES} a`));
  }, 60_000);

  it("E4 · the same syllables typed without marks after «nguoi» and «ben» shut nothing but the phrases", () => {
    const typed = [...new Set(SYLLABLES.map(bare))].filter(
      (s) => !/^chu/.test(s) && !isOwnerHeader(s),
    );
    for (const [who, more] of [
      ["nguoi", ""],
      ["ben", "a"],
    ] as const) {
      const shut = typed.filter((s) => isOwnerHeader(`Stella ${who} ${s}`));
      expect(shut.toSorted()).toEqual(
        [...["ban", "mua", "muay", "nha", "thue"], ...(more ? [more] : [])].toSorted(),
      );
    }
  });
});
