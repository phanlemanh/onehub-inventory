// decision:state-matrix
// decision:table-density
// decision:wcag-aa
// decision:no-sideways-scroll
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { blocksGone, SHOWN_SKELETON } from "../../tools/e2e_templates/settle";
import { suaCacPhanTu, suaTrang } from "./sua-trang";

const GRID = "/proto/luoi-va-o-theo-kieu";
const PHONE = new Set(["360", "414"]);
const TOTAL = 120;

const region = (page: Page) => page.locator('[data-slot="data-region"]');
/**
 * The region's row count: in the footer of the table and in the phone list's toolbar (row VP10-3, D1: it left the table's
 * toolbar). The phone list and the table can both be mounted while the width is unknown, so only the shown one counts.
 */
const rowCount = (page: Page) => region(page).locator('[data-slot="region-footer-count"]:visible');
const bodyRows = (page: Page) => page.locator('[data-slot="data-region-body"] tbody tr');

async function openGrid(page: Page, query = ""): Promise<void> {
  await page.goto(`${GRID}${query}`);
  await expect(page.locator("h2")).toHaveText("Vùng mẫu");
  // A slow server streams the page: until React swaps it in, a hidden copy (`<div hidden id="S:0">`) sits next to
  // the shown one. Wait for the swap so every check below sees one grid.
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  // Once hydrated, the grid table takes keyboard focus (WCAG 2.1.1); with cell selection (row 2a) the table, not the
  // scroll area, is the body's stop.
  const grid = page
    .locator('[data-slot="data-region-body"] table[data-slot="data-grid-table"]')
    .filter({ visible: true });
  if ((await grid.count()) > 0) await expect(grid).toHaveAttribute("tabindex", "0");
}

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

// ---- checks shared by a case and its control ------------------------------------------------------------------

async function assertNoMatchExit(page: Page): Promise<void> {
  if ((await page.getByRole("button", { name: "Xoá lọc" }).count()) !== 1) {
    throw new Error("no-match exit missing");
  }
}

async function assertState(page: Page, kind: string): Promise<void> {
  const shown = await page.locator(`[data-slot="region-state"][data-kind="${kind}"]`).count();
  if (shown !== 1) throw new Error(`region state not shown: ${kind}`);
}

async function assertSkeletonHiddenEarly(page: Page): Promise<void> {
  const visibility = await page
    .locator(SHOWN_SKELETON)
    .evaluate((el) => getComputedStyle(el).visibility);
  if (visibility !== "hidden") throw new Error("skeleton shown before 1s");
}

/** Scrolls the grid's run to its end and reads the last row number (row 2: one continuous virtual run). */
async function lastRowNumber(page: Page): Promise<number> {
  const viewport = page
    .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
    .first();
  await viewport.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(300);
  await viewport.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(300);
  const numbers = await bodyRows(page).locator('[data-slot="row-number"]').allTextContents();
  return Math.max(...numbers.map(Number));
}

async function assertDensity(page: Page, height: number, fontPx: string): Promise<void> {
  const row = bodyRows(page).first();
  const box = await row.boundingBox();
  const font = await row
    .locator("td")
    .first()
    .evaluate((el) => getComputedStyle(el).fontSize);
  if (!box || Math.round(box.height) !== height || font !== fontPx) {
    throw new Error(`density not applied: ${box?.height}px ${font}`);
  }
}

/** The filter box under the first column's header (row 2e: the region filters by these; it has no search box). */
const codeFilter = (page: Page) =>
  region(page).locator('[data-slot="column-filter"] input').first();

// ---- cases -----------------------------------------------------------------------------------------------------

