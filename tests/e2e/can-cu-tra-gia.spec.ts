// decision:wcag-aa
// decision:no-sideways-scroll
// Row 14b (can-cu-tra-gia), E1 and E1A on the sample company at 1024 and 1440: the call mode reads «Tính giá»,
// «Còn thiếu», «Lịch sử», «So giá»; the «So giá» tab holds its three blocks in order; the compact view stands beside
// «Tính giá» only where the call panel is two columns wide (1440); nothing scrolls sideways and no word is cut in the
// tab; axe WCAG 2.2 AA in light and dark on the tab, with a faint grey word axe must report. The sample company reads no
// server, so its tab shows what nothing read shows; the real reads are tests/e2e-db/can-cu-tra-gia.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { formatMoney } from "../../src/lib/format";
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

// E9b on the sample company. The sample screen reads no server (readsHistory off), so the one floor it holds is the
// one typed; each case first sees that floor on the «So giá» tab in the formatMoney form (the positive control of the
// run), then looks for it, raw and formatted, where it must not be. The floors a server read are
// tests/e2e-db/can-cu-tra-gia.spec.ts (ghi-roi-doc-lai-gia-day).
const FLOOR = 2_370_000_000;
const TYPED = "2,37 tỷ";
const FORMS = [String(FLOOR), formatMoney(FLOOR), TYPED];
const MARK = "e9b-doi-chung-4b1d";

/** Everything the page keeps in localStorage, sessionStorage, IndexedDB and Cache Storage, as one text. */
const stored = (page: Page) =>
  page.evaluate(async () => {
    const parts: string[] = [];
    for (const s of [localStorage, sessionStorage])
      for (let i = 0; i < s.length; i++) parts.push(`${s.key(i)}=${s.getItem(s.key(i) ?? "")}`);
    for (const { name } of await indexedDB.databases()) {
      if (!name) continue;
      const db = await new Promise<IDBDatabase>((ok, ko) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ko(r.error);
      });
      for (const store of [...db.objectStoreNames]) {
        const all = await new Promise<unknown[]>((ok, ko) => {
          const r = db.transaction(store).objectStore(store).getAll();
          r.onsuccess = () => ok(r.result);
          r.onerror = () => ko(r.error);
        });
        parts.push(`${name}/${store}=${JSON.stringify(all)}`);
      }
      db.close();
    }
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys())
        parts.push(`${name}:${req.url}=${await (await cache.match(req))!.text()}`);
    }
    return parts.join("\n");
  });

/** The four stores, each given its own value of the mark, so the reading above is shown to see each one. */
const STORES = ["ls", "ss", "idb", "cache"] as const;

/** Puts the mark in each of the four stores (its value tagged by the store), or takes it out. */
async function markStores(page: Page, put: boolean): Promise<void> {
  await page.evaluate(
    async ({ mark, put }) => {
      if (put) {
        localStorage.setItem(mark, `${mark}-ls`);
        sessionStorage.setItem(mark, `${mark}-ss`);
        await new Promise<void>((ok) => {
          const r = indexedDB.open(mark);
          r.onupgradeneeded = () => r.result.createObjectStore("s", { autoIncrement: true });
          r.onsuccess = () => {
            const t = r.result.transaction("s", "readwrite");
            t.objectStore("s").add(`${mark}-idb`);
            t.oncomplete = () => (r.result.close(), ok());
          };
        });
        await (await caches.open(mark)).put(`/${mark}`, new Response(`${mark}-cache`));
        return;
      }
      localStorage.removeItem(mark);
      sessionStorage.removeItem(mark);
      await new Promise((ok) => (indexedDB.deleteDatabase(mark).onsuccess = ok));
      await caches.delete(mark);
    },
    { mark: MARK, put },
  );
}

/** Types the floor on «So giá» and sees it there in the formatMoney form. */
async function typeFloor(page: Page): Promise<void> {
  await enterCall(page);
  await openCompare(page);
  await page.locator("#call-floor-new").fill(TYPED);
  await expect(page.locator('[data-slot="call-floor"]')).toContainText(formatMoney(FLOOR));
}

/** Saves the call as «Giữ giá» with the typed floor; the call mode closes. */
async function saveCall(page: Page): Promise<void> {
  await page.locator('[data-call-choice="keep"]').click();
  await page.locator('[data-slot="call-save"]').click();
  await expect(mode(page)).toHaveCount(0);
}

test.describe("the typed floor stays in the call (row 14b, E9b)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) !== 1440, "1440");

  test("khong-luu-tren-may", async ({ page }) => {
    await typeFloor(page);
    // The reading sees the four stores: the value put in each is read back, store by store.
    await markStores(page, true);
    const marked = await stored(page);
    for (const store of STORES)
      expect(marked, `khong-luu-tren-may: đọc thiếu kho ${store}`).toContain(`${MARK}-${store}`);
    await markStores(page, false);
    for (const form of FORMS)
      expect(
        await stored(page),
        "khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt",
      ).not.toContain(form);
    await saveCall(page);
    for (const form of FORMS)
      expect(
        await stored(page),
        "khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt",
      ).not.toContain(form);
    // The real door, not a stub: whatever it answers here (no database), it says no-store.
    const res = await page.request.get(`/api/v1/listings/${KEPT}/floor-prices`);
    expect(res.headers()["cache-control"], "khong-luu-tren-may: cửa giá đáy cho lưu đệm").toBe(
      "no-store",
    );
  });

  test("khong-o-xem", async ({ page }) => {
    await typeFloor(page);
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    const history = await page.getByRole("tabpanel", { name: "Lịch sử" }).innerText();
    for (const form of FORMS)
      expect(history, "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem").not.toContain(form);
    await saveCall(page);
    const xem = await page.locator('[data-slot="record-panel"]').innerText();
    for (const form of FORMS)
      expect(xem, "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem").not.toContain(form);
  });
});
