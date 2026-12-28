// Row DT-11 (danh-muc-du-an-vnre), evals E7, E9 and E17 and the pictures of E16, on this lane's Postgres, signed in for real. The projects come from one load
// of a fake VNRE that is closed before anybody types, so whatever the field shows comes from our own catalog. Each red
// side is one pinned sentence. Values are read after a reload, from the screen and from the row.
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

import { loadVnre, readAll, vnreAddress } from "../../db/scripts/nap-du-an-vnre";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { projectNameKey } from "../../src/modules/company-config/project-names";
import {
  LAYER_COPY,
  LINK_COPY,
  PROJECT_COPY,
  layerPartHref,
} from "../../src/modules/company-config/ui/copy";

import { answerable, dungYen, pressAnswer } from "../e2e/dung-yen";
import { isPhone, phoneCards } from "../e2e/phone-list";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import { fakeVnre, type FakeProject } from "../fixtures/vnre/server";
import {
  TWINS,
  allRead,
  clearOfClose,
  importProject,
  openAssign,
  readApart,
  type NameLength,
} from "./danh-muc-du-an-vnre-chu";
import {
  codeInput,
  draftPanel,
  isAdd,
  openDraft,
  saveButton,
  startByHand,
} from "./them-can-ban-nhap";
import {
  closeOwner,
  openInventory,
  openListing,
  owner,
  pendingUnit,
  rows,
  signedIn,
  type World,
} from "./them-can-san";
import { found, searchPlace } from "./them-can-theo-vi-tri-san";

test.afterAll(closeOwner);

const PROJECT_FIELD = "Listing.subdivisionName";
const IN_CATALOG = label("InCatalog");
const UNIT = label("Unit").toLocaleLowerCase("vi");

/** One list for every width: two runs side by side load the same projects. */
const TWIN = { subdivisionName: "[MAU] Hồ Đôi", city: "[MAU] Phường Hồ" };
const LONG_TWIN = {
  subdivisionName: "[MAU] Khu Đô Thị Mới Ven Sông Phía Nam",
  city: "[MAU] Phường Nam",
};
const LIST: FakeProject[] = [
  { projectId: 9501, subdivisionName: "[MAU] Vườn Sen", city: "[MAU] Phường Sen" },
  { projectId: 9502, ...TWIN, builderName: "[MAU] Chủ Một" },
  { projectId: 9503, ...TWIN, builderName: "[MAU] Chủ Hai" },
  { projectId: 9504, ...LONG_TWIN, builderName: "[MAU] Chủ Ba" },
  { projectId: 9505, ...LONG_TWIN, builderName: "[MAU] Chủ Bốn" },
  ...Object.values(TWINS).flatMap((pairs) => pairs.flatMap((p) => p.two.map((t) => t.project))),
];
const GARDEN = { key: "vnre-9501", name: "[MAU] Vườn Sen" };
const SECOND = {
  key: "vnre-9503",
  name: "[MAU] Hồ Đôi",
  row: `[MAU] Hồ Đôi · ${IN_CATALOG} · [MAU] Phường Hồ · [MAU] Chủ Hai`,
};

/** Loads the list as the command does, from a server that is closed again before this returns. */
async function loadOnce(): Promise<void> {
  const v = await fakeVnre(LIST);
  const read = await readAll(vnreAddress(v.url), v.key);
  await v.close();
  await loadVnre(owner(), read);
}

async function world(info: TestInfo, role: Role = "ListAgent"): Promise<World> {
  const stamp = `v${info.project.name}${Date.now().toString(36)}`;
  const name = `[Sàn thử VNRE ${stamp}]`;
  const [company] = await rows<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [name],
  );
  const email = `vnre-${stamp}@example.test`;
  const [user] = await rows<{ id: string }>(
    "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
    [email],
  );
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
    [company!.id, user!.id, [role]],
  );
  const idOf = () => {
    throw new Error("this company has no sample listing");
  };
  return {
    companyId: company!.id,
    name,
    people: { [role]: { userId: user!.id, email, name: "[Tên]" } },
    idOf,
    stamp,
  };
}

const options = (page: Page) =>
  page.locator('[data-slot="project-suggestions"]').getByRole("option");
const record = (page: Page) => page.locator('[data-slot="record-panel"][data-record-id]');
const recordProject = (page: Page) => record(page).locator(`[data-field="${PROJECT_FIELD}"]`);
const region = (page: Page) => page.locator('[data-slot="data-region"]').first();

