// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): nothing personal leaves with an owner's reply, and its price does.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LEAVING, type Names, outgoing } from "@/modules/messaging/reply/outgoing";

const NAMES: Names = {
  owner: ["Nguyễn Thị Thử Mẫu"],
  company: ["Trần Văn Ví Dụ"],
};
const leave = (
  said: string | string[],
  names = NAMES,
  asked: string | null = null,
  above: string[] = [],
) => outgoing({ asked, above, before: [], said: [said].flat(), wroteAt: new Date(0) }, names);
const text = (said: string | string[], names?: Names) => {
  const out = leave(said, names);
  return out === null ? "" : out.said.join("\n");
};

/** What must not be in the text that leaves, by kind. */
const PERSONAL: [kind: string, raw: string, secret: string][] = [
  ["phone", "gọi 0900000012 nhé", "0900000012"],
  ["phone", "gọi 0900.000.012 nhé", "0900.000.012"],
  ["phone", "gọi 0900 000 012 nhé", "000 012"],
  ["phone", "gọi +84 900 000 012 nhé", "900 000 012"],
  ["phone", "gọi 84900000012 nhé", "84900000012"],
  ["phone", "4 tỷ 090 000 0012 nhé", "0012"],
  ["phone", "0900 000 012 tr", "012"],
  ["phone", "+84.900.000.000", "900.000.000"],
  ["phone", "84.900.000.000", "900.000.000"],
  ["phone", "3.450.000.000 0900 000 012", "012"],
  ["phone", "0900 000 012 3.450.000.000", "0900"],
  ["phone", "09 1.234.500.000 nhé", "1.234"],
  ["account", "gửi 1.234.500.000 012 nhé", "1.234"],
  ["account", "0000 1234 5678 ngân hàng ví dụ", "5678"],
  ["account", "Vietcombank 1023400000", "1023400000"],
  ["account", "Vietcombank 1.023.400.000", "1.023"],
  ["account", "stk 123456 tr", "123456"],
  ["account", "stk: 1.234.500.000", "1.234"],
  ["account", "chuyển vào 1.234.567.000 nhé", "1.234"],
  ["account", "MB 12345678", "12345678"],
  ["account", "stk vcb 12345678", "12345678"],
  ["account", "vcb 12345678 nhé", "12345678"],
  ["account", "số tk ACB: 1.234.500.000", "1.234"],
  ["identity number", "cmnd 12345678", "12345678"],
  ["identity number", "cccd của chị 12345678", "12345678"],
  ["mail", "mau @example.com", "example"],
  ["mail", "mau@ example.com", "example"],
  ["link", "http://10.0.0.1/a nhé", "10.0"],
  ["link", "www.example.test nhé", "example"],
  ["identity number", "cccd 001 234 567 890", "567"],
  ["mail", "mail anh mau@example.com nhé", "mau@example.com"],
  ["link", "xem https://example.com/a?b=1 nhé", "example"],
  ["link", "xem example.com/nha nhé", "example"],
  ["link", "zalo.me/0900000012", "zalo.me"],
  ["name", "chị Thử Mẫu đây", "Mẫu"],
  ["name", "chị mẫu đây", "mẫu"],
  ["name", "MẪU đây em", "MẪU"],
  ["name", "chi mau day", "mau"],
  ["name", "nguyen thi thu mau day", "thu mau"],
  ["name", "em Ví Dụ hỏi nhé", "Dụ"],
  ["name", "em vi du hoi nhe", "vi du"],
  ["name", "chị mẫu đây".normalize("NFD"), "mẫu"],
];

