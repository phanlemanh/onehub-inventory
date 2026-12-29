// decision:wcag-aa
// decision:no-sideways-scroll
// Row 14 (hom-nay), E9 and E10c on the sample company: the four states of Today at 1024 (waiting frame in the list's own
// place, nothing left to call, a read that failed, a list), the three roles that are not a list agent (a sentence, no
// frame, no result line; the list agent sees both), axe in light and dark at 360 and 1440, and no sideways scroll.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { pageReady } from "./sua-trang";

const RESULT = '[data-slot="today-result"]';
const LIST = { name: "Gọi chỉnh giá" } as const;
const NOT_LIST_AGENT = ["BuyerAgent", "TeamLead", "CompanyAdmin"] as const;
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const AXE_SIZES = new Set(["360", "1024", "1440"]);
/** The phone layout of Today runs below this width (the screen family's break, trang-chu.md). */
const PHONE_BELOW = 768;

/**
 * Opens an address and waits for the page to be whole. Streamed, it holds a hidden copy of the screen until React swaps it in;
 * when the frame draws the screen itself meanwhile, the same words stand there twice, and a read by words is red though nothing
 * is wrong (CI of main, 29/12/2026). A copy that never leaves is still red: `pageReady` says how many are pending.
 */
const open = async (page: Page, address: string) => {
  await page.goto(address);
  await pageReady(page);
};

const axe = async (page: Page, ...scopes: string[]) => {
  await dungYen(page);
  let builder = new AxeBuilder({ page }).withTags(AXE_TAGS);
  for (const scope of scopes) builder = builder.include(scope);
  return builder.exclude("nextjs-portal").analyze();
};

test.describe("Today (row 14)", () => {
  test("trang-thai-4-o", async ({ page }, info) => {
    test.skip(info.project.name !== "1024", "1024");
    const seen: string[] = [];

    await open(page, "/?state=loading");
    const waiting = page.locator('[data-slot="today-waiting"]');
    await expect(waiting, "trang-thai-4-o: không có khung chờ").toBeAttached();
    await expect(page.locator("[data-state=loading]")).toHaveAttribute("aria-busy", "true");
    const waitTop = (await waiting.boundingBox())?.y;
    seen.push("dang-tai");

    await open(page, "/?state=empty");
    await expect(page.getByText("Hôm nay không còn việc")).toBeVisible();
    await expect(page.getByRole("link", { name: "Mở Bảng hàng" })).toHaveAttribute(
      "href",
      "/inventory",
    );
    await expect(page.getByRole("list", LIST)).toHaveCount(0);
    seen.push("trong");

    await open(page, "/?state=error");
    await expect(page.getByRole("button", { name: "Thử lại" })).toBeVisible();
    await expect(page.getByRole("list", LIST)).toHaveCount(0);
    seen.push("loi");

    await open(page, "/");
    const list = page.getByRole("list", LIST);
    const rows = await list.getByRole("listitem").count();
    expect(rows, "trang-thai-4-o: danh sách trống").toBeGreaterThan(0);
    // The line's M and the frame's count are the list's own rows (AC-12).
    await expect(page.locator(RESULT)).toContainText(`còn ${rows} căn nên gọi`);
    await expect(page.locator('[data-slot="today-list"]')).toContainText(`${rows} căn`);
    const listTop = (await page.locator('[data-slot="today-list"]').boundingBox())?.y;
    expect(
      Math.abs((listTop ?? 0) - (waitTop ?? -100)),
      "trang-thai-4-o: khung chờ lệch chỗ",
    ).toBeLessThanOrEqual(1);
    seen.push("co-viec");

    expect(seen).toHaveLength(4);
  });

  test("khong-dau-chu-man-3-o", async ({ page }) => {
    let held = 0;
    for (const role of NOT_LIST_AGENT) {
      await open(page, `/?role=${role}`);
      await expect(page.getByText("Hôm nay dành cho Đầu chủ"), role).toBeVisible();
      await expect(
        page.getByRole("list", LIST),
        `khong-dau-chu-man-3-o: có khung (${role})`,
      ).toHaveCount(0);
      await expect(page.locator(RESULT), "khong-dau-chu-man-3-o: có dòng kết quả").toHaveCount(0);
      held += 1;
    }
    expect(held).toBe(3);
    // The positive control: the list agent sees the frame and the line.
    await open(page, "/?role=ListAgent");
    await expect(page.getByRole("list", LIST)).toBeVisible();
    await expect(page.locator(RESULT)).toBeVisible();
  });

  test("khong-cuon-ngang", async ({ page }) => {
    for (const state of ["", "?state=empty", "?role=TeamLead"]) {
      await page.goto(`/${state}`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, state || "co-viec").toBeLessThanOrEqual(0);
    }
  });

  // E10c: axe at 360, 768, 1024 and 1440. The suite has no 768 project, so the 1024 run reads the screen again at 768.
  for (const scheme of ["light", "dark"] as const)
    test(`axe (${scheme}): the list, nothing left, the panel`, async ({ page }, info) => {
      test.skip(!AXE_SIZES.has(info.project.name), "360, 768 (in 1024), 1024 and 1440");
      await page.emulateMedia({ colorScheme: scheme });
      const check = async (what: string) => {
        const r = await axe(page, "main", '[role="dialog"]');
        expect(
          r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`),
          what,
        ).toEqual([]);
      };
      // Below 768 the row opens the panel through «Gọi» (or «Chưa có số chủ nhà»), drawn once the page runs in the
      // browser; «Ghi cuộc gọi» is the wide screen's, and the server's first drawing of the phone. A tel: link is caught.
      const phone = (page.viewportSize()?.width ?? 0) < PHONE_BELOW;
      if (phone)
        await page.addInitScript(() =>
          document.addEventListener(
            "click",
            (e) => {
              if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) e.preventDefault();
            },
            true,
          ),
        );
      const width = page.viewportSize()?.width ?? 0;
      const widths = info.project.name === "1024" ? [width, PHONE_BELOW] : [width];
      for (const w of widths) {
        if (w !== width) await page.setViewportSize({ width: w, height: 1024 });
        // Each read waits for the page to run in the browser (data-hydrated), never for who comes first.
        await page.goto("/");
        await pageReady(page);
        await expect(page.getByRole("list", LIST)).toBeVisible();
        await check(`danh-sach ${w}`);
        await page.goto("/?state=empty");
        await pageReady(page);
        await check(`trong ${w}`);
        await page.goto("/");
        await pageReady(page);
        await page
          .getByRole("button", { name: phone ? /^(Gọi|Chưa có số chủ nhà) · / : /Ghi cuộc gọi/ })
          .first()
          .click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await check(`ngan ${w}`);
      }
    });
});
