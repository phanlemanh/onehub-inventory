// Record ap-quyet-dinh-thiet-ke-0312 in the browser, on the sample data:
//   thanh duoi — E9 (AC-7, ledger row decision:navigation-in-frame): below 768 px a bottom bar holds Hôm nay, Bảng hàng and
//                Đã gửi when the role opens them, then Tài khoản (Gate 1 Hỏi-1); it sits flush on the bottom edge, every
//                entry is a 44 px target, the open screen is marked; from 768 px there is none.
//   x tren tam — E10 (AC-8, ledger row decision:way-back): the phone's navigation sheet has a × read «Đóng»; it and Esc close
//                the sheet and focus goes back to the menu button.
// Without a database the page has no session and no card, so the DOM shows the bar of a person with no role. The
// entries of each role are checked on the real entry list in tests/ap-0312/thanh-duoi-vai.test.ts; the four real roles,
// the full-screen record and the last card are read on the lane's database in tests/e2e-db/ap-0312.spec.ts («thanh duoi
// theo vai»).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { LOGIN_COPY } from "../../src/app/login/copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";

import { barProblems } from "./thanh-duoi-rule";
import { openSheet, SHEET, SHEET_BUTTON } from "../../tools/e2e_templates/settle";

const ACCOUNT = LOGIN_COPY.account;
/**
 * Hand-written from Gate 1 Hỏi-1: the bar of a page with no session (each role: tests/ap-0312/thanh-duoi-vai.test.ts).
 * Row 16 d-74/d-76: Đã gửi needs listShareLinks, which no session holds.
 */
const NO_ROLE = ["Hôm nay", "Bảng hàng", ACCOUNT];
const BAR = () => FRAME_COPY.bottomBar;
const width = () => test.info().project.name;

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

/** The inventory screen with no database behind it: the frame and its state, no card. */
async function openInventory(page: Page) {
  await page.goto("/inventory");
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await expect(page.locator("h1")).toHaveText(label("Inventory"));
}

const bar = (page: Page) => page.getByRole("navigation", { name: BAR() });

test.describe("thanh duoi", () => {
  test("thanh duoi: on the phone, flush, marked, 44 px, none from 768", async ({ page }) => {
    test.skip(width() !== "360", "the phone width of the record; 768 is checked inside");
    await openInventory(page);
    const nav = bar(page);
    await expect(nav).toBeVisible();

    // Flush on the bottom edge.
    const box = (await nav.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(
      Math.abs(box.y + box.height - viewport.height),
      "bar bottom off the edge",
    ).toBeLessThanOrEqual(1);

    // The names read on the page are the rule's names for this session (no role without a database).
    const names = await nav
      .locator("a, button")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim()));
    // Without a database the page has no session: the entries every role opens, then the account.
    expect(barProblems(names, NO_ROLE)).toEqual([]);
    await expect(nav.getByRole("link", { name: label("Inventory") })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const entry of await nav.locator("a, button").all()) {
      const b = (await entry.boundingBox())!;
      expect(b.height, `${await entry.textContent()} height`).toBeGreaterThanOrEqual(44);
      expect(b.width, `${await entry.textContent()} width`).toBeGreaterThanOrEqual(44);
    }

    // axe, light and dark, on the screen with the bar.
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForTimeout(200);
      expect(await seriousViolations(page), scheme).toEqual([]);
    }

    // From 768 px there is no bar.
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(nav).toBeHidden();
  });
});

test.describe("x tren tam", () => {
  test(
    "x tren tam: the sheet's × and Esc close it, focus back on the menu button",
    { tag: "@cho" },
    async ({ page }) => {
      test.skip(!["360", "1024"].includes(width()), "phone and desktop widths of the record");
      await openInventory(page);
      const menuButton = page.getByRole("button", { name: SHEET_BUTTON }).first();
      if (width() === "1024") {
        await expect(page.locator(SHEET)).toHaveCount(0);
        await expect(
          page
            .locator('[data-slot="sidebar"]')
            .getByRole("button", { name: FRAME_COPY.closeSheet }),
        ).toHaveCount(0);
        await page.setViewportSize({ width: 768, height: 1024 });
        await expect(page.locator(SHEET)).toHaveCount(0);
        await expect(
          page
            .locator('[data-slot="sidebar"]')
            .getByRole("button", { name: FRAME_COPY.closeSheet }),
        ).toHaveCount(0);
        return;
      }
      await openSheet(page);
      const close = page.locator(SHEET).getByRole("button", { name: FRAME_COPY.closeSheet });
      await expect(close, "phone navigation sheet has no visible close").toBeVisible();
      const b = (await close.boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.width).toBeGreaterThanOrEqual(44);
      await close.click();
      await expect(page.locator(SHEET)).toHaveCount(0);
      await expect(menuButton).toBeFocused();

      await openSheet(page);
      await page.keyboard.press("Escape");
      await expect(page.locator(SHEET)).toHaveCount(0);
      await expect(menuButton).toBeFocused();
    },
  );
});
