// Row DT-5 (du-an-cho-khop), evals E2, E6, E7, E9, E12 and the pictures of E13, on this lane's Postgres, signed in for
// real. A unit the catalog does not have takes a project in the draft, in its record or in Settings: one that is there,
// or a new one the company makes; every screen then reads one name. Run through rang/chay.sh.
// Each red side is one pinned sentence, thrown by the helper that reads the place. Fixtures and read-backs are the
// database owner's; everything measured goes through the screen. Values are read after a reload, never from a notice.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

import { writeCatalog } from "../../db/scripts/nap-danh-muc";
import type { Role } from "../../src/generated/ontology";
import { mintKey, readCatalogFile } from "../../src/modules/catalog";
import { label, projectNameKey } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref, PROJECT_COPY } from "../../src/modules/company-config/ui/copy";
import { PLACE_COPY } from "../../src/modules/listings/ui/place-copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";

import { dungYen } from "../e2e/dung-yen";
import { panelOf, stripOf, tickShown } from "../e2e/gui-link-chon";
import { closePhoneSheet, isPhone, phoneFilterBox, regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import {
  draftPanel,
  fieldError,
  isAdd,
  openDraft,
  saveButton,
  startByHand,
  watchAdds,
} from "./them-can-ban-nhap";
import {
  closeOwner,
  freeUnits,
  openInventory,
  openListing,
  owner,
  pendingUnit,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

test.afterAll(closeOwner);

const PROJECT_FIELD = "Listing.subdivisionName";
const MADE = label("CompanyMadeProject");
const UNIT = label("Unit").toLocaleLowerCase("vi");

/** Two projects of the shared catalog that only have a name; no unit of theirs, so nothing here is ever matched. */
const MARKS = { slug: "mau-dt5-dong-lua", name: "[MAU] Đồng Lúa Xanh" } as const;
const OTHER = { slug: "mau-dt5-ben-song", name: "[MAU] Bến Sông Trắng" } as const;
/** The first one typed with the wrong marks and no capitals, as a person in a hurry does. */
const MARKS_TYPED = "dông lùa xanh";

function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), `measured at ${sizes.join(" and ")}`);
}

// ---- the company of one test -------------------------------------------------------------------------------------

let made = 0;

/** A company with no listing, one person per role, and the two catalog projects above. */
async function world(info: TestInfo, tag: string, roles: readonly Role[]): Promise<World> {
  for (const project of [MARKS, OTHER]) {
    const read = readCatalogFile({ project, rows: [] }, "test", {
      mint: (prefix) => mintKey(prefix, 1_700_000_000_000, Array(16).fill(5)),
      firstSeen: "2026-12-01T00:00:00.000Z",
    });
    if (!read.ok) throw new Error("the name file was refused");
    await writeCatalog(owner(), read.catalog);
  }
  made += 1;
  const stamp = `${tag}${info.project.name}${made}${Date.now().toString(36)}`;
  const name = `[Sàn thử dự án ${stamp}]`;
  const [company] = await rows<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [name],
  );
  const people: World["people"] = {};
  for (const role of roles) {
    const email = `du-an-${stamp}-${role.toLowerCase()}@example.test`;
    const person = `[Tên] ${role}`;
    const [user] = await rows<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, person],
    );
    await rows(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company!.id, user!.id, person, [role]],
    );
    people[role] = { userId: user!.id, email, name: person };
  }
  const idOf = () => {
    throw new Error("this company has no sample listing");
  };
  return { companyId: company!.id, name, people, idOf, stamp };
}

/** A project the company made, written as the owner. */
const companyProject = async (w: World, name: string): Promise<string> =>
  (
    await rows<{ id: string }>(
      "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id::text",
      [w.companyId, name, projectNameKey(name)],
    )
  )[0]!.id;

type Own = { subdivisionKey: string } | { pendingSubdivisionId: string } | null;

