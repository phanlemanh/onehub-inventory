// decision:wcag-aa
// decision:no-sideways-scroll
// Row 14a (ghi-cuoc-goi), E2 and E2A on the sample company: the record's foot button turns the record to its call mode
// in a window of 768 or more, however narrow the list (row hom-nay-dung-khung-chung, AC-8), and opens row 14's result panel
// on a phone (360, 414, 767); in the call
// mode the results stand outside the tabs, the tabs read «Tính giá», «Còn thiếu» (with its count), «Lịch sử», the note
// is seen from every tab, a tab change keeps what was typed, and nothing scrolls sideways; axe WCAG 2.2 AA in light and
// dark on three states (typing, asking again, a failed save), with a faint grey control that axe must report.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";

import { dungYen } from "./dung-yen";
import { pageReady, suaTrang } from "./sua-trang";

/**
 * A sample listing on offer with an asking price (3,83 tỷ), kept by the viewer (sample.ts sampleKeeperOf: n % 5 === 1),
 * missing one detail (financing).
 */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const WIDE = new Set(["1024", "1440"]);

const mode = (page: Page) => page.locator('[data-record-mode="call"]');
const field = (page: Page, name: string) => page.locator(`[data-call-field="${name}"]`);

/**
 * Opens the kept listing's record. Below 1200 px the App Shell's second column is folded first (as ghim-ngan.spec.ts
 * does): open at 1024 it leaves a work area of 728, under the 800 the call mode needs.
 */
async function openKept(page: Page, secondColumn?: "open" | "folded"): Promise<void> {
  const width = page.viewportSize()?.width ?? 1440;
  const folded = secondColumn ? secondColumn === "folded" : width < 1200;
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: folded ? "0" : "1", url: "http://127.0.0.1" }]);
  // The sample company has no database, so its fee schedule is not read: the default schedule stands in for it.
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await pageReady(page);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute("data-record-id", KEPT);
}

async function enterCall(page: Page): Promise<void> {
  await openKept(page);
  await page.locator('[data-slot="record-call-open"]').click();
  await expect(mode(page)).toBeVisible();
}

async function noSideways(page: Page): Promise<{ page: number; panel: number }> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-slot="record-panel-body"]');
    return {
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      panel: el ? el.scrollWidth - el.clientWidth : 0,
    };
  });
}

const axe = async (page: Page) => {
  // The pointer leaves the button it just pressed: the store button's hover shade is not the state measured here.
  await page.mouse.move(0, 0);
  await dungYen(page);
  return new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include('[data-slot="record-panel"]')
    .exclude("nextjs-portal")
    .analyze();
};

