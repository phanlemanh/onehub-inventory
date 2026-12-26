// The button «Nhắn» beside the one that was there (row ZL-5, E1): on every row whose owner has a number, in both frames, on a wide
// screen and on a phone, and nowhere while the brokerage has no Zalo.
import { expect, type Page } from "@playwright/test";

import { into, type Scenes } from "./giao-san";
import {
  askBox,
  drawer,
  dueToday,
  enterToday,
  openToday,
  ownerOf,
  rowOn,
  writeOn,
} from "./nhan-chu-nha-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const SIZES = [
  { width: 1440, height: 900 },
  { width: 360, height: 800 },
];
/** The buttons of the rows but for «Nhắn», by row: what was there before. */
const others = async (page: Page, listings: readonly string[]) => {
  const all: string[][] = [];
  for (const listing of listings) {
    const names = await rowOn(page, { listing })
      .getByRole("button")
      .evaluateAll((found) =>
        found.map((one) => `${one.textContent}|${one.getAttribute("aria-label")}`),
      );
    all.push(names.filter((name) => !name.startsWith("Nhắn|")));
  }
  return all;
};

scene("E1 · năm trạng thái Zalo, hai khung, hai khổ", 420_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11", { status: "Hold" });
  // A contact in use always has a number, so the only owner nobody can reach is one who is in use no more.
  const gone = await w.contact("Đã gỡ", ["0900000088"]);
  const without = await w.unit(w.D, "MAU 04", [gone]);
  await w.owner.query("alter table contacts disable trigger user");
  await w.owner.query("update contacts set removed_at = now(), removed_by = $2 where id = $1", [
    gone,
    w.G.id,
  ]);
  await w.owner.query("alter table contacts enable trigger user");
  await dueToday(w, without);
  const alone = await w.unit(w.D, "MAU 05", []);
  await dueToday(w, alone, "Hold");
  const all = [a.listing, b.listing, without, alone];
  await enterToday(page, w.D.email);
  /**
   * Today, with every button in its last words. A phone asks for each unit whether anybody has a number, and changes the
   * button of the one nobody owns once it knows.
   */
  const settled = async (at: { width: number }) => {
    await openToday(page);
    if (at.width < 768)
      await expect(
        rowOn(page, { listing: alone }).getByRole("button", { name: /^Chưa có số chủ nhà · / }),
      ).toBeVisible();
  };

  for (const size of SIZES) {
    await page.setViewportSize(size);
    // Never connected.
    await w.owner.query("delete from messaging_channels where company_id = $1", [w.companyId]);
    await settled(size);
    for (const listing of all) await expect(rowOn(page, { listing })).toHaveCount(1);
    const before = await others(page, all);
    expect(before.flat().length, "no button was there").toBeGreaterThanOrEqual(all.length);

    for (const state of ["never", "connected", "dropped", "expired", "disconnected"] as const) {
      if (state !== "never") await w.put(state);
      await settled(size);
      const has = state === "never" || state === "disconnected" ? 0 : 1;
      const at = `${state} at ${size.width}`;
      for (const one of [a, b])
        await expect(
          writeOn(page, one),
          `message button without a channel: ${at}, ${one.code}`,
        ).toHaveCount(has);
      for (const [code, listing] of [
        ["MAU 04", without],
        ["MAU 05", alone],
      ] as const)
        await expect(
          writeOn(page, { listing }),
          `message button without a number: ${code}, ${at}`,
        ).toHaveCount(0);
      await expect
        .poll(() => others(page, all), { message: `the buttons that were there changed: ${at}` })
        .toEqual(before);
    }
  }

  // The button that was there opens what it opened before.
  await page.setViewportSize(SIZES[0]!);
  await w.put("connected");
  await openToday(page);
  await rowOn(page, a)
    .getByRole("button", { name: /^Ghi cuộc gọi · / })
    .click();
  await expect(drawer(page).getByRole("button", { name: /Giữ giá/ })).toBeVisible();
  await expect(askBox(page)).toHaveCount(0);
});