test.describe("grid", () => {
  test.setTimeout(90_000);

  test("the first column's filter filters rows and the count follows", async ({ page }) => {
    await openGrid(page);
    await expect(rowCount(page)).toHaveText(`${TOTAL} dòng`);
    await codeFilter(page).fill("S1.01");
    const count = rowCount(page);
    await expect(count).toHaveText(new RegExp(`^\\d+ / ${TOTAL} dòng$`));
    const shown = Number((await count.textContent())?.split(" ")[0]);
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(TOTAL);
    // Every row left matches (row 2: the unit code is the column after the row number), and the count is exactly the
    // rows left: the one continuous run is numbered 1..shown, its last row reachable at the bottom of the viewport.
    const codes = await bodyRows(page).locator("td:nth-child(2)").allTextContents();
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) expect(code).toContain("S1.01");
    expect(await lastRowNumber(page)).toBe(shown);
  });

  test("no match offers clear filter and it restores every row", async ({ page }) => {
    await openGrid(page);
    await codeFilter(page).fill("khong-co-dong-nao");
    await expect(page.getByText("Không có dòng nào khớp")).toBeVisible();
    await assertNoMatchExit(page);
    await page.getByRole("button", { name: "Xoá lọc" }).click();
    await expect(rowCount(page)).toHaveText(`${TOTAL} dòng`);
    await expect(codeFilter(page)).toHaveValue("");
    // Row 2: every row is back in the one run (no pages): the footer counts them all, the last is numbered TOTAL.
    await expect(region(page).locator('[data-slot="region-footer-count"]')).toHaveText(
      `${TOTAL} dòng`,
    );
    expect(await lastRowNumber(page)).toBe(TOTAL);
  });

  test("no-match check fails without the clear button", async ({ page }) => {
    await openGrid(page);
    await codeFilter(page).fill("khong-co-dong-nao");
    await expect(page.getByText("Không có dòng nào khớp")).toBeVisible();
    await suaTrang(page.getByRole("button", { name: "Xoá lọc" }), (el) => el.remove());
    await expect(assertNoMatchExit(page)).rejects.toThrow("no-match exit missing");
  });

  test("no search box in the region: 2 themes × 4 sizes (row 2e, AC-1)", async ({ page }) => {
    const SIZES = [
      [1440, 900],
      [1024, 768],
      [414, 896],
      [360, 780],
    ] as const;
    let cells = 0;
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await openGrid(page);
        await expect(bodyRows(page).first()).toBeVisible();
        await expect(region(page).getByRole("searchbox")).toHaveCount(0);
        await expect(region(page).locator('input[type="search"]')).toHaveCount(0);
        await expect(region(page).getByPlaceholder("Gõ để tìm")).toHaveCount(0);
        await expect(codeFilter(page)).toBeVisible();
        cells += 1;
      }
    }
    expect(cells).toBe(8);
  });

  test("loading shows nothing before 1s then skeleton rows", async ({ page }) => {
    // The region times its loading steps on its own clock (src/components/candidate/region-state.tsx); the test
    // drives that clock so the check does not depend on how fast the machine is.
    await page.clock.install();
    await page.goto(`${GRID}?state=loading`);
    const skeleton = page.locator(SHOWN_SKELETON);
    await skeleton.waitFor({ state: "attached" });
    await page.clock.runFor(500);
    await assertSkeletonHiddenEarly(page);
    await page.clock.runFor(600);
    await expect(skeleton).toHaveCSS("visibility", "visible");
    await expect(skeleton).toHaveAttribute("data-columns", "9");
    await blocksGone(page);
  });

  test("skeleton check fails when the delay is removed", async ({ page }) => {
    await page.clock.install();
    await page.goto(`${GRID}?state=loading`);
    const skeleton = page.locator(SHOWN_SKELETON);
    await skeleton.waitFor({ state: "attached" });
    // Before suaTrang: it waits up to 20 s for the streamed parts to be swapped in, longer than the swap limit.
    await blocksGone(page);
    await suaTrang(skeleton, (el) => el.classList.remove("invisible"));
    await expect(assertSkeletonHiddenEarly(page)).rejects.toThrow("skeleton shown before 1s");
  });

  test("error explains and retries", async ({ page }) => {
    await openGrid(page, "?state=error");
    await assertState(page, "error");
    await expect(region(page).locator('[data-part="why"]')).toBeVisible();
    await expect(region(page).locator('[data-part="next"]')).toBeVisible();
    await page.getByRole("button", { name: "Thử lại" }).click();
    await expect(bodyRows(page).first()).toBeVisible();
    // The frame stays: its top bar shows (the sheet button shows only on a phone since the Verve layout).
    await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
  });

  test("empty says why and offers the next step", async ({ page }) => {
    await openGrid(page, "?state=empty");
    await assertState(page, "empty");
    await expect(page.getByText("Chưa có dòng nào được nhập vào vùng này.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Nhập tệp Excel" })).toBeVisible();
  });

  test("partial failure keeps loaded rows and offers retry", async ({ page }) => {
    await openGrid(page, "?state=partial");
    await assertState(page, "partial");
    await expect(bodyRows(page).first()).toBeVisible();
    await expect(rowCount(page)).toHaveText("40 dòng");
    await expect(
      region(page).getByRole("status").getByRole("button", { name: "Thử lại" }),
    ).toBeVisible();
  });

  test("forbidden shows no rows and no count", async ({ page }) => {
    await openGrid(page, "?state=forbidden");
    await assertState(page, "forbidden");
    await expect(bodyRows(page)).toHaveCount(0);
    await expect(rowCount(page)).toHaveCount(0);
    await expect(page.getByRole("searchbox")).toHaveCount(0);
  });

  for (const kind of ["error", "empty", "partial", "forbidden"]) {
    test(`region-state check fails on a ready region: ${kind}`, async ({ page }) => {
      await openGrid(page);
      await expect(bodyRows(page).first()).toBeVisible();
      await expect(assertState(page, kind)).rejects.toThrow(`region state not shown: ${kind}`);
    });
  }

  async function assertLongTextReadable(page: Page): Promise<void> {
    const cut = page.locator('[data-slot="truncated-text"][data-cut="true"]').first();
    if ((await cut.getAttribute("tabindex")) !== "0")
      throw new Error("long text not reachable by keyboard");
    await cut.focus();
    const shown = await cut.evaluate((el) => ({
      wraps: getComputedStyle(el).whiteSpace !== "nowrap",
      fits: el.scrollWidth <= el.clientWidth,
      full: el.textContent,
      title: el.getAttribute("title"),
    }));
    if (!shown.wraps || !shown.fits || shown.full !== shown.title) {
      throw new Error("long text not readable on focus");
    }
  }

  test("long text is cut but reads in full on keyboard focus", async ({ page }) => {
    await openGrid(page);
    await expect(
      page.locator('[data-slot="truncated-text"][data-cut="true"]').first(),
    ).toBeAttached();
    await page.keyboard.press("Tab"); // keyboard modality, so :focus-visible applies to focus() below
    await assertLongTextReadable(page);
    // A short value that fits takes no Tab stop.
    const short = page.locator('[data-slot="truncated-text"]:not([data-cut])').first();
    await expect(short).not.toHaveAttribute("tabindex", "0");
  });

  test("long-text check fails when the cut cell cannot take focus", async ({ page }) => {
    await openGrid(page);
    const cut = page.locator('[data-slot="truncated-text"][data-cut="true"]').first();
    await expect(cut).toBeAttached();
    await suaTrang(cut, (el) => el.removeAttribute("tabindex"));
    await expect(assertLongTextReadable(page)).rejects.toThrow(
      "long text not reachable by keyboard",
    );
  });

  test("many columns on a phone render dense", async ({ page }, info) => {
    test.skip(!PHONE.has(info.project.name), "desktop");
    await openGrid(page);
    await expect(bodyRows(page).first()).toBeVisible();
    await expect(page.locator('[data-slot="data-region-body"]')).toHaveAttribute(
      "data-density",
      "dense",
    );
    // Row 2: dense rows are 32px like data-grid-editing-6 (h-8), plus the 1px row border.
    await assertDensity(page, 33, "14px");
  });

  test("few columns on a wide screen render normal", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "wide screen only");
    await openGrid(page, "?columns=few");
    await expect(bodyRows(page).first()).toBeVisible();
    await expect(page.locator('[data-slot="data-region-body"]')).toHaveAttribute(
      "data-density",
      "normal",
    );
    await assertDensity(page, 48, "16px");
  });

  test("density check fails when normal rows are forced on a dense grid", async ({
    page,
  }, info) => {
    test.skip(!PHONE.has(info.project.name), "desktop");
    await openGrid(page);
    await expect(bodyRows(page).first()).toBeVisible();
    await suaCacPhanTu(bodyRows(page), (rows) => {
      for (const row of rows) {
        row.classList.remove("h-8", "text-sm");
        row.classList.add("h-12", "text-base");
        for (const cell of row.querySelectorAll("td"))
          (cell as HTMLElement).style.fontSize = "16px";
      }
    });
    await expect(assertDensity(page, 33, "14px")).rejects.toThrow("density not applied");
  });

  test("the page never scrolls sideways", async ({ page }) => {
    await openGrid(page);
    await expect(bodyRows(page).first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("no serious accessibility violations in every region state", async ({ page }) => {
    test.setTimeout(240_000);
    /** Written before the code: 7 states, each scanned in light and in dark. */
    const STATES = [
      "",
      "?state=loading",
      "?state=empty",
      "?state=error",
      "no-match",
      "?state=partial",
      "?state=forbidden",
    ];
    expect(STATES).toHaveLength(7);
    let scans = 0;
    const found: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const state of STATES) {
        if (state === "no-match") {
          await openGrid(page);
          await codeFilter(page).fill("khong-co-dong-nao");
          await expect(page.getByText("Không có dòng nào khớp")).toBeVisible();
        } else {
          await openGrid(page, state);
          if (state === "?state=loading")
            await expect(page.locator('[data-slot="region-skeleton"]')).toBeVisible();
        }
        const ids = await seriousViolations(page);
        if (ids.length > 0) found[`${colorScheme} ${state || "data"}`] = ids;
        scans += 1;
      }
    }
    expect(found).toEqual({});
    expect(scans).toBe(14);
  });

  test("accessibility check fails on a cell with unreadable text", async ({ page }) => {
    await openGrid(page);
    const cell = bodyRows(page).first().locator('[data-slot="typed-cell"]').first();
    // The grid re-renders once it has measured its width: break the colour until it sticks.
    await expect(async () => {
      await suaTrang(cell, (el) => {
        el.style.transition = "none";
        el.style.backgroundColor = "rgb(255, 255, 255)";
        el.style.color = "rgb(250, 250, 250)";
      });
      await expect(cell).toHaveCSS("color", "rgb(250, 250, 250)", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    expect(await seriousViolations(page)).toContain("color-contrast");
  });
});
