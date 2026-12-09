import { describe, expect, it } from "vitest";

import { callHref, maskedPhone, phoneTail, readPhone, showPhone } from "./phone";

describe("phone rule (row 13, AC-3)", () => {
  const same = [
    "0900000012",
    "0900 000 012",
    "0900.000.012",
    "0900-000-012",
    " (0900) 000 012 ",
    "+84900000012",
    "+84 900 000 012",
    "84900000012",
  ];
  it.each(same)("reads «%s» as 0900000012", (typed) => {
    expect(readPhone(typed)).toEqual({ ok: true, digits: "0900000012" });
  });

  const wrong = [
    "090",
    "0900 000 01a",
    "09000000123",
    "",
    "   ",
    "1900000012",
    "+85900000012",
    "0900+000012",
  ];
  it.each(wrong)("số sai: refuses «%s»", (typed) => {
    expect(readPhone(typed)).toEqual({ ok: false });
  });

  it("shows, masks and links a kept number", () => {
    expect(showPhone("0900000012")).toBe("0900 000 012");
    expect(phoneTail("0900000012")).toBe("012");
    expect(maskedPhone("012")).toBe("•••• ••• 012");
    expect(callHref("0900000012")).toBe("tel:0900000012");
  });
});
