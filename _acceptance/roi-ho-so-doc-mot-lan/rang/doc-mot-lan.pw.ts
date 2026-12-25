// E1 and E2 of roi-ho-so-doc-mot-lan: the spec's `leftEdit`, before and after the row, on a page of the bench's own. The
// page holds the record panel as the app draws it: its slot, the record's id, the edit foot inside.
import { expect, test, type Page } from "@playwright/test";

import { baseRev, load } from "./ham.mjs";

type Read = { leftEdit: (page: Page) => Promise<boolean>; MIDDLE: string };
const now = load() as Read;
const before = load(baseRev()) as Read;
const { MIDDLE } = now;
const box = "position:fixed;width:300px;height:200px";
const panel = (id: string | null, { foot = true, style = "", slot = "record-panel" } = {}) =>
  `<div data-slot="${slot}" ${id ? `data-record-id="${id}"` : ""} style="${box};${style}">hồ sơ${
    foot ? '<div data-slot="record-edit-foot">Thôi · Lưu</div>' : ""
  }</div>`;
const LEAVE = `<div data-slot="record-leave" role="alertdialog" style="${box}">Bỏ thay đổi?</div>`;

/**
 * The same page to the function, but the panel is taken away right after the read that says it shows: for the old function
 * that is `isHidden`, and its next question is the attribute.
 */
function closesAfterFirstLook(page: Page): Page {
  const close = () =>
    page.locator('[data-slot="record-panel"]').evaluateAll((all) => all.forEach((e) => e.remove()));
  const own = <T extends object>(on: T, over: Partial<Record<string, unknown>>): T =>
    new Proxy(on, {
      get: (t, k) =>
        over[k as string] ?? ((v) => (typeof v === "function" ? v.bind(t) : v))(Reflect.get(t, k)),
    });
  const thenClose = async (read: Promise<unknown>) => {
    const got = await read;
    if (got === false) await close();
    return got;
  };
  return own(page, {
    evaluate: (...a: Parameters<Page["evaluate"]>) => thenClose(page.evaluate(...a)),
    locator: (selector: string) => {
      const at = page.locator(selector);
      return selector.includes('"record-panel"')
        ? own(at, { isHidden: () => thenClose(at.isHidden()) })
        : at;
    },
  });
}

/** The spec's own wait (its line «left after …»), and what it said when it gave up. */
async function waitLeft(page: Page, read: Read): Promise<string | null> {
  try {
    await expect.poll(() => read.leftEdit(page), { message: "left after Đóng" }).toBe(true);
    return null;
  } catch (e) {
    // eslint-disable-next-line no-control-regex
    return String((e as Error).message).replace(/\u001b\[\d+m/g, "");
  }
}

test("đóng giữa hai lần đọc · hôm nay: the panel closes right after a read and the wait still ends", async ({
  page,
}) => {
  await page.setContent(panel(MIDDLE));
  expect(await waitLeft(closesAfterFirstLook(page), now)).toBeNull();
});

test("đóng giữa hai lần đọc · bản cũ: the same page hangs the old read for the whole wait", async ({
  page,
}) => {
  await page.setContent(panel(MIDDLE));
  const said = await waitLeft(closesAfterFirstLook(page), before);
  expect(said).toContain("left after Đóng");
  expect(said).toContain("Timeout 5000ms exceeded while waiting on the predicate");
  expect(said, "no answer ever came back").not.toContain("Received");
});

test("chiều đỏ · khung giữ mở: a panel that stays is red with the answer it gave", async ({
  page,
}) => {
  await page.setContent(panel(MIDDLE));
  const said = await waitLeft(page, now);
  expect(said).toContain("left after Đóng");
  expect(said).toContain("Received: false");
});

for (const [name, html, left] of [
  ["hồ sơ đang sửa", panel(MIDDLE), false],
  ["hộp «Bỏ thay đổi?» đang hỏi", panel(MIDDLE) + LEAVE, false],
  ["hộp đang hỏi, khung đã gỡ", LEAVE, false],
  ["không còn khung", "", true],
  ["khung bị ẩn", panel(MIDDLE, { style: "display:none" }), true],
  ["khung giữ chỗ mà không thấy", panel(MIDDLE, { style: "visibility:hidden" }), true],
  ["hồ sơ căn khác", panel("4d415500-0001-4000-8000-000000000004"), true],
  ["hồ sơ đã về dạng đọc", panel(MIDDLE, { foot: false }), true],
  ["đang đóng ở điện thoại: khung còn hiện, đã bỏ mã căn", panel(null), true],
  [
    "đang đóng ở máy tính: khung đã đổi tên, chân sửa còn hiện",
    panel(null, { slot: "record-panel-leaving" }),
    true,
  ],
] as const)
  test(`cùng câu trả lời · ${name}: both reads say ${left}`, async ({ page }) => {
    await page.setContent(html);
    expect({ now: await now.leftEdit(page), before: await before.leftEdit(page) }).toEqual({
      now: left,
      before: left,
    });
  });

test("hai khung cùng lúc là lỗi: neither read answers when the page holds two panels", async ({
  page,
}) => {
  await page.setContent(panel(MIDDLE) + panel("4d415500-0001-4000-8000-000000000004"));
  await expect(now.leftEdit(page)).rejects.toThrow("leftEdit: 2 record-panel on the page");
  await expect(before.leftEdit(page)).rejects.toThrow("strict mode violation");
});
