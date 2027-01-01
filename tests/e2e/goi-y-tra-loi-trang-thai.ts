// The sixteen rows of the inbox that row ZL-6 adds, from the state table the owner approved
// (_acceptance/tra-loi-thanh-ket-qua-goi/design.md): how to come to each, and the words that must be read there, written by hand
// from the table and never read from the code. The four rows of the settings page are in tests/e2e-db/goi-y-tra-loi-cong-tac.ts,
// where there is a company admin; the two of Today wait for row ZL-5.
import { expect, type Page } from "@playwright/test";

import type {
  NotRecorded,
  RecordedLine,
  ShownOffer,
  ShownOffers,
} from "../../src/modules/messaging/reply/view";
import { pressAnswer } from "./dung-yen";
import { callGone, callOpens, panel, saveCall } from "./goi-y-tra-loi-cuoc-goi";
import { ago, type Said } from "./hop-thu-du-lieu";
import type { State } from "./hop-thu-trang-thai";

const TALK = "/inbox/c0";
export const RECORD = "/conversations/t0/reply/record";
/** The place of «Ừ em», the owner's last words. */
const UNDER = 10;
const CODE = "SA5 12.08";
const LISTING = "00000000-0000-4000-8000-000000000000";
const SOON_MS = 30_000;
const at = String.raw`\d\d:\d\d`;
const press = (page: Page, name: string) =>
  pressAnswer(page.getByRole("button", { name, exact: true }));

/** The call of this unit is open, where this size takes it. */
export async function callOfUnit(page: Page): Promise<void> {
  await callOpens(page);
  await expect(panel(page), "the call is of another unit").toContainText(CODE);
}

const offer = (more: Partial<ShownOffer> = {}): ShownOffer => ({
  ...{ listingId: LISTING, unitCode: CODE, transaction: "sale", version: 1, outcome: "PriceKept" },
  ...{ from: 4_200_000_000, to: null, press: "save" },
  ...more,
});
/** The machine read this in the owner's last words. */
export const suggests =
  (offers: ShownOffers, under = UNDER) =>
  (all: Said) =>
    void (all.reply = { suggestion: { id: "s1", under, offers } });
export const one = (more: Partial<ShownOffer> = {}) =>
  suggests({ kind: "one", offer: offer(more) });
export const lowered = { outcome: "PriceLowered", to: 4_100_000_000 } as const;
export const line = (more: Partial<RecordedLine> = {}): RecordedLine => ({
  ...{
    listingId: LISTING,
    unitCode: CODE,
    transaction: "sale",
    outcome: "PriceKept",
    price: 4_200_000_000,
  },
  ...{ by: "[Tên] D", at: ago(0), under: UNDER },
  ...more,
});
export const four: ShownOffers = {
  kind: "pick",
  offers: ["SA5 12.08", "S2 03.11", "S1 21.05", "S9 09.09"].map((unitCode, n) =>
    offer({ unitCode, listingId: LISTING.replace(/0$/, String(n)) }),
  ),
};
const both =
  (...changes: ((all: Said) => void)[]) =>
  (all: Said) =>
    changes.forEach((change) => change(all));

const NEXT = ["Ghi kết quả", "Sửa", "Bỏ qua"];
const FROM = `Máy đoán từ tin này · ${CODE}`;
/** Pressed, and the sentence of its end is there. */
const pressed = (name: string, end: string) => async (page: Page) => {
  await press(page, name);
  await page.getByText(end).first().waitFor({ timeout: SOON_MS });
};
const refused = (row: NotRecorded, sentence: string): State => ({
  row,
  path: TALK,
  change: both(
    one(),
    (all) => void (all.told = row === "not-keeper" ? "forbidden" : { notRecorded: row }),
  ),
  then: pressed("Ghi kết quả", sentence),
  says: [sentence],
  hides: NEXT,
});
const unkept = (
  way: "claim" | "change" | "ask-lead",
  more: Pick<State, "says" | "hides">,
): State => ({
  row: "unkept",
  path: TALK,
  change: (all) => {
    all.talks["c0"]!.keptUnits.forEach((unit) => (unit.keeper = "none"));
    all.talks["c0"]!.unkept = [{ listingId: LISTING, unitCode: CODE, way }];
  },
  ...more,
  says: [`Căn ${CODE} chưa ai giữ, nên chưa ghi được kết quả từ tin này.`, ...more.says],
});

