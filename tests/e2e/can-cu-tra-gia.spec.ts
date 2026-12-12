// decision:wcag-aa
// decision:no-sideways-scroll
// Row 14b (can-cu-tra-gia), E1 and E1A on the sample company at 1024 and 1440: the call mode reads «Tính giá»,
// «Còn thiếu», «Lịch sử», «So giá»; the «So giá» tab holds its three blocks in order; the compact view stands beside
// «Tính giá» only where the call panel is two columns wide (1440); nothing scrolls sideways and no word is cut in the
// tab; axe WCAG 2.2 AA in light and dark on the tab, with a faint grey word axe must report. The sample company reads no
// server, so its tab shows what nothing read shows; the real reads are tests/e2e-db/can-cu-tra-gia.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";

import { dungYen } from "./dung-yen";
import { pageReady, suaTrang } from "./sua-trang";

/** A sample listing on offer with an asking price, kept by the viewer (the same unit as row 14a's spec). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const WIDE = new Set(["1024", "1440"]);

const mode = (page: Page) => page.locator('[data-record-mode="call"]');

/**
 * Opens the kept listing's call mode. Below 1200 px the App Shell's second column is folded first, as row 14a's spec
 * does; `secondColumn` sets it on purpose (folded at 1440, the panel is wide enough for two columns of 320).
 */
async function enterCall(page: Page, secondColumn?: "open" | "folded"): Promise<void> {
  const width = page.viewportSize()?.width ?? 1440;
  const folded = secondColumn ? secondColumn === "folded" : width < 1200;
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: folded ? "0" : "1", url: "http://127.0.0.1" }]);
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await pageReady(page);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute("data-record-id", KEPT);
  await page.locator('[data-slot="record-call-open"]').click();
  await expect(mode(page)).toBeVisible();
}

const openCompare = (page: Page) => page.getByRole("tab", { name: "So giá" }).click();

/** Sideways overflow of the page and of the record panel's body. */
async function sideways(page: Page): Promise<{ page: number; panel: number }> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-slot="record-panel-body"]');
    return {
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      panel: el ? el.scrollWidth - el.clientWidth : 0,
    };
  });
}

/** Text elements of the tab whose words are cut: wider content than their own box, with no wrapping to save them. */
async function cutWords(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-slot="call-so-gia"] *')]
      .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim() !== "")
      .filter(
        (el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible",
      )
      .map((el) => el.textContent!.trim()),
  );
}

const axe = async (page: Page) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  return new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include('[data-slot="record-panel"]')
    .exclude("nextjs-portal")
    .analyze();
};

test.describe("So gia tab of the call mode (row 14b)", () => {
  test.skip(({ viewport }) => !WIDE.has(String(viewport?.width ?? 0)), "1024 và 1440");

  test("hang-tab-va-khoi", async ({ page }) => {
    await enterCall(page);
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(4);
    expect((await tabs.allTextContents()).map((t) => t.replace(/\d+$/, "").trim())).toEqual([
      "Tính giá",
      "Còn thiếu",
      "Lịch sử",
      "So giá",
    ]);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    // A one-column panel (1024 folded, 1440 with the second column open) has no compact view beside «Tính giá».
    await expect(page.locator('[data-slot="call-so-gia-compact"]')).toHaveCount(0);
    await openCompare(page);
    const blocks = await page
      .locator('[data-slot="call-so-gia"] > *')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.slot));
    expect(blocks).toEqual(["call-so-gia-summary", "call-floor", "call-compare"]);
    await expect(page.locator("#call-floor-new")).toBeVisible();
  });

  test("ban-gon-hai-cot", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "ngăn hai cột: 1440 gập cột 2");
    await enterCall(page, "folded");
    // Two columns of 320: the compact view stands beside «Tính giá», the two numbers and nothing to type.
    const compact = page.locator('[data-slot="call-so-gia-compact"]');
    await expect(compact).toHaveCount(1);
    await expect(compact.locator('[data-slot="compact-floor"]')).toBeVisible();
    await expect(compact.locator('[data-slot="compact-middle"]')).toBeVisible();
    await expect(compact.locator("input")).toHaveCount(0);
    expect(await sideways(page)).toEqual({ page: 0, panel: 0 });
  });

  test("khong-cuon-ngang", async ({ page }) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await enterCall(page);
      await openCompare(page);
      await page.locator("#call-floor-new").fill("4,1 tỷ");
      expect(await sideways(page), `khong-cuon-ngang: ${scheme} · So giá`).toEqual({
        page: 0,
        panel: 0,
      });
      expect(await cutWords(page), `khong-cat-chu: ${scheme} · So giá`).toEqual([]);
      await page.getByRole("tab", { name: "Tính giá" }).click();
      expect(await sideways(page), `khong-cuon-ngang: ${scheme} · Tính giá`).toEqual({
        page: 0,
        panel: 0,
      });
    }
  });

  test("axe-so-gia", async ({ page }) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await enterCall(page);
      await openCompare(page);
      // A read floor with its badge, then a wrong one with its error, then the field locked by «Không nghe máy».
      await page.locator("#call-floor-new").fill("4,1 tỷ");
      expect((await axe(page)).violations, `axe-so-gia: đọc được · ${scheme}`).toEqual([]);
      await page.locator("#call-floor-new").fill("bốn tỷ mốt");
      await expect(
        page.locator('[data-slot="call-floor"] [data-slot="field-error"]'),
      ).toBeVisible();
      expect((await axe(page)).violations, `axe-so-gia: chữ sai · ${scheme}`).toEqual([]);
      await page.locator('[data-call-choice="no-answer"]').click();
      await expect(page.locator("#call-floor-new")).toBeDisabled();
      expect((await axe(page)).violations, `axe-so-gia: khoá · ${scheme}`).toEqual([]);
    }
  });

  test("axe-doi-chung", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await enterCall(page);
    await openCompare(page);
    await suaTrang(page, () => {
      const faint = document.createElement("p");
      faint.textContent = "Chữ mờ đối chứng";
      faint.style.color = "#d4d4d4";
      faint.style.background = "#ffffff";
      document.querySelector('[data-slot="call-so-gia"]')?.append(faint);
    });
    const rules = (await axe(page)).violations.map((v) => v.id);
    expect(rules, "axe-doi-chung: axe không báo chữ mờ").toContain("color-contrast");
  });
});