async function typeProject(page: Page, input: Locator, text: string): Promise<string[]> {
  const answered = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return url.pathname === "/api/v1/catalog/projects" && url.searchParams.get("name") === text;
  });
  await input.fill(text);
  const answer = await answered;
  if (!answer.ok()) throw new Error("the project field needs VNRE");
  await expect(options(page).first()).toBeVisible();
  return options(page).allInnerTexts();
}

/** Types the shared name, sees two rows that read differently, and presses the second project's. */
async function chooseSecond(page: Page, input: Locator): Promise<void> {
  const shown = (await typeProject(page, input, "hồ đoi")).filter((r) => r.includes(SECOND.name));
  expect(new Set(shown).size, `two rows read the same: ${shown.join(" | ")}`).toBe(2);
  await options(page).filter({ hasText: SECOND.row }).click();
  await expect(options(page)).toHaveCount(0);
}

async function openRecord(page: Page, listing: string): Promise<void> {
  await openInventory(page, `?record=${listing}`);
  await expect(record(page)).toHaveAttribute("data-record-id", listing);
}

/** The project of a listing's unit, from the row, and its name on the record and the grid, opened afresh. */
async function isIn(page: Page, listing: string, want: { key: string; name: string }) {
  const [row] = await rows<{ key: string | null }>(
    `select u.subdivision_key as key from company_pending_units u
       join listing_pending_units l on l.pending_unit_id = u.id where l.listing_id = $1`,
    [listing],
  );
  expect(row!.key, "picked the other project of that name").toBe(want.key);
  await openRecord(page, listing);
  await expect(recordProject(page).first()).toContainText(want.name);
  if (isPhone(page)) return;
  await openInventory(page);
  await expect(
    region(page).locator(`tr[data-row-id="${listing}"] td[data-col-id="${PROJECT_FIELD}"]`),
  ).toHaveText(want.name);
}

/** Files under `src/` that name VNRE's address or its key. */
function callsVnre(): string[] {
  return readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f))
    .filter((f) => /vnre\.io|VNRE_(API_KEY|BASE_URL)/.test(readFileSync(join("src", f), "utf8")));
}