/** A waiting unit on a project (or none) with one open listing a customer may be sent. */
async function waitingUnit(
  w: World,
  code: string,
  own: Own,
  building?: string,
): Promise<{ unit: string; listing: string }> {
  const unit = await pendingUnit(w, code, building);
  if (own)
    await rows(
      "update company_pending_units set subdivision_key = $2, pending_subdivision_id = $3 where id = $1",
      [
        unit,
        "subdivisionKey" in own ? own.subdivisionKey : null,
        "pendingSubdivisionId" in own ? own.pendingSubdivisionId : null,
      ],
    );
  return { unit, listing: await sendable(await openListing(w, { pendingUnitId: unit }, 9e9)) };
}

/** Gives a listing the two values it still misses before it may go to a customer. */
async function sendable(id: string): Promise<string> {
  await rows(
    "update listings set legal_status = 'Sổ hồng [MAU]', occupant_type = 'Vacant' where id = $1",
    [id],
  );
  return id;
}

// ---- the project field, one block in three places ------------------------------------------------------------------

const draftProject = (page: Page) =>
  draftPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`).getByRole("combobox");
const recordPanel = (page: Page) => page.locator('[data-slot="record-panel"][data-record-id]');
const recordProject = (page: Page) => recordPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`);
const options = (page: Page) =>
  page.locator('[data-slot="project-suggestions"]').getByRole("option");
const createRow = (page: Page) =>
  page.locator('[data-slot="project-suggestions"] [data-suggestion="new"]');
const inCatalog = (name: string) => `${name} · ${label("InCatalog")}`;
const byCompany = (name: string) => `${name} · ${MADE}`;

/** Types into a project field and waits for the answer to that text. */
async function typeProject(page: Page, input: Locator, text: string): Promise<void> {
  const answered = page.waitForResponse(
    (r) => {
      const url = new URL(r.url());
      return url.pathname === "/api/v1/catalog/projects" && url.searchParams.get("name") === text;
    },
    { timeout: 20_000 },
  );
  await input.fill(text);
  await answered;
  await expect(options(page).first()).toBeVisible();
}

async function chooseProject(page: Page, input: Locator, text: string, row: string) {
  await typeProject(page, input, text);
  await options(page).filter({ hasText: row }).first().click();
  await expect(options(page)).toHaveCount(0);
}

/** Presses the draft's «Lưu căn»; the listing's id from what the add door answered. */
async function saveDraft(page: Page): Promise<string> {
  const [answer] = await Promise.all([
    page.waitForResponse((r) => isAdd(r.request())),
    saveButton(page).click(),
  ]);
  expect(answer.status(), await answer.text()).toBe(201);
  return ((await answer.json()) as { id: string }).id;
}

// ---- where a project's name is read --------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]').first();
const cell = (page: Page, rowId: string, field: string) =>
  region(page).locator(`tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`);

async function openRecord(page: Page, listing: string): Promise<void> {
  await openInventory(page, `?record=${listing}`);
  await expect(recordPanel(page)).toHaveAttribute("data-record-id", listing);
}

/** The record of `code`, opened afresh, says this project; `byUs` when the company made it. */
async function recordSays(page: Page, listing: string, code: string, name: string, byUs = false) {
  await openRecord(page, listing);
  const line = (await recordProject(page).first().innerText()).replaceAll("\n", " ");
  if (!line.includes(name)) throw new Error(`project of ${code} reads ${line}, expected ${name}`);
  expect(line.includes(MADE), `«${MADE}» on the record of ${code}`).toBe(byUs);
}

/** The project cell of `code` on the grid; cards of a phone carry no project. */
async function gridSays(page: Page, listing: string, code: string, name: string) {
  const got = (await cell(page, listing, PROJECT_FIELD).innerText()).trim();
  if (got !== name) throw new Error(`grid project of ${code} reads ${got}, expected ${name}`);
}

