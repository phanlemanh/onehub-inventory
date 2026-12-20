// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// decision:test-screen-sizes
// ST-inventory-loc-nguoi-giu
// Row BH-6 (bang-hang-loc-nguoi-giu, _acceptance/bang-hang-loc-nguoi-giu/evals.yaml E6) on the sample company — no
// database. The sample's keepers carry fixed codes (src/modules/listings/sample.ts), so the column and its filter work
// as on real data; what each unit must read is worked out here from those sample keepers, never from the screen.
//   bon-kho-sang-toi — at each width of the project, light and dark: every drawn keeper reads its name or «Chưa ai giữ»,
//     never the code; the column, its filter list and the «Đang lọc» strip cut no word and leave no box; the page never
//     scrolls sideways; on a phone the keeper's line stands under the unit's facts, and no record has that line
//     (Hỏi-3 a). With BANG_HANG_NGUOI_GIU_ANH set, the pictures go to the record's evidence/.
//   axe — no serious or critical finding with the filter list open, then with the filter on, light and dark.
// Roles, reloads and a claim need a server: tests/e2e-db/bang-hang-loc-nguoi-giu.spec.ts.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { sampleKeeperCodeOf } from "../../src/modules/listings/sample";
import {
  KEEPER_WORD,
  NOBODY_WORD,
  checkReadsNames,
  closeKeeperList,
  drawnUnits,
  keeperChip,
  keeperHeader,
  keeperTexts,
  openKeeperList,
  pressKeeper,
  showsCode,
} from "./bang-hang-loc-nguoi-giu-buoc";
import { dungYen } from "./dung-yen";
import { isPhone, regionHydrated, rowsShown } from "./phone-list";
import { chupAnh, pageReady, suaCacPhanTu, themKieu } from "./sua-trang";

// The record's folder is named only on the line that reads the capture flag (tests/canh-ho-so.test.ts).
const PICTURES =
  process.env["BANG_HANG_NGUOI_GIU_ANH"] && "_acceptance/bang-hang-loc-nguoi-giu/evidence";
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const CURRENT = sampleInventoryData().current;
/** Written before: the word each sample unit must read, by its id. */
const WANT = new Map(CURRENT.map((l) => [l.id, sampleKeeperCodeOf(l.id)?.name ?? NOBODY_WORD]));
const UNKEPT = CURRENT.filter((l) => WANT.get(l.id) === NOBODY_WORD).map((l) => l.id);
const NAMES = [...new Set(WANT.values())];

async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const footer = (page: Page): Locator =>
  page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first();

/** How far the page itself scrolls sideways (the grid scrolls inside its own box). */
const sideways = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** The texts of these elements that are cut short or run past their own box; empty when every word shows. */
async function cutWords(texts: Locator): Promise<string[]> {
  return texts.evaluateAll((els) =>
    els.flatMap((el) =>
      [el, ...el.querySelectorAll("*")]
        .filter((n) =>
          [...n.childNodes].some(
            (c) => c.nodeType === Node.TEXT_NODE && (c.textContent ?? "").trim() !== "",
          ),
        )
        // A line for screen readers is one pixel wide on purpose.
        .filter((n) => n.checkVisibility() && !n.closest(".sr-only"))
        .filter(
          (n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline",
        )
        .map((n) => `«${(n.textContent ?? "").trim()}» ${n.scrollWidth} trong ${n.clientWidth}px`),
    ),
  );
}

/** Where a box leaves the window sideways; empty when it stands inside. */
async function outside(box: Locator): Promise<string[]> {
  const at = await box.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, width: document.documentElement.clientWidth };
  });
  return at.left < -1 || at.right > at.width + 1
    ? [`hộp ra ngoài cửa sổ: ${Math.round(at.left)}–${Math.round(at.right)} / ${at.width}`]
    : [];
}

/** What the keeper column's filter box holds and cuts: its button and every word in it, against the box. */
async function cutInFilterBox(page: Page): Promise<string[]> {
  return keeperHeader(page)
    .locator('[data-slot="column-filter"]')
    .evaluate((box) => {
      const edge = box.getBoundingClientRect().right;
      return [...box.querySelectorAll("button, [data-slot='badge']")]
        .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > edge + 0.5)
        .map((el) => `«${(el.textContent ?? "").trim()}» ra ngoài ô lọc`);
    });
}

