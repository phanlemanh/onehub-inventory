// decision:wcag-aa
// Quick edit of price and status from the record on a phone (roadmap row 3d, _acceptance/sua-nhanh-tren-dien-thoai):
// the price block and the status badge of the record's summary open a sheet from the bottom at 360 and 414, and stay
// read-only from 768. The sample company stands in for the database and ?role=<role> for the session's role outside
// production. Case titles start with «AC-n · », the filter of rang/chay.sh; each criterion has its negative control.
//   KHUON_ANH=sau writes E11's after frames to evidence/sau/; KHUON_ANH=truoc, with this file copied onto main before
//   this round, writes the same records to evidence/truoc/ without a tap (main has no quick edit to open).
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { isPhone, regionHydrated, rowsShown } from "./phone-list";
import { chupAnh, themKieu } from "./sua-trang";

import { sampleInventory } from "../../src/app/(app)/inventory-sample-data";
import { label } from "../../src/modules/company-config";

const PHONE = new Set(["360", "414"]);
const WIDE = new Set(["1024", "1440"]);
const phoneOnly = () => test.skip(!PHONE.has(test.info().project.name), "sửa nhanh ở 360 và 414");
const wideOnly = () => test.skip(!WIDE.has(test.info().project.name), "giữ như hôm nay từ 768");

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const priceTap = (page: Page) => panel(page).locator('[data-slot="quick-edit-price-tap"]');
const statusTap = (page: Page) => panel(page).locator('[data-slot="quick-edit-status-tap"]');
const sheet = (page: Page) => page.locator('[data-slot="sheet-content"]');
const toasts = (page: Page) => page.locator("[data-sonner-toast]");
const statusDialog = (page: Page) => page.locator('[data-slot="status-dialog"]');

/** Every change the sample save door received so far (outside production the page logs them, row 4). */
const saves = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { __sampleSaves?: { change: unknown }[] }).__sampleSaves ?? []).map(
      (r) => r.change,
    ),
  );

const money = (value: number) => new Intl.NumberFormat("vi-VN").format(value);
const digits = (text: string) => Number(text.replace(/\D/g, ""));

