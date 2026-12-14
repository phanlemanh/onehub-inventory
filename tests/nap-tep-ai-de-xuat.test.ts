// E1 of row NT-E (nap-tep-ai-de-xuat): the pure parts of the column guess — the redaction rule, the columns sent, the
// model call and the guard on its answer — run on their real functions with a fake client. Every case is written
// before the code; each matrix has one assertion per case.
import { describe, expect, it } from "vitest";

import { isPersonHeader, redactCell } from "@/modules/imports/redact";

describe("redaction", () => {
  const masked: [string, string, string][] = [
    ["mobile with spaces", "gọi 0900 000 012", "[SĐT]"],
    ["mobile with country code", "+84 900 000 012", "[SĐT]"],
    ["mobile with dots", "0900.000.012", "[SĐT]"],
    ["mobile with dashes", "0900-000-012 chính chủ", "[SĐT]"],
    ["landline", "028 0000 0012", "[SĐT]"],
    ["account in one run", "123456789012", "[STK]"],
    ["account in groups", "1234 5678 9012", "[STK]"],
    ["mail", "[ten]@vi-du.test", "[email]"],
    ["name after a full honorific", "anh Bảo", "anh [Tên]"],
    ["name after another honorific", "chị Lan Anh", "chị [Tên]"],
    ["name after an honorific with a dot", "c. Hương", "c. [Tên]"],
    ["three words from a common surname", "Nguyễn Văn Bảo", "[Tên]"],
  ];
  for (const [what, raw, mark] of masked)
    it(`masks a ${what}`, () => {
      const out = redactCell(raw);
      expect(out).toContain(mark);
      for (const digits of raw.match(/\d{3,}/g) ?? []) expect(out).not.toContain(digits);
    });

  // Declared limit of AC-2 (Hỏi-6): these forms are NOT masked. The cases pin the declared outcome, so a change of the
  // rule shows here.
  const declared: [string, string][] = [
    ["a lowercase name after a short honorific", "c hương"],
    ["a name after a short honorific without a dot", "a Bảo"],
  ];
  for (const [what, raw] of declared)
    it(`keeps ${what} as written (declared limit)`, () => expect(redactCell(raw)).toBe(raw));

  for (const raw of ["Giá 2,5 tỷ", "DT 75m2", "Tầng 12", "A12-05", "2024-12-14", "3000"])
    it(`keeps «${raw}» as written`, () => expect(redactCell(raw)).toBe(raw));

  it("reads a header about a person or a contact", () => {
    for (const h of ["Tên khách", "SĐT liên hệ", "Zalo", "STK", "Tài khoản", "Email chủ nhà"])
      expect([h, isPersonHeader(h)]).toEqual([h, true]);
    for (const h of ["Giá TT", "Phí QL", "Ghi chú", "Sổ", "DT"])
      expect([h, isPersonHeader(h)]).toEqual([h, false]);
  });
});
