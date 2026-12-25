// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// decision:test-screen-sizes
// Row 3i (bang-hang-du-cot, _acceptance/bang-hang-du-cot/evals.yaml E8) on the sample company — no database.
//   bon-kho-sang-toi — at each width, light and dark: the page never scrolls sideways; in the grid the three columns cut
//     no word, and on a cell with the mark the dot stands beside the word, never on it. The sample marks only a floor, so
//     the case edits a type and a direction on their cells first, as a person does. On a phone the filter sheet holds the
//     three boxes, whole.
//   axe (light), axe (dark) — no serious or critical finding with the type's filter list open, then with the filter on.
//   the-can-giu-nguyen — a card draws the lines written here, and none of them is a type, a floor or a direction.
//   cot-hai-khong-so — the second column holds no counted number.
// Saving, roles, pasting and the walk need a server: tests/e2e-db/bang-hang-du-cot.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { formatArea } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { chooseInCell, editCell } from "./bang-hang-du-cot-buoc";
import { cutWords } from "./bang-hang-loc-nguoi-giu-buoc";
import { dungYen } from "./dung-yen";
import {
  assertCardsNotTable,
  isPhone,
  phoneCards,
  phoneFilterBox,
  phoneFilterSheet,
  regionHydrated,
  rowsShown,
} from "./phone-list";
import { suaCacPhanTu, themKieu } from "./sua-trang";

const TYPE = "Unit.propertySubType";
const FLOOR = "Unit.floor";
const FACES = "Unit.directionFaces";
/** The older column with the same mark: how far its dot stands from its word is the measure of the three. */
const AREA = "Unit.livingArea";
const THREE = [TYPE, FLOOR, FACES] as const;
type Column = (typeof THREE)[number];
const HEADER: Readonly<Record<Column, string>> = {
  [TYPE]: label("PropertySubType"),
  [FLOOR]: label("UnitFloorLocation"),
  [FACES]: label("DirectionFaces"),
};
const FLAT = label("SubTypeCondominium");
const VILLA = label("SubTypeSingleFamily");
const TYPE_WORDS = [FLAT, VILLA, label("SubTypeTownhouse"), label("SubTypeLand")];
const FACES_WORD = /(Đông|Tây|Nam|Bắc)/;
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const BODY = '[data-slot="data-region-body"]';

