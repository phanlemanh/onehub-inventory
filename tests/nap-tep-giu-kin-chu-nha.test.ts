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

const FIXTURES = join(import.meta.dirname, "fixtures", "giu-kin-chu-nha");
const read = <T>(name: string) => JSON.parse(readFileSync(join(FIXTURES, name), "utf8")) as T;
const HEADERS = read<string[]>("tieu-de.json");
const PLAIN =
  read<Record<"toaHaySo" | "thuong" | "ganGiong" | "tangTren" | "cotDuoi", readonly string[]>>(
    "cot-thuong.json",
  );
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
}>("cach-viet.json");

type Rule = (header: string) => boolean;
const missedBy = (rule: Rule, headers: readonly string[]) => headers.filter((h) => !rule(h));
const heldBy = (rule: Rule, headers: readonly string[]) => headers.filter(rule);

/** A header with its spaces dropped in every way, itself first; only the first `most` spaces of a long one. */
function spaceDrops(header: string, most = Infinity): string[] {
  const [first = "", ...rest] = header.split(" ");
  const free = Math.min(rest.length, most);
  return Array.from({ length: 2 ** free }, (_, mask) =>
    rest.reduce((text, w, i) => text + (i < free && (mask >> i) & 1 ? "" : " ") + w, first),
  );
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
// The one exception, named on the contract: a month glued behind «nhà» in a price header.
const PRICE_WITH_MONTH = "Giá bán kỳ vọng của chủ nhà T12/2026";
const ALLOWED_MISSES = spaceDrops(PRICE_WITH_MONTH).filter((h) => h.includes("nhàT12"));
const REVIEWED = [...WRITTEN.phienSoat, ...WRITTEN.la, ...WRITTEN.phanBien];

describe("E1 · an owner header with its spaces dropped", () => {
  it("E1 · every way to drop the spaces of 54 headers is held, but the 64 of one price header", () => {
    expect([OWNER_HEADERS.length, GLUED.length]).toEqual([54, 3392]);
    expect(ALLOWED_MISSES).toHaveLength(64);
    expect(new Set(missedBy(isOwnerHeader, GLUED))).toEqual(new Set(ALLOWED_MISSES));
  });

  it("E1 · the 19, 12 and 11 spellings found by review are held", () => {
    expect(REVIEWED).toHaveLength(42);
    expect(missedBy(isOwnerHeader, REVIEWED)).toEqual([]);
  });

  it("E1 · such a column is dropped by itself, whether its cells are names or numbers", () => {
    const held = [...new Set([...REVIEWED, ...GLUED.filter((h) => !ALLOWED_MISSES.includes(h))])];
    const wrong = held.flatMap((h) =>
      [NAMES, PHONES].map((cells) => placed(h, cells)).some((p) => p.why !== "owner-column")
        ? [h]
        : [],
    );
    expect(wrong).toEqual([]);
    for (const h of REVIEWED) expect([h, placed(h, PHONES)]).toEqual([h, DROPPED]);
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
    const glued = PLAIN.toaHaySo.flatMap((h) => spaceDrops(h, 7));
    expect(glued).toContain("Giá thực tếL1");
    // Without its space «S DT» (an area) is letter for letter the unaccented «SĐT»: no rule on the header can tell.
    expect(heldBy(isOwnerHeader, glued)).toEqual(glued.filter((h) => /SDT/.test(h)));
    expect(PLAIN.toaHaySo.filter((h) => /S DT/.test(h))).toHaveLength(4);
  });

  it("E4 · 1,317 headers and 151 ordinary ones, typed and glued: what is held more is written here", () => {
    expect([HEADERS.length, PLAIN.thuong.length]).toEqual([1317, 151]);
    const typed = [...HEADERS, ...PLAIN.ganGiong, ...PLAIN.thuong];
    const heldMore = heldBy(isOwnerHeader, typed).filter((h) => !oldRule(h));
    const glued = missedBy(isOwnerHeader, typed).flatMap((h) => spaceDrops(h, 7));
    expect([...new Set([...heldMore, ...heldBy(isOwnerHeader, glued)])].sort()).toEqual(
      ["Automobile", "ContactPhones", "SDT", "SDT sàn", "SDTsàn", "Tên 1", "Tên 2"].sort(),
    );
    const alley = PLAIN.thuong.filter((h) => /liền hẻm/iu.test(h));
    expect(alley).toHaveLength(4);
    expect(heldBy(isOwnerHeader, alley)).toEqual([]);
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
    for (const unit of ["chunha", "sdtchu", "lienhe"])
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
    // The control: a column of anything else sends what the send rule makes of its cells.
    expect(asked(["Ngân hàng"]).map((c) => c.values)).toEqual([[TEXT_MARK]]);
  });

  it("E9 · a glued header of another person is asked by its name, with no value", () => {
    const got = WRITTEN.nguoiKhac.map((h) => asked([h]).map((c) => c.values));
    expect(got).toEqual(WRITTEN.nguoiKhac.map(() => [[]]));
  });

  it("E9 · a header that sent no value before still sends none, and one of the kit's own sends none more", () => {
    const all = [...HEADERS, ...PLAIN.thuong, ...REVIEWED];
    expect(all.filter((h) => oldPersonRule(h) && !isPersonHeader(h))).toEqual([]);
    expect(HEADERS.filter((h) => isPersonHeader(h) && !oldPersonRule(h))).toEqual(["LotEndUnit"]);
    // Glued every way, a header that sent no value still sends none; «Tenant» and «Tennis» are no name.
    const glued = all.filter(oldPersonRule).flatMap((h) => spaceDrops(h, 7));
    expect(glued.length).toBeGreaterThan(2000);
    expect(missedBy(isPersonHeader, glued)).toEqual([]);
    expect(["Tenant occupied", "Sân tennis", "Content"].filter(isPersonHeader)).toEqual([]);
  });

  it("E9 · red: under the rule of before, «Tênkhách» would send its values", () => {
    expect(oldPersonRule("Tênkhách")).toBe(false);
    expect(heldBy(oldPersonRule, WRITTEN.nguoiKhac)).not.toContain("Sốtàikhoản");
  });
});
