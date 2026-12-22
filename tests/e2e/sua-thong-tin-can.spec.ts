// Row 3g (_acceptance/sua-thong-tin-can), at the four sizes, on the sample company: the record's one «Sửa» (VP10-4: the
// four details are edited in place with the rest of the record, one «Lưu» at the foot, no dialog), «Hoàn tác», axe in
// light and dark, focus back on «Sửa». Case names are the record's pinned messages (evals.yaml, E2, E9); the cases that
// opened the section dialog were rewritten to the edit state (decisions.jsonl of khuon-tao-moi-va-luat-truong).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { regionReady } from "./phone-list";
import { pageReady, themKieu } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** A sample listing that is open and the newest of its unit (unit 1101). */
const ID = "4d415500-0001-4000-8000-000000000002";

const editOpen = (page: Page) => page.locator('[data-slot="record-edit"]').first();
const editFoot = (page: Page) => page.locator('[data-slot="record-edit-foot"]');

async function openRecord(page: Page): Promise<void> {
  await page.goto(`/inventory?role=ListAgent&record=${ID}`);
  await regionReady(page);
  await pageReady(page, { el: editOpen(page) });
  // «Lưu» stands at the bottom right of the record, where the dev server's own indicator sits (next.config.ts);
  // a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await page.locator('[data-slot="listing-offer"]').first().scrollIntoViewIfNeeded();
}

/** Turns the record to its edit state, types into one detail and presses «Lưu». */
async function saveDetail(page: Page, key: string, text: string): Promise<void> {
  await editOpen(page).click();
  await page.locator(`input[data-edit-field="${key}"]`).fill(text);
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(editFoot(page)).toBeHidden();
}

const field = (page: Page, key: string) =>
  page.locator(`[data-slot="listing-offer"] [data-field="${key}"] dd`).first();
const count = (page: Page) => page.locator('[data-slot="listing-completeness-count"]').first();

test.describe("sua-thong-tin-can", () => {
  test("sua-bon-truong: a save shows the new value and counts again", async ({ page }) => {
    await openRecord(page);
    const before = await count(page).textContent();
    await saveDetail(page, "financing", "Hỗ trợ vay 70% [MAU]");
    await expect(field(page, "Listing.financing"), "sua-bon-truong: mục").toHaveText(
      "Hỗ trợ vay 70% [MAU]",
    );
    await expect(count(page), "sua-bon-truong: đếm lại").not.toHaveText(before ?? "");
    // Focus goes back to «Sửa» when the record reads again.
    await expect(editOpen(page)).toBeFocused();
  });

  test("hoan-tac-bon-truong: «Hoàn tác» puts the section back", async ({ page }) => {
    await openRecord(page);
    const before = await field(page, "Listing.financing").textContent();
    await saveDetail(page, "financing", "Vay 50% [MAU]");
    await expect(field(page, "Listing.financing")).toHaveText("Vay 50% [MAU]");
    await page.locator("[data-sonner-toast]").getByRole("button", { name: "Hoàn tác" }).click();
    await expect(field(page, "Listing.financing"), "hoan-tac-bon-truong").toHaveText(before ?? "");
  });

  test("thong-bao-khong-de-nut-chinh: the notice after a save sits clear of the record's main button", async ({
    page,
  }) => {
    await openRecord(page);
    await saveDetail(page, "financing", "Không vay [MAU]");
    const toast = page.locator("[data-sonner-toast]").first();
    await expect(toast).toBeVisible();
    await page.waitForTimeout(500);
    const a = (await toast.boundingBox())!;
    const b = (await page.locator('[data-slot="ask-list-agent"]').first().boundingBox())!;
    const apart =
      a.y + a.height <= b.y ||
      b.y + b.height <= a.y ||
      a.x + a.width <= b.x ||
      b.x + b.width <= a.x;
    expect(
      apart,
      `thong-bao-khong-de-nut-chinh: thông báo ${JSON.stringify(a)} nút ${JSON.stringify(b)}`,
    ).toBe(true);
  });

  test("hop-long-co-nen-mo: «Bỏ thay đổi?» asked from the record's edit state has its backdrop at every size", async ({
    page,
  }) => {
    await openRecord(page);
    await editOpen(page).click();
    await page.locator('input[data-edit-field="financing"]').fill("Vay 40% [MAU]");
    await page.locator('[data-slot="record-edit-cancel"]').click();
    await expect(page.locator('[data-slot="record-leave"]')).toBeVisible();
    const backdrops = await page
      .locator('[data-slot="dialog-overlay"], [data-slot="record-leave-backdrop"]')
      .evaluateAll((els) => els.filter((e) => e.checkVisibility()).length);
    expect(backdrops, "hop-long-co-nen-mo: số lớp nền mờ").toBe(1);
  });

  test("axe-sang-toi: the record with «Sửa» and its edit state, light and dark", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await openRecord(page);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      // Measured once the record has finished appearing: a fading record reads as pale text (VP11-2 added the fade).
      await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
      const read = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(
        read.violations.map((v) => `${colorScheme} hồ sơ ${v.id}`),
        "axe-sang-toi",
      ).toEqual([]);
      await editOpen(page).click();
      await expect(editFoot(page)).toBeVisible();
      await page.waitForTimeout(300);
      const editing = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(
        editing.violations.map((v) => `${colorScheme} đang sửa ${v.id}`),
        "axe-sang-toi",
      ).toEqual([]);
      await page.locator('[data-slot="record-edit-cancel"]').click();
      await expect(editFoot(page)).toBeHidden();
    }
  });
});