/** The listings the inventory shows: table rows from 768 px, cards below it. */
async function shownIds(page: Page): Promise<string[]> {
  const found = isPhone(page)
    ? page.locator('[data-slot="phone-card"]')
    : region(page).locator("tbody tr[data-row-id]");
  const ids = await found.evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id") ?? ""));
  return ids.filter((id) => id !== "" && !id.startsWith("nhom:")).sort();
}

/** Filters the inventory by a project name: the column's box from 768 px, the «Lọc» sheet below it. */
async function filterByProject(page: Page, name: string): Promise<void> {
  if (isPhone(page)) {
    await expect(page.locator('[data-slot="phone-filter-button"]')).toHaveCount(1);
    const box = await phoneFilterBox(page, label("Subdivision"));
    await box.fill(name);
    await expect(box).toHaveValue(name);
    await closePhoneSheet(page);
    return;
  }
  const box = region(page).getByLabel(`Lọc cột ${label("Subdivision")}`);
  // The body is drawn again once its width is measured: type until the box keeps the name.
  await expect(async () => {
    await box.fill(name);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(name, { timeout: 100 });
  }).toPass();
}

// ---- Settings ------------------------------------------------------------------------------------------------------

const assignDialog = (page: Page) => page.locator('[data-slot="assign-dialog"]');

async function openWaiting(page: Page): Promise<void> {
  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
}

/** Ticks the codes and opens «Gán dự án»; its project field. */
async function openAssign(page: Page, codes: readonly string[]): Promise<Locator> {
  for (const code of codes) {
    const box = region(page).getByRole("checkbox", {
      name: LAYER_COPY.pickLabel(code, UNIT),
      exact: true,
    });
    await box.click();
    await expect(box).toBeChecked();
  }
  await page
    .locator('[data-slot="assign-strip"]')
    .getByRole("button", { name: LAYER_COPY.assign, exact: true })
    .click();
  return assignDialog(page).getByRole("combobox");
}

// ---- pictures and axe -----------------------------------------------------------------------------------------------

/** Next's development badge is not the product's and sits on top of the phone's bottom bar. */
const hideDevBadge = (page: Page) =>
  themKieu(page, { content: "nextjs-portal { display: none !important; }" });