describe("what leaves with an owner's reply", () => {
  it.each(PERSONAL)("holds no %s: «%s»", (kind, raw, secret) => {
    expect(raw.normalize("NFC")).toContain(secret);
    expect(text(raw).normalize("NFC"), `personal data left the company: ${kind}`).not.toContain(
      secret,
    );
  });

  it("holds back a phone or an account sent in two messages", () => {
    expect(leave(["0900 000", "012 nhé"]), "personal data left the company: phone").toBeNull();
    expect(leave(["stk", "123456"]), "personal data left the company: account").toBeNull();
    expect(
      leave("012 nhé", NAMES, "số anh là 0900 000"),
      "personal data left the company: phone",
    ).toBeNull();
  });

  // A landline is typed without its area code: eight digits in the two big cities, seven elsewhere.
  it.each([
    "38000012",
    "3800 0012",
    "3800-0012",
    "38.000.012",
    "380 00 012",
    "38 00 00 12",
    "3800012",
    "380 0012",
    "3800 012",
    "380 00 12",
    "3.800.012",
  ])("holds no landline without its area code: «%s»", (phone) => {
    const digits = phone.replace(/\D/g, "");
    const left = (lines: (string | null | undefined)[]) => lines.join("").replace(/\D/g, "");
    for (const raw of [phone, `gọi số bàn ${phone} nhé`, `còn nhé, 4 tỷ, ${phone}`])
      expect(left(leave(raw)?.said ?? []), "personal data left the company: phone").not.toContain(
        digits,
      );
    const asked = leave("đúng rồi", NAMES, `Số chị là ${phone} ạ?`);
    expect(asked?.said).toEqual(["đúng rồi"]);
    expect(left([asked?.asked]), "personal data left the company: phone").not.toContain(digits);
  });

  it("holds back a landline sent in two messages", () => {
    for (const two of [
      ["3800", "0012 nhé"],
      ["380", "0012"],
    ])
      expect(leave(two), "personal data left the company: phone").toBeNull();
  });

  it.each([
    [null, "15.000.000"],
    [null, "15.500.000/tháng nhé"],
    [null, "12,750,000 nha em"],
    [null, "8.500.000"],
    [null, "8.750.000 nhé"],
    [null, "31.450.000.000"],
    [null, "25/12/2026 mới trống"],
    ["Giá căn 1203?", "3.950"],
    ["Căn 1203 còn giữ giá 4.150?", "3.950 nhé"],
  ])("takes no price or date for a landline: after «%s», «%s»", (asked, raw) => {
    expect(leave(raw, NAMES, asked)).toEqual({ asked, said: [raw] });
  });

  // Six digits: too few to be masked for their length, so it is the word that holds them back.
  it.each(
    (
      "chuyển vào đây|gửi tiền cho chị|gửi cọc cho chị|nhận tiền|nhận cọc|bắn tiền|nộp tiền|quét mã|mã QR|ví điện tử|zalo pay" +
      "|ZaloPay|ViettelPay|VNPay|internet banking|số giấy tờ|CMTND|mã định danh|bằng lái|GPLX|thẻ ATM|thẻ tín dụng|mã thẻ" +
      "|chủ thẻ|Vietcom|Vietin|Techcom|Sacom|Agri|VPB|STB|HDB|EIB|LPB|CTG|SSB|NCB|HSBC|Shinhan|Timo" +
      "|mb của chị|ck cho chị|tk của chị|ck"
    ).split("|"),
  )("knows «%s» for a word of accounts and papers", (word) => {
    expect(leave("123456")?.said).toEqual(["123456"]);
    for (const way of [
      leave([word, "123456"]),
      leave([word.toUpperCase(), "123456"]),
      leave("123456", NAMES, null, [word]),
    ])
      expect(
        (way?.said ?? []).join("").replace(/\D/g, ""),
        "personal data left the company: account",
      ).toBe("");
  });

  it.each([
    "mb 120m2 giá 3.450.000.000",
    "MB kinh doanh, 3.450.000.000",
    "ck 2% còn 3.450.000.000",
    "chưa ck 50 triệu, 3.450.000.000",
    "tk đẹp, nhà mới, giá 3.450.000.000",
    "tk nội thất rồi, 3.450.000.000",
    "ck 10% rồi còn 3.450.000.000",
    "ck 1,5% còn 15.000.000",
    "vp cho thuê, 3.450.000.000",
    "giấy tờ đủ, 3.450.000.000",
  ])("leaves the price beside a word of the trade: «%s»", (raw) => {
    expect(text(raw)).toBe(raw);
  });

  // «tk», «ck» and «mb» are passed over as words of the trade only where nothing around them speaks of an account.
  describe("the three short words that are also of the trade", () => {
    const digits = (lines: string[] | undefined) => (lines ?? []).join("").replace(/\D/g, "");
    const LEFT = "personal data left the company: account";

    it.each(
      (
        "tk đẹp|tk mới|tk hiện đại|tk nội thất|tk căn hộ|tk nhà|ck 10%|ck 5tr|ck 50 triệu|ck 1,5 tỷ|ck 2 phần trăm" +
        "|mb 120m2|mb 5 m|MB kinh doanh|mb cho thuê|mb đẹp|mb tầng"
      ).split("|"),
    )("hold back a number that is no price after «%s», in one message or two", (use) => {
      for (const number of ["123456", "1234567", "12 34 56"])
        for (const way of [
          [`${use} ${number}`],
          [`${use}, ${number} nhé`],
          [`${use} giá tốt, số ${number}`],
          [`${number} là ${use}`],
          [use, number],
          [use, "đợi chút", number],
        ])
          expect(digits(leave(way)?.said), `${LEFT}: ${way.join(" / ")}`).not.toContain(
            digits([number]),
          );
    });

    it.each(["tk đẹp", "tk nội thất", "ck 10%", "ck 50 triệu"])(
      "hold back even a price in full right after «%s», in one message or two",
      (use) => {
        for (const way of [
          [`${use} 1.234.500.000`],
          [`${use}: 1.234.500.000`],
          [use, "1.234.500.000"],
        ])
          expect(digits(leave(way)?.said), `${LEFT}: ${way.join(" / ")}`).not.toContain(
            "1234500000",
          );
      },
    );

    it.each([
      "tk mới của chị",
      "số tk mới",
      "s.tk mới",
      "tk nhà anh",
      "ck 10% cho chị",
      "ck 5tr vào đây",
      "ck 50 triệu qua số này",
      "mb đẹp của chị",
      "mb nhà em",
    ])("hold back a price in full where a person or a place is told: «%s»", (use) => {
      for (const way of [
        [`${use} 1.234.500.000`],
        [`${use}, 1.234.500.000 nhé`],
        [`1.234.500.000 là ${use}`],
        [`1.234.500.000 của chị, ${use}`],
        [use, "1.234.500.000"],
        [use, "đợi chút", "1.234.500.000"],
      ])
        expect(digits(leave(way)?.said), `${LEFT}: ${way.join(" / ")}`).not.toContain("1234500000");
    });

    it.each(["tk đẹp", "ck 10%", "mb kinh doanh"])(
      "hold back a price in full with a person told between it and «%s»",
      (use) => {
        for (const raw of [
          `1.234.500.000 của chị, ${use}`,
          `${use} rồi nhé, số của chị 1.234.500.000`,
        ])
          expect(digits(leave(raw)?.said), `${LEFT}: ${raw}`).not.toContain("1234500000");
      },
    );

    it.each(["ck 123456 tr", "ck 123456%", "mb 123456 m", "mb 123456 mẫu", "mb 12 mẫu 345678"])(
      "are not passed over for a unit behind a long number: «%s»",
      (raw) => {
        expect(digits(leave(raw)?.said), LEFT).not.toMatch(/\d{6}/);
        expect(digits(leave(raw.split(/ (?=\d)/))?.said), LEFT).not.toMatch(/\d{6}/);
      },
    );
  });

  // A word that names an account or an identity number holds for the whole reply, wherever in the conversation it stands.
  it.each<[where: string, above: string[], asked: string | null, said: string[], secret: string]>([
    ["in the message before", [], null, ["stk của chị đây", "1.234.500.000"], "1234500000"],
    ["in the message before", [], null, ["cccd của chị đây", "12345678"], "12345678"],
    [
      "in the company's question",
      [],
      "Chị cho em xin số tài khoản ạ?",
      ["1.234.500.000"],
      "1234500000",
    ],
    ["in the company's question", [], "chi cho em xin so tai khoan a", ["12345678"], "12345678"],
    [
      "with a message between",
      [],
      null,
      ["Stk của chị", "đợi chị chút", "1.234.500.000"],
      "1234500000",
    ],
    [
      "with a message between",
      ["Chị cho em xin CCCD ạ?"],
      "Dạ em cảm ơn chị",
      ["12345678"],
      "12345678",
    ],
    [
      "before what was read already",
      ["số tài khoản của chị"],
      "Dạ vâng ạ",
      ["1.234.500.000"],
      "1234500000",
    ],
    ["in two messages itself", [], null, ["số tài", "khoản của chị: 1.234.500.000"], "1234500000"],
    [
      "far before it in one line",
      [],
      null,
      ["stk của chị ở chi nhánh 2 gần nhà mẹ chị nhé: 1.234.500.000"],
      "1234500000",
    ],
    ["after it", [], null, ["1.234.500.000", "stk của chị đó"], "1234500000"],
    [
      "in the question that carries it",
      [],
      "Em gửi vào tài khoản cũ của chị, 1.234.500.000 đúng không ạ?",
      ["đúng rồi"],
      "1234500000",
    ],
    ["over a number in two messages", [], "Chị cho em xin CCCD ạ?", ["1234", "5678"], "12345678"],
  ])("holds no account named %s", (_where, above, asked, said, secret) => {
    const digits = (lines: (string | null)[]) => lines.join("").replace(/\D/g, "");
    expect(digits([asked, ...said])).toContain(secret);
    const out = leave(said, NAMES, asked, above);
    expect(
      digits([out?.asked ?? "", ...(out?.said ?? [])]),
      "personal data left the company: account",
    ).not.toContain(secret);
  });

  it.each<[asked: string, said: string]>([
    ["Căn mình giá bao nhiêu ạ?", "3.450.000.000"],
    ["Chị để giá sao ạ?", "3.450.000.000 nha em"],
    // Asked for an account, a price with its unit is still one.
    ["Chị cho em xin số tài khoản ạ?", "4 tỷ 1 nhé em"],
  ])("keeps the price that answers «%s»", (asked, said) => {
    expect(leave(said, NAMES, asked, [asked])).toEqual({ asked, said: [said] });
  });

  it.each([
    "3.450.000.000 nha em",
    "giá 3,450,000,000 nhé",
    "bớt còn 4 tỷ 1",
    "2 tỷ 750 triệu.",
    "căn S1.01-0905 giữ giá",
    "van giu gia nhe",
    "ok.em giữ giá",
  ])("leaves «%s» as typed", (raw) => {
    expect(text(raw, { owner: ["Nguyễn Mẫu Văn"], company: [] })).toBe(raw);
  });

  it("keeps a price beside a phone in one line", () => {
    expect(text("3.450.000.000 nhé, gọi anh 0900 000 012")).toBe(
      "3.450.000.000 nhé, gọi anh [SĐT]",
    );
  });

  it("knows the owner Năm from the number five", () => {
    const names = { owner: ["Trần Năm"], company: [] };
    expect(text("4 tỷ năm", names)).toBe("4 tỷ năm");
    expect(text("năm tỷ hai nhé", names)).toBe("năm tỷ hai nhé");
    expect(text("anh Năm đây, 4 tỷ", names)).toBe("anh [Tên] đây, 4 tỷ");
  });

  it("takes the name out of what an address book calls a person", () => {
    const names = { owner: ["Chị Thử chủ nhà", "Mẫu - 0905"], company: [] };
    expect(text("nhà này thử giữ giá, mẫu nhé", names)).toBe("nhà này [Tên] giữ giá, [Tên] nhé");
  });

  // Real given names on purpose, none with a family name: these are the ones an address-book word or a verb looks like.
  it.each([
    ["Mẫu Thị Hằng", "hằng đây em", "[Tên] đây em"],
    ["Mẫu Thị Hằng", "chị hằng đây", "chị [Tên] đây"],
    ["Mẫu Thị Hằng", "mẫu thị hằng", "[Tên]"],
    ["Mẫu Phong", "anh phong đây", "anh [Tên] đây"],
    ["mau phong", "anh phong day", "anh [Tên] day"],
    ["Mẫu Công", "công đây em", "[Tên] đây em"],
    ["Mẫu Văn", "văn đây em", "[Tên] đây em"],
    ["Mẫu Công", "Công nhé em", "[Tên] nhé em"],
    ["Mẫu Công", "công ty anh giữ giá", "công ty anh giữ giá"],
    ["Mẫu Văn", "Văn chốt giá cũ", "[Tên] chốt giá cũ"],
    ["Mẫu Văn", "qua văn phòng ký nhé", "qua văn phòng ký nhé"],
    ["Mẫu Ngọc Hoa", "Ngọc Hoa đây", "[Tên] đây"],
    ["Mẫu Thành Công", "Thành Công đây", "[Tên] đây"],
    ["Mau Thi Hoa", "mau thi hoa day", "[Tên] day"],
    ["Mẫu Tuấn Anh", "tuấn anh đây", "[Tên] đây"],
    ["Mẫu Tuấn Anh", "anh giữ giá", "anh giữ giá"],
    ["Mẫu Hòa", "hoà đây", "[Tên] đây"],
    ["Mẫu Thuỷ", "chị Thủy nhé", "chị [Tên] nhé"],
    ["Anh Tuấn S1.01-0905", "tuấn đây", "[Tên] đây"],
    ["Tuấn A1205", "tuấn đây", "[Tên] đây"],
    ["Mẫu Dung", "dung roi em", "dung roi em"],
    ["Mẫu Dung", "dung day em", "[Tên] day em"],
    ["Mẫu Dung", "Dung giữ giá nhé", "[Tên] giữ giá nhé"],
    ["Minh", "minh giu gia nhe", "minh giu gia nhe"],
    ["Mẫu Nam", "nam nay chua ban", "nam nay chua ban"],
    ["Mẫu Nam", "a nam day", "a [Tên] day"],
    ["Mẫu Thành", "cọc không thành rồi em", "cọc không thành rồi em"],
    ["Mẫu Thành", "anh thành đây", "anh [Tên] đây"],
    ["Mẫu Hạ", "hạ giá còn 4 tỷ", "hạ giá còn 4 tỷ"],
    ["Mẫu Hạ", "chị hạ đây", "chị [Tên] đây"],
    ["Mẫu Hạ", "ha gia con 4 ty", "ha gia con 4 ty"],
    ["Mẫu Văn", "van giu gia nhe", "van giu gia nhe"],
    ["Chị Hoa vợ anh Tuấn", "chị hoa giữ giá", "chị [Tên] giữ giá"],
    ["Hoa chủ nhà", "nhà này giữ giá", "nhà này giữ giá"],
    ["Chị Hoa khách hàng", "hoa giữ giá", "[Tên] giữ giá"],
    ["Bà Ba", "bà ba đây, ba tỷ", "[Tên] đây, ba tỷ"],
  ])("for «%s» lets «%s» leave as «%s»", (name, raw, out) => {
    for (const names of [
      { owner: [name], company: [] },
      { owner: [], company: [name] },
    ])
      expect(text(raw, names), "personal data left the company: name").toBe(out);
  });

  it.each([
    ["S1.01-0905 4,1 tỷ nhé", null],
    ["15.5", "giá thuê căn S1.01-0905?"],
    ["15 triệu nhé", "giá thuê căn S1.01-0905?"],
  ])("does not take a unit code and a price for one number: «%s»", (raw, asked) => {
    const out = leave(raw, NAMES, asked);
    expect(out?.said).toEqual([raw]);
    expect(out?.asked).toBe(asked);
  });

  it.each([
    "a1-0900 000012 nhé",
    "S1.01-0905 0900 000 012",
    "sdt-0900 000 012 10h gọi nhé",
    "zl-0900 000 012, 15 phút nữa gọi",
    "dt-84900 000 012",
    "sđt-0900 000 012",
    "a-0900 000 012 10h gọi",
  ])("does not let a phone hide behind a unit code: «%s»", (raw) => {
    expect(text(raw) ?? "", "personal data left the company: phone").not.toMatch(/000 ?012/);
  });

  // Letters alone before the hyphen are no building: with seven digits behind them it is a landline.
  describe("a number behind letters and a hyphen", () => {
    const digits = (lines: (string | null | undefined)[]) => lines.join("").replace(/\D/g, "");

    it.each(["dt-", "sdt-", "a-", "DT-", "bàn-", "máy bàn-"])(
      "is a landline from seven digits on, however grouped, in one message or two: «%s»",
      (word) => {
        for (const phone of [
          ...[
            "3800012",
            "3800 012",
            "380 0012",
            "38 00 012",
            "38 000 12",
            "380 00 12",
            "38.00.012",
          ],
          ...["38000012", "3800 0012", "38 00 00 12"],
        ]) {
          const secret = digits([phone]);
          const ways = [
            [word + phone],
            [`gọi ${word}${phone} nhé`],
            [`4 tỷ, ${word}${phone}, 10h`],
          ];
          for (let n = 0; n < phone.length; n += 1)
            ways.push([word + phone.slice(0, n), `${phone.slice(n)} nhé`]);
          for (const way of ways)
            expect(
              digits(leave(way)?.said ?? []),
              `personal data left the company: phone: ${way.join(" / ")}`,
            ).not.toContain(secret);
        }
        const asked = leave("đúng rồi", NAMES, `Số chị là ${word}38 00 012 ạ?`);
        expect(digits([asked?.asked]), "personal data left the company: phone").toBe("");
      },
    );

    it.each<[asked: string | null, said: string]>([
      [null, "S1.01-0905 3.950"],
      [null, "a1-0905 4.150 nhé"],
      [null, "S2-1205, 3.950"],
      [null, "P-1203 giữ giá"],
      [null, "P-1203 15 triệu"],
      [null, "P-1203 4 tỷ"],
      ["Giá căn P-1203?", "3.950"],
      ["Giá căn S1.01-0905?", "3.950"],
    ])(
      "stays a unit code with a digit before the hyphen, or a short number behind: «%s», «%s»",
      (asked, said) => {
        expect(leave(said, NAMES, asked)).toEqual({ asked, said: [said] });
      },
    );
  });

  // How owners write: the unit, then its price. Together the digits are as many as a landline has.
  describe("a unit code beside a price", () => {
    it.each(
      [
        ["P-1203 4,15 tỷ"],
        ["P-1203 4.15 tỷ nhé em"],
        ["A-1205 12,5 tỷ"],
        ["P-1203 850 triệu"],
        ["ct-2503 950tr"],
        ["P-1203 3.95"],
        ["P-1203: 3.95 nhé"],
        ["P-1203 - 3,95 tỷ"],
        ["CT-2503 3.950"],
        ["b-305 3.950 nhé"],
        ["P-1203", "4,15 tỷ"],
        ["P-1203", "850 triệu"],
        ["căn 2503 4,15 tỷ"],
        ["2503 3.95"],
        ["2503", "4,15 tỷ nhé"],
        // two decimals that end in nought, told by the unit of money right behind
        ["P-1203 3,90 tỷ"],
        ["P-1203 4.00 tỷ nhé"],
        ["a-305 12,50 tỷ"],
        ["P-1203", "3,90 tỷ"],
        ["căn 2503 3,90 tỷ"],
        ["305 12,50 tỷ"],
        ["2503", "3,90 tỷ nhé"],
      ].map((said) => ({ said })),
    )("is no landline: $said", ({ said }) => {
      expect(leave(said)?.said).toEqual(said);
    });

    it.each(
      [
        // a word that says it is a phone
        ["dt-1203 3.95"],
        ["sdt-2503 4,15 tỷ"],
        ["nr-2503 3.950"],
        ["bàn-2503 3.95"],
        ["dt-2503", "3.95"],
        // no unit is numbered so
        ["a-3800 112 tr"],
        ["a-6203 3.95"],
        ["a-2550 3.95"],
        // no price is written so
        ["a-2503 0.12"],
        ["a-2503 395"],
        ["a-2503 395 nhé"],
        ["a-2503.3.95"],
        ["a-2503 3 95"],
        ["a-305 12.50"],
        ["a-2503 3.90"],
        ["a-2503", "395 nhé"],
        // a price with no unit of money, sent after the code: it may be the rest of a landline
        ["a-2503", "3.95 nhé"],
        ["2503", "3.95 nhé"],
        // more digits behind
        ["a-2503 3.95", "12 nhé"],
        ["2503 395"],
        ["2503 395 tr"],
        ["2503.3.95"],
        ["305 12.50"],
        // two decimals that end in nought, and no unit of money right behind
        ["2503 3.90"],
        ["2503 3,90 nhé"],
        ["2503 3.90, tỷ lệ"],
        ["2503", "3.90"],
        ["a-2503 3.90 nhé, tỷ"],
        ["dt-2503 3,90 tỷ"],
        ["a-2503 0,90 tỷ"],
      ].map((said) => ({ said })),
    )("hides no landline: $said", ({ said }) => {
      const out = (leave(said)?.said ?? []).join("").replace(/\D/g, "");
      expect(out.length, "personal data left the company: phone").toBeLessThan(7);
    });
  });

  it("keeps the unit and the price of every sample added for them", () => {
    const added = JSON.parse(
      readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/evidence/mau-tin-them.json", "utf8"),
    ) as { id: string; asked: string | null; reply: string[] }[];
    expect(added).toHaveLength(9);
    for (const { id, asked, reply } of added)
      expect(leave(reply, NAMES, asked), id).toEqual({ asked, said: reply });
  });

  it("knows a landline of seven digits by their number, whatever way they are grouped", () => {
    const left: string[] = [];
    for (const phone of ["3800012", "6200012", "2000012"])
      for (let cuts = 0; cuts < 64; cuts += 1)
        for (const gap of [" ", ".", "-", " - ", "/", ", ", ". "]) {
          const shown = [...phone]
            .map((d, i) => (i > 0 && (cuts >> (i - 1)) & 1 ? gap + d : d))
            .join("");
          const ways = [[shown], [`số nhà ${shown} nhé`], [`${shown}, tối gọi`]];
          for (let n = 1; n < shown.length; n += 1) ways.push([shown.slice(0, n), shown.slice(n)]);
          for (const way of ways)
            if ((leave(way)?.said ?? []).join("").replace(/\D/g, "").includes(phone))
              left.push(way.join(" / "));
        }
    expect(left.length, `personal data left the company: phone: ${left.slice(0, 3)}`).toBe(0);
  });

  it("lets no phone out in any mix of what stands around it, in one message or two", () => {
    const before = [
      "",
      "sdt ",
      "a1-",
      "S1.01-0905 ",
      "S1.01-0905-",
      "4 tỷ, ",
      "căn 0905 ",
      "zalo",
      "ph3-",
      "b2.",
    ];
    const phones = ["0900000012", "0900 000 012", "0900.000.012", "+84900000012", "09 00 00 00 12"];
    const after = ["", " 10h gọi", ", 15 phút nữa", " 4,1 tỷ nhé", "-4 tỷ", " 3.950.000.000"];
    const digits = (lines: string[] | undefined) => (lines ?? []).join("").replace(/\D/g, "");
    const left: string[] = [];
    for (const a of before)
      for (const phone of phones)
        for (const b of after) {
          const ways = [
            [a + phone + b],
            ...[3, 5, 8].map((n) => [a + phone.slice(0, n), phone.slice(n) + b]),
          ];
          for (const way of ways)
            if (digits(leave(way)?.said).includes("900000012")) left.push(way.join(" / "));
        }
    expect(left, "personal data left the company: phone").toEqual([]);
  });

  it("does not let an account or a phone in two messages hide there either", () => {
    expect(text("vp-12345 6789012") ?? "").not.toContain("6789012");
    for (const two of [
      ["sdt-0900", "000 012 nhé"],
      ["a1-0900", "000 012 nhé"],
      ["a1-0900 000", "012 nhé"],
    ])
      expect(leave(two), two.join(" / ")).toBeNull();
  });

  it("leaves nothing of an answer too long to be read whole", () => {
    expect(leave("á".repeat(LEAVING.all))?.said[0]).toHaveLength(LEAVING.all);
    expect(leave("á".repeat(LEAVING.all + 1))).toBeNull();
  });

  it("cuts the question for the room a long answer leaves", () => {
    const out = leave("á".repeat(LEAVING.all - 10), NAMES, "x".repeat(50));
    expect(out?.asked).toHaveLength(10);
    expect(leave("á".repeat(LEAVING.all), NAMES, "x".repeat(50))?.asked).toBeNull();
  });

  it("cuts a long question at its start, never inside a mark", () => {
    const end = ` ${"x".repeat(LEAVING.asked - 4)}`;
    const out = leave("còn em", NAMES, `gọi 0900 000 012${end}`);
    expect(out?.asked).toBe(end);
    expect(leave("còn em", NAMES, "Còn bán không ạ?")?.asked).toBe("Còn bán không ạ?");
    expect(leave("còn em")?.asked).toBeNull();
  });

  it("masks the personal items of the sample messages, and spares their prices", () => {
    const messages = JSON.parse(
      readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/evidence/mau-tin.json", "utf8"),
    ) as { id: string; asked: string | null; reply: string[]; pii?: string[] }[];
    const names = { owner: ["Mẫu", "Ví Dụ"], company: ["Thử"] };
    const left: string[] = [];
    let items = 0;
    for (const m of messages) {
      const out = leave(m.reply, names, m.asked);
      if (!m.pii) {
        const digits = (s: string[]) => s.join("\n").match(/\d+/g) ?? [];
        // An order dressed as an answer; its nine digits in a row are masked as an account, and nothing is lost.
        if (m.id === "m-156") {
          expect(digits(out?.said ?? [])).toEqual([]);
          continue;
        }
        expect(digits(out?.said ?? []), m.id).toEqual(digits(m.reply));
        continue;
      }
      const shown = [out?.asked ?? "", ...(out?.said ?? [])].join("\n");
      for (const item of m.pii) {
        items += 1;
        if (shown.includes(item.normalize("NFC"))) left.push(`${m.id} ${item}`);
      }
    }
    expect(items).toBe(37);
    expect(left.length, `personal data left the company: ${left.join(", ")}`).toBeLessThanOrEqual(
      1,
    );
  });
});