test.describe("call mode of the unit record (row 14a)", () => {
  test("vao-goi-theo-kho", async ({ page }, info) => {
    await openKept(page);
    const button = page.locator('[data-slot="record-call-open"]');
    await expect(button).toHaveCount(1);
    await button.click();
    /** The second panel of before, at any edge. */
    const second = page.locator('[data-slot="sheet-content"]');
    if (Number(info.project.name) >= 768) {
      await expect(mode(page)).toBeVisible();
      await expect(page.locator('[data-slot="call-result"]')).toBeFocused();
      await expect(second).toHaveCount(0);
    } else {
      await expect(mode(page)).toHaveCount(0);
      await expect(second).toBeVisible();
    }
    if (info.project.name !== "1024") return;
    // The window at the press decides, not the work area: 1024 with the second column open leaves 728, 768 leaves less, and
    // both record in the frame; one pixel under 768 is a phone.
    for (const [width, height, column] of [
      [1024, 768, "open"],
      [768, 1024, undefined],
      [767, 1024, undefined],
    ] as const) {
      const at = `${width} · cột hai ${column ?? "gập"}`;
      await page.setViewportSize({ width, height });
      await openKept(page, column);
      await page.locator('[data-slot="record-call-open"]').click();
      if (width >= 768) {
        await expect(mode(page), at).toBeVisible();
        await expect(second, at).toHaveCount(0);
      } else {
        await expect(second, at).toBeVisible();
        await expect(mode(page), at).toHaveCount(0);
      }
    }
  });

  test("ket-qua-va-tab", async ({ page }, info) => {
    test.skip(!WIDE.has(info.project.name), "1024 và 1440");
    await enterCall(page);
    const tabs = page.locator('[data-slot="record-panel"]').getByRole("tab");
    // Row 14b (can-cu-tra-gia, AC-1): the kept sample unit is a sale, so «So giá» stands last.
    await expect(tabs).toHaveCount(4);
    expect((await tabs.allTextContents()).map((t) => t.replace(/\d+$/, "").trim())).toEqual([
      "Tính giá",
      "Còn thiếu",
      "Lịch sử",
      "So giá",
    ]);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-slot="call-missing-count"]')).toHaveText("1");
    for (let i = 0; i < 3; i += 1) {
      await tabs.nth(i).click();
      await expect(page.locator('[data-slot="call-result"]')).toBeVisible();
      await expect(field(page, "note")).toBeVisible();
      // The results stand outside the tab row's panels.
      expect(
        await page.evaluate(
          () => !!document.querySelector('[data-slot="call-result"]')?.closest('[role="tabpanel"]'),
        ),
      ).toBe(false);
    }
  });

  // S4 round 1 (AC-3, E2U): the sample company reads no server, so «Lịch sử» in Xem has no lines; the tab has none
  // either, and says so instead of a failed read. The same-source check with real lines is tests/e2e-db.
  test("tab-lich-su-mau-khong-doc", async ({ page }, info) => {
    test.skip(!WIDE.has(info.project.name), "1024 và 1440");
    const reads: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/events")) reads.push(r.url());
    });
    await openKept(page);
    const lines = page.locator('[data-slot="record-panel"] [data-history-item]');
    await expect(lines).toHaveCount(0);
    await page.locator('[data-slot="record-call-open"]').click();
    await expect(mode(page)).toBeVisible();
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    await expect(page.locator('[data-history="empty"]')).toBeVisible();
    await expect(page.locator('[data-history="failed"]')).toHaveCount(0);
    await expect(lines).toHaveCount(0);
    expect(reads, "tab-lich-su-mau-khong-doc: màn mẫu đọc lịch sử").toEqual([]);
  });

  test("doi-tab-giu-gia-tri", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await enterCall(page);
    await expect(field(page, "gross")).toBeVisible();
    await field(page, "gross").fill("2,9 tỷ");
    await page.getByRole("tab", { name: /Còn thiếu/ }).click();
    await page.locator('[data-call-detail="financing"]').press("1");
    await field(page, "note").fill("[Tên] hẹn gọi lại");
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    await page.getByRole("tab", { name: "Tính giá" }).click();
    await expect(field(page, "gross")).toHaveValue("2,9 tỷ");
    await page.getByRole("tab", { name: /Còn thiếu/ }).click();
    await expect(page.locator('[data-call-detail="financing"] button').first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(field(page, "note")).toHaveValue("[Tên] hẹn gọi lại");
  });

  test("khong-cuon-ngang", async ({ page }, info) => {
    test.skip(!WIDE.has(info.project.name), "1024 và 1440");
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await enterCall(page);
      for (const name of ["Tính giá", /Còn thiếu/, "Lịch sử"] as const) {
        await page.getByRole("tab", { name }).click();
        const over = await noSideways(page);
        expect(over, `khong-cuon-ngang: ${scheme} · ${String(name)}`).toEqual({
          page: 0,
          panel: 0,
        });
      }
    }
  });

  test("axe-goi", async ({ page, context }, info) => {
    test.setTimeout(90_000);
    test.skip(!WIDE.has(info.project.name), "1024 và 1440");
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await enterCall(page);
      // Typing: a lowered price read back, an answer, a note.
      await page.locator('[data-slot="call-result"]').press("h");
      await field(page, "price").fill("3,5 tỷ");
      await field(page, "note").fill("[Tên] hẹn gọi lại");
      expect((await axe(page)).violations, `axe-goi: đang nhập · ${scheme}`).toEqual([]);
      // Asking again: more than 20 % down.
      await field(page, "price").fill("1 tỷ");
      await page.locator('[data-slot="call-save"]').click();
      await expect(page.locator('[data-slot="call-ask"]')).toBeVisible();
      expect((await axe(page)).violations, `axe-goi: hỏi lại · ${scheme}`).toEqual([]);
      // A failed save: offline.
      await field(page, "price").fill("3,5 tỷ");
      await context.setOffline(true);
      await page.locator('[data-slot="call-save"]').click();
      await expect(page.locator('[data-slot="call-failed"]')).toBeVisible();
      expect((await axe(page)).violations, `axe-goi: lỗi lưu · ${scheme}`).toEqual([]);
      await context.setOffline(false);
    }
  });

  test("axe-doi-chung", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await enterCall(page);
    // A faint grey word put into the panel on purpose: axe must report it, or the check above proves nothing.
    await suaTrang(page, () => {
      const faint = document.createElement("p");
      faint.textContent = "Chữ mờ đối chứng";
      faint.style.color = "#d4d4d4";
      faint.style.background = "#ffffff";
      document.querySelector('[data-slot="call-mode"]')?.append(faint);
    });
    const rules = (await axe(page)).violations.map((v) => v.id);
    expect(rules, "axe-doi-chung: axe không báo chữ mờ").toContain("color-contrast");
  });
});