/** Takes `<name>-<width>-<sang|toi>.png` in both schemes; only `rang/chay.sh anh` asks for pictures. */
async function pictures(page: Page, info: TestInfo, name: string): Promise<void> {
  if (process.env["DU_AN_ANH"] !== "1") return;
  const dir = "_acceptance/du-an-cho-khop/evidence";
  mkdirSync(dir, { recursive: true });
  await hideDevBadge(page);
  for (const [scheme, tail] of [
    ["light", "sang"],
    ["dark", "toi"],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await dungYen(page);
    await chupAnh(page, { path: join(dir, `${name}-${info.project.name}-${tail}.png`) });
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
      .map((v) => `${v.id}: ${v.nodes.length}`);
    expect(serious, `${where} ${colorScheme}`).toEqual([]);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `${where} ${colorScheme} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- E2 --------------------------------------------------------------------------------------------------------------

test("AC-1 · pick or create a project", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  const w = await world(info, "mot", ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const own = `Khu Rạch ${w.stamp}`;
  const codes = [1, 2, 3].map((n) => `ZZ-${w.stamp}-${n}`);
  const turns = [
    // Typed with the wrong marks: the catalog's project is there.
    { text: MARKS_TYPED, row: inCatalog(MARKS.name), name: MARKS.name, byUs: false },
    // Nobody has it: the last row makes it, at the save.
    { text: own, row: PROJECT_COPY.create(own), name: own, byUs: true },
    // Typed again: it is there, so nothing is made.
    { text: own, row: byCompany(own), name: own, byUs: true },
  ];
  const listings: string[] = [];
  for (const [i, turn] of turns.entries()) {
    const code = codes[i]!;
    await openInventory(page);
    await openDraft(page);
    await startByHand(page, code, null);
    await typeProject(page, draftProject(page), turn.text);
    if (i === 2)
      await expect(createRow(page), "a name that is there offers a new one").toHaveCount(0);
    await options(page).filter({ hasText: turn.row }).first().click();
    const listing = await saveDraft(page);
    listings.push(listing);
    await recordSays(page, listing, code, turn.name, turn.byUs);
  }
  await openInventory(page);
  if (!isPhone(page))
    for (const [i, turn] of turns.entries())
      await gridSays(page, listings[i]!, codes[i]!, turn.name);
  else {
    await filterByProject(page, own);
    await expect.poll(() => shownIds(page)).toEqual(listings.slice(1).sort());
  }
  const projects = await rows<{ name: string }>(
    "select name from company_pending_subdivisions where company_id = $1",
    [w.companyId],
  );
  expect(projects, "projects the company made").toEqual([{ name: own }]);
  await context.close();
});

// ---- E6 --------------------------------------------------------------------------------------------------------------

test("AC-4 · one name everywhere", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const w = await world(info, "ten", ["ListAgent"]);
  const [river, hill] = [`Khu Rạch ${w.stamp}`, `Khu Đồi ${w.stamp}`];
  const riverId = await companyProject(w, river);
  const hillId = await companyProject(w, hill);
  const [catalogUnit] = await freeUnits(w, 1);
  const code = (tail: string) => `ZZ-${w.stamp}-${tail}`;
  /** The answer key, written before anything is read. */
  const units = [
    { code: code("KHONG"), own: null, building: "[MAU] Tháp K", name: null, byUs: false },
    {
      code: code("DM"),
      own: { subdivisionKey: MARKS.slug },
      building: "[MAU] Tháp D",
      name: MARKS.name,
      byUs: false,
    },
    {
      code: code("RACH"),
      own: { pendingSubdivisionId: riverId },
      building: "[MAU] Tháp R",
      name: river,
      byUs: true,
    },
    // The only unit of its project, and it has no building: the tree must still show the project.
    {
      code: code("DOI"),
      own: { pendingSubdivisionId: hillId },
      building: undefined,
      name: hill,
      byUs: true,
    },
  ] as const;
  const seeded: {
    listing: string;
    code: string;
    name: string | null;
    byUs: boolean;
    unit?: string;
  }[] = [];
  for (const u of units) {
    const { unit, listing } = await waitingUnit(w, u.code, u.own, u.building);
    seeded.push({ unit, listing, code: u.code, name: u.name, byUs: u.byUs });
  }
  const onCatalog = await sendable(await openListing(w, { upi: catalogUnit!.upi }, 9e9));
  seeded.push({
    listing: onCatalog,
    code: catalogUnit!.code,
    name: catalogUnit!.subdivisionName,
    byUs: false,
  });

  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  await expect.poll(() => shownIds(page)).toEqual(seeded.map((s) => s.listing).sort());
  if (!isPhone(page))
    for (const s of seeded) await gridSays(page, s.listing, s.code, s.name ?? "—");

  // The tree (1440) and the filter open exactly the units of a company project.
  for (const name of [river, hill]) {
    const want = seeded.filter((s) => s.name === name).map((s) => s.listing);
    if (!isPhone(page)) {
      await openInventory(page);
      const link = page
        .locator('[data-slot="app-shell-second-column"]')
        .getByRole("link", { name, exact: true });
      if ((await link.count()) === 0) throw new Error(`tree has no project «${name}»`);
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "true");
      await expect.poll(() => shownIds(page), `the tree's «${name}»`).toEqual(want);
    }
    await openInventory(page);
    await filterByProject(page, name);
    await expect.poll(() => shownIds(page), `the filter's «${name}»`).toEqual(want);
  }

  for (const s of seeded) {
    if (s.name) await recordSays(page, s.listing, s.code, s.name, s.byUs);
    else {
      await openRecord(page, s.listing);
      for (const name of [MARKS.name, river, hill, MADE])
        await expect(recordPanel(page)).not.toContainText(name);
    }
  }

  await openWaiting(page);
  for (const s of seeded)
    if (s.unit)
      await expect(
        cell(page, s.unit, "PendingUnit.subdivisionKey"),
        `«${label("Subdivision")}» of ${s.code} in Settings`,
      ).toHaveText(s.name ?? "—");

  // What a customer is sent (Hỏi-4: the company's own project name goes out; whose project it is never does). The copy
  // is the one door out of the company today: every text a customer reads is publicUnitText.
  await openInventory(page);
  for (const s of seeded) {
    const row = region(page).locator(`tr[data-row-id="${s.listing}"]`);
    if (isPhone(page)) await tickShown(page, s.code);
    else await row.getByRole("checkbox").click();
  }
  await stripOf(page, isPhone(page))
    .getByRole("button", { name: SEND_COPY.sendToCustomer(seeded.length) })
    .click();
  const cards = panelOf(page).locator('[data-slot="copy-unit"]');
  await expect(cards).toHaveCount(seeded.length);
  const everyName = [...new Set(seeded.flatMap((s) => s.name ?? []))];
  for (const s of seeded) {
    const card = cards.filter({ hasText: s.code });
    await expect(card, `the card of ${s.code}`).toHaveCount(1);
    const text = await card.locator('[data-slot="copy-unit-text"]').innerText();
    expect(text, `the copy of ${s.code} is empty`).toMatch(/\d/);
    expect(
      everyName.filter((name) => text.includes(name)),
      `projects in the copy of ${s.code}`,
    ).toEqual(s.name ? [s.name] : []);
  }
  if ((await panelOf(page).innerText()).includes(MADE))
    throw new Error(`customer copy carries «${MADE}»`);
  await context.close();
});

