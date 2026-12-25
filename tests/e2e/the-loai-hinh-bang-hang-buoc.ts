// Row BHH2 (the-loai-hinh-bang-hang): the toolbar line with the type control, read once for the sample company
// (tests/e2e) and once on the lane's Postgres (tests/e2e-db), where a changed saved view brings its two save buttons.
// A reading is data; `lineProblems` turns it into the pinned messages of evals.yaml E2 and E3d. The form is judged by the
// room read on the page, never by the width: words 1% wider on another machine may move a case over a threshold.
import type { Page } from "@playwright/test";

import type { ListingPropertySubType, ListingStandardStatus } from "../../src/generated/ontology";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { label } from "../../src/modules/company-config";
import { rowsShown } from "./phone-list";
import { suaTrang } from "./sua-trang";

export const TYPE_FIELD = "Unit.propertySubType";
export const FLOOR_FIELD = "Unit.floor";
export const STATUS_FIELD = "Listing.standardStatus";
export const PRICE_FIELD = "Listing.listPrice";
export const NET_FIELD = "custom.netToSeller";
export const CODE_FIELD = "Listing.unitNumber";
export const CONCEPT = label("PropertySubType");
export const SEVERAL_TYPES = GRID_COPY.sheet.severalOf(CONCEPT);
export const TYPE_WORD: Record<ListingPropertySubType, string> = {
  Condominium: label("SubTypeCondominium"),
  Townhouse: label("SubTypeTownhouse"),
  "Single Family Residence": label("SubTypeSingleFamily"),
  "Unimproved Land": label("SubTypeLand"),
};

/** The least room of each form, in px (design.md §3), and the room under which «Nhiều loại hình» may be cut. */
export const ROOM = { counts: 576, tabs: 408, button: 240, wholeSeveral: 276 } as const;
export type Form = "tabs and counts" | "tabs" | "button" | "given way";
export const formFor = (room: number): Form =>
  room >= ROOM.counts
    ? "tabs and counts"
    : room >= ROOM.tabs
      ? "tabs"
      : room >= ROOM.button
        ? "button"
        : "given way";

export type RecordPose = "closed" | "floating" | "pinned";
export interface Pose {
  width: 1024 | 1440;
  column: "open" | "folded";
  record: RecordPose;
}
/** The eleven places the line may stand in: at 1024 with the second column open the record cannot be pinned. */
export const POSES: readonly Pose[] = ([1024, 1440] as const).flatMap((width) =>
  (["open", "folded"] as const).flatMap((column) =>
    (["closed", "floating", "pinned"] as const)
      .filter((record) => !(width === 1024 && column === "open" && record === "pinned"))
      .map((record) => ({ width, column, record })),
  ),
);
export const poseName = (p: Pose) => `${p.width} ${p.column} ${p.record}`;

export interface Level {
  name: string;
  types: readonly ListingPropertySubType[];
  statuses: readonly ListingStandardStatus[];
}
/** Nothing filtered; one type under the longest status; two types and two statuses, both buttons at their longest. */
export const LEVELS: readonly Level[] = [
  { name: "none", types: [], statuses: [] },
  { name: "one", types: ["Single Family Residence"], statuses: ["Pending"] },
  {
    name: "two",
    types: ["Townhouse", "Single Family Residence"],
    statuses: ["Active", "Pending"],
  },
];
export const filterWords = (level: Pick<Level, "types" | "statuses">): [string, string][] => [
  ...(level.statuses.length > 0 ? [["status", level.statuses.join(",")] as [string, string]] : []),
  ...level.types.map((type): [string, string] => ["filter", `${TYPE_FIELD}:${type}`]),
];

/** The second column opened or folded, as the person left it, before the page is asked for. */
export async function setColumn(page: Page, column: Pose["column"]): Promise<void> {
  await page
    .context()
    .addCookies([
      { name: "app_shell_cot2", value: column === "open" ? "1" : "0", url: "http://127.0.0.1" },
    ]);
}

export async function openAt(page: Page, path: string, width: number): Promise<void> {
  await page.setViewportSize({
    width,
    height: width === 414 ? 896 : width < 768 ? 800 : width === 1024 ? 768 : 900,
  });
  await page.goto(path);
  await rowsShown(page);
}

export const typeScope = (page: Page) =>
  page.locator('[data-slot="type-scope"]').filter({ visible: true });
export const typeTab = (page: Page, type: ListingPropertySubType | null) =>
  typeScope(page).locator(`[role="tab"][data-type="${type ?? "all"}"]`);
export const typeButton = (page: Page) =>
  page.locator('[data-slot="type-menu"]').filter({ visible: true });

