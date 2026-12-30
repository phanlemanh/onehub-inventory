// The sentences of row ZL-6, word for word as the owner approved them (the state table of
// _acceptance/tra-loi-thanh-ket-qua-goi/design.md). They stand here and not beside the code because src/ holds no label
// written out (language.test.ts).
import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { readingLimits } from "@/modules/messaging/reply-http";
import type { RecordedLine, ShownOffer } from "@/modules/messaging/reply/view";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { READING_COPY, readingLine } from "@/modules/messaging/ui/copy";
import {
  offerTitle,
  pickButton,
  pickTitle,
  recordedBefore,
  recordedParts,
  REPLY_COPY,
} from "@/modules/messaging/ui/reply/copy";

import { STATES } from "./e2e/goi-y-tra-loi-trang-thai";

vi.mock("server-only", () => ({}));

const view = { on: false, shut: null, spent: false, perDay: 200 } as const;
const on = { ...view, on: true, by: "[Tên] Q", since: "2026-12-24T03:00:00.000Z" } as const;

describe("the switch for reading what owners reply", () => {
  it("is always followed by what leaves the company", () => {
    expect(READING_COPY.name).toBe("Gợi ý kết quả từ tin của chủ nhà");
    expect(READING_COPY.facts, "state sentence differs").toEqual([
      "Bật thì câu trả lời của chủ nhà và câu hỏi ngay trước đó được gửi cho Claude, một dịch vụ AI ở nước ngoài, khi Đầu chủ mở cuộc trò chuyện.",
      "Trước khi gửi, máy che số điện thoại, số tài khoản, số giấy tờ, email, tên chủ nhà và tên người của sàn. Vẫn có thể còn sót: tên người khác, tên viết không dấu, biệt danh, địa chỉ, số viết bằng chữ hoặc bị chữ chen giữa, và số tài khoản hay số giấy tờ không ghi rõ là số gì.",
      "Claude xoá trong 30 ngày, trừ khi luật đòi giữ hay tin bị gắn cờ vi phạm.",
      "Tắt thì không tin nào được gửi đi.",
    ]);
    expect(READING_COPY.failed(false)).toBe("Chưa tắt được. Bạn thử lại.");
    expect(READING_COPY.unsure(true)).toBe(
      "Chưa rõ đã bật chưa vì mất mạng. Tải lại trang để xem.",
    );
    expect(READING_COPY.unknown).toBe("Chưa rõ đang bật hay tắt. Tải lại trang để xem.");
  });

  it.each([
    [view, null],
    [on, "[Tên] Q bật ngày 24/12/2026."],
    [{ ...on, spent: true }, "Hôm nay sàn đã hết 200 lượt đọc tin. Mai máy đọc tiếp."],
    [{ ...view, shut: "no-key" }, "Chưa bật được: máy chủ chưa nối Claude."],
    [{ ...view, shut: "not-measured" }, "Chưa bật được: phần đọc tin chưa đo đạt mức đúng."],
    [
      { ...view, shut: "file-not-reviewed" },
      "Chưa bật được: phần hồ sơ gửi dữ liệu ra nước ngoài chưa xem xong.",
    ],
    [{ ...on, shut: "no-key" }, "Chưa bật được: máy chủ chưa nối Claude."],
  ] as const)("%o", (of, sentence) => {
    expect(readingLine(of), "state sentence differs").toBe(sentence);
  });

  it.each([[{}], [{ ANTHROPIC_API_KEY: "" }]])("says so on a server without a key: %o", (env) => {
    const { shut, perDay } = readingLimits(env);
    expect(readingLine({ ...view, shut, perDay })).toBe("Chưa bật được: máy chủ chưa nối Claude.");
  });

  it("never names a setting of the server in what a person reads", () => {
    const ofTheServer = /[A-Z]{2,}_|_[A-Z]|\benv\b|https?:|no-key|not-measured|file-not-reviewed/;
    expect("ANTHROPIC_API_KEY").toMatch(ofTheServer);
    for (const sentence of Object.values(READING_COPY.shut))
      expect(sentence).not.toMatch(ofTheServer);
  });
});