// ---- E7 --------------------------------------------------------------------------------------------------------------

const editButton = (page: Page) => recordPanel(page).locator('[data-slot="record-edit"]').first();
const saveEdit = (page: Page) => page.locator('[data-slot="record-edit-save"]');
const editFoot = (page: Page) => page.locator('[data-slot="record-edit-foot"]');

async function startEdit(page: Page, listing: string): Promise<void> {
  await openRecord(page, listing);
  await editButton(page).scrollIntoViewIfNeeded();
  await editButton(page).click();
  await expect(saveEdit(page)).toBeVisible();
}

test("AC-5 · change it in the record", async ({ browser }, info) => {
  only(info, ["360", "1440"]);
  test.setTimeout(150_000);
  const w = await world(info, "sua", ["ListAgent", "BuyerAgent", "CompanyAdmin"]);
  const code = `ZZ-${w.stamp}-SUA`;
  const { listing } = await waitingUnit(w, code, { subdivisionKey: MARKS.slug });
  const [catalogUnit] = await freeUnits(w, 1);
  const onCatalog = await openListing(w, { upi: catalogUnit!.upi }, 9e9);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const input = recordProject(page).getByRole("combobox");
  const next = `Khu Vườn ${w.stamp}`;

  // A save the server fails keeps the words and says why.
  await startEdit(page, listing);
  await expect(input).toHaveValue(MARKS.name);
  await chooseProject(page, input, next, PROJECT_COPY.create(next));
  const door = `**/api/v1/listings/${listing}`;
  await page.route(door, (route) =>
    route.request().method() === "PATCH"
      ? route.fulfill({ status: 500, json: { error: "server-error" } })
      : route.fallback(),
  );
  await saveEdit(page).click();
  await expect(page.locator('[data-slot="record-edit-error"]')).toHaveText(
    RECORD_COPY.editFailed("fault"),
  );
  if ((await input.inputValue()) !== next)
    throw new Error("typed project lost after a failed save");

  // The same press again, the server well: the project is the unit's from now on.
  await page.unroute(door);
  await saveEdit(page).click();
  await expect(editFoot(page)).toBeHidden();
  await recordSays(page, listing, code, next, true);

  // A catalog unit's project is the catalog's.
  await startEdit(page, onCatalog);
  if ((await input.count()) > 0)
    throw new Error(`project field open on catalog unit ${catalogUnit!.code}`);
  await expect(recordProject(page).first()).toContainText(catalogUnit!.subdivisionName);
  await context.close();

  // A buyer agent edits the record, its project left as read text: the form is open before the field is looked for.
  const buyer = await signedIn(browser, info, w, "BuyerAgent");
  await startEdit(buyer.page, listing);
  await expect(recordProject(buyer.page).first()).toBeVisible();
  await expect(
    recordProject(buyer.page).getByRole("combobox"),
    "project field open for BuyerAgent",
  ).toHaveCount(0);
  await expect(recordProject(buyer.page).first()).toContainText(next);
  await buyer.context.close();
  // A company admin reads the record and edits nothing in it.
  const admin = await signedIn(browser, info, w, "CompanyAdmin");
  await openRecord(admin.page, listing);
  await expect(recordProject(admin.page).first()).toContainText(next);
  await expect(editButton(admin.page), "a company admin edits a listing").toHaveCount(0);
  await admin.context.close();
});

