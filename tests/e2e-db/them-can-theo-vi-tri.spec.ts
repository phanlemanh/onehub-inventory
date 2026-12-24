// Row DT-6 (them-can-theo-vi-tri), evals E2, E5, E7, E11, E17, E18, E19 and the pictures of E12, on this lane's Postgres,
// signed in for real. A person finds a unit by words of its place, points at it step by step, or makes one the catalog
// does not have yet; the unit on the grid afterwards is read back as the database owner. Run through rang/chay.sh.
// Each red side is one pinned sentence of evals.yaml, thrown by the check that reads the place; each check is also handed
// a broken reading, so one that cannot fail is caught.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test,
  type Locator,
  type Page,
  type Request,
  type TestInfo,
} from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { IMPORT_COPY, PASTE_ADD_COPY } from "../../src/modules/imports/ui/copy";
import { openListingRefusal } from "../../src/modules/listings/messages";
import { keeperSentence, PLACE_COPY } from "../../src/modules/listings/ui/place-copy";
import { DRAFT_COPY } from "../../src/modules/listings/ui/record-parts/draft-copy";

import { dungYen } from "../e2e/dung-yen";
import { isPhone } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import {
  buildingInput,
  codeInput,
  createButton,
  draftPanel,
  fieldError,
  keeperPicker,
  openDraft,
  panel,
  placeBadge,
  recordPanel,
  saveButton,
  unitTextInput,
  watchAdds,
} from "./them-can-ban-nhap";
import {
  closeOwner,
  listingCount,
  openInventory,
  readListing,
  rows,
  signedIn,
  type World,
} from "./them-can-san";
import {
  addInput,
  addPerson,
  addRow,
  openInventoryAny,
  ownCode,
  pasteDialog,
  pasteText,
  pendingCount,
  reachAddRow,
  toast,
} from "./them-can-tren-luoi-san";
import {
  expectNamed,
  expectNewAnswer,
  expectNoSave,
  expectNotSettled,
  expectNothingChosen,
  expectPlaceEmptied,
  expectWayIn,
  found,
  groupTitles,
  heldNow,
  IN_CATALOG,
  line,
  listedFor,
  pickProject,
  pickStep,
  placeLine,
  placeOfListing,
  placesWorld,
  projectInput,
  readStep,
  saveDraft,
  searchPlace,
  stepRows,
  unitKeyOf,
  waitingAt,
  WAITS,
  wouldSend,
} from "./them-can-theo-vi-tri-san";

test.afterAll(closeOwner);

const UNIT_FIELD = "Listing.unitNumber";
const NUMBER_FIELD = "PendingUnit.unitText";
const PROJECT_FIELD = "Listing.subdivisionName";

function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), `measured at ${sizes.join(" and ")}`);
}

/** The draft open on Bảng hàng, signed in as one role. */
async function drafting(page: Page): Promise<void> {
  // A screen that breaks says why here: the error page a person sees names nothing.
  page.on("console", (m) => {
    if (m.type() === "error") console.log(`browser: ${m.text()}`);
  });
  await openInventory(page);
  await openDraft(page);
}

/** What Enter would take in the open list: a row the list marks by itself. */
const marked = (page: Page): Promise<number> =>
  page
    .locator('[data-suggestion][data-highlighted], [data-suggestion][aria-selected="true"]')
    .count();

const lockedLine = (page: Page) => page.locator('[data-slot="place-locked"]');
const openRecordButton = (page: Page) => page.locator('[data-slot="draft-open-record"]');
const askButton = (page: Page) => page.locator('[data-slot="draft-ask-list-agent"]');

/** The device's share sheet replaced by a recorder. */
const recordShares = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __shared: unknown[] };
    w.__shared = [];
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (d: unknown) => void w.__shared.push(d),
    });
  });
const shared = (page: Page) =>
  page.evaluate(() => (window as unknown as { __shared: object[] }).__shared);

