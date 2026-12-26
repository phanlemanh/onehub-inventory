// The new-unit draft of roadmap row 12 `them-can` as a browser test meets it (tests/e2e-db/them-can.spec.ts): where its
// parts are on the page, how a person opens and fills it, and the pure checks whose break cases the spec runs on a
// broken input next to the real one (each returns the pinned sentence of evals.yaml, or nothing).
import { expect, type Locator, type Page, type Request } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { openListingRefusal } from "../../src/modules/listings/messages";

import { pageReady } from "../e2e/sua-trang";
import { listingCount, type World } from "./them-can-san";
import { pressAnswer } from "../e2e/dung-yen";

export const panel = (page: Page): Locator => page.locator('[data-slot="record-panel"]');
export const draftPanel = (page: Page): Locator =>
  page.locator('[data-slot="record-panel"][data-record-mode="draft"]');
/** The record panel once it shows a saved listing (it carries the listing's id). */
export const recordPanel = (page: Page, id?: string): Locator =>
  page.locator(
    id
      ? `[data-slot="record-panel"][data-record-id="${id}"]`
      : '[data-slot="record-panel"][data-record-id]',
  );
export const panelTitle = (page: Page): Locator => panel(page).locator("h2").first();
export const createButton = (page: Page): Locator =>
  page.locator('[data-slot="create-listing"]').filter({ visible: true }).first();
export const codeInput = (page: Page): Locator => page.locator("#draft-unit-code");
export const priceInput = (page: Page): Locator => page.locator("#draft-list-price");
export const buildingInput = (page: Page): Locator => page.locator("#draft-building-text");
export const unitTextInput = (page: Page): Locator => page.locator("#draft-unit-text");
export const keeperPicker = (page: Page): Locator => page.locator("#draft-list-agent");
export const saveButton = (page: Page): Locator => page.locator('[data-slot="draft-save"]');
export const submitLine = (page: Page): Locator => page.locator('[data-slot="draft-submit-error"]');
export const openRecordLink = (page: Page): Locator =>
  page.locator('[data-slot="draft-open-record"]');
export const previousPart = (page: Page): Locator => page.locator('[data-slot="draft-previous"]');
/** The rows of the code input's suggestion list (a portal at the end of the page). */
export const suggestions = (page: Page): Locator =>
  page.locator('[data-slot="autocomplete-item"][data-suggestion]').filter({ visible: true });
export const suggestionStatus = (page: Page): Locator =>
  page.locator('[data-slot="autocomplete-status"]').filter({ visible: true });
export const nearGroupLabel = (page: Page): Locator =>
  page.locator('[data-slot="autocomplete-group-label"]').filter({ visible: true });
/** One read row under the code input (the chosen unit's tower, floor, area, kind). */
export const readRow = (page: Page, field: string): Locator =>
  page.locator(
    `[data-slot="draft-unit"] [data-field="${field}"][data-read-only] [data-slot="record-field-text"]`,
  );
/**
 * One value of the chosen unit that the draft keeps (row DT-7, Hỏi-5 a): an input, or a choice for the kind and the
 * direction, that shows the catalog's value until something is typed. Before DT-7 these were read rows (`readRow`).
 */
export const unitInput = (page: Page, field: string): Locator =>
  page.locator(`[data-slot="draft-unit"] #draft-unit-${field}`);
/**
 * The catalog's value as the draft shows it on an untouched unit value: the input's placeholder, or the choice's
 * «Theo danh mục · <value>» (src/modules/listings/ui/draft-unit-fields.tsx).
 */
export async function expectCatalogValue(page: Page, field: string, value: string): Promise<void> {
  const input = unitInput(page, field);
  if (field === "propertySubType" || field === "directionFaces") {
    await expect(input.locator('[data-slot="select-value"]')).toHaveText(
      `${label("SourceCatalog")} · ${value}`,
    );
    return;
  }
  await expect(input).toHaveAttribute("placeholder", value);
  await expect(input).toHaveValue("");
}
/** The error right under one value of the draft (T8). */
export const fieldError = (page: Page, field: string): Locator =>
  draftPanel(page).locator(`[data-field="${field}"] [data-slot="record-field-error"]`);
export const leaveDialog = (page: Page): Locator => page.locator('[data-slot="record-leave"]');

/** POST /api/v1/listings: the one write of the draft. */
export const isAdd = (r: Request): boolean =>
  r.method() === "POST" && new URL(r.url()).pathname === "/api/v1/listings";

/** Collects every add the page sends from now on. */
export function watchAdds(page: Page): Request[] {
  const sent: Request[] = [];
  page.on("request", (r) => {
    if (isAdd(r)) sent.push(r);
  });
  return sent;
}

/** «Thêm căn» at the head of Bảng hàng opens the draft, its code input hydrated. */
export async function openDraft(page: Page): Promise<void> {
  await createButton(page).click();
  await expect(draftPanel(page)).toBeVisible();
  await pageReady(page, { el: codeInput(page) });
}

/** Closes the draft, dropping what was typed when the frame asks. */
export async function dropDraft(page: Page): Promise<void> {
  if (!(await panel(page).isVisible())) return;
  await panel(page).locator('[data-slot="record-panel-close"]').click();
  const ask = leaveDialog(page);
  await expect(ask.or(panel(page)).first()).toBeVisible();
  if (await ask.isVisible()) await pressAnswer(ask.locator('[data-slot="record-leave-drop"]'));
  await expect(panel(page)).toHaveCount(0);
}