// ---- E9, the screen --------------------------------------------------------------------------------------------------

test("AC-6 · one project for three units in Settings", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await world(info, "gan", ["ListAgent"]);
  const own = `Khu Rạch ${w.stamp}`;
  await companyProject(w, own).then((id) =>
    waitingUnit(w, `ZZ-${w.stamp}-0`, { pendingSubdivisionId: id }),
  );
  const codes = [1, 2, 3].map((n) => `ZZ-${w.stamp}-${n}`);
  const units: string[] = [];
  for (const code of codes) units.push((await waitingUnit(w, code, null)).unit);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");

  // The same words find the same rows in the draft and in the dialog.
  const words = "khu rach";
  await openInventory(page);
  await openDraft(page);
  await startByHand(page, `ZZ-${w.stamp}-9`, null);
  await typeProject(page, draftProject(page), words);
  const inDraft = await options(page).allInnerTexts();
  expect(inDraft).toContain(byCompany(own));

  await openWaiting(page);
  const field = await openAssign(page, codes);
  await typeProject(page, field, words);
  expect(await options(page).allInnerTexts(), "the dialog's rows").toEqual(inDraft);
  await options(page)
    .filter({ hasText: byCompany(own) })
    .click();
  const [answer] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/pending-units/assign")),
    assignDialog(page).getByRole("button", { name: LAYER_COPY.save, exact: true }).click(),
  ]);
  expect(answer.status()).toBe(200);
  await expect(assignDialog(page)).toHaveCount(0);

  await openWaiting(page);
  for (const unit of units)
    await expect(cell(page, unit, "PendingUnit.subdivisionKey")).toHaveText(own);
  await context.close();
});

// ---- E12 -------------------------------------------------------------------------------------------------------------

// Row DT-6 (Hỏi-2): a new unit has its project. A waiting unit the company already has without one is still saved as it is
// (tests/e2e-db/them-can.spec.ts, the matrix's «reuse»).
test("AC-9 · a new unit without a project is not saved, and the field says why", async ({
  browser,
}, info) => {
  only(info, ["360", "1440"]);
  const w = await world(info, "trong", ["ListAgent"]);
  const code = `ZZ-${w.stamp}-TRONG`;
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  await openDraft(page);
  await startByHand(page, code, null);
  await expect(draftProject(page)).toHaveValue("");
  const adds = watchAdds(page);
  await saveButton(page).click();
  await expect(fieldError(page, "Listing.subdivisionName")).toHaveText(PLACE_COPY.projectMissing());
  await page.waitForLoadState("networkidle");
  expect(adds, "saved without a project").toEqual([]);
  expect(
    await rows("select id from company_pending_units where company_id = $1", [w.companyId]),
  ).toEqual([]);
  await context.close();
});