/** Pins or floats the open record, and reads which it is. */
export async function setRecord(page: Page, wanted: RecordPose): Promise<string | null> {
  if (wanted === "closed") return null;
  const panel = page.locator('[data-slot="record-panel"]').filter({ visible: true }).first();
  await panel.waitFor();
  const layout = () => panel.getAttribute("data-record-layout");
  const pin = page.locator('[data-slot="record-pin"]').filter({ visible: true });
  if ((await layout()) !== (wanted === "pinned" ? "pinned" : "float") && (await pin.count()) > 0) {
    await pin.first().click();
    await page.waitForTimeout(400);
  }
  return layout();
}

/** Four-digit counts, the widest a company of this product shows, written into the page itself. */
export async function widenCounts(page: Page): Promise<void> {
  await suaTrang(page, () => {
    const words = ["1.204", "9.996", "1.118", "1.047"];
    document.querySelectorAll('[data-slot="type-scope"]').forEach((scope) =>
      scope.querySelectorAll('[data-slot="type-count"]').forEach((el, i) => {
        el.textContent = words[i % 4]!;
      }),
    );
  });
}

export interface LineRead {
  /** The width of the left of the line, all the room the tools leave. */
  room: number;
  form: Form;
  /** Every control of the line, left to right; one entry for the type control. */
  order: string[];
  /** The middle of every button, with the type control and without it: one line has one middle. */
  mids: number[];
  midsBefore: number[];
  /** Buttons over their neighbour or past the line's end, with the type control and without it. */
  overlaps: string[];
  overlapsBefore: string[];
  /** Words cut short: what the page cuts with the type control, and what it cuts without it. */
  cut: string[];
  cutBefore: string[];
  statusWidth: number;
  statusWidthBefore: number;
  /** Where every other button stands, with the type control and without it. */
  others: string;
  othersBefore: string;
  /** Words the reader sees whole at the type control, and the text of the type's chip. */
  said: string[];
  chip: string;
}

/** Reads the line as it stands, then once more with the type control taken out, and puts it back. */
export async function readLine(page: Page): Promise<LineRead> {
  return suaTrang(
    page,
    ({ chipField }) => {
      const box = (e: Element) => e.getBoundingClientRect();
      const drawn = (e: Element) => box(e).width > 0 && getComputedStyle(e).visibility !== "hidden";
      const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(drawn)!;
      const lead = bar.querySelector('[data-slot="toolbar-lead"]')!;
      const scope = bar.querySelector<HTMLElement>('[data-slot="type-scope"]')!;
      const nameOf = (e: Element) =>
        e.getAttribute("data-slot") === "tabs-trigger"
          ? `tab ${e.getAttribute("data-type")}`
          : (e.getAttribute("data-slot") ?? e.getAttribute("aria-label") ?? "?");
      const buttons = () =>
        [...bar.querySelectorAll<HTMLElement>("button")]
          .filter(drawn)
          .sort((a, b) => box(a).left - box(b).left);
      const cutWords = () =>
        buttons().flatMap((b) =>
          [...b.querySelectorAll("span")]
            .filter((s) => drawn(s) && s.scrollWidth > s.clientWidth + 1 && s.clientWidth > 1)
            .map((s) => `${nameOf(b)}: ${s.textContent}`),
        );
      const status = () => box(bar.querySelector('[data-slot="status-menu"]')!).width;
      const others = () =>
        buttons()
          .filter((b) => !scope.contains(b) && nameOf(b) !== "status-menu")
          .map((b) => `${nameOf(b)}@${Math.round(box(b).left)},${Math.round(box(b).top)}`)
          .join(" ");
      const overlaps = () => {
        const all = buttons();
        const line = box(bar);
        return all
          .filter(
            (b, i) =>
              (i > 0 && box(b).left < box(all[i - 1]!).right - 1) ||
              box(b).right > line.right + 1 ||
              box(b).left < line.left - 1,
          )
          .map(nameOf);
      };
      const mids = () => buttons().map((b) => Math.round(box(b).top + box(b).height / 2));
      const now = buttons();
      const inScope = now.filter((b) => scope.contains(b));
      const tabs = inScope.filter((b) => b.getAttribute("role") === "tab");
      const counts = tabs.some((b) => {
        const count = b.querySelector('[data-slot="type-count"]');
        return count !== null && drawn(count);
      });
      const cut = cutWords();
      const lit = inScope.filter(
        (b) =>
          (b.getAttribute("role") !== "tab" || b.getAttribute("aria-selected") === "true") &&
          !cut.some((c) => c.startsWith(`${nameOf(b)}:`)),
      );
      const read = {
        room: box(lead).width,
        form: (inScope.length === 0
          ? "given way"
          : tabs.length === 0
            ? "button"
            : counts
              ? "tabs and counts"
              : "tabs") as LineRead["form"],
        order: [...new Set(now.map((b) => (scope.contains(b) ? "type-scope" : nameOf(b))))],
        mids: mids(),
        overlaps: overlaps(),
        cut,
        statusWidth: status(),
        others: others(),
        said: lit.map((b) => b.innerText.replace(/\s+/g, " ").trim()),
        chip:
          [...document.querySelectorAll(`[data-chip-field="${chipField}"]`)].find(drawn)
            ?.textContent ?? "",
      };
      const kept = scope.style.display;
      scope.style.setProperty("display", "none", "important");
      const before = {
        cutBefore: cutWords(),
        overlapsBefore: overlaps(),
        midsBefore: mids(),
        statusWidthBefore: status(),
        othersBefore: others(),
      };
      scope.style.removeProperty("display");
      if (kept) scope.style.display = kept;
      return { ...read, ...before };
    },
    { chipField: TYPE_FIELD },
  );
}