async function openInventory(page: Page, role = "ListAgent"): Promise<void> {
  await page.goto(`/inventory?role=${role}`);
  await rowsShown(page);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionHydrated(page);
  // The dev server's own indicator sits at the bottom right, over the sheet's «Lưu»; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** The opener of the first listing of a status, and its id. */
async function openerOf(page: Page, status: string): Promise<{ opener: Locator; id: string }> {
  const has = { has: page.locator(`[data-status="${status}"]`) };
  // On a phone the opener is the whole card (row 2b); from 768 it is the unit code of a table row.
  const opener = isPhone(page)
    ? page.locator("[data-record-open]").filter(has).first()
    : page.locator("tbody tr[data-row-id]").filter(has).first().locator("[data-record-open]");
  const id = (await opener.getAttribute("data-record-open")) ?? "";
  expect(id, `no listing ${status} in the sample company`).not.toBe("");
  return { opener, id };
}

/** Opens the record of the first listing of a status; on a phone the opener is the whole card (row 2b). */
async function openRecord(page: Page, status: string, role = "ListAgent"): Promise<string> {
  await openInventory(page, role);
  const { opener, id } = await openerOf(page, status);
  await opener.click();
  await expect(panel(page)).toHaveAttribute("data-record-id", id);
  return id;
}

/**
 * The asking price the sample company keeps for a listing, read from its data (inventory-sample-data.ts) and not from
 * the screen, so the sheet's input is measured against what is stored.
 */
const storedPrice = (id: string): number | undefined =>
  sampleInventory().listings.find((l) => l.id === id)?.listPrice;

/** The card of one listing on the phone list, once the record is closed. */
const cardOf = (page: Page, id: string) => page.locator(`[data-record-open="${id}"]`);

async function openPriceSheet(page: Page): Promise<{ input: Locator; was: number }> {
  await priceTap(page).click();
  const input = sheet(page).locator('[data-slot="quick-edit-price-input"]');
  await expect(input).toBeFocused();
  return { input, was: digits(await input.inputValue()) };
}

test.describe("sua-nhanh-tren-dien-thoai", () => {
  test("AC-1 · the price block opens a sheet, saves a small change and gives the focus back", async ({
    page,
  }) => {
    phoneOnly();
    const id = await openRecord(page, "Active");
    const { input, was } = await openPriceSheet(page);
    await expect(sheet(page).getByRole("heading", { name: "Đổi giá" })).toBeVisible();
    // The sheet stands on the bottom edge of the screen.
    await expect
      .poll(
        async () => {
          const box = await sheet(page).boundingBox();
          return Math.round((box?.y ?? 0) + (box?.height ?? 0));
        },
        { message: "AC-1: ngăn đứng trên mép dưới màn" },
      )
      .toBe(page.viewportSize()!.height);
    const stored = storedPrice(id);
    expect(stored, `AC-1: the sample company keeps a price for ${id}`).toBeGreaterThan(0);
    await expect(input, "AC-1: the sheet opens with the stored price, to the đồng").toHaveValue(
      money(stored!),
    );
    const now = was + 100_000_000;
    await input.fill(money(now));
    await expect(sheet(page).locator('[data-slot="quick-edit-price-read"]')).toContainText(
      `Hiểu là: ${money(now)} ₫`,
    );
    await sheet(page).getByRole("button", { name: "Lưu" }).click();
    await expect(sheet(page)).toHaveCount(0);
    await expect
      .poll(() => saves(page), { message: "AC-1: lần ghi giá" })
      .toEqual([expect.objectContaining({ field: "listPrice", listPrice: now })]);
    const done = toasts(page).filter({ hasText: /^Đã đổi/ });
    await expect(done.getByRole("button", { name: "Hoàn tác" })).toHaveCount(1);
    await expect(priceTap(page)).toBeFocused();
  });

  test("AC-1 · Thôi, Esc and a tap outside the sheet save nothing", async ({ page }) => {
    phoneOnly();
    await openRecord(page, "Active");
    for (const way of ["Thôi", "Escape", "outside"] as const) {
      const { input, was } = await openPriceSheet(page);
      await input.fill(money(was + 50_000_000));
      if (way === "Thôi") await sheet(page).getByRole("button", { name: "Thôi" }).click();
      else if (way === "Escape") await page.keyboard.press("Escape");
      else {
        // The sheet is nested in the record's dialog: its own backdrop takes the tap above it.
        const backdrop = page.locator('[data-slot="bottom-sheet-backdrop"]');
        await expect(backdrop, "AC-1: ngăn lồng trong hồ sơ không có nền").toBeVisible();
        await page.mouse.click(10, 10);
      }
      await expect(sheet(page), `AC-1: ${way} để ngăn mở`).toHaveCount(0);
    }
    expect(await saves(page), "AC-1: đóng ngăn mà ghi").toEqual([]);
  });

  test("AC-9 · a long word that is no price stays inside the sheet", async ({ page }) => {
    phoneOnly();
    await openRecord(page, "Active");
    const { input } = await openPriceSheet(page);
    // The sheet repeats what was typed when it is no price: one long run without a space is the longest text it shows.
    await input.fill("x".repeat(100));
    const read = sheet(page).locator('[data-slot="quick-edit-price-read"]');
    await expect(read).toContainText("x".repeat(90));
    const width = page.viewportSize()!.width;
    const right = await read.evaluate((el) => el.getBoundingClientRect().right);
    expect(right, "chữ dài: dòng đọc lại tràn khỏi màn").toBeLessThanOrEqual(width);
    const sideways = await sheet(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(sideways, "chữ dài: ngăn cuộn ngang").toBeLessThanOrEqual(0);
  });

  test("AC-2 · a change over the threshold asks again before saving", async ({ page }) => {
    phoneOnly();
    await openRecord(page, "Active");
    const { input, was } = await openPriceSheet(page);
    await input.fill("abc");
    await sheet(page).getByRole("button", { name: "Lưu" }).click();
    // Words that are no price: the read-back line says so, as an alert once «Lưu» was pressed, and nothing is sent.
    const read = sheet(page).locator('[data-slot="quick-edit-price-read"]');
    await expect(read).toContainText("Chưa hiểu «abc»");
    await expect(read).toHaveAttribute("role", "alert");
    expect(await saves(page), "AC-2: chữ không phải giá mà đã ghi").toEqual([]);
    const big = was * 2;
    await input.fill(money(big));
    await sheet(page).getByRole("button", { name: "Lưu" }).click();
    const ask = sheet(page).locator('[data-slot="quick-edit-ask"]');
    await expect(ask).toBeVisible();
    expect(await saves(page), "AC-2: hỏi lại mà đã ghi").toEqual([]);
    await ask.getByRole("button", { name: "Thôi" }).click();
    await expect(input).toHaveValue(money(big));
    expect(await saves(page), "AC-2: Thôi mà ghi").toEqual([]);
    await sheet(page).getByRole("button", { name: "Lưu" }).click();
    await sheet(page).locator('[data-slot="quick-edit-ask-confirm"]').click();
    await expect
      .poll(() => saves(page), { message: "AC-2: xác nhận mà không ghi" })
      .toEqual([expect.objectContaining({ field: "listPrice", listPrice: big })]);
  });

  test("AC-3 · the badge lists the reachable steps and saves one that needs nothing more", async ({
    page,
  }) => {
    phoneOnly();
    await openRecord(page, "Active");
    await statusTap(page).click();
    await expect(sheet(page).getByRole("heading", { name: "Đổi trạng thái" })).toBeVisible();
    const options = sheet(page).locator("[data-status-option]");
    await expect(options).not.toHaveCount(0);
    await expect(sheet(page).locator('[data-status-option="Active"]')).toHaveCount(0);
    await sheet(page).locator('[data-status-option="Hold"]').click();
    await expect(sheet(page)).toHaveCount(0);
    await expect
      .poll(() => saves(page), { message: "AC-3: lần ghi trạng thái" })
      .toEqual([expect.objectContaining({ field: "standardStatus", standardStatus: "Hold" })]);
    await expect(statusTap(page).locator('[data-status="Hold"]')).toHaveCount(1);
    await expect(
      toasts(page)
        .filter({ hasText: /^Đã đổi/ })
        .getByRole("button", { name: "Hoàn tác" }),
    ).toHaveCount(1);
  });

  test("AC-3 · from Tạm ngừng the team lead may go back to Đang bán (activateListing, company)", async ({
    page,
  }) => {
    phoneOnly();
    // activateListing is company for TeamLead and own for ListAgent (ontology/actions.yaml); the unit test measures
    // ListAgent against who keeps the unit, the sample here does not say who keeps it.
    await openRecord(page, "Hold", "TeamLead");
    await statusTap(page).click();
    await expect(sheet(page).locator('[data-status-option="Active"]')).toHaveCount(1);
  });

  test("AC-3 · the buyer agent does not see Active, and a final status is locked", async ({
    page,
  }) => {
    phoneOnly();
    await openRecord(page, "Hold", "BuyerAgent");
    await statusTap(page).click();
    await expect(sheet(page).locator("[data-status-option]")).not.toHaveCount(0);
    await expect(sheet(page).locator('[data-status-option="Active"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
    await panel(page).getByRole("button", { name: "Đóng" }).click();
    const { opener } = await openerOf(page, "Closed");
    await opener.click();
    await statusTap(page).click();
    await expect(sheet(page).locator('[data-slot="quick-edit-locked"]')).toContainText(
      "là nấc cuối",
    );
    await expect(sheet(page).locator("[data-status-option]")).toHaveCount(0);
  });

  test("AC-4 · Closed asks for the close price and date, Withdrawn for the reason", async ({
    page,
  }) => {
    phoneOnly();
    await openRecord(page, "Active");
    await statusTap(page).click();
    await sheet(page).locator('[data-status-option="Closed"]').click();
    await expect(statusDialog(page)).toBeVisible();
    const closePrice = statusDialog(page).getByLabel(label("ClosePrice"));
    await closePrice.fill("");
    await statusDialog(page).getByRole("button", { name: "Đổi trạng thái" }).click();
    await expect(statusDialog(page)).toContainText("Còn thiếu");
    expect(await saves(page), "AC-4: thiếu giá chốt mà ghi").toEqual([]);
    await closePrice.fill("2,7 tỷ");
    await statusDialog(page).getByRole("button", { name: "Đổi trạng thái" }).click();
    await expect
      .poll(() => saves(page), { message: "AC-4: lần ghi Đã bán" })
      .toEqual([
        expect.objectContaining({
          field: "standardStatus",
          standardStatus: "Closed",
          closePrice: 2_700_000_000,
        }),
      ]);
    await expect(statusTap(page).locator('[data-status="Closed"]')).toHaveCount(1);

    await panel(page).getByRole("button", { name: "Đóng" }).click();
    const { opener } = await openerOf(page, "Active");
    await opener.click();
    await statusTap(page).click();
    await sheet(page).locator('[data-status-option="Withdrawn"]').click();
    await statusDialog(page).getByRole("button", { name: "Đổi trạng thái" }).click();
    await expect(statusDialog(page)).toContainText("Còn thiếu");
    expect(await saves(page), "AC-4: thiếu lý do mà ghi").toHaveLength(1);
  });

  test("AC-5 · a sold listing's price sheet only says why", async ({ page }) => {
    phoneOnly();
    await openRecord(page, "Closed");
    await priceTap(page).click();
    await expect(sheet(page).locator('[data-slot="quick-edit-locked"]')).toContainText(
      "giữ nguyên như lúc bán",
    );
    await expect(sheet(page).locator('[data-slot="quick-edit-price-input"]')).toHaveCount(0);
    await expect(sheet(page).getByRole("button", { name: "Lưu" })).toHaveCount(0);
    await sheet(page).getByRole("button", { name: "Thôi" }).click();
    expect(await saves(page), "AC-5: khoá mà ghi").toEqual([]);
  });

  for (const role of ["ListAgent", "BuyerAgent", "TeamLead"] as const) {
    test(`AC-7 · ${role} gets the two buttons`, async ({ page }) => {
      phoneOnly();
      await openRecord(page, "Active", role);
      await expect(priceTap(page)).toHaveCount(1);
      await expect(statusTap(page)).toHaveCount(1);
    });
  }

  test("AC-7 · CompanyAdmin reads price and status as words", async ({ page }) => {
    phoneOnly();
    await openRecord(page, "Active", "CompanyAdmin");
    await expect(panel(page).locator('[data-slot="record-price"]')).toBeVisible();
    await expect(priceTap(page)).toHaveCount(0);
    await expect(statusTap(page)).toHaveCount(0);
    await panel(page).locator('[data-slot="record-price"]').click();
    await expect(sheet(page)).toHaveCount(0);
  });

  test("AC-8 · the card reads the saved price and the undone one, with no reload", async ({
    page,
  }) => {
    phoneOnly();
    const id = await openRecord(page, "Active");
    // A mark on the window lives only as long as this document: a reload or a navigation takes it away.
    const sameDocument = () =>
      page.evaluate(
        () => (window as unknown as { __quickEditMark?: number }).__quickEditMark === 1,
      );
    await page.evaluate(() => {
      (window as unknown as { __quickEditMark?: number }).__quickEditMark = 1;
    });
    const before = (await priceTap(page).innerText()).trim();
    const { input, was } = await openPriceSheet(page);
    await input.fill(money(was + 100_000_000));
    await sheet(page).getByRole("button", { name: "Lưu" }).click();
    await expect(priceTap(page)).not.toHaveText(before);
    const after = (await priceTap(page).innerText()).trim();
    await panel(page).getByRole("button", { name: "Đóng" }).click();
    await expect(cardOf(page, id).locator('[data-slot="listing-card-price"]')).toHaveText(after);
    await toasts(page).getByRole("button", { name: "Hoàn tác" }).click();
    await expect(cardOf(page, id).locator('[data-slot="listing-card-price"]')).toHaveText(before);
    expect(await sameDocument(), "AC-8: trang đã tải lại giữa lúc lưu và lúc hoàn tác").toBe(true);
    // The check can fail: after a real reload the mark is gone.
    await page.reload();
    expect(await sameDocument(), "AC-8: phép đo không thấy một lần tải lại thật").toBe(false);
  });

  test("AC-9 · on a phone the two buttons carry row 4's names and a 44 px target", async ({
    page,
  }) => {
    phoneOnly();
    await openRecord(page, "Active");
    for (const [tap, name] of [
      [priceTap(page), "Đổi giá"],
      [statusTap(page), "Đổi trạng thái"],
    ] as const) {
      const shown = (await tap.innerText()).trim();
      await expect(tap).toHaveAccessibleName(new RegExp(`^${name}`));
      expect(await tap.getAttribute("aria-label")).toContain(shown);
      expect((await tap.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    // The price keeps the summary's size and weight: the tap adds the pencil mark, not a smaller word (E11).
    const font = (el: Element) => {
      const style = getComputedStyle(el);
      return `${style.fontSize} ${style.fontWeight}`;
    };
    const holder = await panel(page).locator('[data-slot="record-price"]').evaluate(font);
    expect(await priceTap(page).evaluate(font), "the price reads as the summary sets it").toBe(
      holder,
    );
  });

  test("AC-9 · the open sheet has no serious accessibility fault, light and dark", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "quét ở 360");
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await openRecord(page, "Active");
      await openPriceSheet(page);
      await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .exclude("nextjs-portal")
        .analyze();
      const serious = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => v.id);
      expect(serious, colorScheme).toEqual([]);
    }
  });

  test("AC-9 · from 768 the record keeps price and status as words", async ({ page }) => {
    wideOnly();
    for (const width of [768, page.viewportSize()!.width]) {
      await page.setViewportSize({ width, height: 900 });
      await openRecord(page, "Active");
      await expect(panel(page).locator('[data-slot="record-price"]')).toBeVisible();
      await expect(priceTap(page), `AC-9: nút ở ${width}`).toHaveCount(0);
      await expect(statusTap(page), `AC-9: nút ở ${width}`).toHaveCount(0);
    }
  });
});

/** E11's frames (ui-check): which side of the round KHUON_ANH asks for, or null when it asks for none. */
const FRAMES = process.env["KHUON_ANH"];
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

/** One frame of the record or its sheet, light and — when asked — dark, under evidence/<side>/. */
async function frame(page: Page, file: string, dark = false): Promise<void> {
  if (process.env["KHUON_ANH"] === undefined) return;
  const dir = join(ROOT, `_acceptance/sua-nhanh-tren-dien-thoai/evidence/${FRAMES}`);
  mkdirSync(dir, { recursive: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(400);
  await chupAnh(page, { path: join(dir, `${file}-sang.png`) });
  if (!dark) return;
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(400);
  await chupAnh(page, { path: join(dir, `${file}-toi.png`) });
  await page.emulateMedia({ colorScheme: "light" });
}

test.describe("E11 frames", () => {
  test.beforeEach(() => {
    test.skip(FRAMES !== "sau" && FRAMES !== "truoc", "chỉ chụp khi KHUON_ANH=sau|truoc");
  });
  const at = (width: string) =>
    test.skip(test.info().project.name !== width, `khung này chụp ở ${width}`);
  /** On main before this round there is no sheet to open: the before frame is the same record, untouched. */
  const after = FRAMES === "sau";

  test("ho-so and ngan-gia at 360", async ({ page }) => {
    at("360");
    await openRecord(page, "Active");
    await frame(page, "ho-so-360");
    if (after) await openPriceSheet(page);
    await frame(page, "ngan-gia-360", true);
  });

  test("hoi-lai at 360: the price doubled", async ({ page }) => {
    at("360");
    await openRecord(page, "Active");
    if (after) {
      const { input, was } = await openPriceSheet(page);
      await input.fill(money(was * 2));
      await sheet(page).getByRole("button", { name: "Lưu" }).click();
      await expect(sheet(page).locator('[data-slot="quick-edit-ask"]')).toBeVisible();
    }
    await frame(page, "hoi-lai-360");
  });

  test("ngan-trang-thai at 414", async ({ page }) => {
    at("414");
    await openRecord(page, "Active");
    if (after) await statusTap(page).click();
    await frame(page, "ngan-trang-thai-414");
  });

  test("khoa-da-ban at 360: a sold listing's price tapped", async ({ page }) => {
    at("360");
    await openRecord(page, "Closed");
    if (after) await priceTap(page).click();
    await frame(page, "khoa-da-ban-360");
  });

  for (const [file, to] of [
    ["hoi-them-da-ban-360", "Closed"],
    ["hoi-them-ngung-han-360", "Withdrawn"],
  ] as const)
    test(`${file}: ${to} chosen`, async ({ page }) => {
      at("360");
      await openRecord(page, "Active");
      if (after) {
        await statusTap(page).click();
        await sheet(page).locator(`[data-status-option="${to}"]`).click();
        await expect(statusDialog(page)).toBeVisible();
      }
      await frame(page, file);
    });

  test("ho-so-quan-tri at 360: CompanyAdmin", async ({ page }) => {
    at("360");
    await openRecord(page, "Active", "CompanyAdmin");
    await frame(page, "ho-so-quan-tri-360");
  });
});
