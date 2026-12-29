// «Đổi người giữ» of a unit's record is one box, and who hears the screen finds it. Beside a conversation two places stand for it:
// the record and the owner's words (row ZL-6). Drawn in both, the boxes lay one on the other and hid each other from a
// screen reader, while the eye saw one. A role is asked of the page here on purpose: what is hidden from a reader has none.
import { join } from "node:path";

import { expect, type Page } from "@playwright/test";

import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { pageReady } from "../e2e/sua-trang";
import { letGo, runAll, type Scenes } from "./giao-san";
import {
  desk,
  due,
  edit,
  offered,
  openToday,
  press,
  RECORD,
  said,
  says,
  seller,
  unitOf,
  workOf,
} from "./goi-y-tra-loi-san";
import { enter, openInbox } from "./hop-thu-san";

const SCENES: Scenes = {};
const scene = desk(SCENES);
const CODE = "S1.01-0905";
const HEIGHT = { 1440: 900, 1024: 768, 768: 1024 } as const;
const WIDTHS = [1440, 1024, 768] as const;

/** The pictures of the record of this row are taken on the way, when they are asked for. */
const PICTURES = process.env["MOT_HOP_ANH"];
async function picture(page: Page, name: string): Promise<void> {
  if (!PICTURES) return;
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    await page.screenshot({ path: join(PICTURES, `${name}-${colorScheme}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const drawn = (page: Page) => page.locator('[data-slot="keeper-change"]');
const heard = (page: Page, code = CODE) =>
  page.getByRole("dialog", { name: `Đổi người giữ ${code}` });

async function oneBox(page: Page, code = CODE): Promise<void> {
  await expect(drawn(page).first(), "no box came up").toBeVisible();
  // The people to choose from are read once the box stands, and a second box would come with the first.
  await expect(drawn(page).first().locator("#keeper-change-agent")).toBeVisible();
  await dungYen(page);
  expect(await drawn(page).count(), "the box stands more than once").toBe(1);
  await expect(heard(page, code), "a screen reader finds no box").toHaveCount(1);
  await expect(
    heard(page, code).getByRole("combobox"),
    "a screen reader finds nobody to choose",
  ).toHaveCount(1);
  await expect(
    heard(page, code).getByRole("button", { name: "Thôi", exact: true }),
    "a screen reader finds no way out",
  ).toHaveCount(1);
}

async function fromTheRecord(page: Page): Promise<void> {
  const more = page.locator('[data-slot="record-more"]').filter({ visible: true });
  await more.getByRole("button").click();
  await page.getByRole("menuitem", { name: /^Đổi người giữ/ }).click();
}

async function gone(page: Page): Promise<void> {
  await expect(drawn(page), "the box stays after «Thôi»").toHaveCount(0);
  await dungYen(page);
  expect(await drawn(page).count(), "the box came up again").toBe(0);
}

/** Chooses F and saves with two presses, as a hand that doubts does; the unit goes to F, once. */
async function changesOnce(
  page: Page,
  w: Parameters<Parameters<typeof scene>[2]>[1],
  listing: string,
  code = CODE,
): Promise<void> {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes("/list-agent")) sent.push(r.url());
  });
  await heard(page, code).getByRole("combobox").click();
  await page.getByRole("option", { name: w.F.name }).click();
  await heard(page, code).getByRole("button", { name: "Đổi người giữ", exact: true }).dblclick();
  await expect(drawn(page), "the box stays after the change").toHaveCount(0);
  const [kept] = await w.rows<{ id: string | null }>(
    "select list_agent_user_id::text as id from listings where id = $1",
    [listing],
  );
  expect(kept?.id, "the unit is not F's").toBe(w.F.id);
  expect(sent, "changed more than once").toHaveLength(1);
}

for (const width of WIDTHS)
  scene(`hộp thư ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
    await said(w, a, "Căn để 4 tỷ 1 nhé em");
    await enter(page, w.D.email, a);
    await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
    await edit(page);
    await fromTheRecord(page);
    await oneBox(page);
    await picture(page, `hop-thu-${width}`);
    await heard(page).getByRole("button", { name: "Thôi", exact: true }).click();
    await gone(page);
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

scene("hộp thư: nút dưới tin vẫn mở hộp khi chưa có hồ sơ nào", 420_000, async (page, w) => {
  const a = await seller(w, 1, CODE);
  await letGo(w, a.listing);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Căn để 4 tỷ 1 nhé em");
  await enter(page, w.G.email, a);
  const button = page.getByRole("log").getByRole("button", { name: "Đổi người giữ" });
  await pressAnswer(button);
  await oneBox(page);
  await heard(page).getByRole("button", { name: "Thôi", exact: true }).click();
  await gone(page);
  await pressAnswer(button);
  await oneBox(page);
  await changesOnce(page, w, a.listing);
});

scene("hộp thư: nút dưới tin, khi hồ sơ của căn khác đang mở", 420_000, async (page, w) => {
  const other = "S1.01-0906";
  const a = await seller(w, 1, CODE);
  const b = await w.unit(w.F, other, [a.contactId], { price: 4_200_000_000 });
  await letGo(w, b);
  await w.leads(w.D, true);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Căn ${CODE} để 4 tỷ 1 nhé em`);
  await enter(page, w.D.email, a);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
  await edit(page);
  await pressAnswer(page.getByRole("log").getByRole("button", { name: "Đổi người giữ" }));
  await oneBox(page, other);
  await changesOnce(page, w, b, other);
});

for (const width of WIDTHS)
  scene(`bảng hàng ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    await enter(page, w.D.email, a);
    await page.goto(`/inventory?record=${a.listing}`);
    await pageReady(page);
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

for (const width of [1440, 1024] as const)
  scene(`hôm nay ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    await due(w);
    await enter(page, w.D.email, a);
    await openToday(page);
    await pressAnswer(workOf(page, a).getByRole("button", { name: /^Ghi cuộc gọi/ }));
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

// The last that is left to read of a call, once the unit is gone from every list.
scene("dòng đã ghi của một căn đã xoá: nói đã xoá, không dẫn đi đâu", 420_000, async (page, w) => {
  const a = await seller(w, 1, CODE);
  await w.leads(w.D, true);
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Để 4 tỷ 1 nhé em");
  await enter(page, w.D.email, a);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
  await pressAnswer(press(page, RECORD));
  const recorded = page.getByRole("log").locator('[data-slot="reply-block"]');
  await says(page, /Đã ghi cho S1\.01-0905: Hạ giá còn 4,1 tỷ/);
  await expect(recorded.getByRole("link", { name: CODE }), "no way to the unit").toHaveCount(1);

  const { version } = await unitOf(w, a.listing);
  const gone = await page.request.delete(`/api/v1/listings/${a.listing}`, { data: { version } });
  expect(gone.status(), await gone.text()).toBe(204);
  await openInbox(page, a);
  await says(
    page,
    /Đã ghi cho một căn đã xoá: Hạ giá còn 4,1 tỷ · \[Tên\] D, \d\d:\d\d/,
    "the removed unit is not said",
  );
  await expect(recorded.getByRole("link"), "a way to a record nobody can open").toHaveCount(0);
  await picture(page, "can-da-xoa-1440");
});

runAll(SCENES);