// AC-1, «rời Gọi thì ngăn về đúng độ rộng trước đó»: measured on the page, since the rule that keeps it is the panel's
// (the call mode holds the column and no resize may write the pinned width meanwhile), not the pure width function.
test.describe("roi-goi-tra-do-rong", () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) !== 1440,
    "one width is enough: the rule is not per width",
  );

  test("leaving the call mode gives the pinned column back its width and keeps the saved pin", async ({
    page,
  }) => {
    await openKept(page, "folded");
    const panel = page.locator('[data-slot="record-panel"]');
    await page.locator('[data-slot="record-pin"]').click();
    await expect(page.locator('[data-slot="record-pin"]')).toHaveAttribute("aria-pressed", "true");
    // The raw width once the column stands still: two reads 150 ms apart agree. No rounding.
    const steadyWidth = async (): Promise<number> => {
      let last = -1;
      for (let i = 0; i < 40; i += 1) {
        const now = (await panel.boundingBox())?.width ?? 0;
        if (now > 0 && now === last) return now;
        last = now;
        await page.waitForTimeout(150);
      }
      throw new Error("roi-goi-tra-do-rong: ngăn không đứng yên");
    };
    const pinOf = async () =>
      (await page.context().cookies()).find((c) => c.name === "ho_so_ghim")?.value;
    // The cookie is «<pinned>:<width>»; the width is what the person saved.
    const savedWidth = (pin: string | undefined) => Number(pin?.split(":")[1]);
    const before = await steadyWidth();
    const pinBefore = await pinOf();

    await page.locator('[data-slot="record-call-open"]').click();
    await expect(mode(page)).toBeVisible();
    expect(
      await steadyWidth(),
      "roi-goi-tra-do-rong: vào Gọi mà ngăn không rộng ra",
    ).toBeGreaterThan(before);

    await page.locator('[data-slot="call-foot"]').getByRole("button", { name: "Thôi" }).click();
    await expect(mode(page)).toHaveCount(0);
    const after = await steadyWidth();
    // Measured 12/12 at 1440, the same on every run: pinned 511.625 px before the call (library size 37.647 %),
    // 512 px after it (37.675 %), work area 1360 px throughout, cookie «1:512» throughout. The first guess, a work area
    // going from 1360 to 1359, was refuted by these numbers. Inferred from the numbers, not confirmed in the code: the pin
    // step turns 512 px into a share of the whole 1360 px group, 1 px handle included, while resize() after the call
    // counts on the 1359 px that are shared out. So the column comes back to exactly the saved width, and the state
    // before the call sits 0.375 px under it, which predates row 14a.
    expect(after, "roi-goi-tra-do-rong: rời Gọi mà ngăn không về độ rộng ghim đã lưu").toBe(
      savedWidth(pinBefore),
    );
    expect(
      Math.abs(after - before),
      "roi-goi-tra-do-rong: rời Gọi mà ngăn không về độ rộng cũ",
    ).toBeLessThan(1);
    expect(await pinOf(), "roi-goi-tra-do-rong: chế độ Gọi ghi đè độ rộng ghim đã lưu").toBe(
      pinBefore,
    );
  });
});