test("AC-4 · pick a VNRE project", async ({ browser }, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "measured at 360 and 1440");
  test.setTimeout(150_000);
  expect(callsVnre(), "the project field needs VNRE").toEqual([]);
  await loadOnce();
  const w = await world(info);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");

  // The draft: the name typed with the wrong marks finds the project, its ward beside it.
  await openInventory(page);
  await openDraft(page);
  // The project is left to this test: changing one that is chosen empties the unit again (AC-4 of DT-6).
  await startByHand(page, `ZZ-${w.stamp}-1`, null);
  const inDraft = draftPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`).getByRole("combobox");
  const garden = `${GARDEN.name} · ${IN_CATALOG} · [MAU] Phường Sen`;
  expect(await typeProject(page, inDraft, "vuòn sèn")).toContain(garden);
  await options(page).filter({ hasText: garden }).click();
  const [answer] = await Promise.all([
    page.waitForResponse((r) => isAdd(r.request())),
    saveButton(page).click(),
  ]);
  expect(answer.status(), await answer.text()).toBe(201);
  const { id: listing } = (await answer.json()) as { id: string };
  await isIn(page, listing, GARDEN);

  // The record: the second of two projects of one name.
  await openRecord(page, listing);
  const edit = record(page).locator('[data-slot="record-edit"]').first();
  await edit.scrollIntoViewIfNeeded();
  await edit.click();
  await chooseSecond(page, recordProject(page).getByRole("combobox"));
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
  await isIn(page, listing, SECOND);

  // The assign dialog in Settings, on a unit that has no project yet.
  const code = `ZZ-${w.stamp}-2`;
  const unit = await pendingUnit(w, code);
  const waiting = await openListing(w, { pendingUnitId: unit }, 9e9);
  const dialog = await openAssign(page, code);
  await chooseSecond(page, dialog.getByRole("combobox"));
  await dialog.getByRole("button", { name: LAYER_COPY.save, exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await isIn(page, waiting, SECOND);
  await context.close();
});

// ---- the projects the company made, and their link to the catalog ---------------------------------------------------

const LINK_PATH = /\/api\/v1\/company-layer\/pending-projects\/[^/]+\/link$/;
/** What the garden reads as wherever a project of the catalog is told apart from another of its name. */
const GARDEN_SAID = `${GARDEN.name} · [MAU] Phường Sen`;

/** A project the company made, carried by one open listing for each code. */
async function madeProject(
  w: World,
  name: string,
  codes: readonly string[],
): Promise<{ id: string; listings: string[] }> {
  const [made] = await rows<{ id: string }>(
    "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id::text",
    [w.companyId, name, projectNameKey(name)],
  );
  const listings: string[] = [];
  for (const code of codes) {
    const unit = await pendingUnit(w, code);
    await rows("update company_pending_units set pending_subdivision_id = $2 where id = $1", [
      unit,
      made!.id,
    ]);
    listings.push(await openListing(w, { pendingUnitId: unit }, 9e9));
  }
  return { id: made!.id, listings };
}

const part = (page: Page) => page.locator('[data-part="pending-projects"]');
const openPart = async (page: Page) => {
  await page.goto(layerPartHref("pending-projects"));
  await expect(part(page)).toHaveAttribute("data-state", "ready");
  await pageReady(page);
};
/** The row of one project: a line of the grid, or its card on a phone. */
const projectRow = (page: Page, name: string): Locator =>
  (isPhone(page) ? phoneCards(page) : region(page).locator("tbody tr[data-row-id]")).filter({
    hasText: name,
  });
/** How many units a row says it has: a cell of its own in the grid, words beside the name on a card. */
const saysUnits = async (page: Page, name: string, n: number): Promise<void> => {
  const row = projectRow(page, name);
  if (isPhone(page)) await expect(row).toContainText(`${name}${n} ${UNIT}`);
  else await expect(row.locator('td[data-col-id="custom.units"]')).toHaveText(String(n));
};
/**
 * What a row is linked to shows whole; on a phone the whole card does. The company's own name may give way in the grid: no
 * two are alike, and it reads whole on hover.
 */
const linkedTo = (page: Page, name: string): Locator => {
  const row = projectRow(page, name);
  return isPhone(page) ? row : row.locator("td[data-col-id='custom.catalog']");
};
const linkWhole = (page: Page, name: string): Promise<void> =>
  allRead(linkedTo(page, name), "what a project is linked to is cut");
const press = (page: Page, verb: string, name: string): Locator =>
  part(page).getByRole("button", { name: `${verb} ${name}`, exact: true });
const linkDialog = (page: Page) => page.locator('[data-slot="link-dialog"]');
const unlinkDialog = (page: Page) => page.locator('[data-slot="unlink-dialog"]');
const inDialog = (dialog: Locator, name: string) =>
  dialog.getByRole("button", { name, exact: true });

/** Where the waiting units of these listings are now, from the rows. */
const whereAre = (listings: readonly string[]) =>
  rows<{ slug: string | null; own: string | null }>(
    `select u.subdivision_key as slug, u.pending_subdivision_id::text as own
       from company_pending_units u join listing_pending_units l on l.pending_unit_id = u.id
      where l.listing_id = any ($1::uuid[])`,
    [listings],
  );
const how = <T>(all: readonly T[], is: (one: T) => boolean) => all.filter(is).length;

async function chooseGarden(page: Page, dialog: Locator): Promise<void> {
  await typeProject(page, dialog.getByRole("combobox"), "vuòn sèn");
  await options(page).filter({ hasText: GARDEN_SAID }).click();
  await expect(options(page)).toHaveCount(0);
}

test("AC-5 AC-7 · link and take back", async ({ browser }, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "measured at 360 and 1440");
  test.setTimeout(240_000);
  await loadOnce();
  const w = await world(info);
  const own = `[MAU] Khu Cũ ${w.stamp}`;
  const code = (n: number) => `ZZ-${w.stamp}-${n}`;
  const { id, listings } = await madeProject(w, own, [code(1), code(2), code(3)]);
  // The same name as a project of the catalog, in the company's own spelling.
  const sameName = "[MAU] Vuon Sen";
  await madeProject(w, sameName, [code(9)]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const sent: string[] = [];
  page.on("request", (r) => {
    if (LINK_PATH.test(new URL(r.url()).pathname)) sent.push(r.method());
  });

  await openPart(page);
  await saysUnits(page, own, 3);
  await expect(projectRow(page, sameName)).toContainText(LINK_COPY.sameName);

  // An equal name is said, never chosen: saving at once says what is missing and sends nothing.
  await press(page, LINK_COPY.link.open, sameName).click();
  await expect(linkDialog(page)).toContainText(LINK_COPY.link.what(1, sameName, UNIT));
  await expect(
    linkDialog(page).getByRole("combobox"),
    "a project was chosen for the person",
  ).toHaveValue("");
  await inDialog(linkDialog(page), LAYER_COPY.save).click();
  await expect(linkDialog(page), "a project was chosen for the person").toContainText(
    LAYER_COPY.projectMissing,
  );
  expect(sent, "a project was chosen for the person").toEqual([]);
  await inDialog(linkDialog(page), FRAME_COPY.confirm.cancel).click();
  await expect(linkDialog(page)).toHaveCount(0);

  // A save the server fails keeps the choice and says so; the next press goes through.
  await press(page, LINK_COPY.link.open, own).click();
  const said = Number(
    /^\s*(\d+) /.exec(await linkDialog(page).locator("p").first().innerText())?.[1],
  );
  await chooseGarden(page, linkDialog(page));
  await page.route(LINK_PATH, (route) => route.fulfill({ status: 500, json: {} }), { times: 1 });
  await inDialog(linkDialog(page), LAYER_COPY.save).click();
  await expect(linkDialog(page)).toContainText(LINK_COPY.link.failed);
  await expect(linkDialog(page).getByRole("combobox")).toHaveValue(GARDEN.name);
  expect(how(await whereAre(listings), (u) => u.own === id)).toBe(3);
  await inDialog(linkDialog(page), FRAME_COPY.retry).click();
  await expect(linkDialog(page)).toHaveCount(0);
  const moved = how(await whereAre(listings), (u) => u.slug === GARDEN.key);
  expect(said, `the dialog said ${said} units, moved ${moved}`).toBe(moved);
  expect(moved).toBe(3);
  await expect(
    page.getByText(LINK_COPY.link.done({ moved: 3, heldBack: 0 }, GARDEN_SAID, UNIT)),
  ).toBeVisible();
  await openPart(page);
  await expect(projectRow(page, own)).toContainText(GARDEN_SAID);
  for (const listing of listings) await isIn(page, listing, GARDEN);

  // The old name still finds the project, says both names, and the unit added by it counts as one of the project's.
  await openInventory(page);
  await openDraft(page);
  await startByHand(page, code(4), null);
  const field = draftPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`).getByRole("combobox");
  const both = `${own} · ${PROJECT_COPY.inCatalogAs(GARDEN.name)}`;
  expect(await typeProject(page, field, own)).toContain(both);
  await options(page).filter({ hasText: both }).click();
  const [added] = await Promise.all([
    page.waitForResponse((r) => isAdd(r.request())),
    saveButton(page).click(),
  ]);
  expect(added.status(), await added.text()).toBe(201);
  const { id: fourth } = (await added.json()) as { id: string };
  await isIn(page, fourth, GARDEN);

  // Taking it back asks first, says what stays, and brings all four home.
  await openPart(page);
  await saysUnits(page, own, 4);
  await press(page, LINK_COPY.unlink.open, own).click();
  await expect(unlinkDialog(page)).toContainText(LINK_COPY.unlink.title(own));
  await expect(unlinkDialog(page)).toContainText(LINK_COPY.unlink.what(4, UNIT));
  await pressAnswer(inDialog(unlinkDialog(page), LINK_COPY.unlink.open));
  await expect(unlinkDialog(page)).toHaveCount(0);
  const [last] = await whereAre([fourth]);
  expect(last!.own, "the unit added by the old name stayed behind").toBe(id);
  expect(how(await whereAre([...listings, fourth]), (u) => u.own === id && !u.slug)).toBe(4);
  await openPart(page);
  await expect(press(page, LINK_COPY.link.open, own)).toBeVisible();
  for (const listing of [...listings, fourth]) {
    await openRecord(page, listing);
    await expect(recordProject(page).first()).toContainText(own);
  }
  await context.close();
});