/** AC-8 on what stands now: no sideways scroll of the page, no keeper word cut, and from 768 px the header whole. */
async function checkFits(page: Page, where: string): Promise<void> {
  await page.mouse.move(0, 0);
  await dungYen(page);
  expect(await sideways(page), `${where}: trang cuộn ngang`).toBeLessThanOrEqual(0);
  if (!isPhone(page)) {
    await keeperHeader(page).scrollIntoViewIfNeeded();
    await expect(keeperHeader(page)).toContainText(KEEPER_WORD);
    expect(
      await cutWords(keeperHeader(page).locator('[data-slot="sheet-header"]')),
      `${where}: tiêu đề cột`,
    ).toEqual([]);
    expect(await cutInFilterBox(page), `${where}: ô lọc của cột`).toEqual([]);
  }
  expect(await cutWords(keeperTexts(page)), `${where}: chữ người giữ`).toEqual([]);
  expect(await sideways(page), `${where}: trang cuộn ngang`).toBeLessThanOrEqual(0);
}

/** Hỏi-3 (a): on every card the keeper's line stands under the facts, never beside them. */
async function checkLineUnderFacts(page: Page): Promise<void> {
  const wrong = await page.locator('[data-slot="phone-card"]').evaluateAll((cards) =>
    cards.flatMap((card) => {
      const facts = card.querySelector('[data-slot="listing-card-facts"]');
      const keeper = card.querySelector('[data-slot="listing-card-keeper"]');
      if (!keeper) return ["thẻ không có dòng người giữ"];
      if (!facts) return [];
      return keeper.getBoundingClientRect().top >= facts.getBoundingClientRect().bottom - 1
        ? []
        : [`dòng người giữ không đứng dưới bộ ba thông tin: ${keeper.textContent}`];
    }),
  );
  expect(wrong).toEqual([]);
}

/**
 * AC-1 of bang-hang-the-dien-thoai as a person sees it: the units read whole on the first screen, above the bar at the
 * bottom, which covers what the-dien-thoai.spec.ts still counts. The keeper's line may not cost one of them.
 */
const unitsInSight = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const bar = document.querySelector('[data-slot="app-shell-bottom-bar"]');
    if (!bar) throw new Error("điện thoại không có thanh dưới");
    const floor = bar.getBoundingClientRect().top;
    return [...document.querySelectorAll('[data-slot="phone-card"]')].filter((card) => {
      const at = card.getBoundingClientRect();
      return at.top >= 0 && at.bottom <= floor;
    }).length;
  });
const IN_SIGHT: Readonly<Record<string, number>> = { "360": 6, "414": 7 };

/** With BANG_HANG_NGUOI_GIU_ANH, the picture of the state: inventory-<width>-<sang|toi>-loc-nguoi-giu.png. */
async function picture(page: Page, width: string, scheme: "light" | "dark"): Promise<void> {
  if (!PICTURES) return;
  mkdirSync(PICTURES, { recursive: true });
  const tone = scheme === "light" ? "sang" : "toi";
  await dungYen(page);
  await chupAnh(page, { path: join(PICTURES, `inventory-${width}-${tone}-loc-nguoi-giu.png`) });
}