const TY = 1_000_000_000;
const offer = (outcome: ShownOffer["outcome"], more: Partial<ShownOffer> = {}): ShownOffer => ({
  listingId: "l1",
  unitCode: "S1.01-0905",
  transaction: "sale",
  version: 3,
  outcome,
  from: 4.2 * TY,
  to: null,
  press: "save",
  ...more,
});

describe("a suggestion under a message", () => {
  it("has the approved words for what does not depend on the unit", () => {
    expect(REPLY_COPY, "state sentence differs").toMatchObject({
      group: "Gợi ý từ tin này",
      which: "Máy đoán từ tin này. Căn nào?",
      record: "Ghi kết quả",
      review: "Xem lại rồi ghi",
      edit: "Sửa",
      dismiss: "Bỏ qua",
      others: "Căn khác",
      saving: "Đang ghi…",
      again: "Ghi lại",
      unsure: "Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.",
      unsureLeft: "Chưa rõ đã ghi chưa. Mở căn xem kết quả rồi hãy ghi lại.",
      failed: "Chưa ghi: sản phẩm đang lỗi.",
      not: {
        newer: "Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi.",
        moved:
          "Chưa ghi: cuộc này có tin vừa tới hay vừa được xếp lại, nên gợi ý cũ không còn chắc.",
        changed: "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.",
        "not-keeper": "Chưa ghi: bạn không còn giữ căn này.",
        locked: "Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà.",
      },
      claim: "Nhận căn",
      change: "Đổi người giữ",
      askLead: "Nhờ Trưởng nhóm chọn người giữ.",
    });
    expect(REPLY_COPY.from("S1.01-0905")).toBe("Máy đoán từ tin này · S1.01-0905");
    expect(REPLY_COPY.unkept("S1.01-0905")).toBe(
      "Căn S1.01-0905 chưa ai giữ, nên chưa ghi được kết quả từ tin này.",
    );
    expect(REPLY_COPY.moreUnkept(2)).toBe("còn 2 căn nữa");
  });

  it.each([
    [offer("PriceKept"), "Giữ giá 4,2 tỷ", "Ghi cho S1.01-0905 · 4,2 tỷ"],
    [
      offer("PriceLowered", { to: 4 * TY }),
      "Hạ giá: 4,2 tỷ còn 4 tỷ",
      "Hạ S1.01-0905 · 4,2 tỷ còn 4 tỷ",
    ],
    [
      offer("PriceRaised", { to: 4.4 * TY }),
      "Tăng giá: 4,2 tỷ lên 4,4 tỷ",
      "Tăng S1.01-0905 · 4,2 tỷ lên 4,4 tỷ",
    ],
    [
      offer("PriceLowered", { to: 3 * TY, press: "review" }),
      "Hạ giá: 4,2 tỷ còn 3 tỷ",
      "Xem lại S1.01-0905",
    ],
    [offer("Deposited", { press: "review" }), "Đã cọc", "Xem lại S1.01-0905"],
    [offer("StillPaused"), "Vẫn ngừng", "Ghi cho S1.01-0905"],
    [offer("PriceKept", { from: null }), "Giữ giá", "Ghi cho S1.01-0905"],
  ])("%o", (of, title, button) => {
    expect(offerTitle(of), "state sentence differs").toBe(title);
    expect(pickButton(of), "state sentence differs").toBe(button);
  });

  it("names what was understood once, for all the units it may be about", () => {
    const lower = offer("PriceLowered", { to: 4 * TY });
    expect(pickTitle([offer("PriceKept"), offer("PriceKept")])).toBe("Giữ giá");
    expect(pickTitle([lower, lower])).toBe("Hạ giá");
    expect(pickTitle([lower, offer("PriceRaised", { from: 3.5 * TY, to: 4 * TY })])).toBe(
      "Giá mới 4 tỷ",
    );
  });
});