async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await rowsShown(page);
  await regionHydrated(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** How far the page itself scrolls sideways (the grid scrolls inside its own box). */
const sideways = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const cells = (page: Page, field: Column | typeof AREA): Locator =>
  page.locator(`${BODY} tbody tr[data-row-id] td[data-col-id="${field}"]`);
const popover = (page: Page): Locator => page.locator('[data-slot="popover-content"]');

// ---- the dot beside the word ------------------------------------------------------------------------------------------

interface MarkedCell {
  text: string;
  /** The room between the end of the word and the dot, in px; under 0 the dot stands on the word. */
  gap: number;
}

/** Every marked cell of a column: its word and how far the dot stands from it. */
const markedCells = (page: Page, field: Column | typeof AREA): Promise<MarkedCell[]> =>
  cells(page, field).evaluateAll((tds) =>
    tds.flatMap((td) => {
      const dot = td.querySelector('[data-slot="attribute-differs"] span')?.getBoundingClientRect();
      const word = td.querySelector('[data-slot="truncated-text"]');
      if (!dot || !word) return [];
      const range = document.createRange();
      range.selectNodeContents(word);
      return [
        {
          text: (word.textContent ?? "").trim(),
          gap: dot.left - range.getBoundingClientRect().right,
        },
      ];
    }),
  );

/** Red when a column has no marked cell to measure, or a dot stands on a word or farther from it than the area's does. */
async function checkMarks(page: Page): Promise<void> {
  await cells(page, AREA).first().scrollIntoViewIfNeeded();
  await dungYen(page);
  const area = await markedCells(page, AREA);
  expect(area.length, "đối chứng: ô Diện tích có chấm").toBeGreaterThan(0);
  const usual = Math.max(...area.map((m) => m.gap));
  for (const field of THREE) {
    await cells(page, field).first().scrollIntoViewIfNeeded();
    await dungYen(page);
    const marked = await markedCells(page, field);
    if (marked.length === 0)
      throw new Error(`bon-kho-sang-toi: không ô nào có chấm ở ${HEADER[field]}`);
    for (const { gap } of marked)
      if (gap < 0) throw new Error(`bon-kho-sang-toi: chấm đè chữ ở ${HEADER[field]}`);
    for (const { text, gap } of marked)
      expect(
        gap,
        `chấm của «${text}» ở ${HEADER[field]} đứng xa hơn ở Diện tích`,
      ).toBeLessThanOrEqual(usual + 1);
  }
}

/** The direction's list, the longest of the three, opened on the lowest open row in view: every choice is on screen. */
async function checkLowList(page: Page): Promise<void> {
  const open = page.locator(`${BODY} tbody td[data-col-id="${FACES}"]:has([data-pencil="shown"])`);
  await open.first().scrollIntoViewIfNeeded();
  await dungYen(page);
  const height = page.viewportSize()!.height;
  const lowest = await open.evaluateAll((tds) => {
    const area = tds[0]!.closest('[data-slot="data-region-body"]')!.getBoundingClientRect();
    const floor = Math.min(area.bottom - 16, window.innerHeight);
    return tds.reduce((k, td, i) => (td.getBoundingClientRect().bottom <= floor ? i : k), 0);
  });
  const at = (await open.nth(lowest).boundingBox())!;
  await page.mouse.click(at.x + 3, at.y + 3);
  await page.keyboard.press("Enter");
  const list = page.locator('[data-slot="cell-editor"] [role="listbox"]');
  await expect(list).toBeVisible();
  const box = (await list.boundingBox())!;
  expect(at.y + box.height, "đối chứng: treo thẳng xuống thì tràn đáy màn").toBeGreaterThan(height);
  expect(box.y, "danh sách Hướng ở dòng cuối tràn đỉnh màn").toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, "danh sách Hướng ở dòng cuối tràn đáy màn").toBeLessThanOrEqual(
    height,
  );
  await page.keyboard.press("Escape");
}

/** Two units a session may edit, by their codes: apartments of the first rows, with no lock on the three cells. */
async function twoOpenUnits(page: Page): Promise<string[]> {
  const codes = await page.locator(`${BODY} tbody tr[data-row-id]`).evaluateAll(
    (trs, [fields, flat]) =>
      trs
        .filter((tr) =>
          fields.every((f) => {
            const td = tr.querySelector(`td[data-col-id="${f}"]`);
            return td && !td.querySelector('[data-slot="cell-lock-reason"]');
          }),
        )
        .filter((tr) => tr.querySelector(`td[data-col-id="${fields[0]}"]`)?.textContent === flat)
        .map((tr) => tr.querySelector("[data-record-open]")?.textContent?.trim() ?? ""),
    [[...THREE], FLAT] as const,
  );
  const once = codes.filter((c) => c && codes.indexOf(c) === codes.lastIndexOf(c));
  expect(once.length, "hai căn hộ sửa được trong các dòng đầu").toBeGreaterThanOrEqual(2);
  return once.slice(0, 2);
}

/** The longest direction words; the first the catalog does not already say for the unit makes a mark. */
const LONG_FACES = ["Đông Nam", "Đông Bắc"] as const;