/** The record opened afresh says the unit's project, tower and number, and it is one row of Bảng hàng. */
async function recordSays(page: Page, listing: string, says: readonly string[]): Promise<void> {
  await openInventory(page, `?record=${listing}`);
  await expect(recordPanel(page, listing)).toBeVisible();
  for (const word of says) await expect(recordPanel(page, listing)).toContainText(word);
  await openInventory(page);
  const row = isPhone(page)
    ? page.locator(`[data-slot="phone-card"][data-row-id="${listing}"]`)
    : page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${listing}"]`);
  await expect(row).toHaveCount(1);
}

// ---- pictures and axe -----------------------------------------------------------------------------------------------

const PICTURES =
  process.env["THEO_VI_TRI_ANH"] === "1" ? "_acceptance/them-can-theo-vi-tri/evidence" : null;

/** Takes `<state>-<width>-<sang|toi>.png` in both schemes. */
async function picture(page: Page, info: TestInfo, state: string): Promise<void> {
  if (!PICTURES) return;
  mkdirSync(PICTURES, { recursive: true });
  for (const [scheme, tail] of [
    ["light", "sang"],
    ["dark", "toi"],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await dungYen(page);
    await chupAnh(page, { path: join(PICTURES, `${state}-${info.project.name}-${tail}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** No serious axe violation and no sideways scroll, in light and dark. */
async function holds(page: Page, where: string): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
    expect(serious, `${where} ${colorScheme}`).toEqual([]);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `${where} ${colorScheme} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- E2 --------------------------------------------------------------------------------------------------------------

test("AC-1 · find a unit by its project and tower", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const p = await placesWorld("tim", ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  await drafting(page);

  // Part of the project's name without marks, with the tower: three groups in order, each unit with its whole place.
  await searchPlace(page, codeInput(page), `sao s1.05 ${p.mark}`);
  await expect(found(page, "unit")).toHaveCount(8);
  expect(await groupTitles(page)).toEqual([
    label("Subdivision"),
    PLACE_COPY.buildingLabel(),
    label("Unit"),
  ]);
  await expect(found(page, "project")).toHaveText([p.star.name]);
  await expect(found(page, "building")).toHaveCount(1);
  for (const words of await found(page, "unit").allTextContents())
    for (const part of [p.star.name, "S1.05", label("SubTypeCondominium")])
      expect(words, "a unit's row says its whole place").toContain(part);
  await expect(page.locator('[data-slot="autocomplete-status"]:visible')).toHaveText(
    PLACE_COPY.more,
  );
  expectNothingChosen({ marked: await marked(page), badges: await placeBadge(page).count() });
  expect(() => expectNothingChosen({ marked: 1, badges: 0 })).toThrow(
    "a row is chosen before the person chose",
  );

  // The project's row fills the project; the tower's row fills both.
  await found(page, "project").click();
  await expect(projectInput(page)).toHaveValue(p.star.name);
  expect(await heldNow(page)).toEqual({ building: "", unit: "" });
  await searchPlace(page, codeInput(page), `s1.05 ${p.mark}`);
  await found(page, "building").filter({ hasText: p.isle.name }).click();
  await expect(projectInput(page)).toHaveValue(p.isle.name);
  expect(await heldNow(page)).toEqual({ building: "S1.05", unit: "" });

  // One unit: its place, its label, and after the save the one listing in the right project.
  await searchPlace(page, codeInput(page), `sao 1260 s1.05 ${p.mark}`);
  await expect(found(page, "unit")).toHaveCount(1);
  await found(page, "unit").click();
  await expect(placeLine(page)).toHaveText(line(p.star.name, "S1.05", "1260"));
  await expect(placeBadge(page)).toHaveText(IN_CATALOG);
  const listing = await saveDraft(page);
  expect(await placeOfListing(listing)).toMatchObject({
    upi: p.upi("star", "S1.05", "1260"),
    project: p.star.name,
  });
  await recordSays(page, listing, [p.star.name, "1260"]);
  expect(await listingCount(p.w)).toBe(1);
  await context.close();
});

// ---- E5 --------------------------------------------------------------------------------------------------------------

test("AC-4 · point at the place step by step", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const p = await placesWorld("buoc", ["ListAgent"]);
  // Two waiting units of the company: one in a tower the catalog does not have, one in no tower at all.
  await waitingAt(p.w, "S7.01-0909", { project: p.star.slug, building: "S7.01", unit: "0909" });
  await waitingAt(p.w, "Lô 07", { project: p.star.slug, unit: "07" });
  // The company's own code for one unit, the same text its place gives: typed, it names that unit alone.
  await ownCode(p.w, await unitKeyOf(p.upi("star", "S1.06", "1260")), "S1.06-1260");
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  await drafting(page);

  // By its code, for what the save would send.
  await codeInput(page).fill("S1.06-1260");
  await expect(placeLine(page)).toHaveText(line(p.star.name, "S1.06", "1260"));
  const byCode = await wouldSend(page);

  await searchPlace(page, codeInput(page), `sao ${p.mark}`);
  await found(page, "place").click();
  await expect(buildingInput(page)).toBeDisabled();
  await expect(unitTextInput(page)).toBeDisabled();
  await pickProject(page, p.star.name);
  // Only the towers of that project, the waiting unit's among them.
  const towers = await readStep(page, buildingInput(page), 4);
  expect([...towers].sort()).toEqual([p.row, "S1.05", "S1.06", "S7.01"].sort());
  await stepRows(page).filter({ hasText: "S1.06" }).click();
  expect(await readStep(page, unitTextInput(page), 1)).toEqual([
    `1260 ${label("SubTypeCondominium")}`,
  ]);
  await stepRows(page).first().click();
  await expect(placeLine(page)).toHaveText(line(p.star.name, "S1.06", "1260"));
  await expect(placeBadge(page)).toHaveText(IN_CATALOG);
  for (const input of [projectInput(page), buildingInput(page), unitTextInput(page)])
    await expect(input, "a step can still be changed").toBeEnabled();
  expect(await wouldSend(page), "the same unit, however it was pointed at").toEqual(byCode);

  // The waiting units are reached the same way, one without a tower by leaving that step empty.
  await pickStep(page, buildingInput(page), "S7.01");
  expect((await heldNow(page)).unit, "another tower empties the number").toBe("");
  await pickStep(page, unitTextInput(page), "0909");
  await expect(placeBadge(page)).toHaveText(WAITS);
  await buildingInput(page).fill("");
  await pickStep(page, unitTextInput(page), "07");
  await expect(placeLine(page)).toHaveText(line(p.star.name, null, "07"));

  // Another project: nothing of the old place is left, and nothing of it is sent.
  await pickStep(page, buildingInput(page), "S1.05");
  await pickStep(page, unitTextInput(page), "1260");
  const before = await heldNow(page);
  await pickProject(page, p.isle.name);
  expectPlaceEmptied(await heldNow(page));
  expect(() => expectPlaceEmptied(before)).toThrow("the old unit is still chosen");
  const adds = watchAdds(page);
  await saveButton(page).click();
  await expect(fieldError(page, NUMBER_FIELD)).toHaveText(PLACE_COPY.unitMissing());
  await page.waitForLoadState("networkidle");
  expect(adds, "the old unit was sent").toHaveLength(0);
  expect(await listingCount(p.w)).toBe(0);
  await context.close();
});

// ---- E7 --------------------------------------------------------------------------------------------------------------

/** What the record's «…» holds once it is open; nothing when the record has no «…» for this person. */
async function moreOf(page: Page, record: Locator): Promise<string[]> {
  const more = record.locator('[data-slot="record-more"] [data-slot="row-actions"]');
  if ((await more.count()) === 0) return [];
  await more.click();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  const rows = await page.getByRole("menuitem").allTextContents();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem")).toHaveCount(0);
  return rows.map((r) => r.trim());
}

test("AC-6 · AC-7 · locked place and who keeps it", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(240_000);
  const p = await placesWorld("giu", ["ListAgent", "BuyerAgent", "CompanyAdmin"]);
  const me = p.w.people.ListAgent!;
  const other = { id: await addPerson(p.w, "ListAgent", "khac"), name: "[Tên] khac" };
  const theirs = await listedFor(p.w, { upi: p.upi("star", "S1.05", "0701") }, other);
  const mine = await listedFor(
    p.w,
    { upi: p.upi("star", "S1.05", "0702") },
    { id: me.userId, name: me.name },
  );
  await listedFor(p.w, { upi: p.upi("star", "S1.05", "0703") }, null);
  // A waiting unit the catalog has by now: its record's place is the catalog's.
  const matched = await waitingAt(p.w, "Khớp 0704", {
    project: p.star.slug,
    unitKey: await unitKeyOf(p.upi("star", "S1.05", "0704")),
  });
  const onMatched = await listedFor(
    p.w,
    { pendingUnitId: matched },
    { id: me.userId, name: me.name },
  );
  const count = await listingCount(p.w);

  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  await recordShares(page);
  const adds = watchAdds(page);

  // The record of a catalog unit and of a matched one: read text with why, and the two ways on.
  for (const listing of [mine, onMatched]) {
    await openInventory(page, `?record=${listing}`);
    const record = recordPanel(page, listing);
    await expect(record.locator('[data-slot="report-unit-error-open"]')).toBeVisible();
    expect(await moreOf(page, record)).toContain(DRAFT_COPY.moveToOtherUnit(label("Unit")));
    await record.locator('[data-slot="record-edit"]').first().click();
    await expect(lockedLine(page)).toHaveText(PLACE_COPY.locked());
    await page.locator('[data-slot="record-edit-cancel"]').click();
  }

  // The draft: a free unit's place is read text; an open one says who keeps it.
  await drafting(page);
  await searchPlace(page, codeInput(page), `sao s1.06 1260 ${p.mark}`);
  await found(page, "unit").click();
  await expect(lockedLine(page)).toHaveText(PLACE_COPY.locked());
  await expect(openRecordButton(page)).toHaveCount(0);

  const error = fieldError(page, UNIT_FIELD);
  for (const [number, keeper, asks] of [
    ["0701", { name: other.name, self: false }, true],
    ["0702", { name: me.name, self: true }, false],
    ["0703", null, false],
  ] as const) {
    await searchPlace(page, codeInput(page), `sao s1.05 ${number} ${p.mark}`);
    await found(page, "unit").click();
    await expect(error).toContainText(openListingRefusal(`S1.05-${number}`));
    await expect(error, "nobody is named").toContainText(keeperSentence(keeper)!);
    await expect(openRecordButton(page)).toHaveText(DRAFT_COPY.openRecord);
    await expect(askButton(page)).toHaveCount(asks ? 1 : 0);
    if (!asks) continue;
    expectNamed(await error.textContent(), other.name);
    expect(() => expectNamed(openListingRefusal(`S1.05-${number}`), other.name)).toThrow(
      "nobody is named",
    );
    await askButton(page).click();
    await expect.poll(async () => (await shared(page)).length).toBe(1);
    const message = JSON.stringify((await shared(page))[0]);
    expect(message, "the message names the unit").toContain(number);
    expect(message, "the message opens its record").toContain(theirs);
  }

  // The place typed by hand is that very unit: the same sentence, and no listing.
  await searchPlace(page, codeInput(page), `sao ${p.mark}`);
  await found(page, "place").click();
  await pickProject(page, p.star.name);
  await buildingInput(page).fill("Toà S1.05");
  await unitTextInput(page).fill("701");
  await saveButton(page).click();
  await expect(fieldError(page, NUMBER_FIELD)).toContainText(`${other.name} đang giữ.`);
  await expect(askButton(page)).toBeVisible();

  // The add row and the move dialog name the same keeper.
  if (!isPhone(page)) {
    await openInventory(page);
    await searchPlace(page, await reachAddRow(page), `sao s1.05 0701 ${p.mark}`);
    await found(page, "unit").click();
    await expect(addRow(page).locator('[data-state="da-co-tin"]')).toContainText(other.name);
  }
  await openInventory(page, `?record=${mine}`);
  await panel(page).locator('[data-slot="record-more"] [data-slot="row-actions"]').click();
  await page.getByRole("menuitem", { name: DRAFT_COPY.moveToOtherUnit(label("Unit")) }).click();
  await searchPlace(page, page.locator("#move-unit-code"), `sao s1.05 0701 ${p.mark}`);
  await found(page, "unit").click();
  await expect(
    page.locator('[data-slot="move-to-other-unit"] [data-slot="record-field-error"]'),
  ).toContainText(other.name);
  await context.close();

  // No listing came of any of it.
  expect(await listingCount(p.w)).toBe(count);
  expect(adds.length, "only the place typed by hand reached the door").toBeLessThanOrEqual(2);

  // What the record's «…» holds is read, not counted while it is closed. The permission table gives a buyer agent both ways
  // on, and a company admin the report alone: updateListing is not theirs, and neither is «Sửa».
  const MOVE = DRAFT_COPY.moveToOtherUnit(label("Unit"));
  const expectWays = (may: boolean, rows: string[]) =>
    expect(
      rows.includes(MOVE),
      may
        ? "no way to move for a role with the right"
        : "a way to move for a role without the right",
    ).toBe(may);
  for (const [role, may] of [
    ["BuyerAgent", true],
    ["CompanyAdmin", false],
  ] as const) {
    const as = await signedIn(browser, info, p.w, role);
    await openInventory(as.page, `?record=${mine}`);
    const theirRecord = recordPanel(as.page, mine);
    await expect(theirRecord.locator('[data-slot="report-unit-error-open"]')).toBeVisible();
    const edits = await theirRecord.locator('[data-slot="record-edit"]').count();
    expect(edits > 0, `«${label("Edit")}» for ${role}`).toBe(may);
    expectWays(may, await moreOf(as.page, theirRecord));
    await as.context.close();
  }
  expect(() => expectWays(false, [MOVE])).toThrow("a way to move for a role without the right");
  expect(() => expectWays(true, [])).toThrow("no way to move for a role with the right");
});

// ---- E17 -------------------------------------------------------------------------------------------------------------

test("AC-2 · codes on the real door", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const p = await placesWorld("ma", ["ListAgent"]);
  const own = `Q${p.row.slice(-3)}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
  await ownCode(p.w, await unitKeyOf(p.upi("star", "S1.06", "1260")), own);
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  await drafting(page);

  // A whole code of one unit chooses it by itself.
  await codeInput(page).fill(own);
  await expect(placeLine(page)).toHaveText(line(p.star.name, "S1.06", "1260"));
  await expect(placeBadge(page)).toHaveText(IN_CATALOG);

  // One key off: the near unit comes last, under its question.
  await searchPlace(page, codeInput(page), `${own}X`);
  await expect(page.getByText(label("IsThisTheUnit")).filter({ visible: true })).toBeVisible();
  expect((await groupTitles(page)).at(-1)).toBe(label("IsThisTheUnit"));

  // A tower's name that looks like a code still finds the tower.
  await searchPlace(page, codeInput(page), `S1.05 ${p.mark}`);
  await expect(found(page, "building")).toHaveCount(2);

  // A low-rise code that is in two projects: both, with their project, and neither chosen.
  const code = `${p.row}-12`;
  await searchPlace(page, codeInput(page), code);
  await page.waitForLoadState("networkidle");
  expectNotSettled({ badges: await placeBadge(page).count(), adds: 0 });
  await expect(found(page, "unit")).toHaveCount(2);
  const said = (await found(page, "unit").allTextContents()).join("\n");
  for (const name of [p.star.name, p.isle.name]) expect(said).toContain(name);
  await expect(page.getByText(DRAFT_COPY.notInCatalog(code))).toHaveCount(0);
  expect(() => expectNotSettled({ badges: 1, adds: 0 })).toThrow("chosen without being asked");

  if (!isPhone(page)) {
    await openInventory(page);
    const adds = watchAdds(page);
    const input = await reachAddRow(page);
    await searchPlace(page, input, code);
    await input.press("Enter");
    await page.waitForLoadState("networkidle");
    expectNotSettled({ badges: 0, adds: adds.length });
    await openInventory(page);
    await searchPlace(page, await reachAddRow(page), own);
    await addInput(page).press("Enter");
    await expect.poll(() => listingCount(p.w)).toBe(1);
  }
  await context.close();
});

// ---- E18 -------------------------------------------------------------------------------------------------------------

test("AC-5 · make a unit from its place", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const p = await placesWorld("moi", ["ListAgent"]);
  await waitingAt(p.w, "S8.02-0808", { project: p.isle.slug, building: "S8.02", unit: "0808" });
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  const adds = watchAdds(page);
  await drafting(page);

  // Without its project nothing is saved, and the sentence stands under the project.
  await searchPlace(page, codeInput(page), "S9.07-0305");
  await found(page, "place").click();
  await expect(unitTextInput(page)).toHaveValue("0305");
  await saveButton(page).click();
  await page.waitForLoadState("networkidle");
  expectNoSave(adds);
  await expect(fieldError(page, PROJECT_FIELD)).toHaveText(PLACE_COPY.projectMissing());
  expect(() => expectNoSave(1)).toThrow("saved without a project");
  expect(await listingCount(p.w)).toBe(0);

  // With it, one waiting unit at that place and one listing on it.
  await pickProject(page, p.star.name);
  await expect(placeLine(page)).toHaveText(line(p.star.name, "S9.07", "0305"));
  await expect(placeBadge(page)).toHaveText(WAITS);
  const listing = await saveDraft(page);
  expect(await placeOfListing(listing)).toEqual({
    upi: null,
    project: p.star.name,
    tower: "S9.07",
    number: "0305",
    code: "S9.07-0305",
  });
  await recordSays(page, listing, [p.star.name, "S9.07-0305"]);

  // A code that waits in another project: that project's name, and what was typed is still there.
  await drafting(page);
  await searchPlace(page, codeInput(page), `sao ${p.mark}`);
  await found(page, "place").click();
  await pickProject(page, p.star.name);
  await buildingInput(page).fill("S8.02");
  await unitTextInput(page).fill("0808");
  const before = [await listingCount(p.w), await pendingCount(p.w)];
  await saveButton(page).click();
  await expect(fieldError(page, PROJECT_FIELD)).toContainText(p.isle.name);
  expect(await heldNow(page)).toEqual({ building: "S8.02", unit: "0808" });
  expect([await listingCount(p.w), await pendingCount(p.w)]).toEqual(before);

  // Pasting many rows still takes a new code without a project (Hỏi-2: only the draft asks).
  if (!isPhone(page)) {
    await openInventory(page);
    await (await reachAddRow(page)).click();
    await pasteText(page, `Dán ${p.mark} 1\r\nDán ${p.mark} 2\r\n`);
    await expect(pasteDialog(page)).toBeVisible();
    await pasteDialog(page)
      .getByRole("button", { name: IMPORT_COPY.apply(2, 0) })
      .click();
    await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(2) })).toBeVisible();
    const pasted = await rows<{ project: string | null }>(
      "select subdivision_key as project from company_pending_units where company_id = $1 and raw_code like $2",
      [p.w.companyId, `Dán ${p.mark}%`],
    );
    expect(pasted).toEqual([{ project: null }, { project: null }]);
  }
  await context.close();
});

// ---- E19 -------------------------------------------------------------------------------------------------------------

test("AC-9 · who has the way in", async ({ browser }, info) => {
  only(info, ["1440"]);
  test.setTimeout(240_000);
  const ROLES: readonly Role[] = ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"];
  const p = await placesWorld("vai", ROLES);
  // One listing, so the grid has a last row for the add row to stand under.
  await listedFor(p.w, { upi: p.upi("star", "S1.05", "0701") }, null);
  for (const role of ROLES) {
    const { context, page } = await signedIn(browser, info, p.w, role);
    await openInventoryAny(page);
    const button = await createButton(page).count();
    const row = await page.locator('[data-slot="grid-add-row"]').count();
    // The draft's own address, opened directly.
    await openInventoryAny(page, "?them=1");
    if (role === "ListAgent" || role === "TeamLead") await expect(draftPanel(page)).toBeVisible();
    // Nothing says that a draft will not open: it is given the time it takes to open for the roles that may.
    else {
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1_000);
    }
    const draft = await draftPanel(page).count();
    expectWayIn(role, { button, row, draft });
    if (role === "TeamLead") {
      const agent = p.w.people.ListAgent!;
      await searchPlace(page, codeInput(page), `sao s1.06 1260 ${p.mark}`);
      await found(page, "unit").click();
      await keeperPicker(page).click();
      await page.getByRole("option", { name: agent.name }).click();
      const listing = await saveDraft(page);
      expect((await readListing(listing)).list_agent_user_id).toBe(agent.userId);
    }
    await context.close();
  }
  expect(() => expectWayIn("BuyerAgent", { button: 1, row: 0, draft: 0 })).toThrow(
    "a way in for a role without the right",
  );
});

// ---- E11 -------------------------------------------------------------------------------------------------------------

test("AC-10 · keyboard, axe and widths", async ({ browser }, info) => {
  only(info, ["360", "414", "1024", "1440"]);
  test.setTimeout(240_000);
  const p = await placesWorld("phim", ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  await drafting(page);
  const keys = page.keyboard;

  // The search fails: «Thử lại», and the text is still there.
  const text = `sao s1.05 ${p.mark}`;
  await page.route("**/api/v1/catalog/units?*", (r) => r.fulfill({ status: 500, json: {} }));
  await codeInput(page).fill(text);
  await expect(found(page, "retry")).toBeVisible();
  await expect(codeInput(page)).toHaveValue(text);
  await holds(page, "failed search");
  await page.unroute("**/api/v1/catalog/units?*");
  await found(page, "retry").click();
  await expect(found(page, "unit")).toHaveCount(8);
  await holds(page, "list of a search by words");

  // Esc closes the list first and keeps the text.
  await keys.press("Escape");
  await expect(found(page, "unit")).toHaveCount(0);
  await expect(codeInput(page)).toHaveValue(text);
  await expect(draftPanel(page)).toBeVisible();

  // The answer of the old text, held back until the new one is in: the list is the new text's.
  const [old, now] = [`sao s1.05 0702 ${p.mark}`, `sao s1.06 1260 ${p.mark}`];
  let letGo = () => {};
  const held = new Promise<void>((done) => (letGo = done));
  // Both questions of the old text are over: given up by the page, or answered after the new ones.
  let over = 0;
  const count = (r: Request) => {
    const q = new URL(r.url()).searchParams;
    if ((q.get("code") ?? q.get("text")) === old) over += 1;
  };
  page.on("requestfinished", count);
  page.on("requestfailed", count);
  await page.route("**/api/v1/catalog/units?*", async (r) => {
    const q = new URL(r.request().url()).searchParams;
    if ((q.get("code") ?? q.get("text")) === old) await held;
    await r.continue().catch(() => {}); // the page gave the old question up
  });
  const asked = page.waitForRequest((r) => new URL(r.url()).searchParams.get("text") === old);
  await codeInput(page).fill(old);
  await asked;
  await codeInput(page).fill(now);
  await expect(found(page, "unit")).toHaveCount(1);
  letGo();
  await expect.poll(() => over).toBe(2);
  // Time for an answer the page did take to be drawn.
  await page.waitForTimeout(300);
  const listed = await found(page, "unit").allTextContents();
  expectNewAnswer(listed, "0702");
  expect(() => expectNewAnswer(["S1.05-0702"], "0702")).toThrow("an old answer won");
  expect(listed.join()).toContain("1260");
  await expect(placeBadge(page)).toHaveCount(0);
  await page.unroute("**/api/v1/catalog/units?*");

  // From the search to the save on the keyboard alone: the way to the place, three steps, «Lưu căn».
  await codeInput(page).focus();
  await searchPlace(page, codeInput(page), `sao ${p.mark}`);
  await expect(found(page, "place")).toBeVisible();
  await keys.press("ArrowUp");
  await keys.press("Enter");
  await expect(projectInput(page)).toBeFocused();
  await holds(page, "three fields");
  await keys.type(p.star.name);
  await expect(
    page.locator('[data-slot="project-suggestions"]').getByRole("option").first(),
  ).toBeVisible();
  await keys.press("ArrowDown");
  await keys.press("Enter");
  await expect(buildingInput(page)).toBeEnabled();
  await keys.press("Tab");
  await expect(buildingInput(page)).toBeFocused();
  await keys.type("S1.06");
  await expect(stepRows(page)).not.toHaveCount(0);
  await keys.press("Escape");
  await expect(buildingInput(page)).toHaveValue("S1.06");
  await keys.press("Tab");
  await expect(unitTextInput(page)).toBeFocused();
  await keys.type("1260");
  await expect(placeBadge(page)).toHaveText(IN_CATALOG);
  await keys.press("Escape");
  await expect(draftPanel(page)).toBeVisible();
  await holds(page, "a unit chosen");
  for (let i = 0; i < 40; i++) {
    if (await saveButton(page).evaluate((b) => b === document.activeElement)) break;
    await keys.press("Tab");
  }
  await expect(saveButton(page)).toBeFocused();
  await keys.press("Enter");
  await expect.poll(() => listingCount(p.w)).toBe(1);
  await context.close();
});

// ---- the pictures of E12 --------------------------------------------------------------------------------------------

test("anh: the ten states", async ({ browser }, info) => {
  test.skip(process.env["THEO_VI_TRI_ANH"] !== "1", "asked for by rang/chay.sh anh only");
  only(info, ["360", "1440"]);
  test.setTimeout(240_000);
  const p = await placesWorld("anh", ["ListAgent"]);
  const other: World["people"]["ListAgent"] & { id: string } = {
    id: await addPerson(p.w, "ListAgent", "khac"),
    userId: "",
    email: "",
    name: "[Tên] khac",
  };
  await listedFor(p.w, { upi: p.upi("star", "S1.05", "0701") }, other);
  await waitingAt(p.w, "S8.02-0808", { project: p.isle.slug, building: "S8.02", unit: "0808" });
  const { context, page } = await signedIn(browser, info, p.w, "ListAgent");
  const shoot = (state: string) => picture(page, info, `vi-tri-${state}`);
  // A press on the draft's title closes an open list; Esc would reach the panel when no list is open.
  const closeList = () => panel(page).getByRole("heading", { level: 2 }).click();

  await drafting(page);
  await searchPlace(page, codeInput(page), `sao s1.05 ${p.mark}`);
  await expect(found(page, "unit")).toHaveCount(8);
  await shoot("goi-y");

  await searchPlace(page, codeInput(page), `${p.row}-12`);
  await expect(found(page, "unit")).toHaveCount(2);
  await shoot("nhieu-du-an");

  await searchPlace(page, codeInput(page), "S9.07-0305");
  await expect(page.getByText(DRAFT_COPY.notInCatalog("S9.07-0305"))).toBeVisible();
  await shoot("khong-thay");

  await page.route("**/api/v1/catalog/units?*", (r) => r.fulfill({ status: 500, json: {} }));
  await codeInput(page).fill("S9.07-0306");
  await expect(found(page, "retry")).toBeVisible();
  await shoot("loi");
  await page.unroute("**/api/v1/catalog/units?*");

  await searchPlace(page, codeInput(page), `sao s1.06 1260 ${p.mark}`);
  await found(page, "unit").click();
  await expect(placeBadge(page)).toHaveText(IN_CATALOG);
  await shoot("trong-danh-muc");

  await searchPlace(page, codeInput(page), `sao s1.05 0701 ${p.mark}`);
  await found(page, "unit").click();
  await expect(askButton(page)).toBeVisible();
  await shoot("co-nguoi-giu");

  await searchPlace(page, codeInput(page), `sao ${p.mark}`);
  await found(page, "place").click();
  await expect(buildingInput(page)).toBeDisabled();
  await closeList();
  await shoot("ba-o");

  await saveButton(page).click();
  await expect(fieldError(page, PROJECT_FIELD)).toBeVisible();
  await shoot("thieu");

  await pickProject(page, p.star.name);
  await buildingInput(page).fill("S9.07");
  await unitTextInput(page).fill("0305");
  await expect(placeBadge(page)).toHaveText(WAITS);
  await closeList();
  await shoot("cho-khop");

  await buildingInput(page).fill("S8.02");
  await unitTextInput(page).fill("0808");
  await saveButton(page).click();
  await expect(fieldError(page, PROJECT_FIELD)).toContainText(p.isle.name);
  await shoot("trung-ma");
  await context.close();
});
