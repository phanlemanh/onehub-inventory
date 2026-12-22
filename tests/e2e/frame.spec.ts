// decision:test-screen-sizes
// decision:theme-modes
// decision:mobile-navigation
// decision:notification-channel
// decision:status-tone
// decision:one-main-one-h1
// decision:wcag-aa
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { blocksGone, openSheet, SETTLE_MS, shown } from "../../tools/e2e_templates/settle";
import { pageReady, suaTrang } from "./sua-trang";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PROTO = "/proto/khung-va-giao-dien";
const MENDED_FLAG = "frame-proto-mended";
/**
 * The screens a page with no session reaches, each with the rail entry it marks. Row 16 d-76 (G-0812-104): Đã gửi needs
 * listShareLinks, which no session holds, so the third screen is a place of the inventory's second column, marked on
 * its rail entry; Đã gửi's own frame is read signed in (tests/e2e-db/mot-cho-cai-dat.spec.ts, «Row 16 · Sent …»).
 */
const SCREENS = [
  { href: "/", entry: "/", title: "Hôm nay" },
  { href: "/inventory", entry: "/inventory", title: "Bảng hàng" },
  { href: "/inventory?status=Active", entry: "/inventory", title: "Bảng hàng" },
] as const;
const PHONE = new Set(["360", "414"]);

/**
 * A slow server streams the page: until React swaps it in, a hidden copy (`<div hidden id="S:0">`) sits next to the
 * shown one. Wait for the swap and the page hydrated (the shared wait, row 1u), then for the one page heading.
 */
/** How long the slow screen's heading may take, counted from the moment the test starts waiting for it. */
const TITLE_MS = 10_000;

async function pageShown(page: Page): Promise<void> {
  await pageReady(page);
  await expect(page.locator("h1")).toBeVisible();
}

/** Every displayed and alternative label of the dictionary, read from the file, not copied by hand. */
function dictionaryTerms(): string[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, 'tools')",
    "from pathlib import Path",
    "from repo_ontology import load_yaml_file",
    "c = load_yaml_file(Path('ontology/labels.yaml'))['concepts']",
    "print(json.dumps([t for v in c.values() for t in [v['pref'], v.get('lease'), *(v.get('alt') or [])] if t]))",
  ].join("\n");
  return JSON.parse(
    execFileSync("python3", ["-c", script], { cwd: ROOT, encoding: "utf8" }),
  ) as string[];
}

function axe(page: Page) {
  return new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal");
}

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await axe(page).analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

// ---- checks shared by a real case and its control -------------------------------------------------------------

async function assertCurrentScreen(page: Page, href: string, title: string): Promise<void> {
  // The sidebar marks the open screen once; the phone's bottom bar (record ap-quyet-dinh-thiet-ke-0312, AC-7) marks it
  // too, at most once, when the screen is one of its entries.
  const marked = await page
    .locator('[aria-current="page"]:not([data-slot="app-shell-bottom-bar"] *)')
    .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  if (marked.length !== 1 || marked[0] !== href) {
    throw new Error(`current screen mark: expected ${href}, found ${JSON.stringify(marked)}`);
  }
  const inBar = await page
    .locator('[data-slot="app-shell-bottom-bar"] [aria-current="page"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  if (inBar.length > 1 || (inBar.length === 1 && inBar[0] !== href)) {
    throw new Error(
      `current screen mark in the bottom bar: expected ${href}, found ${JSON.stringify(inBar)}`,
    );
  }
  if ((await page.locator("main").count()) !== 1) throw new Error("current screen: not one main");
  const h1 = page.locator("h1");
  if ((await h1.count()) !== 1 || (await h1.textContent()) !== title) {
    throw new Error(`current screen: h1 is not "${title}"`);
  }
  if ((await page.title()) !== `${title} · OneHub`) {
    throw new Error(`current screen: tab title is "${await page.title()}"`);
  }
}