test("bon-kho-sang-toi: the three columns cut no word, the dot stands beside its word, the page never scrolls sideways, light and dark", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    // The sample's session edits a cell as a list agent.
    await openInventory(page, "?role=ListAgent");
    expect(await sideways(page), `${scheme}: trang cuộn ngang`).toBeLessThanOrEqual(0);

    if (isPhone(page)) {
      await assertCardsNotTable(page, "bon-kho-sang-toi");
      expect(await cutWords(phoneCards(page).locator('[data-slot="listing-card-facts"]'))).toEqual(
        [],
      );
      await phoneFilterBox(page, HEADER[FLOOR]);
      await dungYen(page);
      for (const field of THREE) {
        const box = phoneFilterSheet(page).locator(`[data-field="${field}"]`);
        await box.scrollIntoViewIfNeeded();
        await expect(box).toContainText(HEADER[field]);
        const at = (await box.boundingBox())!;
        expect(at.x, `${HEADER[field]} trong tấm lọc`).toBeGreaterThanOrEqual(0);
        expect(at.x + at.width, `${HEADER[field]} trong tấm lọc`).toBeLessThanOrEqual(
          page.viewportSize()!.width,
        );
      }
      expect(await sideways(page), `${scheme}: tấm lọc làm trang cuộn ngang`).toBeLessThanOrEqual(
        0,
      );
      continue;
    }

    // Before any edit: a toast would lie over the lowest rows.
    await checkLowList(page);
    // One unit takes another type, one another floor and direction: a mark in each of the three columns.
    const [first, second] = await twoOpenUnits(page);
    await chooseInCell(page, first!, TYPE, VILLA);
    const floorEditor = await editCell(page, second!, FLOOR);
    await floorEditor.locator("input").fill("15A");
    await floorEditor.locator("input").press("Enter");
    await expect(floorEditor).toHaveCount(0);
    const row = page.locator(`${BODY} tbody tr[data-row-id]`).filter({
      has: page.locator("[data-record-open]", { hasText: new RegExp(`^${second}$`) }),
    });
    const facesNow = await row.first().locator(`td[data-col-id="${FACES}"]`).innerText();
    const facesNext = LONG_FACES.find((f) => !facesNow.includes(f))!;
    await chooseInCell(page, second!, FACES, facesNext);
    await page.mouse.move(0, 0);

    await checkMarks(page);
    for (const field of THREE) {
      await cells(page, field).first().scrollIntoViewIfNeeded();
      expect(await cutWords(cells(page, field)), `${scheme}: chữ ở ${HEADER[field]}`).toEqual([]);
      const header = page.locator(`${BODY} thead th[data-col-id="${field}"]`).first();
      expect(
        await cutWords(header.locator('[data-slot="sheet-header"]')),
        `${scheme}: tiêu đề ${HEADER[field]}`,
      ).toEqual([]);
    }
    expect(await sideways(page), `${scheme}: trang cuộn ngang`).toBeLessThanOrEqual(0);

    if (scheme === "light") {
      // The breaks: a cell too narrow for its word, then the room of the mark taken away.
      const word = cells(page, TYPE).first().locator('[data-slot="truncated-text"]');
      await suaCacPhanTu(word, (els) => {
        els[0]!.style.width = "12px";
        els[0]!.style.display = "block";
      });
      expect(await cutWords(cells(page, TYPE)), "đối chứng: ô hẹp bị gọi tên").not.toEqual([]);
      await themKieu(page, {
        content: `${BODY} td span:has(> [data-slot="attribute-differs"]) { width: 0; margin-inline-start: -24px !important; }`,
      });
      await expect(checkMarks(page)).rejects.toThrow("bon-kho-sang-toi: chấm đè chữ ở Loại hình");
    }
  }
});

// ---- axe --------------------------------------------------------------------------------------------------------------

/** Axe's serious and critical findings on the page as it stands, one line each. */
async function serious(page: Page): Promise<string[]> {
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

for (const scheme of ["light", "dark"] as const)
  test(`axe (${scheme}): the type's filter list open, then the filter on`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme: scheme });
    await openInventory(page);
    if (isPhone(page)) {
      await page.locator('[data-slot="phone-filter-button"]').click();
      await expect(phoneFilterSheet(page)).toBeVisible();
    } else await cells(page, FACES).first().scrollIntoViewIfNeeded();
    expect(await serious(page), "ba cột trên màn").toEqual([]);
    const where = isPhone(page)
      ? phoneFilterSheet(page).locator(`[data-field="${TYPE}"]`)
      : page.locator(`${BODY} th[data-col-id="${TYPE}"]`).first();
    await where.locator('[data-slot="column-filter"] button').click();
    await expect(popover(page)).toBeVisible();
    expect(await serious(page), "danh sách lọc mở").toEqual([]);
    const flat = popover(page)
      .locator('[role="button"][aria-pressed]')
      .filter({ has: page.locator("span", { hasText: new RegExp(`^${FLAT}$`) }) });
    await flat.click();
    await expect(flat).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(popover(page)).toHaveCount(0);
    expect(await serious(page), "lọc đang bật").toEqual([]);
  });