describe("what was recorded", () => {
  const line: RecordedLine = {
    listingId: "l1",
    unitCode: "S1.01-0905",
    transaction: "sale",
    outcome: "PriceKept",
    price: 4.2 * TY,
    by: "[Tên] D",
    at: "2026-12-24T03:14:00.000Z",
    under: 4,
  };
  const now = new Date("2026-12-24T05:00:00.000Z");
  const said = (more: Partial<RecordedLine>, at = now) =>
    recordedParts({ ...line, ...more }, at).join("");

  it.each([
    [{}, "Đã ghi cho S1.01-0905: Giữ giá 4,2 tỷ · [Tên] D, 10:14"],
    [
      { outcome: "PriceLowered", price: 4.1 * TY },
      "Đã ghi cho S1.01-0905: Hạ giá còn 4,1 tỷ · [Tên] D, 10:14",
    ],
    [
      { outcome: "PriceRaised", price: 4.4 * TY },
      "Đã ghi cho S1.01-0905: Tăng giá lên 4,4 tỷ · [Tên] D, 10:14",
    ],
    // The price of the unit is no part of what was said here.
    [{ outcome: "Deposited" }, "Đã ghi cho S1.01-0905: Đã cọc · [Tên] D, 10:14"],
    [{ unitCode: "" }, "Đã ghi cho một căn đã xoá: Giữ giá 4,2 tỷ · [Tên] D, 10:14"],
  ] as [Partial<RecordedLine>, string][])("%o", (more, sentence) => {
    expect(said(more), "state sentence differs").toBe(sentence);
  });

  // The book has no unit to let yet (listings/reply-units.ts), so no screen shows the second column today.
  it.each([
    ["SoldElsewhere", "Chủ bán nơi khác", "Cho thuê nơi khác"],
    ["OwnerResumed", "Chủ bán lại", "Chủ cho thuê lại"],
    ["DepositFell", "Cọc bể, bán lại", "Cọc bể, thuê lại"],
  ] as const)("%s has its own word on a unit to let, as in the panel", (outcome, sale, lease) => {
    for (const [transaction, word] of [
      ["sale", sale],
      ["lease", lease],
    ] as const) {
      const of = offer(outcome, { transaction, from: 15_000_000 });
      const wrong = `the word of another kind of unit: ${transaction}`;
      expect(offerTitle(of), wrong).toBe(word);
      expect(pickTitle([of, of]), wrong).toBe(word);
      expect(CALL_COPY.outcome(outcome, transaction), "the panel says it otherwise").toBe(word);
      expect(said({ outcome, transaction, price: null }), wrong).toBe(
        `Đã ghi cho S1.01-0905: ${word} · [Tên] D, 10:14`,
      );
      expect(recordedBefore({ ...line, outcome, transaction, price: null }), wrong).toBe(
        `Đã ghi trước đó: ${word}. Bản sửa chưa lưu.`,
      );
    }
    expect(
      pickTitle([offer(outcome), offer(outcome, { transaction: "lease" })]),
      "one unit for sale and one to let",
    ).toBe(`${sale} / ${lease}`);
  });

  it("names the day once it is another one", () => {
    expect(said({}, new Date("2026-12-26T05:00:00.000Z"))).toBe(
      "Đã ghi cho S1.01-0905: Giữ giá 4,2 tỷ · [Tên] D, 10:14 ngày 24/12/2026",
    );
  });

  it("says that an edit made after it is not saved", () => {
    expect(recordedBefore(line), "state sentence differs").toBe(
      "Đã ghi trước đó: Giữ giá 4,2 tỷ. Bản sửa chưa lưu.",
    );
  });
});

describe("the scenes of the inbox", () => {
  // The rows of Today wait for row ZL-5; the switch has its own scenes.
  it("walk every row of the approved table", () => {
    const table = readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/design.md", "utf8");
    const rows = [...table.matchAll(/^\| ST-inbox-suggest-(\S+) \|/gm)].map(([, id]) => id!);
    const walked = new Set(Object.entries(STATES).map(([name, { row }]) => row ?? name));
    expect(rows).toHaveLength(16);
    expect([...walked].sort(), "a row of the table is not walked").toEqual([...rows].sort());
  });
});