/** Every pair of one name in an open project field: two rows that read apart, each of them whole. */
async function pairsReadApart(page: Page, input: Locator, length: NameLength): Promise<void> {
  for (const { name } of TWINS[length]) {
    await typeProject(page, input, name);
    await readApart(options(page).filter({ hasText: name }), name);
  }
}
// The whole class (decision 0056): a name short or long, times what tells the two apart (ward, builder, buildings, VNRE's
// code; long words and short), times every place that says those words, times five widths: 768, the narrowest grid, runs in
// the project of 1024.
for (const length of ["short", "long"] as const)
  test(`AC-4 · the words that tell two projects apart are whole, ${length} names`, async ({
    browser,
  }, info) => {
    test.skip(!["360", "414", "1024", "1440"].includes(info.project.name), "at four widths");
    test.setTimeout(600_000);
    await loadOnce();
    const narrow = info.project.name === "1024" ? [{ width: 768, height: 1024 }] : [];
    for (const size of [...narrow, info.project.use.viewport!])
      await readApartEverywhere(browser, info, length, size);
  });

/** The words of every pair, at every place that says them, in a window of one size. */
async function readApartEverywhere(
  browser: Browser,
  info: TestInfo,
  length: NameLength,
  size: { width: number; height: number },
): Promise<void> {
  const w = await world(info);
  const code = (n: number) => `ZZ-${w.stamp}-${n}`;
  const all = TWINS[length].flatMap((p) => p.two.map((t) => ({ ...t, name: p.name })));
  const mine: { id: string; own: string; key: string; reads: string }[] = [];
  for (const [i, t] of all.entries()) {
    const own = `[MAU] Khu Tự Tạo ${i + 1}`;
    const { id } = await madeProject(w, own, []);
    mine.push({ id, own, key: t.key, reads: `${t.name} · ${t.tell}` });
  }
  const longOwn = "[MAU] Khu Đất Cũ Ven Sông Phía Đông Giai Đoạn Hai Mở Rộng";
  const { listings } = await madeProject(w, longOwn, [code(1)]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent", { size });

  // The list of linked projects.
  await openPart(page);
  const statuses = await page.evaluate(
    (links) =>
      Promise.all(
        links.map(async ({ id, key }) => {
          const res = await fetch(`/api/v1/company-layer/pending-projects/${id}/link`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ subdivisionKey: key }),
          });
          return res.status;
        }),
      ),
    mine,
  );
  expect(statuses).toEqual(mine.map(() => 200));
  await openPart(page);
  // At 768 this list is measured in full screen: beside the settings menu the columns that stand still leave 85 px.
  const sheet = page.locator('[data-slot="full-screen-toggle"]').filter({ visible: true });
  if (size.width === 768) await sheet.click();
  for (const { own, reads } of mine) {
    await expect(linkedTo(page, own)).toContainText(reads);
    await linkWhole(page, own);
  }
  if (size.width === 768) await sheet.click();

  // Both dialogs, and what a link says once it is saved.
  await press(page, LINK_COPY.link.open, longOwn).click();
  const inLink = linkDialog(page).getByRole("combobox");
  await dungYen(page);
  await clearOfClose(linkDialog(page));
  await pairsReadApart(page, inLink, length);
  const last = TWINS[length][1]!;
  await typeProject(page, inLink, last.name);
  await options(page).filter({ hasText: last.two[1]!.tell }).click();
  await inDialog(linkDialog(page), LAYER_COPY.save).click();
  const notice = page.locator("[data-sonner-toast]").filter({ hasText: last.two[1]!.tell });
  await expect(notice).toBeVisible();
  await dungYen(page);
  await allRead(notice, "the words that tell two projects apart are cut");
  await press(page, LINK_COPY.unlink.open, longOwn).click();
  await expect(unlinkDialog(page)).toBeVisible();
  await dungYen(page);
  await clearOfClose(unlinkDialog(page));
  await allRead(unlinkDialog(page), "the dialog cuts its words");

  // The project field of the record, of «Gán dự án» and of the draft, and the draft's search by place.
  await openRecord(page, listings[0]!);
  const edit = record(page).locator('[data-slot="record-edit"]').first();
  await edit.scrollIntoViewIfNeeded();
  await edit.click();
  await pairsReadApart(page, recordProject(page).getByRole("combobox"), length);
  const unit = await pendingUnit(w, code(2));
  await openListing(w, { pendingUnitId: unit }, 9e9);
  await pairsReadApart(page, (await openAssign(page, code(2))).getByRole("combobox"), length);
  await openInventory(page);
  await openDraft(page);
  for (const { name } of TWINS[length]) {
    await searchPlace(page, codeInput(page), name);
    await readApart(found(page, "project").filter({ hasText: name }), name);
  }
  await startByHand(page, code(3), null);
  const inDraft = draftPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`);
  await pairsReadApart(page, inDraft.getByRole("combobox"), length);
  // The import screen: the field stands in the block that says what the file is about. A phone opens no file.
  if (!isPhone(page)) await pairsReadApart(page, await importProject(page, code(4)), length);
  await context.close();
}

/** Moves the focus with Tab alone until it stands on `target`. */
async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let i = 0; i < 80; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached the target");
}

/**
 * Presses a row's button with keys alone. On a phone the button takes the focus itself; the grid is one stop of Tab, where
 * the arrows walk to the cell of the row's actions and Enter presses the button in it.
 */
async function pressByKeys(page: Page, verb: string, name: string): Promise<void> {
  if (isPhone(page)) {
    await tabTo(page, press(page, verb, name));
  } else {
    await tabTo(
      page,
      region(page).locator('[data-slot="data-region-scroll-content"] [tabindex="0"]').first(),
    );
    const at = region(page).locator("td[data-cell-focused]");
    const cell = projectRow(page, name).locator('td[data-col-id="row-actions"][data-cell-focused]');
    for (let i = 0; i < 12 && (await cell.count()) === 0; i++) {
      await page.keyboard.press((await at.count()) === 0 ? "ArrowDown" : "ArrowRight");
      await page.waitForTimeout(100);
    }
    await expect(cell, "the arrows never reached the row's actions").toHaveCount(1);
  }
  await page.keyboard.press("Enter");
}

/** Every button of a row shows its words whole, inside its cell and inside the page. */
async function buttonsWhole(page: Page): Promise<void> {
  const cut = await part(page).evaluate((el) =>
    [...el.querySelectorAll<HTMLElement>('[data-slot="row-actions"]')].flatMap((b) => {
      const box = b.getBoundingClientRect();
      const cell = b.closest("td")?.getBoundingClientRect();
      const whole =
        b.scrollWidth <= b.clientWidth &&
        box.right <= document.documentElement.clientWidth &&
        (!cell || (box.left >= cell.left - 0.5 && box.right <= cell.right + 0.5));
      return whole ? [] : [`${b.textContent}: ${box.width} px in a cell of ${cell?.width} px`];
    }),
  );
  expect(cut, "a button of a row is cut").toEqual([]);
  // On a phone the button stands beside the card, never over its words.
  const over = await part(page).evaluate((el) =>
    [...el.querySelectorAll<HTMLElement>('li [data-slot="row-actions"]')].flatMap((b) => {
      const card = b.closest("li")!.querySelector('[data-slot="phone-card"]')!;
      const [left, right] = [b.getBoundingClientRect().left, card.getBoundingClientRect().right];
      return left < right - 0.5
        ? [`${b.textContent}: from ${left} px, the card ends at ${right}`]
        : [];
    }),
  );
  expect(over, "a button stands over the card of its row").toEqual([]);
}

/** Light and dark, as the page stands: axe finds nothing serious, and nothing scrolls sideways. */
async function lookedAt(page: Page, where: string): Promise<void> {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    // Tab shows a button's hint and the next key takes it away, some frames later: a hint half gone is no color of the
    // page. None may stay once the focus has moved on.
    await expect(
      page.locator('[data-slot="tooltip-content"]'),
      `${where} ${scheme}: a hint stayed on the page`,
    ).toHaveCount(0);
    await dungYen(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    expect(
      violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => [v.id, ...v.nodes.map((n) => `${n.target.join(" ")}: ${n.failureSummary}`)]),
      `axe ${where} ${scheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
  const over = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= width) return [];
    const out = [...document.body.querySelectorAll<HTMLElement>("*")].filter(
      (el) => el.getBoundingClientRect().right > width + 0.5,
    );
    // What stands out by itself: none of its own parts does.
    const inner = out.filter((el) => !out.some((o) => o !== el && el.contains(o)));
    return [
      `${document.documentElement.scrollWidth - width} px`,
      ...inner.slice(0, 5).map((el) => {
        const { left, right } = el.getBoundingClientRect();
        const said = (el.textContent ?? "").trim().slice(0, 40);
        return `<${el.tagName.toLowerCase()} ${el.dataset["slot"] ?? ""}> «${said}» ${left}–${right}`;
      }),
    ];
  });
  expect(over, `${where} scrolls sideways`).toEqual([]);
}

