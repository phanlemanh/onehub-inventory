// Row DT-11 (danh-muc-du-an-vnre), eval E7 and the pictures of E16, on this lane's Postgres, signed in for real. The projects come from one load
// of a fake VNRE that is closed before anybody types, so whatever the field shows comes from our own catalog. Each red
// side is one pinned sentence. Values are read after a reload, from the screen and from the row.
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

import { loadVnre, readAll, vnreAddress } from "../../db/scripts/nap-du-an-vnre";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";

import { dungYen } from "../e2e/dung-yen";
import { isPhone } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import { fakeVnre, type FakeProject } from "../fixtures/vnre/server";
import { draftPanel, isAdd, openDraft, saveButton, startByHand } from "./them-can-ban-nhap";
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

test.afterAll(closeOwner);

const PROJECT_FIELD = "Listing.subdivisionName";
const IN_CATALOG = label("InCatalog");
const UNIT = label("Unit").toLocaleLowerCase("vi");

/** One list for every width: two runs side by side load the same projects. */
const TWIN = { subdivisionName: "[MAU] Hồ Đôi", city: "[MAU] Phường Hồ" };
const LIST: FakeProject[] = [
  { projectId: 9501, subdivisionName: "[MAU] Vườn Sen", city: "[MAU] Phường Sen" },
  { projectId: 9502, ...TWIN, builderName: "[MAU] Chủ Một" },
  { projectId: 9503, ...TWIN, builderName: "[MAU] Chủ Hai" },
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

async function world(info: TestInfo): Promise<World> {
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
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
    [company!.id, user!.id],
  );
  const idOf = () => {
    throw new Error("this company has no sample listing");
  };
  return {
    companyId: company!.id,
    name,
    people: { ListAgent: { userId: user!.id, email, name: "[Tên]" } },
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
  await startByHand(page, `ZZ-${w.stamp}-1`);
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
  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
  await region(page)
    .getByRole("checkbox", { name: LAYER_COPY.pickLabel(code, UNIT), exact: true })
    .click();
  await page
    .locator('[data-slot="assign-strip"]')
    .getByRole("button", { name: LAYER_COPY.assign, exact: true })
    .click();
  const dialog = page.locator('[data-slot="assign-dialog"]');
  await chooseSecond(page, dialog.getByRole("combobox"));
  await dialog.getByRole("button", { name: LAYER_COPY.save, exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await isIn(page, waiting, SECOND);
  await context.close();
});

test("anh · the pictures", async ({ browser }, info) => {
  test.skip(process.env["VNRE_ANH"] !== "1", "pictures only with VNRE_ANH=1");
  test.skip(!["360", "1440"].includes(info.project.name), "pictures at 360 and 1440");
  test.setTimeout(150_000);
  const folder = "_acceptance/danh-muc-du-an-vnre/evidence";
  mkdirSync(folder, { recursive: true });
  await loadOnce();
  const w = await world(info);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  await openDraft(page);
  await startByHand(page, `ZZ-${w.stamp}-1`);
  const field = draftPanel(page).locator(`[data-field="${PROJECT_FIELD}"]`).getByRole("combobox");
  await typeProject(page, field, "hồ đoi");
  const twins = options(page).filter({ hasText: SECOND.name });
  await expect(twins).toHaveCount(2);
  for (const [scheme, tail] of [
    ["light", "sang"],
    ["dark", "toi"],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await dungYen(page);
    // The list closes when the field loses the focus: a picture without its two rows shows nothing.
    await expect(twins, "the picture has no list").toHaveCount(2);
    const path = join(folder, `o-du-an-${info.project.name}-${tail}.png`);
    await chupAnh(page, { path });
    expect(existsSync(path), "a picture is missing").toBe(true);
  }
  await context.close();
});