test("AC-9 · old paths stay: the field in its three places, axe and width", async ({
  browser,
}, info) => {
  test.setTimeout(180_000);
  const w = await world(info, "axe", ["ListAgent"]);
  const own = `Khu Rạch ${w.stamp}`;
  const projectId = await companyProject(w, own);
  const code = `ZZ-${w.stamp}-AXE`;
  const { listing } = await waitingUnit(w, code, { pendingSubdivisionId: projectId });
  const { context, page } = await signedIn(browser, info, w, "ListAgent");

  await openInventory(page);
  await openDraft(page);
  await startByHand(page, `ZZ-${w.stamp}-MOI`, null);
  await typeProject(page, draftProject(page), "khu rach");
  await holds(page, "the draft, the list open");

  await startEdit(page, listing);
  await typeProject(page, recordProject(page).getByRole("combobox"), "khu rach");
  await holds(page, "the record, the list open");

  await openWaiting(page);
  const field = await openAssign(page, [code]);
  // The approved sketch (phac/gan-nhieu-can.jpg): the label stands left of the field and level with it, at every width.
  const [name, box] = await Promise.all([
    assignDialog(page)
      .locator(`label[for="${await field.getAttribute("id")}"]`)
      .boundingBox(),
    field.boundingBox(),
  ]);
  if (
    !name ||
    !box ||
    name.x + name.width > box.x ||
    name.y >= box.y + box.height ||
    name.y + name.height <= box.y
  )
    throw new Error(
      `assign dialog's label not left of its field: ${JSON.stringify({ name, box })}`,
    );
  await typeProject(page, field, "khu rach");
  await holds(page, "the assign dialog, the list open");
  await context.close();
});

/** The name of a project may be 120 characters: words that wrap, and one piece that has nowhere to break. */
const longNames = (stamp: string) => [
  `Khu đô thị ${stamp} `.padEnd(118, "sinh thái ven sông ").trim(),
  `Khu${stamp}`.padEnd(120, "dài"),
];