test("AC-9 · keyboard, axe and widths", async ({ browser }, info) => {
  test.skip(!["360", "414", "1024", "1440"].includes(info.project.name), "measured at four widths");
  test.setTimeout(240_000);
  await loadOnce();
  const w = await world(info);
  const own = `[MAU] Khu Phím ${w.stamp}`;
  const { id, listings } = await madeProject(w, own, [`ZZ-${w.stamp}-1`]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");

  // The part is reached by its entry in the menu of Settings, then every press is a key.
  await page.goto(layerPartHref("pending-units"));
  await pageReady(page);
  const entry = page
    .getByRole("link", { name: label("PendingSubdivision"), exact: true })
    .filter({ visible: true });
  if (isPhone(page)) {
    await tabTo(page, page.getByRole("button", { name: FRAME_COPY.openSidebar, exact: true }));
    await page.keyboard.press("Enter");
    await expect(entry).toBeVisible();
  }
  await tabTo(page, entry);
  await page.keyboard.press("Enter");
  await expect(part(page)).toHaveAttribute("data-state", "ready");
  await lookedAt(page, "the list");

  await expect(() => buttonsWhole(page)).toPass({ timeout: 5_000 });
  await pressByKeys(page, LINK_COPY.link.open, own);
  await expect(linkDialog(page)).toBeVisible();
  await lookedAt(page, "the link dialog");
  const field = linkDialog(page).getByRole("combobox");
  await tabTo(page, field);
  const answered = page.waitForResponse(
    (r) => new URL(r.url()).searchParams.get("name") === "vuòn sèn",
  );
  await page.keyboard.type("vuòn sèn");
  await answered;
  await expect(options(page).filter({ hasText: GARDEN_SAID })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue(GARDEN.name);
  await tabTo(page, inDialog(linkDialog(page), LAYER_COPY.save));
  await page.keyboard.press("Enter");
  await expect(linkDialog(page)).toHaveCount(0);
  expect(await whereAre(listings)).toEqual([{ slug: GARDEN.key, own: null }]);

  await expect(press(page, LINK_COPY.unlink.open, own)).toBeVisible();
  await expect(() => buttonsWhole(page)).toPass({ timeout: 5_000 });
  await pressByKeys(page, LINK_COPY.unlink.open, own);
  await expect(unlinkDialog(page)).toBeVisible();
  await lookedAt(page, "the take-back dialog");
  await tabTo(page, inDialog(unlinkDialog(page), LINK_COPY.unlink.open));
  await answerable(inDialog(unlinkDialog(page), LINK_COPY.unlink.open));
  await page.keyboard.press("Enter");
  await expect(unlinkDialog(page)).toHaveCount(0);
  expect(await whereAre(listings)).toEqual([{ slug: null, own: id }]);
  await context.close();

  // A role that may not link reads the same list, with no button on any row.
  const reader = await world(info, "BuyerAgent");
  await madeProject(reader, own, [`ZZ-${reader.stamp}-1`]);
  const read = await signedIn(browser, info, reader, "BuyerAgent");
  await openPart(read.page);
  await expect(projectRow(read.page, own)).toBeVisible();
  await expect(
    part(read.page).getByRole("button", {
      name: new RegExp(`^(${LINK_COPY.link.open}|${LINK_COPY.unlink.open}) `),
    }),
    "a link button for a role without the right",
  ).toHaveCount(0);
  await lookedAt(read.page, "the list without the right");
  await read.context.close();
});

// ---- pictures of E16, only with VNRE_ANH=1 --------------------------------------------------------------------------

const PICTURES = ["danh-sach", "hop-noi", "da-noi", "hoi-go", "phan-trong", "o-du-an"] as const;

test("anh · the pictures", async ({ browser }, info) => {
  test.skip(process.env["VNRE_ANH"] !== "1", "pictures only with VNRE_ANH=1");
  test.skip(!["360", "1440"].includes(info.project.name), "pictures at 360 and 1440");
  test.setTimeout(240_000);
  const PICTURE_DIR = "_acceptance/danh-muc-du-an-vnre/evidence";
  const pictureOf = (name: (typeof PICTURES)[number], width: string, tail: "sang" | "toi") =>
    join(PICTURE_DIR, `${name}-${width}-${tail}.png`);
  mkdirSync(PICTURE_DIR, { recursive: true });
  const width = info.project.name;
  const taken: string[] = [];
  const picture = async (page: Page, name: (typeof PICTURES)[number]) => {
    for (const [scheme, tail] of [
      ["light", "sang"],
      ["dark", "toi"],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await dungYen(page);
      const path = pictureOf(name, width, tail);
      await chupAnh(page, { path });
      taken.push(path);
    }
    await page.emulateMedia({ colorScheme: "light" });
  };
  await loadOnce();

  const none = await world(info);
  const empty = await signedIn(browser, info, none, "ListAgent");
  await openPart(empty.page);
  await expect(part(empty.page)).toContainText(LINK_COPY.empty);
  await picture(empty.page, "phan-trong");
  await empty.context.close();

  const w = await world(info);
  const code = (n: number) => `ZZ-${w.stamp}-${n}`;
  const own = "[MAU] Khu Đất Cũ Ven Sông Phía Đông Giai Đoạn Hai";
  await madeProject(w, own, [code(1), code(2), code(3)]);
  await madeProject(w, "[MAU] Vuon Sen", [code(4)]);
  await madeProject(w, "[MAU] Khu Hoa Nắng", [code(5), code(6)]);
  await madeProject(w, "[MAU] Khu Bến Cũ", [code(7)]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openPart(page);
  await expect(projectRow(page, own)).toBeVisible();
  await picture(page, "danh-sach");

  // Two catalog projects of one name, told apart by their words, in the field the dialog uses.
  await press(page, LINK_COPY.link.open, own).click();
  await picture(page, "hop-noi");
  await typeProject(page, linkDialog(page).getByRole("combobox"), "hồ đoi");
  await expect(options(page).filter({ hasText: SECOND.name })).toHaveCount(2);
  await picture(page, "o-du-an");
  await options(page).filter({ hasText: "[MAU] Chủ Hai" }).click();
  await inDialog(linkDialog(page), LAYER_COPY.save).click();
  await expect(linkDialog(page)).toHaveCount(0);
  await expect(press(page, LINK_COPY.unlink.open, own)).toBeVisible();
  await expect(projectRow(page, own)).toContainText(`${SECOND.name} · [MAU] Chủ Hai`);
  await linkWhole(page, own);
  // Two more pairs of one name: a long name with short telling words, and a short name with long ones.
  const [flowers, wharf] = ["[MAU] Khu Hoa Nắng", "[MAU] Khu Bến Cũ"];
  const builders = TWINS.short[1]!;
  for (const [mine, typed, told] of [
    [flowers, "ven song phia nam", "[MAU] Chủ Bốn"],
    [wharf, builders.name, builders.two[1]!.tell],
  ] as const) {
    await press(page, LINK_COPY.link.open, mine).click();
    await typeProject(page, linkDialog(page).getByRole("combobox"), typed);
    await options(page).filter({ hasText: told }).click();
    await inDialog(linkDialog(page), LAYER_COPY.save).click();
    await expect(linkDialog(page)).toHaveCount(0);
    await expect(press(page, LINK_COPY.unlink.open, mine)).toBeVisible();
    await expect(projectRow(page, mine)).toContainText(told);
  }
  for (const mine of [own, flowers, wharf]) await linkWhole(page, mine);
  await picture(page, "da-noi");
  await press(page, LINK_COPY.unlink.open, own).click();
  await expect(unlinkDialog(page)).toBeVisible();
  await picture(page, "hoi-go");
  await context.close();

  const want = PICTURES.flatMap((n) => [pictureOf(n, width, "sang"), pictureOf(n, width, "toi")]);
  expect([...taken].sort(), "a picture is missing").toEqual([...want].sort());
  expect(
    want.filter((path) => !existsSync(path)),
    "a picture is missing",
  ).toEqual([]);
});

// The screen proof's pairs (chung-minh-man.md, «Ảnh cạnh màn mẫu»): the part and the reference screen of one company.
test("anh · beside the reference screen", async ({ browser }, info) => {
  test.skip(process.env["VNRE_ANH"] !== "1", "pictures only with VNRE_ANH=1");
  test.skip(!["360", "414", "1024", "1440"].includes(info.project.name), "measured at four widths");
  test.setTimeout(150_000);
  const folder = "_acceptance/danh-muc-du-an-vnre/evidence";
  mkdirSync(folder, { recursive: true });
  await loadOnce();
  const w = await world(info);
  const own = "[MAU] Khu Hoa Nắng";
  await madeProject(w, own, [`ZZ-${w.stamp}-1`, `ZZ-${w.stamp}-2`]);
  await madeProject(w, "[MAU] Vuon Sen", [`ZZ-${w.stamp}-3`]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const picture = async (screen: string) => {
    await dungYen(page);
    const path = join(folder, `${screen}-${info.project.name}.png`);
    await chupAnh(page, { path });
    expect(existsSync(path), "a picture is missing").toBe(true);
  };
  await openPart(page);
  await expect(projectRow(page, own)).toBeVisible();
  await picture("company-layer");
  await openInventory(page);
  await picture("inventory");
  await context.close();
});
