// The proof of menu-hien-thi-buoc-chap-chon: the step that reopens a menu right after Escape, on a page where every count
// and every read of the menus comes late. BUOC names the step file: «cu» is the one of main (copied by chay.sh into
// .acceptance-runs/), «moi» is the one in tests/. The old step asks twice, so the menu leaves between its questions; the
// new one asks once. Nothing is waited for longer than in the shared tests, and nothing is tried again.
import { expect, test, type Locator, type Page } from "@playwright/test";

const BUOC = process.env["BUOC"] ?? "moi";
type Steps = typeof import("../../../tests/e2e/bang-hang-mot-dong-cong-cu-buoc");
const steps = (): Promise<Steps> =>
  BUOC === "cu"
    ? import("../../../.acceptance-runs/menu-hien-thi-buoc-chap-chon/tests/e2e/buoc-cu")
    : import("../../../tests/e2e/bang-hang-mot-dong-cong-cu-buoc");

/** How long a menu takes to leave, and how late a question reaches the page: late enough to find it gone. */
const LEAVING = 300;
const LATE = 900;

/** The same page, with each `count()` and `evaluateAll()` asked LATE ms late: a loaded machine, made certain. */
function late(page: Page): Page {
  const slow = (locator: Locator): Locator =>
    new Proxy(locator, {
      get(target, key) {
        const value: unknown = Reflect.get(target, key, target);
        if (typeof value !== "function") return value;
        if (key === "count" || key === "evaluateAll")
          return async (...args: unknown[]) => {
            await page.waitForTimeout(LATE);
            return (value as (...a: unknown[]) => unknown).apply(target, args);
          };
        return value.bind(target) as unknown;
      },
    });
  return new Proxy(page, {
    get(target, key) {
      const value: unknown = Reflect.get(target, key, target);
      if (typeof value !== "function") return value;
      if (key === "locator")
        return (...args: Parameters<Page["locator"]>) => slow(target.locator(...args));
      return value.bind(target) as unknown;
    },
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/inventory?role=ListAgent");
  await page.locator('[data-slot="data-region"][data-hydrated]').first().waitFor();
  await page.addStyleTag({
    content: `[role="menu"][data-closed]{animation-duration:${LEAVING}ms!important}`,
  });
});

test("Hiển thị: Escape rồi tích cột khác ngay", async ({ page }) => {
  const { tickDisplay } = await steps();
  await tickDisplay(page, "Về tay");
  await page.keyboard.press("Escape");
  await tickDisplay(late(page), "Giá chào");
  await expect(
    page.locator('[data-slot="data-region-body"] th[data-col-id="Listing.listPrice"]'),
  ).toHaveCount(0);
});

test("Trạng thái: Escape rồi mở lại ngay", async ({ page }) => {
  const { openStatusList, statusLines } = await steps();
  await openStatusList(page);
  await page.keyboard.press("Escape");
  await openStatusList(late(page));
  await expect(statusLines(page).first()).toBeVisible();
});

// The third moment: the question arrives while the menu is still shutting. Held for STILL ms so it cannot have left; the
// step must wait it out and open the menu again. Only the new step is asked: the old one passes here too.
const STILL = 1500;
test("đang tắt: chờ menu tắt hẳn rồi mở lại", async ({ page }) => {
  test.skip(BUOC === "cu", "the old step is wrong only once the menu has left");
  const { tickDisplay } = await steps();
  await page.addStyleTag({
    content: `[role="menu"][data-closed]{animation-duration:${STILL}ms!important}`,
  });
  await tickDisplay(page, "Về tay");
  await page.keyboard.press("Escape");
  expect(await page.locator('[role="menu"][data-closed]').count(), "menu not held shutting").toBe(1);
  const from = Date.now();
  await tickDisplay(page, "Giá chào");
  expect(Date.now() - from, "the step did not wait the menu out").toBeGreaterThan(STILL / 2);
  await expect(
    page.locator('[data-slot="data-region-body"] th[data-col-id="Listing.listPrice"]'),
  ).toHaveCount(0);
});
