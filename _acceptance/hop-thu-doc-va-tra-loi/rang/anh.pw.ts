// The frames E10U judges: the real inbox, signed in as a list agent of a made-up brokerage, with the real service and the
// stand-in for Zalo, brought to each state the way a person would come to it. Every state is saved at 360 and 1440, and two
// of them in the dark. What the states say, in all of them and at four sizes, is measured by tests/e2e/hop-thu.spec.ts.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import {
  box,
  enter,
  entryOf,
  makeInbox,
  noteBox,
  openInbox,
  PHONE,
  rowOf,
  search,
  send,
  tab,
} from "../../../tests/e2e-db/hop-thu-san";
import { button, until } from "../../../tests/e2e-db/zalo-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh } from "../../../tests/e2e/sua-trang";

const DIR = process.env["HOP_THU_ANH"]!;

/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
async function shot(page: Page, name: string, dark = false): Promise<void> {
  for (const [width, height] of [
    [360, 800],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await dungYen(page);
    await chupAnh(page, { path: `${DIR}/${name}-${width}.png`, style: NO_BADGE });
    if (!dark) continue;
    await page.emulateMedia({ colorScheme: "dark" });
    await dungYen(page);
    await chupAnh(page, { path: `${DIR}/${name}-${width}-dark.png`, style: NO_BADGE });
    await page.emulateMedia({ colorScheme: "light" });
  }
}

test("ảnh mọi trạng thái", async ({ page, baseURL }) => {
  test.setTimeout(480_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const w = await makeInbox(owner, baseURL!);
  const shows = (text: string) =>
    expect(page.getByText(text).first()).toBeVisible({ timeout: 40_000 });
  try {
    const a = await w.known("An", 1, "SA5 12.08");
    await w.unit(w.D, "S2 03.11", [a.contactId], { price: null });
    const b = await w.known("Bình", 2, "S1 07.02");
    const silent = await w.contact("Vân", [PHONE(3)]);
    await w.unit(w.D, "S3 05.05", [silent]);
    const none = await w.contact("Yến", [PHONE(4), PHONE(5)]);
    await w.unit(w.D, "S4 09.10", [none]);
    w.zalo.addPerson({ user: "zalo-van", phone: PHONE(3) });

    await enter(page, w.D.email);
    await shows("Sàn chưa nối Zalo");
    await shot(page, "not-connected");
    w.startService();
    await w.connect();
    await openInbox(page);
    await shows("Chưa có cuộc trò chuyện nào");
    await shot(page, "empty");
    w.zalo.message({ from: "nguoi-la", text: "Alo sàn ơi" });
    await shows("Có tin từ người chưa nhận ra.");
    await shot(page, "held");

    w.zalo.message({ from: a.user, text: "Căn 12.08 còn bán không em?" });
    w.zalo.message({ from: a.user, kind: "photo" });
    w.zalo.message({ from: b.user, text: "Tuần sau chị về, em qua lấy chìa khoá nhé" });
    await until(async () => (await w.entries(a.contactId)).length === 2, "no message", 40_000);
    await until(async () => (await w.entries(b.contactId)).length === 1, "no message", 40_000);
    await openInbox(page);
    await expect(rowOf(page, b)).toBeVisible();
    await shot(page, "list");
    await tab(page, "Chờ trả lời").click();
    await shot(page, "waiting");

    await openInbox(page, a);
    await send(page, "Dạ còn ạ. Giá vẫn 3,25 tỷ, chị cần em gửi thêm thông tin gì không?");
    await expect(entryOf(page, "Dạ còn ạ")).toContainText("Đã chuyển", { timeout: 40_000 });
    await tab(page, "Ghi chú nội bộ").click();
    await noteBox(page).fill("Chị bận buổi sáng, gọi sau 14 giờ.");
    await shot(page, "note");
    await button(page, "Lưu ghi chú").click();
    await expect(entryOf(page, "Chị bận buổi sáng")).toBeVisible();
    await tab(page, "Trả lời").click();
    w.zalo.answerNext({ refuse: 221 });
    await send(page, "Chiều nay em dẫn khách qua xem được không chị?");
    await shows("Chưa đi: Zalo từ chối tin này.");
    await shot(page, "not-sent");
    w.zalo.answerNext("broken");
    await send(page, "Khách hẹn 16 giờ chị nhé");
    await shows("Chưa rõ tin đã đi chưa.");
    await shot(page, "unclear", true);
    w.zalo.message({ from: a.user, text: "Ừ, 16 giờ chị có nhà" });
    await shows("Ừ, 16 giờ chị có nhà");
    await shot(page, "ready", true);
    await box(page).fill("a ".repeat(1_001));
    await button(page, "Gửi").click();
    await shows("Dài quá 2.000 ký tự.");
    await shot(page, "too-long");
    await box(page).fill("");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole("button", { name: /^SA5 12\.08/ }).click();
    await expect(page.getByRole("dialog", { name: "Căn của chủ nhà này" })).toBeVisible();
    await dungYen(page);
    await chupAnh(page, { path: `${DIR}/units-360.png`, style: NO_BADGE });

    await openInbox(page);
    await search(page).fill("không ai cả");
    await shot(page, "no-match");
    await search(page).fill("S3 05.05");
    await button(page, "Tìm trên Zalo").click();
    await shows("Chưa kết bạn với Zalo của sàn.");
    await shot(page, "found-silent");
    await search(page).fill("S4 09.10");
    await shot(page, "search");
    await button(page, "Tìm trên Zalo").click();
    await shows("Số này không có Zalo");
    await shot(page, "not-found");

    await openInbox(page, b);
    await button(page, "Xong").click();
    await expect(button(page, "Mở lại")).toBeVisible();
    await shot(page, "done");
    await w.renumber(b.contactId, PHONE(6));
    await openInbox(page, b);
    await shows("Số của chủ nhà đã đổi.");
    await shot(page, "number-changed");

    await openInbox(page, a);
    w.zalo.drop();
    await shows("đang tự nối lại");
    await shot(page, "lost");
    w.zalo.restore();
    await expect(button(page, "Gửi")).toBeVisible({ timeout: 90_000 });
    w.zalo.refuse();
    await shows("Zalo của sàn đã hết phiên.");
    await shot(page, "expired");
    await w.connect("own-2");
    await shows("Cuộc này thuộc số Zalo trước của sàn.");
    await shot(page, "old-account");
  } finally {
    await w.stop();
    await owner.end();
  }
});