// ---- the card, and the second column ----------------------------------------------------------------------------------

/** The facts line each sample unit's card must read: the own value, or the catalog's, of the area and the bedrooms. */
function sampleFacts(): Map<string, string> {
  const data = sampleInventoryData();
  const upiOf = new Map(data.listingUnits.map((u) => [u.listingId, u.upi]));
  const unitOf = new Map(data.units.map((u) => [u.upi, u]));
  return new Map(
    data.current.map((l) => {
      const unit = unitOf.get(upiOf.get(l.id) ?? "");
      const area = l.livingArea ?? unit?.livingArea;
      const bedrooms = l.bedroomsTotal ?? unit?.bedroomsTotal;
      return [
        l.id,
        [
          ...(area === undefined ? [] : [formatArea(area)]),
          ...(bedrooms === undefined ? [] : [`${bedrooms} phòng ngủ`]),
        ].join(" · "),
      ];
    }),
  );
}

test("the-can-giu-nguyen: a card draws the lines it drew before the three columns, and none of them says a type, a floor or a direction", async ({
  page,
}, info) => {
  test.skip(!["360", "414"].includes(info.project.name), "a card stands on a phone only");
  await openInventory(page);
  const cards = await phoneCards(page).evaluateAll((els) =>
    els.map((el) => ({
      id: el.getAttribute("data-row-id") ?? "",
      lines: [...el.querySelectorAll('[data-slot^="listing-card-"]')].map((n) =>
        n.getAttribute("data-slot")!.replace("listing-card-", ""),
      ),
      facts: el.querySelector('[data-slot="listing-card-facts"]')?.textContent?.trim() ?? "",
    })),
  );
  expect(cards.length).toBeGreaterThan(5);
  // Written before: the parts of a card, in order, and its facts line — the area, then the bedrooms.
  const want = sampleFacts();
  const check = (got: typeof cards) => {
    for (const card of got) {
      const lines = card.lines.filter((l) => l !== "net");
      const facts = want.get(card.id);
      if (lines.join() !== "unit,status,price,place,facts,keeper" || card.facts !== facts)
        throw new Error(
          `the-can-giu-nguyen: thẻ ${card.id} vẽ ${lines.join(", ")} · «${card.facts}», cần «${facts}»`,
        );
      if (FACES_WORD.test(card.facts) || TYPE_WORDS.some((w) => card.facts.includes(w)))
        throw new Error(`the-can-giu-nguyen: thẻ ${card.id} có thông tin của ba cột`);
    }
  };
  check(cards);
  expect(() => check([{ ...cards[0]!, facts: `${cards[0]!.facts} · Đông Nam` }])).toThrow(
    "the-can-giu-nguyen: thẻ",
  );
});

test("cot-hai-khong-so: the second column stands open and holds no counted number", async ({
  page,
}, info) => {
  test.skip(!["1024", "1440"].includes(info.project.name), "the second column stands from 1024 up");
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: "1", url: "http://127.0.0.1" }]);
  await openInventory(page);
  const column = page.locator('[data-slot="app-shell-second-column"]');
  await expect(column).toHaveAttribute("data-state", "open");
  // A count stands as a word of its own, bare or in brackets; a building's name («S1.02») is not one.
  const counted = () =>
    column.evaluate((el) => {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const out: string[] = [];
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const text = (n.textContent ?? "").trim();
        if (/^\(?\d[\d.]*\)?$/.test(text) || /\s\(\d+\)$/.test(text)) out.push(text);
      }
      return out;
    });
  await expect(column).toContainText(/\p{L}/u);
  expect(await counted(), "cot-hai-khong-so: cột thứ hai có số đếm").toEqual([]);
  await suaCacPhanTu(column.locator("a, button"), (els) => {
    const badge = document.createElement("span");
    badge.textContent = "12";
    els[0]!.append(badge);
  });
  expect(await counted(), "đối chứng: một số đếm bị gọi tên").toEqual(["12"]);
});