const wraps = (mids: readonly number[]) => Math.max(...mids) - Math.min(...mids) > 2;
/** Without the type control the buttons already stand over one another or on two lines: no room for one more. */
export const crowdedToday = (read: LineRead) =>
  read.overlapsBefore.length > 0 || wraps(read.midsBefore);

/**
 * What is wrong with a line: AC-7, one pinned message each. `types` are the types filtered on. `isNamedCrowd`: the one
 * place whose line is broken today by name (contract.md, Notes); there alone a line that wraps, or whose buttons stand
 * over one another, without the type control may do so with it.
 */
export function lineProblems(
  read: LineRead,
  types: readonly ListingPropertySubType[],
  isNamedCrowd = false,
): string[] {
  const out: string[] = [];
  const way = read.form === "given way";
  const at = read.order.indexOf("type-scope");
  if (!way && at !== 0) out.push(`the type control is at ${at}, wanted first`);
  const status = read.order.indexOf("status-menu");
  if (status !== (way ? 0 : 1)) out.push(`the status button is at ${status}`);
  if (wraps(read.mids) && !(isNamedCrowd && wraps(read.midsBefore)))
    out.push(`toolbar wraps: ${read.mids.join(" ")}`);
  for (const name of read.overlaps)
    if (!(isNamedCrowd && read.overlapsBefore.includes(name)))
      out.push(`toolbar overlaps: ${name}`);
  const want = formFor(read.room);
  if (read.form !== want)
    out.push(`the type control is ${read.form} with ${Math.round(read.room)} px, wanted ${want}`);
  if (read.statusWidth < read.statusWidthBefore - 0.5)
    out.push(
      `the status button is narrower than today: ${Math.round(read.statusWidthBefore - read.statusWidth)} px`,
    );
  for (const words of read.cut)
    if (
      !read.cutBefore.includes(words) &&
      !(words.endsWith(SEVERAL_TYPES) && read.room < ROOM.wholeSeveral)
    )
      out.push(`words cut that are whole today: ${words}`);
  if (read.others !== read.othersBefore)
    out.push(`the tools at the right moved: ${read.othersBefore} → ${read.others}`);
  for (const type of types)
    if (
      !read.said.some((s) => s.startsWith(TYPE_WORD[type])) &&
      !read.chip.includes(TYPE_WORD[type])
    )
      out.push(`the type is filtered but nothing on the page says so: ${TYPE_WORD[type]}`);
  return out;
}

/** The columns from the unit code to «Về tay» against the grid's frame: px left at the right of «Về tay». */
export async function firstViewLeft(page: Page): Promise<number> {
  return page.evaluate(
    ({ net }) => {
      const drawn = (e: Element) => e.getBoundingClientRect().width > 0;
      const grid = [...document.querySelectorAll('[data-slot="data-region-grid"]')].find(drawn)!;
      const head = [...grid.querySelectorAll(`th[data-col-id="${net}"]`)].find(drawn);
      return head
        ? Math.round(grid.getBoundingClientRect().right - head.getBoundingClientRect().right)
        : Number.NEGATIVE_INFINITY;
    },
    { net: NET_FIELD },
  );
}

/** The columns drawn, in order. */
export const columnsDrawn = (page: Page): Promise<string[]> =>
  page
    .locator("thead tr:first-child th[data-col-id]")
    .evaluateAll((els) => [
      ...new Set(
        els.map((e) => e.getAttribute("data-col-id")!).filter((field) => field.includes(".")),
      ),
    ]);

/** The lit tab's type, «all», or null when none is lit. */
export const litTab = (page: Page): Promise<string | null> =>
  page
    .locator('[data-slot="type-scope"] [role="tab"][aria-selected="true"]')
    .first()
    .getAttribute("data-type", { timeout: 1000 })
    .catch(() => null);

export const footerText = (page: Page): Promise<string> =>
  page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first().innerText();

/** What holds the keyboard: the slot, the tab's type or the chip's field. */
export const focusedOn = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return "the page";
    const chip = el.closest("[data-chip-field]");
    if (chip) return `chip ${chip.getAttribute("data-chip-field")}`;
    if (el.getAttribute("role") === "tab") return `tab ${el.getAttribute("data-type")}`;
    return el.getAttribute("data-slot") ?? el.tagName;
  });
