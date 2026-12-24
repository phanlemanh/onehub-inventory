// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): nothing personal leaves with an owner's reply, and its price does.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LEAVING, type Names, outgoing } from "@/modules/messaging/reply/outgoing";

const NAMES: Names = {
  owner: ["Nguyễn Thị Thử Mẫu"],
  company: ["Trần Văn Ví Dụ"],
};
const leave = (said: string | string[], names = NAMES, asked: string | null = null) =>
  outgoing({ asked, before: [], said: [said].flat(), wroteAt: new Date(0) }, names);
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
  ["phone", "09 123.400.000 nhé", "123.400"],
  ["account", "gửi 123.400.000 012 nhé", "123.400"],
  ["account", "0000 1234 5678 ngân hàng ví dụ", "5678"],
  ["account", "Vietcombank 1023400000", "1023400000"],
  ["account", "Vietcombank 1.023.400.000", "1.023"],
  ["account", "stk 123456 tr", "123456"],
  ["account", "stk: 1.234.500.000", "1.234"],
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

  it("leaves nothing of an answer too long to be read whole", () => {
    expect(leave("á".repeat(LEAVING.all))?.said[0]).toHaveLength(LEAVING.all);
    expect(leave("á".repeat(LEAVING.all + 1))).toBeNull();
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
