// The two shared waits, each with its two-way pair on the same page (roadmap row 1r, AC-5, AC-6): the real sheet and
// banner pass; a sheet that never stops moving, a removed sheet button and a banner that never shows each make the
// SAME function throw its pinned message. The sheet cases set a phone-sized screen themselves, so they run at every
// size and none is skipped.
import type { Locator, Page } from "@playwright/test";

import { openSheet, SETTLE_MS, SHEET, SHEET_BUTTON, shown } from "../../tools/e2e_templates/settle";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { waitReady } from "../../tools/e2e_templates/runner";
import { suaCacPhanTu, suaTrang, themKieu } from "./sua-trang";

const PROTO = "/proto/khung-va-giao-dien";
const PHONE = { width: 360, height: 800 };
const BANNER = "Mất kết nối mạng";

// The two waits as they were at 51ea28c0a (tools/e2e_templates/settle.ts), copied verbatim and renamed: the control. A
// case runs the old function on the same page as the new one, so the measure shows the old one fails where the new holds.
async function openSheetCu(page: Page): Promise<void> {
  const sheet = page.locator(SHEET);
  const button = page.getByRole("button", { name: SHEET_BUTTON }).first();
  try {
    await expect(async () => {
      if (!(await sheet.first().isVisible())) await button.click({ timeout: 2000 });
      await expect(sheet.first()).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: SETTLE_MS });
  } catch {
    throw new Error("ngan khong mo");
  }
  try {
    await page.waitForFunction(
      () => document.getAnimations().every((a) => a.playState !== "running"),
      undefined,
      { timeout: SETTLE_MS },
    );
  } catch {
    throw new Error("ngan chua dung");
  }
}

async function shownCu(locator: Locator, name: string): Promise<void> {
  try {
    await expect(locator).toBeVisible({ timeout: SETTLE_MS });
  } catch {
    throw new Error(`${name}: khong hien`);
  }
  try {
    await expect
      .poll(
        () =>
          locator.evaluate(
            (el) =>
              el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
          ),
        { timeout: SETTLE_MS },
      )
      .toBe(0);
  } catch {
    throw new Error(`${name}: chua dung`);
  }
}

/** What the shared function threw, or null when it returned. */
async function thrown(run: Promise<void>): Promise<string | null> {
  try {
    await run;
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

const OVERLAY = '[data-slot="sheet-overlay"]';

/** The sheet's state as a person sees it now: still entering or leaving, its opacity, what runs on the page. */
function endStateOf({ sheetAt, overlayAt }: { sheetAt: string; overlayAt: string }) {
  const moving = (e: Element | null) =>
    e !== null && (e.hasAttribute("data-starting-style") || e.hasAttribute("data-ending-style"));
  const el = document.querySelector(sheetAt);
  return {
    sheetMoving: moving(el),
    overlayMoving: moving(document.querySelector(overlayAt)),
    opacity: el ? getComputedStyle(el).opacity : "none",
    running: document.getAnimations().filter((a) => a.playState === "running").length,
  };
}

/**
 * Injected before the page loads (AC-2): the sheet, once attached, keeps opacity 0 with no transition, and only 400 ms
 * later fades to 1 over 300 ms. In that gap nothing runs on the page, which is what fooled the old wait.
 */
/**
 * Injected before the page loads: every frame callback of the page runs `ms` later, as on a loaded machine where frames
 * come late against Playwright's commands. CPU throttling does not show the gap between a sheet being attached and its
 * transition starting; late frames do, every time (evidence of 22/12, side-session-notes/phan-tich-e2e-devtools).
 */
const LATE_FRAMES = (ms: number) => {
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf(() => setTimeout(() => raf(cb), ms));
};
const LATE_MS = 150;

const SLIDE_LATE = (sheetAt: string) => {
  new MutationObserver(() => {
    const el = document.querySelector<HTMLElement>(sheetAt);
    if (!el || el.dataset.choTre) return;
    el.dataset.choTre = "1";
    el.style.setProperty("transition", "none", "important");
    el.style.setProperty("opacity", "0", "important");
    setTimeout(() => {
      el.style.setProperty("transition", "opacity 300ms linear", "important");
      el.style.setProperty("opacity", "1", "important");
    }, 400);
  }).observe(document, { childList: true, subtree: true });
};

/**
 * Injected before the page loads (AC-3): counts the presses that reach the sheet button in `window.choBam`; with
 * `holdFirst`, the first press is held back and replayed 2.5 s later, as a press that lands late on a slow machine.
 */
const COUNT_PRESSES = (holdFirst: boolean) => {
  const w = window as unknown as { choBam: number; choGiu: boolean };
  w.choBam = 0;
  w.choGiu = false;
  window.addEventListener(
    "click",
    (e) => {
      const button = (e.target as Element | null)?.closest('[data-sidebar="trigger"]');
      if (!button) return;
      if (holdFirst && !w.choGiu) {
        w.choGiu = true;
        e.stopImmediatePropagation();
        e.preventDefault();
        setTimeout(() => (button as HTMLElement).click(), 2500);
        return;
      }
      w.choBam += 1;
    },
    true,
  );
};
const pressesOf = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { choBam: number }).choBam);

