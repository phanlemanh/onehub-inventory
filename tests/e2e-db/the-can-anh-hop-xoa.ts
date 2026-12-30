// What the box that erases a person says of the photos they sent (row ZL-7, E8, AC-8), signed in as the team lead on the real doors:
// which go and which stay, before anything is pressed; the way to a photo that stays; and nothing erased on a list nobody read. What
// the erase then leaves is measured in the-can-anh-xoa.ts.
import { expect, type Page } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { panel, part, tiles } from "./anh-can-the-gioi";
import { into, type Crew, type Scenes } from "./giao-san";
import { another, door } from "./hop-thu-san";
import { changes, ONE, photosOf, SEEN, TWO } from "./the-can-anh-san";
import { erasedWell, sixPhotos } from "./the-can-anh-xoa";
import { until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const box = (page: Page) => page.getByRole("dialog");
const erase = (page: Page) => box(page).getByRole("button", { name: "Xoá tên và số", exact: true });
export async function openBox(page: Page, name: string): Promise<void> {
  await page.goto("/contacts");
  await page.getByRole("button", { name: `Việc với ${name}`, exact: true }).click();
  await page.getByRole("menuitem", { name: "Xoá tên và số" }).click();
  await expect(box(page)).toBeVisible();
}
const isErased = async (w: Crew, contact: string) =>
  (
    await w.rows<{ erased: boolean }>(
      "select full_name is null as erased from contacts where id = $1",
      [contact],
    )
  )[0]!.erased;

scene(
  "E8 · hộp xoá nêu ảnh nào mất, ảnh nào ở lại, và mở đúng ảnh ấy",
  420_000,
  async (page, w, browser) => {
    const t = await sixPhotos(page, w);
    const lead = await another(browser, page, w.G.email);
    const before = await photosOf(w, t.one);
    const list = `/contacts/${t.contact}/photos`;
    expect((await door(page, "GET", list)).status, "read by who may not erase").toBe(403);
    expect((await door(lead, "GET", list)).status).toBe(200);

    await openBox(lead, "[Tên] A");
    const words = box(lead);
    await expect(words).toContainText("1 ảnh Nội bộ: xoá hẳn.", SEEN);
    await expect(words).toContainText("1 ảnh Gửi được: giữ lại, vì căn đang dùng.");
    await expect(words, "a photo of a removed unit is said to stay").not.toContainText(TWO);
    const link = words.getByRole("link", { name: `Mở ảnh ở căn ${ONE}`, exact: true });
    await expect(link).toHaveCount(1);
    const seen = await words
      .locator("img")
      .evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth));
    expect(seen, "the photo that stays is not shown").toBeGreaterThan(0);

    const opened = lead.waitForEvent("popup");
    await link.click();
    const unit = await opened;
    await expect(panel(unit).locator('[data-slot="listing-record"]')).toBeVisible(SEEN);
    const theirs = tiles(unit).and(unit.locator(`[data-photo-id="${t.stays}"]`));
    await expect(theirs, "the link does not come to the photo").toBeFocused(SEEN);
    await expect(theirs).toBeInViewport();
    await expect(part(unit).getByRole("tab", { selected: true })).toContainText("Gửi được");
    await expect(unit).not.toHaveURL(/photo=/);
    expect((await changes(unit, t.stays, { action: "remove" })).status).toBe(200);

    // The box still shows the list of before when it is pressed without the tab having been left.
    await pressAnswer(erase(lead));
    const alert = words.getByRole("alert");
    await until(
      async () => (await alert.count()) > 0 || (await isErased(w, t.contact)),
      "the press came to nothing",
      SEEN.timeout,
    );
    expect(await isErased(w, t.contact), "erased on a list nobody saw").toBe(false);
    await expect(alert).toContainText("vừa đổi nên chưa xoá gì");
    await expect(words).not.toContainText("Gửi được:");
    await expect(link).toHaveCount(0);

    // Back with «Hoàn tác»: it is named again, and now the same list is pressed.
    expect((await changes(unit, t.stays, { action: "restore" })).status).toBe(200);
    await pressAnswer(erase(lead));
    await expect(link).toHaveCount(1, SEEN);
    await pressAnswer(erase(lead));
    await expect(words).toHaveCount(0, SEEN);
    expect(await isErased(w, t.contact)).toBe(true);
    await erasedWell(page, lead, w, t, before);
  },
);

scene(
  "E8 · hộp xoá: danh sách chưa đọc được thì chưa có nút xoá",
  300_000,
  async (page, w, browser) => {
    const t = await sixPhotos(page, w);
    const lead = await another(browser, page, w.G.email);
    const door = "**/api/v1/messaging/contacts/*/photos";
    for (const status of [401, 403, 409, 500, 0]) {
      await lead.unrouteAll({ behavior: "ignoreErrors" });
      await lead.route(door, (route) =>
        status ? route.fulfill({ status, json: { error: "x" } }) : route.abort(),
      );
      await openBox(lead, "[Tên] A");
      await expect(box(lead)).toContainText(
        status === 401 ? "phiên đăng nhập đã hết" : "Chưa đọc được ảnh người này gửi.",
        SEEN,
      );
      await expect(erase(lead), "erase before the list is read").toHaveCount(0);
      await box(lead).getByLabel("Ngày nhận yêu cầu").press("Enter");
      expect(await isErased(w, t.contact), "erase before the list is read").toBe(false);
    }
    await lead.unrouteAll({ behavior: "ignoreErrors" });
    await box(lead).getByRole("button", { name: "Thử lại" }).click();
    await expect(box(lead)).toContainText("1 ảnh Nội bộ: xoá hẳn.", SEEN);
    await expect(erase(lead)).toBeVisible();
    expect(await isErased(w, t.contact)).toBe(false);
  },
);