export const STATES: Record<string, State> = {
  kept: { path: TALK, change: one(), says: [FROM, "Giữ giá 4,2 tỷ", ...NEXT] },
  price: {
    path: TALK,
    change: one(lowered),
    says: [FROM, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", ...NEXT],
  },
  "price-up": {
    row: "price",
    path: TALK,
    change: one({ outcome: "PriceRaised", to: 4_400_000_000 }),
    says: ["Tăng giá: 4,2 tỷ lên 4,4 tỷ", ...NEXT],
    sameLook: true,
  },
  review: {
    path: TALK,
    change: one({ outcome: "Deposited", press: "review" }),
    says: [FROM, "Đã cọc", "Xem lại rồi ghi", "Sửa", "Bỏ qua"],
    hides: ["Ghi kết quả"],
  },
  pick: {
    path: TALK,
    change: suggests(four),
    says: [
      "Máy đoán từ tin này. Căn nào?",
      "Giữ giá",
      "Ghi cho SA5 12.08 · 4,2 tỷ",
      "Ghi cho S2 03.11 · 4,2 tỷ",
      "Ghi cho S1 21.05 · 4,2 tỷ",
      "Căn khác",
      "Bỏ qua",
    ],
    hides: ["Ghi cho S9 09.09 · 4,2 tỷ"],
  },
  saving: {
    path: TALK,
    change: both(one(), (all) => void (all.faults[RECORD] = "never")),
    then: pressed("Ghi kết quả", "Đang ghi…"),
    says: [FROM, "Giữ giá 4,2 tỷ", "Đang ghi…"],
    hides: NEXT,
  },
  saved: {
    path: TALK,
    change: both(one(), (all) => void (all.told = { recorded: line() })),
    then: pressed("Ghi kết quả", "Đã ghi cho"),
    says: [new RegExp(`Đã ghi cho SA5 12\\.08: Giữ giá 4,2 tỷ · \\[Tên\\] D, ${at}`)],
    hides: NEXT,
  },
  unsure: {
    path: TALK,
    change: both(one(), (all) => void (all.faults[RECORD] = "cut")),
    then: pressed("Ghi kết quả", "Chưa rõ đã ghi chưa"),
    says: ["Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.", "Ghi lại"],
    hides: NEXT,
  },
  "saved-before": {
    path: TALK,
    change: both(one(lowered), (all) => void (all.told = { recordedBefore: line() })),
    then: async (page) => {
      await press(page, "Sửa");
      await callOfUnit(page);
      await pressAnswer(saveCall(page));
      await expect(page.getByRole("log").getByText("Đã ghi trước đó").first()).toBeVisible({
        timeout: SOON_MS,
      });
      await callGone(page);
    },
    says: ["Đã ghi trước đó: Giữ giá 4,2 tỷ. Bản sửa chưa lưu."],
    hides: NEXT,
  },
  newer: refused("newer", "Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi."),
  // What was changed in the panel and not recorded stands under the reason, to copy.
  "newer-written": {
    row: "newer",
    path: TALK,
    change: both(one(lowered), (all) => void (all.told = { notRecorded: "newer" })),
    then: async (page) => {
      await press(page, "Sửa");
      await callOfUnit(page);
      await panel(page).getByRole("textbox", { name: "Giá mới" }).fill("4,15 tỷ");
      await pressAnswer(saveCall(page));
      await expect(
        page.getByRole("log").getByText("Chưa ghi: chủ nhà vừa nhắn thêm").first(),
      ).toBeVisible({ timeout: SOON_MS });
      const left = page.getByRole("log").getByRole("textbox", { name: `Giá mới · ${CODE}` });
      await expect(left).toHaveValue("4,15 tỷ");
      await callGone(page);
      await expect(left).not.toBeEditable();
    },
    says: [
      "Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi.",
      `Giá mới · ${CODE}`,
      "Bỏ thay đổi",
    ],
    hides: NEXT,
  },
  changed: refused("changed", "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi."),
  // Its price did not move: what the machine read still holds, and is offered again with the unit as it is now.
  "changed-other": {
    path: TALK,
    change: both(one(lowered), (all) => {
      all.told = { notRecorded: "changed" };
      const again = offer({ ...lowered, version: 2 });
      all.after = { suggestion: { id: "s1", under: UNDER, offers: { kind: "one", offer: again } } };
    }),
    then: pressed("Ghi kết quả", "Chưa ghi: căn vừa đổi."),
    says: [
      "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.",
      FROM,
      "Hạ giá: 4,2 tỷ còn 4,1 tỷ",
      ...NEXT,
    ],
  },
  "not-keeper": refused("not-keeper", "Chưa ghi: bạn không còn giữ căn này."),
  locked: refused("locked", "Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà."),
  "unkept-claim": unkept("claim", { says: ["Nhận căn"], hides: ["Đổi người giữ"] }),
  "unkept-change": unkept("change", { says: ["Đổi người giữ"], hides: ["Nhận căn"] }),
  "unkept-ask-lead": unkept("ask-lead", {
    says: ["Nhờ Trưởng nhóm chọn người giữ."],
    hides: ["Nhận căn", "Đổi người giữ"],
  }),
  failed: {
    path: TALK,
    change: both(one(), (all) => void (all.faults[RECORD] = 500)),
    then: pressed("Ghi kết quả", "Chưa ghi: sản phẩm đang lỗi."),
    says: ["Chưa ghi: sản phẩm đang lỗi.", "Ghi lại"],
    hides: NEXT,
  },
  none: { path: TALK, says: ["Ừ em"], hides: [FROM, ...NEXT] },
};