test("thong-bao-dung-cho-khi-khong-ho-so: with no record open a notice keeps its usual place at the bottom", async ({
  page,
}, info) => {
  test.skip(
    ["360", "414"].includes(info.project.name),
    "a price edit on a cell needs 768 px (row 4)",
  );
  await page.goto("/inventory?role=ListAgent");
  await regionReady(page);
  await pageReady(page);
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--record-footer-h").trim(),
    ),
    "thong-bao-dung-cho-khi-khong-ho-so: biến thanh đáy",
  ).toBe("");
  const cell = page.locator(`[id$="${ID}-Listing_listPrice"]`).first();
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("F2");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("2,75 tỷ");
  await page.keyboard.press("Enter");
  const toast = page.locator("[data-sonner-toast]").first();
  await expect(toast).toBeVisible();
  await page.waitForTimeout(500);
  const box = (await toast.boundingBox())!;
  const gap = page.viewportSize()!.height - (box.y + box.height);
  expect(gap, `thong-bao-dung-cho-khi-khong-ho-so: cách đáy ${gap}px`).toBeLessThanOrEqual(40);
});

test("sua-tren-o-chi-tiet: from 768 px a detail cell edits one part, the open record shows it, «Hoàn tác» puts it back", async ({
  page,
}, info) => {
  test.skip(
    ["360", "414"].includes(info.project.name),
    "phones do not edit in a cell (row 4); they edit in the record",
  );
  await page.goto(`/inventory?role=ListAgent`);
  await regionReady(page);
  await pageReady(page);
  const cell = page.locator(`[id$="${ID}-Listing_furnished"]`).first();
  await cell.scrollIntoViewIfNeeded();
  const before = (await cell.textContent())?.trim() ?? "";
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("F2");
  const list = page.locator('[role="listbox"][data-custom-kind]');
  await expect(list, "sua-tren-o-chi-tiet: bộ chọn").toBeVisible();
  const pick = before === "Không nội thất" ? "Đầy đủ nội thất" : "Không nội thất";
  await list.getByRole("option", { name: pick }).click();
  await expect(cell, "sua-tren-o-chi-tiet: ô").toContainText(pick);
  await page.locator("[data-sonner-toast]").getByRole("button", { name: "Hoàn tác" }).click();
  await expect(cell, "sua-tren-o-chi-tiet: hoàn tác").toContainText(before);
  // Edit again and open the record: it shows what the cell saved.
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("F2");
  await list.getByRole("option", { name: pick }).click();
  await expect(cell).toContainText(pick);
  await page.locator(`tbody tr[data-row-id="${ID}"] [data-record-open]`).first().click();
  await expect(field(page, "Listing.furnished"), "sua-tren-o-chi-tiet: hồ sơ").toHaveText(pick);
});