async function assertSkipLink(page: Page): Promise<void> {
  const target = await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.getAttribute("href")?.slice(1) ?? "";
    return { id, exists: id !== "" && document.getElementById(id)?.tagName === "MAIN" };
  });
  if (!target.exists) throw new Error(`skip link target missing: #${target.id}`);
}

async function assertNoSidewaysScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 0) throw new Error(`sideways scroll: ${overflow}px`);
}

async function assertErrorState(page: Page): Promise<void> {
  const shown =
    (await page.locator('[data-slot="page-state"][data-kind="error"]').count()) === 1 &&
    (await page.locator('[data-part="why"]').count()) === 1 &&
    (await page.locator('[data-part="next"]').count()) === 1 &&
    (await page.getByRole("button", { name: "Thử lại" }).count()) === 1;
  if (!shown) throw new Error("error state not shown");
}

async function assertNoInternalFrame(page: Page, terms: readonly string[]): Promise<void> {
  const sidebar = await page.locator("[data-sidebar]").count();
  const text = await page.locator("body").innerText();
  const leaked = terms.filter((term) => text.includes(term));
  if (sidebar > 0 || leaked.length > 0) {
    throw new Error(`internal frame found: sidebar ${sidebar}, labels ${JSON.stringify(leaked)}`);
  }
}