/** The one label of the place line: the catalog has the unit, or it waits (row DT-6). */
export const placeBadge = (page: Page): Locator => page.locator('[data-slot="draft-place-badge"]');

/** Types a code that names one unit and waits until the draft chose it (its unit values show). */
export async function chooseSole(page: Page, code: string, pending = false): Promise<void> {
  await codeInput(page).fill(code);
  if (pending) await expect(placeBadge(page)).toHaveText(label("PendingUnit"));
  else await expect(unitInput(page, "floor")).toBeVisible();
}

/** The project a unit made by hand goes in when a test does not care which: one the company makes. */
export const HAND_PROJECT = "[MAU] Khu tay";

/**
 * Types a code the catalog does not have and takes «Chỉ vị trí» (the list's last row), then names the project, which a
 * new unit has to have (row DT-6, Hỏi-2). `project` null leaves it to the test.
 */
export async function startByHand(
  page: Page,
  code: string,
  project: string | null = HAND_PROJECT,
): Promise<void> {
  await codeInput(page).fill(code);
  const place = suggestions(page).and(page.locator('[data-suggestion="place"]'));
  await expect(place).toBeVisible();
  await place.click();
  await expect(buildingInput(page)).toBeVisible();
  if (project === null) return;
  await page.locator("#draft-project").fill(project);
  await page
    .getByRole("option")
    .filter({ hasText: project })
    .filter({ visible: true })
    .first()
    .click();
  await expect(buildingInput(page)).toBeEnabled();
}

/**
 * The save refused on the screen: pressing the foot button sends no POST /api/v1/listings, the draft stays a draft and
 * the company has as many listings as before; `sentence` is what the draft says instead. Submit buttons are never
 * disabled except while busy (repo rule, main 4dee4f4e), so this is how evals E5, E9 and E10 «nút tắt» are measured.
 * The owner's open question A-7 may switch this back to «button disabled»: change it here, in one place.
 */
export async function expectSaveRefused(
  page: Page,
  world: World,
  sent: readonly Request[],
  sentence: string,
  cursor?: Locator,
): Promise<void> {
  const before = await listingCount(world);
  const posted = sent.length;
  await expect(saveButton(page)).toBeEnabled();
  await saveButton(page).click();
  await expect(draftPanel(page).getByText(sentence).first()).toBeVisible();
  // A-7: the press puts the cursor on the line that says why.
  if (cursor) await expect(cursor, `cursor not moved to «${sentence}»`).toBeFocused();
  // The draft decides before any request leaves (draft-submit.ts checks synchronously): once the network is idle, a
  // request that was going to go has gone.
  await page.waitForLoadState("networkidle");
  expect(sent.length, `a POST went out although «${sentence}»`).toBe(posted);
  await expect(draftPanel(page)).toBeVisible();
  expect(await listingCount(world), "listings of the company").toBe(before);
}

// ---- pure checks, each with its pinned sentence (evals.yaml) ------------------------------------------------------

/** E2: the grid gained exactly one row, and only through a write. */
export function rowAddedProblems(r: { before: number; after: number; writes: number }): string[] {
  if (r.after > r.before && r.writes === 0) return ["row appeared without a write"];
  return r.after === r.before + 1 ? [] : [`rows ${r.before} → ${r.after}`];
}

/** E5: the sentence of a unit that already has an open listing, as the draft shows it. */
export function refusalProblems(shown: string | null, code: string): string[] {
  return shown?.includes(openListingRefusal(code)) ? [] : ["already-listed message missing"];
}

/** E10: what was typed is still there after a failed save. */
export function keptProblems(
  typed: Readonly<Record<string, string>>,
  after: Readonly<Record<string, string>>,
): string[] {
  return Object.entries(typed).every(([k, v]) => after[k] === v)
    ? []
    : ["typed values lost after error"];
}

/** E13: after dropping the draft, the focus is back on «Thêm căn». */
export function focusProblems(activeSlot: string | null): string[] {
  return activeSlot === "create-listing" ? [] : ["focus not returned to add button"];
}

/** E9: the add button by role. */
export function addButtonProblems(seen: Readonly<Record<string, boolean>>): string[] {
  const may = new Set(["ListAgent", "TeamLead"]);
  return Object.entries(seen).flatMap(([role, shown]) =>
    shown === may.has(role)
      ? []
      : [shown ? `add button shown to ${role}` : `add button missing for ${role}`],
  );
}

/** E11: after a move, the listing's pending link is closed and its catalog link open on the new unit. */
export function movedProblems(
  links: { pendingOpen: boolean[]; unit: { upi: string; open: boolean }[] },
  upi: string,
): string[] {
  const out: string[] = [];
  if (links.pendingOpen.some(Boolean)) out.push("listing still open on pending unit after move");
  if (!links.unit.some((u) => u.upi === upi && u.open)) out.push(`listing not open on ${upi}`);
  return out;
}

/** E18: the new listing took the latest closed listing's values, not an older one's. */
export function copiedProblems(
  got: Readonly<Record<string, unknown>>,
  latest: Readonly<Record<string, unknown>>,
  older: Readonly<Record<string, unknown>>,
): string[] {
  const same = (a: Readonly<Record<string, unknown>>) =>
    Object.keys(a).every((k) => JSON.stringify(got[k]) === JSON.stringify(a[k]));
  if (same(older) && !same(latest)) return ["copied from an older closed listing"];
  return same(latest) ? [] : ["not copied from the latest closed listing"];
}