/** Axe's serious and critical findings on the page as it stands, one line each. */
async function serious(page: Page): Promise<string[]> {
  // The pointer leaves what it just pressed: a hover shade is not the state measured here.
  await page.mouse.move(0, 0);
  await dungYen(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`);
}

test("bon-kho-sang-toi: each keeper reads by name, the column and its filter cut nothing and never scroll the page, the phone card has its line and the record has none, light and dark", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  // The sample holds both kinds of unit, so a filter that keeps all or none is caught.
  expect(UNKEPT.length).toBeGreaterThan(0);
  expect(UNKEPT.length).toBeLessThan(CURRENT.length);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await openInventory(page);

    // No filter: every drawn unit reads the word written before.
    const all = await drawnUnits(page);
    checkReadsNames(all);
    expect(Object.fromEntries(all.map((u) => [u.id, u.keeper]))).toEqual(
      Object.fromEntries(all.map((u) => [u.id, WANT.get(u.id)])),
    );
    await checkFits(page, `không lọc ${scheme}`);
    if (isPhone(page)) {
      await checkLineUnderFacts(page);
      const want = IN_SIGHT[info.project.name]!;
      expect(await unitsInSight(page), "căn thấy trọn trên màn đầu").toBeGreaterThanOrEqual(want);
    }

    // The list of values open: each name once, no code, inside the window.
    const list = await openKeeperList(page);
    await dungYen(page);
    // The name alone: a list may also count the units of each value, beside it.
    const options = (
      await list.locator('[role="button"][aria-pressed] > span:first-of-type').allInnerTexts()
    ).map((t) => t.trim());
    expect(options.filter(showsCode), "danh sách lọc hiện mã").toEqual([]);
    expect([...options].sort()).toEqual([...NAMES].sort());
    expect(await outside(list), `danh sách lọc ${scheme}`).toEqual([]);
    expect(await cutWords(list.locator('[role="button"]')), `danh sách lọc ${scheme}`).toEqual([]);
    expect(await sideways(page), `danh sách lọc ${scheme}: trang cuộn ngang`).toBeLessThanOrEqual(
      0,
    );

    // «Chưa ai giữ» on: only those units, counted, said in words.
    await pressKeeper(page, NOBODY_WORD);
    await closeKeeperList(page);
    await expect(footer(page)).toContainText(`${UNKEPT.length} / ${CURRENT.length}`);
    const kept = await drawnUnits(page);
    checkReadsNames(kept);
    expect(kept.filter((u) => !UNKEPT.includes(u.id)).map((u) => u.code)).toEqual([]);
    expect(await keeperChip(page)).toBe(NOBODY_WORD);
    await checkFits(page, `lọc chưa ai giữ ${scheme}`);
    await picture(page, info.project.name, scheme);

    // Controls on the drawn page: a raw code in one cell, then a cell too narrow for its word, are each named.
    if (scheme === "light") {
      const first = keeperTexts(page).first();
      const word = isPhone(page) ? first : first.locator('[data-slot="truncated-text"]');
      await suaCacPhanTu(
        word,
        (els, text) => {
          els[0]!.textContent = text;
        },
        isPhone(page) ? `${KEEPER_WORD} · nobody` : "nobody",
      );
      const broken = await drawnUnits(page);
      expect(() => checkReadsNames(broken)).toThrow("ô người giữ hiện mã thay cho tên");
      await suaCacPhanTu(word, (els) => {
        els[0]!.style.width = "12px";
        els[0]!.style.display = "block";
      });
      expect(await cutWords(keeperTexts(page)), "đối chứng: ô hẹp bị gọi tên").not.toEqual([]);
      if (isPhone(page)) {
        // The card as round 1 drew it: ten pixels above and below, two between the lines. On the same unfiltered list
        // as the measure above, whole before the change, so nothing but the card's height is at work.
        await openInventory(page);
        expect(await unitsInSight(page)).toBeGreaterThanOrEqual(IN_SIGHT[info.project.name]!);
        await themKieu(page, {
          content:
            '[data-slot="phone-card"] { padding-block: 10px !important; } [data-slot="listing-card"] > div { row-gap: 2px !important; }',
        });
        expect(await unitsInSight(page), "đối chứng: thẻ của vòng 1").toBeLessThan(
          IN_SIGHT[info.project.name]!,
        );
      }
      if (!isPhone(page)) {
        await suaCacPhanTu(
          keeperHeader(page).locator('[data-slot="column-filter"] button'),
          (els, text) => els[0]!.append(text),
          NOBODY_WORD,
        );
        expect(await cutInFilterBox(page), "đối chứng: chữ dài trong ô lọc").not.toEqual([]);
      }
    }

    // Hỏi-3 (a): the head of a record has no keeper line; it is the list's card only.
    await page.goto(`/inventory?record=${UNKEPT[0]!}`);
    await pageReady(page);
    const record = page.locator('[data-slot="listing-record"]');
    await expect(record).toBeVisible();
    await expect(record.locator('[data-slot="listing-card-keeper"]')).toHaveCount(0);
  }
});

for (const scheme of ["light", "dark"] as const)
  test(`axe (${scheme}): the keeper filter's list open, then the filter on`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme: scheme });
    await openInventory(page);
    await openKeeperList(page);
    expect(await serious(page), "danh sách lọc mở").toEqual([]);
    await pressKeeper(page, NOBODY_WORD);
    await closeKeeperList(page);
    await expect(footer(page)).toContainText(`${UNKEPT.length} / ${CURRENT.length}`);
    expect(await serious(page), "lọc đang bật").toEqual([]);
  });