/** Injected before the page loads (AC-5): the offline banner, once shown, starts its fade-in only 400 ms later. */
const BANNER_LATE = (text: string) => {
  new MutationObserver(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[role="alert"]')) {
      if (el.dataset.choTre || !el.textContent?.includes(text)) continue;
      el.dataset.choTre = "1";
      el.style.setProperty("transition", "none", "important");
      el.style.setProperty("opacity", "0", "important");
      setTimeout(() => {
        el.style.setProperty("transition", "opacity 300ms linear", "important");
        el.style.setProperty("opacity", "1", "important");
      }, 400);
    }
  }).observe(document, { childList: true, subtree: true, characterData: true });
};

test.describe("cho ngan", () => {
  test.setTimeout(90_000);
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PROTO);
    await waitReady(page);
  });

  test("ngan mo", { tag: "@cho" }, async ({ page }) => {
    // E6's control (rang/tai.sh) runs this case on the old wait with late frames, to show the run tells them apart.
    if (process.env.CHO_KHUNG_TRE) {
      await page.addInitScript(LATE_FRAMES, Number(process.env.CHO_KHUNG_TRE));
      await page.reload();
      await waitReady(page);
    }
    await (process.env.CHO_DOI_CHUNG ? openSheetCu : openSheet)(page);
    await expect(page.locator(SHEET).first()).toBeVisible({ timeout: 1 });
    // Read in one go, right after the function returned: the state a person sees at that moment (AC-1).
    const state = await page.evaluate(endStateOf, { sheetAt: SHEET, overlayAt: OVERLAY });
    expect.soft(state.sheetMoving, "ngan chua mo xong: data-starting-style").toBe(false);
    expect.soft(state.overlayMoving, "ngan chua mo xong: lop phu").toBe(false);
    expect.soft(state.opacity, "ngan chua mo xong: opacity").toBe("1");
    expect(state.running, "running animations after openSheet").toBe(0);
  });

  test("ngan chua dung", { tag: "@cho" }, async ({ page }) => {
    await themKieu(page, {
      content: `@keyframes cho-mai { from { opacity: 1 } to { opacity: 0.99 } }
        ${SHEET} { animation: cho-mai 1s linear infinite !important }`,
    });
    expect(await thrown(openSheet(page))).toBe("ngan chua dung");
  });

  test("ngan khong mo", { tag: "@cho" }, async ({ page }) => {
    await suaCacPhanTu(page.getByRole("button", { name: SHEET_BUTTON }), (els) =>
      els.forEach((el) => el.remove()),
    );
    expect(await thrown(openSheet(page))).toBe("ngan khong mo");
  });
});

