// What a row of Today says after a question (row ZL-5, E5): the unit stays where it was, under those nobody asked about, and only a call
// settles it. The mark goes with the unit, and a new round begins without it.
import { expect, type Page } from "@playwright/test";

import { into, pagesOf, type Scenes } from "./giao-san";
import {
  arrived,
  askedOn,
  askFor,
  counts,
  drawer,
  dueToday,
  enterToday,
  openToday,
  order,
  ownerOf,
  rowOn,
  wroteBefore,
} from "./nhan-chu-nha-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

/** Writes the result of a call down, in the panel that was there before this row. */
async function call(page: Page, of: { listing: string }, result: RegExp): Promise<void> {
  await rowOn(page, of)
    .getByRole("button", { name: /^Ghi cuộc gọi · / })
    .click();
  await drawer(page).getByRole("button", { name: result }).click();
  await drawer(page).getByRole("button", { name: /^Lưu/ }).click();
  await expect(drawer(page)).toHaveCount(0);
}

scene("E5 · nhắn không phải là đã hỏi; ghi cuộc gọi mới xong việc", 420_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11");
  const c = await ownerOf(w, "C", 3, "S3 07.02", { status: "Hold" });
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  await wroteBefore(w, c);
  await enterToday(page, w.D.email);
  const before = await counts(page);
  expect(before).toHaveLength(2);
  await askFor(page, a);
  await arrived(page, a);
  await askFor(page, c);
  await arrived(page, c);
  expect(await counts(page), "a question was counted as a call").toEqual(before);
  await openToday(page);
  expect(await counts(page), "a question was counted as a call").toEqual(before);
  expect(await order(page), "whoever is waited for stands last").toEqual([
    b.listing,
    a.listing,
    c.listing,
  ]);
  await expect(askedOn(page, b)).toHaveCount(0);

  await call(page, a, /Không nghe máy/);
  await openToday(page);
  await expect(askedOn(page, a), "nobody answered the call, so the question stands").toContainText(
    "chờ chủ nhà",
  );
  await call(page, a, /Giữ giá/);
  await expect(rowOn(page, a)).toHaveCount(0);

  // Weeks later the unit is due again: a new round, and what was asked in the one before is not part of it.
  await w.pass(25 * 86_400);
  await w.owner.query(
    "update owner_calls set called_at = called_at - interval '25 days' where listing_id = $1",
    [a.listing],
  );
  await w.owner.query(
    "update listings set last_confirmed_at = last_confirmed_at - interval '15 days' where id = $1",
    [a.listing],
  );
  await dueToday(w, a.listing);
  await openToday(page);
  await expect(rowOn(page, a)).toBeVisible();
  await expect(askedOn(page, a), "stale mark in a new round").toHaveCount(0);
});

scene("E5 · căn đổi người giữ: dấu đi theo căn", 420_000, async (page, w, browser) => {
  const { D, E } = w;
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  const pages = await pagesOf(browser, page, { D, E });
  await openToday(page);
  await askFor(page, a);
  await arrived(page, a);
  const mark = await askedOn(page, a).textContent();
  await openToday(pages.E);
  await expect(rowOn(pages.E, a)).toHaveCount(0);
  await w.handOver(a.listing, E);
  await openToday(pages.E);
  await expect(askedOn(pages.E, a)).toHaveText(mark!);
  await openToday(page);
  await expect(rowOn(page, a), "the unit is still with whoever kept it").toHaveCount(0);
});