async function assertSkeletonAfterOneSecond(page: Page): Promise<void> {
  const shown = await page
    .locator('[data-slot="page-skeleton"]')
    .waitFor({ state: "visible", timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  if (!shown) throw new Error("no skeleton after 1s");
}

async function assertBanner(page: Page, text: string): Promise<void> {
  const banner = page.getByRole("alert").filter({ hasText: text });
  if ((await banner.count()) !== 1) throw new Error(`banner missing: ${text}`);
}

// ---- cases ------------------------------------------------------------------------------------------------------

test.describe("frame", () => {
  test.setTimeout(90_000);

  test("marks the current screen and names the tab", { tag: "@cho" }, async ({ page }, info) => {
    for (const screen of SCREENS) {
      await page.goto(screen.href);
      await pageShown(page);
      await expect(page.locator("h1")).toHaveText(screen.title);
      // On a phone the navigation lives in the sheet: open it to see the mark.
      if (PHONE.has(info.project.name)) await openSheet(page);
      await assertCurrentScreen(page, screen.entry, screen.title);
    }
  });

  test(
    "current-screen check fails when the mark is moved",
    { tag: "@cho" },
    async ({ page }, info) => {
      await page.goto("/inventory");
      await pageShown(page);
      if (PHONE.has(info.project.name)) await openSheet(page);
      await suaTrang(page, () => {
        document.querySelector('[aria-current="page"]')?.removeAttribute("aria-current");
        // Row 16 d-76: Hôm nay, an entry a page with no session shows (Đã gửi is not on its rail).
        document.querySelector('a[href="/"]')?.setAttribute("aria-current", "page");
      });
      await expect(assertCurrentScreen(page, "/inventory", "Bảng hàng")).rejects.toThrow(
        "current screen mark",
      );
    },
  );

  test("first Tab reaches the skip link and it moves focus to main", async ({ page }) => {
    await page.goto("/inventory");
    await pageShown(page);
    await assertSkipLink(page);
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText("Bỏ qua tới nội dung chính");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("MAIN");
  });

  test("skip-link check fails without a target", async ({ page }) => {
    await page.goto("/inventory");
    await pageShown(page);
    await suaTrang(page, () => document.querySelector("main")?.removeAttribute("id"));
    await expect(assertSkipLink(page)).rejects.toThrow("skip link target");
  });

  test(
    "phone sidebar opens as a sheet and closes after choosing",
    { tag: "@cho" },
    async ({ page }, info) => {
      test.skip(!PHONE.has(info.project.name), "desktop");
      await page.goto("/");
      await pageShown(page);
      // Closed, the sheet shows none of its entries; the bottom bar holds its own (ap-quyet-dinh-thiet-ke-0312, AC-7).
      await expect(
        page.locator('a[href="/inventory"]:not([data-slot="app-shell-bottom-bar"] *)'),
      ).toBeHidden();
      await openSheet(page);
      const sheet = page.locator('[data-mobile="true"]');
      await sheet.getByRole("link", { name: "Bảng hàng" }).click();
      await expect(page).toHaveURL(/\/inventory$/);
      await expect(sheet).toBeHidden();
    },
  );

  test("does not scroll sideways", async ({ page }) => {
    for (const href of ["/", "/inventory", "/sent", PROTO, `${PROTO}?state=error`]) {
      await page.goto(href);
      await pageShown(page);
      await assertNoSidewaysScroll(page);
    }
  });

  test("sideways check fails on a page wider than the screen", async ({ page }) => {
    await page.goto("/inventory");
    await pageShown(page);
    await suaTrang(page, () => {
      const wide = document.createElement("div");
      wide.style.width = "2000px";
      wide.style.height = "1px";
      document.body.append(wide);
    });
    await expect(assertNoSidewaysScroll(page)).rejects.toThrow("sideways scroll");
  });

  test("a broken screen keeps the frame and offers retry", async ({ page }) => {
    await page.goto(`${PROTO}?state=error`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Màn này chưa hiện được");
    await assertErrorState(page);
    // The frame stays: its top bar shows (the sheet button shows only on a phone since the Verve layout).
    await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
    await page.evaluate((flag) => window.sessionStorage.setItem(flag, "1"), MENDED_FLAG);
    await page.getByRole("button", { name: "Thử lại" }).click();
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Bản mẫu khung");
  });

  test("error-state check fails on a screen that did not break", async ({ page }) => {
    await page.goto(PROTO);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Bản mẫu khung");
    await expect(assertErrorState(page)).rejects.toThrow("error state not shown");
  });

  // Owner's choice at the scope gate of row VP13 (Hỏi-2, lối A): an unknown address shows the not-found page inside the
  // App Shell. This lane runs without a database, where every internal screen shows its sample frame to anyone; with a
  // database a visitor who is not signed in gets the page without the frame (tests/e2e-db/vp13.spec.ts, «không tìm thấy»).
  test("an unknown address answers 404 with the not-found page inside the App Shell", async ({
    page,
  }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status(), "an unknown address does not answer 404").toBe(404);
    expect(new URL(page.url()).pathname).toBe("/no-such-page");
    const content = page.locator('[data-slot="app-shell-content"]');
    await expect(content.locator("h1")).toHaveText(FRAME_COPY.notFound.title);
    await expect(content.getByRole("link", { name: FRAME_COPY.goHome })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
    expect(await page.title()).toMatch(new RegExp(`^${FRAME_COPY.notFound.title}`));
  });

  test("not-found check fails on a screen in the internal frame", async ({ page }) => {
    await page.goto("/inventory");
    await pageShown(page);
    await expect(assertNoInternalFrame(page, dictionaryTerms())).rejects.toThrow(
      "internal frame found",
    );
  });

  test("slow screen shows no indicator before 1s and a skeleton after", async ({ page }) => {
    await page.goto(PROTO);
    await pageShown(page);
    await page.goto(`${PROTO}?state=slow`, { waitUntil: "commit" });
    await page.waitForTimeout(500);
    await expect(page.locator('[data-slot="page-skeleton"]')).toBeHidden();
    await assertSkeletonAfterOneSecond(page);
    // The frame stays: its top bar shows (the sheet button shows only on a phone since the Verve layout).
    await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
    // Read the one heading once the slow page has loaded and swapped in its hidden streamed part, within the same
    // 10 s the heading always had.
    const titleWaitFrom = Date.now();
    await page.waitForLoadState("load", { timeout: TITLE_MS });
    await blocksGone(page);
    await expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });
    expect(Date.now() - titleWaitFrom).toBeLessThan(TITLE_MS);
  });

  test("skeleton check fails on a screen that is not slow", async ({ page }) => {
    await page.goto(PROTO);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Bản mẫu khung");
    await expect(assertSkeletonAfterOneSecond(page)).rejects.toThrow("no skeleton after 1s");
  });

  test("session expiry offers sign-in back to the same place", async ({ page }) => {
    const here = `${PROTO}?state=session-expired`;
    await page.goto(here);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Phiên đăng nhập đã hết hạn");
    await expect(page.getByRole("link", { name: "Đăng nhập lại" })).toHaveAttribute(
      "href",
      `/login?next=${encodeURIComponent(here)}`,
    );
  });

  test("status badges pass contrast in light and dark", async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(PROTO);
      await expect(page.locator('[data-slot="status-badges"] [data-status]')).toHaveCount(6);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-slot="status-badges"]')
        .withRules(["color-contrast"])
        .analyze();
      expect(
        violations.map((v) => v.id),
        colorScheme,
      ).toEqual([]);
    }
  });

  test("contrast check fails on a badge with unreadable text", async ({ page }) => {
    await page.goto(PROTO);
    await expect(page.locator('[data-slot="status-badges"] [data-status]')).toHaveCount(6);
    // Restyle only once React has hydrated the badge, or React reports a mismatch (row 1u).
    await pageReady(page, { el: page.locator('[data-status="Active"]') });
    await suaTrang(page, () => {
      const badge = document.querySelector<HTMLElement>('[data-status="Active"]');
      if (!badge) return;
      badge.style.transition = "none";
      badge.style.backgroundColor = "rgb(255, 255, 255)";
      badge.style.color = "rgb(250, 250, 250)";
    });
    const { violations } = await new AxeBuilder({ page })
      .include('[data-slot="status-badges"]')
      .withRules(["color-contrast"])
      .analyze();
    expect(violations.map((v) => v.id)).toContain("color-contrast");
  });

  test(
    "losing the network shows a banner that leaves when it is back",
    { tag: "@cho" },
    async ({ page, context }) => {
      await page.goto("/inventory");
      await pageShown(page);
      await context.setOffline(true);
      await shown(page.getByRole("alert").filter({ hasText: "Mất kết nối mạng" }), "bang mat mang");
      await assertBanner(page, "chưa lưu được");
      await context.setOffline(false);
      await expect(page.getByRole("alert").filter({ hasText: "Mất kết nối mạng" })).toHaveCount(0, {
        timeout: SETTLE_MS,
      });
    },
  );

  test("banner check fails while the network is up", async ({ page }) => {
    await page.goto("/inventory");
    await pageShown(page);
    await expect(assertBanner(page, "Mất kết nối mạng")).rejects.toThrow("banner missing");
  });

  test(
    "a save that fails offline keeps the input and offers retry",
    { tag: "@cho" },
    async ({ page, context }) => {
      await page.goto(PROTO);
      const note = page.getByLabel("Ghi chú thử");
      await note.fill("ghi chú [Tên]");
      await context.setOffline(true);
      await page.getByRole("button", { name: "Lưu thử" }).click();
      const banner = page
        .getByRole("alert")
        .filter({ hasText: "Chưa lưu được vì mất kết nối mạng" });
      await shown(banner, "bang chua luu");
      await expect(note).toHaveValue("ghi chú [Tên]");
      await context.setOffline(false);
      await expect(banner).toBeVisible();
      await banner.getByRole("button", { name: "Thử lại" }).click();
      await expect(banner).toHaveCount(0);
      await expect(note).toHaveValue("ghi chú [Tên]");
    },
  );

  test("follows the device theme first", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  });

  test("chosen theme survives a reload", { tag: "@cho" }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await pageShown(page);
    // The look is chosen in the account menu at the foot of the rail, which rides in the sheet on a phone.
    if ((page.viewportSize()?.width ?? 0) < 768) await openSheet(page);
    await expect(page.locator('[data-slot="account-sign-in"][data-ready]')).toBeVisible();
    await page.getByRole("button", { name: "Tài khoản" }).click();
    await page.getByRole("menuitemradio", { name: "Tối" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });

  test(
    "no serious accessibility violations on every frame screen",
    { tag: "@cho" },
    async ({ page, context }, info) => {
      // 18 scans with axe: slower CI runners need more than the suite default.
      test.setTimeout(240_000);
      const phone = PHONE.has(info.project.name);
      /** Written before the code: 9 screens, each scanned in light and in dark. */
      const SCAN_LIST = [
        { name: "today", href: "/" },
        { name: "inventory", href: "/inventory" },
        { name: "sent", href: "/sent" },
        { name: "prototype", href: PROTO },
        { name: "error", href: `${PROTO}?state=error` },
        { name: "session expired", href: `${PROTO}?state=session-expired` },
        { name: "not found", href: "/no-such-page" },
        { name: "offline banner", href: "/inventory", offline: true },
        { name: phone ? "sidebar sheet" : "sidebar expanded", href: "/inventory", sheet: phone },
      ];
      expect(SCAN_LIST).toHaveLength(9);
      let scans = 0;
      const found: Record<string, string[]> = {};
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        for (const screen of SCAN_LIST) {
          await page.goto(screen.href);
          await pageShown(page);
          if (screen.offline) {
            await context.setOffline(true);
            await shown(page.locator('[data-slot="screen-banner"]'), "bang mat mang");
          }
          if (screen.sheet) {
            await openSheet(page);
          }
          const ids = await seriousViolations(page);
          if (ids.length > 0) found[`${colorScheme} ${screen.name}`] = ids;
          scans += 1;
          if (screen.offline) await context.setOffline(false);
        }
      }
      expect(found).toEqual({});
      expect(scans).toBe(18);
    },
  );

  // Row 14a (ghi-cuoc-goi): the record's call mode inside the whole frame, light and dark. The check of the call mode on
  // its own, with its control, is tests/e2e/ghi-cuoc-goi.spec.ts (axe-goi, axe-doi-chung).
  test("the record's call mode has no serious violations in light and dark", async ({
    page,
    context,
  }, info) => {
    test.skip(PHONE.has(info.project.name), "the call mode opens from a work area of 800");
    // The second column folded below 1200, as ghim-ngan.spec.ts does: open at 1024 the work area is under 800.
    const folded = (page.viewportSize()?.width ?? 1440) < 1200;
    await context.addCookies([
      { name: "app_shell_cot2", value: folded ? "0" : "1", url: "http://127.0.0.1" },
    ]);
    // The sample company has no fee schedule to read: an empty answer keeps the calculator out of the scan's way.
    await page.route("**/api/v1/company/fee-schedule", (route) =>
      route.fulfill({ json: { items: [] } }),
    );
    const found: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      // A sample unit on offer kept by the viewer (sample.ts sampleKeeperOf: n % 5 === 1).
      await page.goto("/inventory?role=ListAgent&record=4d415500-0001-4000-8000-00000000001a");
      await pageShown(page);
      await page.locator('[data-slot="record-call-open"]').click();
      await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
      await page.mouse.move(0, 0);
      const ids = await seriousViolations(page);
      if (ids.length > 0) found[colorScheme] = ids;
    }
    expect(found).toEqual({});
  });

  test("accessibility check fails on a retry button with unreadable text", async ({ page }) => {
    await page.goto(`${PROTO}?state=error`);
    const retry = page.getByRole("button", { name: "Thử lại" });
    await expect(retry).toBeVisible();
    await pageReady(page, { el: retry });
    // No transition, fixed colours: axe must read the broken pair, not a colour half-way through the button's fade.
    await suaTrang(retry, (el) => {
      el.style.transition = "none";
      el.style.backgroundColor = "rgb(255, 255, 255)";
      el.style.color = "rgb(250, 250, 250)";
    });
    await expect(retry).toHaveCSS("color", "rgb(250, 250, 250)");
    expect(await seriousViolations(page)).toContain("color-contrast");
  });
});