test.describe("cho ngan, tiem", () => {
  test.setTimeout(90_000);
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
  });

  test("ngan truot vao muon", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(SLIDE_LATE, SHEET);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheet(page);
    const state = await page.evaluate(endStateOf, { sheetAt: SHEET, overlayAt: OVERLAY });
    expect(state.opacity, "ngan chua mo xong: opacity").toBe("1");
  });

  test("ngan truot vao muon: ham cu tra ve som", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(SLIDE_LATE, SHEET);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheetCu(page);
    const state = await page.evaluate(endStateOf, { sheetAt: SHEET, overlayAt: OVERLAY });
    // The control: the old wait returns while the sheet is still at opacity 0 on the same page.
    expect(state.opacity, "ngan tra ve truoc khi truot vao").not.toBe("1");
  });

  test("ngan mo khi khung tre", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(LATE_FRAMES, LATE_MS);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheet(page);
    const state = await page.evaluate(endStateOf, { sheetAt: SHEET, overlayAt: OVERLAY });
    expect.soft(state.sheetMoving, "ngan chua mo xong: data-starting-style").toBe(false);
    expect(state.opacity, "ngan chua mo xong: opacity").toBe("1");
  });

  test("ngan mo khi khung tre: ham cu tra ve som", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(LATE_FRAMES, LATE_MS);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheetCu(page);
    const state = await page.evaluate(endStateOf, { sheetAt: SHEET, overlayAt: OVERLAY });
    // The control: with frames late, the old wait returns on the frame the sheet is attached, still entering.
    expect(state.sheetMoving || state.opacity !== "1", "ngan tra ve truoc khi mo xong").toBe(true);
  });

  test("ngan bam tre", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(COUNT_PRESSES, true);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheet(page);
    await expect(page.locator(SHEET).first(), "ngan bi dong lai").toBeVisible({ timeout: 1 });
    expect(await pressesOf(page), "ngan bi dong lai").toBe(1);
  });

  test("ngan bam tre: ham cu bam hai lan", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(COUNT_PRESSES, true);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheetCu(page);
    // The control: the old wait presses again after 2 s, then the held press lands and closes the sheet.
    await expect.poll(() => pressesOf(page), { timeout: SETTLE_MS }).toBe(2);
    await expect(page.locator(SHEET), "ngan bi dong lai").toHaveCount(0, { timeout: SETTLE_MS });
  });

  test("ngan truoc hydrate", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(COUNT_PRESSES, false);
    // The page's scripts arrive late, so the call below lands before the page hydrates: the positive control.
    await page.route("**/_next/static/chunks/**", async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.goto(PROTO, { waitUntil: "commit" });
    const hydratedAtCall = await page
      .evaluate(() => document.documentElement?.hasAttribute("data-hydrated") === true)
      .catch(() => false);
    expect(hydratedAtCall, "the call must land before the page hydrates").toBe(false);
    await openSheet(page);
    const presses = await pressesOf(page);
    expect(presses, `bam truoc hydrate: ${presses}`).toBe(1);
    await expect(page.locator(SHEET).first()).toBeVisible({ timeout: 1 });
  });

  test("ngan da mo san", { tag: "@cho" }, async ({ page }) => {
    await page.addInitScript(COUNT_PRESSES, false);
    await page.goto(PROTO);
    await waitReady(page);
    await openSheet(page);
    await openSheet(page);
    expect(await pressesOf(page), "a sheet already open is not pressed again").toBe(1);
    await expect(page.locator(SHEET).first()).toBeVisible({ timeout: 1 });
  });
});

/**
 * A phone sheet with no server and no React: the button opens it and a second press closes it, each press counted. The
 * missing-<html> case takes the root away for a while, and React on a live page can be writing to it just then: under
 * load that broke the page itself twice in 80 (22/12), which says nothing about the wait.
 */
const SHEET_PAGE = `<!doctype html><html data-hydrated=""><body><button aria-label="${SHEET_BUTTON}">Menu</button>
  <script>window.choBam = 0;
  document.querySelector("button").addEventListener("click", () => { window.choBam += 1;
    const open = document.querySelector('${SHEET}');
    if (open) { open.remove(); return; }
    const sheet = document.createElement("div"); sheet.dataset.mobile = "true"; sheet.textContent = "Menu";
    document.body.append(sheet); });</script></body></html>`;