/** What sticks out of `box` on the right, by its text; nothing when all it holds stays inside. */
async function sticksOut(box: Locator): Promise<string[]> {
  return box.evaluate((root) => {
    const edge = root.getBoundingClientRect().right + 1;
    return [...root.querySelectorAll<HTMLElement>("*")]
      .filter((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().right > edge)
      .map((el) => `${el.tagName} «${(el.textContent ?? "").slice(0, 24)}»`);
  });
}

async function inside(box: Locator, where: string): Promise<void> {
  await expect(box).toBeVisible();
  const out = await sticksOut(box);
  if (out.length > 0) throw new Error(`long project name sticks out of ${where}: ${out[0]}`);
}

test("AC-9 · old paths stay: a long project name", async ({ browser }, info) => {
  test.setTimeout(240_000);
  const w = await world(info, "dai", ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const sideways = async (where: string) => {
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (over > 0) throw new Error(`long project name scrolls ${where} sideways by ${over}px`);
  };
  const names = longNames(w.stamp);
  const units: { code: string; listing: string }[] = [];
  for (const [i, name] of names.entries()) {
    const code = `ZZ-${w.stamp}-${i}`;
    const id = await companyProject(w, name);
    const own = { pendingSubdivisionId: id };
    units.push({ code, ...(await waitingUnit(w, code, own, "[MAU] Dãy LK")) });
  }

  await openInventory(page);
  await regionReady(page);
  await sideways("the inventory");
  if (info.project.name === "1440") {
    // Row DT-5a's lesson, seen on Linux letters only: the last column stays in the grid's frame beside project names.
    // The units stand in a building: with no building and no complex on any row, the two empty columns keep their whole
    // reading width and the header ends 2 px past the frame on Linux (the record's remaining part); the rule is main's.
    const head = region(page).locator('th[data-col-id="custom.netToSeller"]').first();
    const frame = region(page).locator('[data-slot="data-region-body"]').first();
    const [h, f] = await Promise.all([head.boundingBox(), frame.boundingBox()]);
    if (!h || !f || h.x + h.width > f.x + f.width + 1)
      throw new Error(`net-to-seller header out of the frame: ${JSON.stringify({ h, f })}`);
  }

  for (const [i, { listing }] of units.entries()) {
    await openRecord(page, listing);
    await expect(recordProject(page).first()).toContainText(names[i]!);
    await inside(recordPanel(page), "the record");
    await startEdit(page, listing);
    // The field holds this very name already: ask for the other one, a text that is new to it.
    await typeProject(page, recordProject(page).getByRole("combobox"), names[1 - i]!);
    await inside(recordPanel(page), "the record's edit");
    await sideways("the list of projects");
  }

  await openWaiting(page);
  await sideways("Settings");
  await typeProject(page, await openAssign(page, [units[0]!.code]), names[1]!);
  await inside(assignDialog(page), "the assign dialog");
  await sideways("the assign dialog's list");
  await context.close();
});

// ---- the pictures of E13 ---------------------------------------------------------------------------------------------

test("anh: the field's three answers, the record, the grid, the dialog", async ({
  browser,
}, info) => {
  test.skip(process.env["DU_AN_ANH"] !== "1", "only rang/chay.sh anh takes pictures");
  only(info, ["360", "1440"]);
  test.setTimeout(180_000);
  const w = await world(info, "anh", ["ListAgent"]);
  // Names a person reads in the pictures: this company has no other.
  const own = "Khu Rạch Mẫu";
  const projectId = await companyProject(w, own);
  // One longer code: where every code is short the grid cuts them (main's own, row BH-6); the record keeps that picture.
  const codes = ["LK05-12", "LK05-14", "S1.02-0905"];
  const { listing } = await waitingUnit(
    w,
    codes[0]!,
    { pendingSubdivisionId: projectId },
    "[MAU] Dãy LK05",
  );
  await waitingUnit(w, codes[1]!, { subdivisionKey: MARKS.slug }, "[MAU] Dãy LK05");
  await waitingUnit(w, codes[2]!, null);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");

  await openInventory(page);
  await openDraft(page);
  await startByHand(page, "LK05-18", null);
  for (const [name, text] of [
    ["o-du-an-chon", "khu rach"],
    ["o-du-an-gan-giong", "Khu Rách Mẫi"],
    ["o-du-an-tao", "Phố Biển Mới"],
  ] as const) {
    await typeProject(page, draftProject(page), text);
    await pictures(page, info, name);
  }

  await openRecord(page, listing);
  await recordProject(page).first().scrollIntoViewIfNeeded();
  await pictures(page, info, "ho-so-xem");
  await startEdit(page, listing);
  await recordProject(page).first().scrollIntoViewIfNeeded();
  await pictures(page, info, "ho-so-sua");

  if (!isPhone(page)) {
    await openInventory(page);
    await regionReady(page);
    await pictures(page, info, "bang-hang");
  }

  await openWaiting(page);
  await pageReady(page);
  await typeProject(page, await openAssign(page, codes), "khu");
  await pictures(page, info, "gan-nhieu-can");
  await context.close();
});

test("anh: Settings beside the inventory, on the same units", async ({ browser }, info) => {
  test.skip(process.env["DU_AN_ANH"] !== "1", "only rang/chay.sh anh takes pictures");
  test.setTimeout(120_000);
  const w = await world(info, "cm", ["ListAgent"]);
  const projectId = await companyProject(w, "Khu Rạch Mẫu");
  await waitingUnit(w, "LK05-12", { pendingSubdivisionId: projectId }, "[MAU] Dãy LK05");
  await waitingUnit(w, "LK05-14", { subdivisionKey: MARKS.slug }, "[MAU] Dãy LK05");
  await waitingUnit(w, "S1.02-0905", null);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const frame = async (screen: string) => {
    await pageReady(page);
    await dungYen(page);
    await hideDevBadge(page);
    await chupAnh(page, {
      path: `_acceptance/du-an-cho-khop/evidence/${screen}-${info.project.name}.png`,
    });
  };
  await openWaiting(page);
  await frame("company-layer");
  await openInventory(page);
  if (!isPhone(page)) await regionReady(page);
  await frame("inventory");
  await context.close();
});
