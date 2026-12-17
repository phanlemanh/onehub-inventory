// Row 18b: the scan the browser tests use to say «no number is left here». It must see a number however it is written, and
// must not make one out of two values that stand side by side.
import { describe, expect, it } from "vitest";

import { carriesNumber } from "./carries-number";

const NUMBER = "0900000012";

describe("carriesNumber", () => {
  it.each([
    "0900000012",
    "0900 000 012",
    "0900\u00a0000\u00a0012",
    "0900.000.012",
    "0900-000-012",
    "(0900) 000 012",
    "+84 900 000 012",
    "tel:+84900000012",
    '{"phones":["0900000012"]}',
    '{\\"phones\\":[\\"0900 000 012\\"]}',
  ])("sees the number written as %s", (text) => {
    expect(carriesNumber(`trước ${text} sau`, NUMBER)).toBe(true);
  });

  // The page's own answer, as read on 16/12: the price of one listing, then the id of the next, which starts 012 in one
  // company out of a thousand. The old scan, every character but the digits taken out, reads the number there.
  it("does not join a price with the id after it, where the old scan did", () => {
    const answer =
      '\\"custom.netToSeller\\":7777900000},{\\"custom.huong_view\\":\\"Phố\\",\\"id\\":\\"012c79e8-e51b-5620-a482-ab1ab45de5c1\\"';
    const oldScan = (text: string) => text.replace(/\D/g, "").includes(NUMBER.slice(-9));
    expect(oldScan(answer)).toBe(true);
    expect(carriesNumber(answer, NUMBER)).toBe(false);
    expect(carriesNumber(`${answer},\\"phone\\":\\"0900 000 012\\"`, NUMBER)).toBe(true);
  });

  it("does not see another number", () => {
    expect(carriesNumber("0900 000 011, 0900 000 013", NUMBER)).toBe(false);
  });
});