test.describe("cho ngan, trang tinh", () => {
  test("ngan khi chua co trang", { tag: "@cho" }, async ({ page }) => {
    await page.setContent(SHEET_PAGE);
    // The page as right after a navigation commits: no <html> for a while (E6 under load, 22/12: a wait that read
    // `document.documentElement` threw and gave up at once). It comes back later, already hydrated: 2 s
    // is long enough for the control read below and the first read of the wait.
    await suaTrang(page, () => {
      const html = document.documentElement;
      html.remove();
      setTimeout(() => document.appendChild(html), 2000);
    });
    const rootGone = await page.evaluate(() => document.documentElement === null);
    expect(rootGone, "the call must land while the page has no <html>").toBe(true);
    await openSheet(page);
    expect(await pressesOf(page), "bam khi chua co trang").toBe(1);
    await expect(page.locator(SHEET).first()).toBeVisible({ timeout: 1 });
  });
});

/**
 * A toast as sonner draws one: its row is attached with `data-mounted="false"` at opacity 0 and fades in once mounted,
 * while the title inside it is at opacity 1 all along (AC-5, the toast of the evidence of 22/12). No server: the page is
 * this markup only, so the case reads the wait alone.
 */
const TOAST_PAGE = `<!doctype html><body><ol><li data-sonner-toast data-mounted="false"
  style="opacity:0;transition:opacity 400ms linear"><div data-title>Đã lưu</div></li></ol>
  <script>setTimeout(() => { const t = document.querySelector("[data-sonner-toast]");
  t.setAttribute("data-mounted", "true"); t.style.opacity = "1"; }, 400);</script></body>`;
const toastOpacity = (page: import("@playwright/test").Page) =>
  page.locator("[data-sonner-toast]").evaluate((el) => getComputedStyle(el).opacity);

test.describe("cho bang, toast", () => {
  test("bang trong toast", { tag: "@cho" }, async ({ page }) => {
    await page.setContent(TOAST_PAGE);
    await shown(page.locator("[data-title]"), "toast luu");
    expect(await toastOpacity(page), "toast chua hien xong").toBe("1");
  });

  test("bang trong toast: ham cu tra ve som", { tag: "@cho" }, async ({ page }) => {
    await page.setContent(TOAST_PAGE);
    await shownCu(page.locator("[data-title]"), "toast luu");
    // The control: the title is visible and nothing runs yet, so the old wait returns on a toast at opacity 0.
    expect(await toastOpacity(page), "bang tra ve truoc khi toast hien").not.toBe("1");
  });
});

test.describe("cho bang", () => {
  test.setTimeout(90_000);
  test.beforeEach(async ({ page }) => {
    await page.goto("/inventory");
    await waitReady(page);
  });

  test("bang hien", { tag: "@cho" }, async ({ page, context }) => {
    expect(SETTLE_MS).toBe(20_000);
    await context.setOffline(true);
    const banner = page.getByRole("alert").filter({ hasText: BANNER });
    await shown(banner, "bang mat mang");
    await expect(banner).toBeVisible({ timeout: 1 });
    await context.setOffline(false);
  });

  test("bang chay muon", { tag: "@cho" }, async ({ page, context }) => {
    await page.addInitScript(BANNER_LATE, BANNER);
    await page.goto("/inventory");
    await waitReady(page);
    await context.setOffline(true);
    const banner = page.getByRole("alert").filter({ hasText: BANNER });
    await shown(banner, "bang mat mang");
    expect(await banner.evaluate((el) => getComputedStyle(el).opacity), "bang chua chay xong").toBe(
      "1",
    );
    await context.setOffline(false);
  });

  test("bang chay muon: ham cu tra ve som", { tag: "@cho" }, async ({ page, context }) => {
    await page.addInitScript(BANNER_LATE, BANNER);
    await page.goto("/inventory");
    await waitReady(page);
    await context.setOffline(true);
    const banner = page.getByRole("alert").filter({ hasText: BANNER });
    await shownCu(banner, "bang mat mang");
    // The control: the old wait returns while the banner is still at opacity 0.
    expect(
      await banner.evaluate((el) => getComputedStyle(el).opacity),
      "bang tra ve truoc khi chay",
    ).not.toBe("1");
    await context.setOffline(false);
  });

  test("bang khong hien", { tag: "@cho" }, async ({ page }) => {
    const started = Date.now();
    const message = await thrown(
      shown(page.getByRole("alert").filter({ hasText: BANNER }), "bang mat mang"),
    );
    expect(message).toMatch(/^bang mat mang: khong hien/);
    expect(Date.now() - started).toBeLessThan(25_000);
  });
});
