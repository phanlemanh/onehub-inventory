// The add row of roadmap row 12b `them-can-tren-luoi` as a browser test meets it (tests/e2e-db/them-can-tren-luoi.spec.ts):
// where the row, its input and the paste preview are on the page, how a person types and pastes into them, the writes the
// page sends, and the pure checks whose break cases the spec runs on a broken input next to the real one (each returns the
// pinned sentence of _acceptance/them-can-tren-luoi/evals.yaml, or nothing). Test data only: `[Tên]`, example.test.
import { expect, type Locator, type Page, type Request } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";

import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { rows, type World } from "./them-can-san";

/** The add row's slot under the grid (DataRegion), visible ones only: the phone list never draws it. */
export const addRow = (page: Page): Locator =>
  page.locator('[data-slot="grid-add-row"]').filter({ visible: true });
/** The code input of the add row. */
export const addInput = (page: Page): Locator =>
  addRow(page).locator('[data-slot="them-can-dong-trong"] [data-slot="autocomplete-input"]');
/** What the add row says after an Enter: `da-co-tin`, `loi` or `vua-them`. */
export const addSaid = (page: Page, state: "da-co-tin" | "loi" | "vua-them"): Locator =>
  addRow(page).locator(`[data-state="${state}"]`);
/** The paste-add preview (PasteAddDialog). */
export const pasteDialog = (page: Page): Locator =>
  page.locator('[data-slot="them-can-xem-truoc-dan"]');
/** The preview's count of one kind of row. */
export const markCount = (page: Page, kind: "add" | "pending" | "blocked"): Locator =>
  pasteDialog(page).locator(`[data-state="dem-dau"] [data-mark="${kind}"]`);
/** Row 5's preview of a paste over existing cells (data-region's paste preview). */
export const cellPastePreview = (page: Page): Locator =>
  page.locator('[data-slot="paste-preview"]');
/** The toast of the last result (notifyResult). */
export const toast = (page: Page): Locator => page.locator("[data-sonner-toast]");
/** The rows of the grid's body that hold a listing. */
export const dataRows = (page: Page): Locator =>
  page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');
export const gridRow = (page: Page, id: string): Locator =>
  page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${id}"]`);

/** Opens Bảng hàng without waiting for a region (a role kept out sees a page state instead). */
export async function openInventoryAny(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await expect(
    page.locator('[data-slot="data-region"][data-hydrated], [data-slot="page-state"]').first(),
  ).toBeVisible();
  if ((await page.locator('[data-slot="data-region"]').count()) > 0) await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** Brings the add row into view (it is the table's last row, after every virtual row) and returns its input. */
export async function reachAddRow(page: Page): Promise<Locator> {
  await addRow(page).scrollIntoViewIfNeeded();
  await expect(addInput(page)).toBeVisible();
  return addInput(page);
}

/** Pastes text into the focused element the way Excel puts it on the clipboard (tab between cells, newline rows). */
export async function pasteText(page: Page, text: string): Promise<void> {
  await page.evaluate((t) => {
    const data = new DataTransfer();
    data.setData("text/plain", t);
    const target =
      document.querySelector("[data-cell-focused]") ?? document.activeElement ?? document.body;
    target.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
    );
  }, text);
}

export const tsv = (block: readonly (readonly string[])[]): string =>
  `${block.map((r) => r.join("\t")).join("\r\n")}\r\n`;

/** POST /api/v1/listings: the add row's one write. */
export const isAddWrite = (r: Request): boolean =>
  r.method() === "POST" && new URL(r.url()).pathname === "/api/v1/listings";
/** The writes of an import: opening one and sending its batches. The preview is a read and is not one of them. */
export const isImportWrite = (r: Request): boolean => {
  const path = new URL(r.url()).pathname;
  return (
    r.method() === "POST" &&
    (path === "/api/v1/imports" || /^\/api\/v1\/imports\/[^/]+\/batches$/.test(path))
  );
};
/** Any call to the import routes, the preview included. */
export const isImportCall = (r: Request): boolean =>
  new URL(r.url()).pathname.startsWith("/api/v1/imports");

/** Collects the requests the page sends from now on that pass `which`. */
export function watch(page: Page, which: (r: Request) => boolean): Request[] {
  const sent: Request[] = [];
  page.on("request", (r) => {
    if (which(r)) sent.push(r);
  });
  return sent;
}

/** A company with no listing and one person per role it asks for (E17a: «sàn chưa có tin rao»). */
export async function emptyWorld(tag: string, roles: readonly Role[]): Promise<World> {
  const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
  const stamp = `${tag}-${Date.now().toString(36)}`;
  const name = `[Sàn trống ${stamp}]`;
  const companyId = (
    await rows<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  const people: World["people"] = {};
  for (const role of roles) {
    const email = `them-can-tren-luoi-${stamp}-${role.toLowerCase()}-${RUN}@example.test`;
    const personName = `[Tên] ${role}`;
    const userId = (
      await rows<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, personName],
      )
    )[0]!.id;
    await rows(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, userId, personName, [role]],
    );
    people[role] = { userId, email, name: personName };
  }
  return { companyId, name, people, idOf: (s) => s, stamp };
}

/** A further person of a role in a world (E11: the list agent B the team lead picks). */
export async function addPerson(world: World, role: Role, tag: string): Promise<string> {
  const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
  const email = `them-can-tren-luoi-${world.stamp}-${tag}-${RUN}@example.test`;
  const personName = `[Tên] ${tag}`;
  const userId = (
    await rows<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, personName],
    )
  )[0]!.id;
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [world.companyId, userId, personName, [role]],
  );
  return userId;
}

export async function pendingCount(world: World): Promise<number> {
  return Number(
    (
      await rows<{ n: string }>(
        "select count(*) as n from company_pending_units where company_id = $1",
        [world.companyId],
      )
    )[0]!.n,
  );
}

export async function importCount(world: World): Promise<number> {
  return Number(
    (
      await rows<{ n: string }>("select count(*) as n from import_runs where company_id = $1", [
        world.companyId,
      ])
    )[0]!.n,
  );
}

/** A company's own code for one catalog unit (company_catalog_aliases), so the code names exactly that unit. */
export async function ownCode(world: World, unitKey: string, code: string): Promise<void> {
  await rows(
    `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
    [world.companyId, unitKey, code],
  );
}

// ---- The pure checks: each returns the pinned sentence of its eval, or nothing ----------------------------------------

/** E2: the add row is shown to exactly the roles that may add a listing. */
export function addRowRoleProblems(
  seen: Readonly<Partial<Record<Role, number>>>,
  allowed: readonly Role[],
): string[] {
  return Object.entries(seen).flatMap(([role, n]) => {
    const want = allowed.includes(role as Role) ? 1 : 0;
    return n === want
      ? []
      : [want === 0 ? `add row shown to ${role}` : `add row missing for ${role}`];
  });
}

/** E4: no suggestion of a many-tower code is chosen before the person chooses. */
export function preselectedProblems(selected: number): string[] {
  return selected === 0 ? [] : ["suggestion preselected for a many-tower code"];
}

/** E5: the add row posts a unit (upi or pending id), never a bare code. */
export function bareCodeProblems(body: unknown): string[] {
  const unit = (body as { unit?: Record<string, unknown> } | null)?.unit ?? {};
  return "code" in unit || !("upi" in unit || "pendingUnitId" in unit)
    ? ["add row posted a bare code"]
    : [];
}

/** E6: an Enter that cannot add a unit writes nothing and makes no pending unit. */
export function quietProblems(r: {
  posts: number;
  pendingBefore: number;
  pendingAfter: number;
}): string[] {
  return r.posts === 0 && r.pendingAfter === r.pendingBefore
    ? []
    : ["pending unit created from the add row"];
}

/** E8: the paste preview writes nothing before apply. */
export function writeBeforeApplyProblems(writes: number): string[] {
  return writes === 0 ? [] : ["paste wrote before apply"];
}

/** E9 «cot dan»: each pasted column landed where the grid shows it, or nowhere when it is dropped. */
export function columnProblems(
  table: readonly { header: string; field: string | null; wanted: unknown; read: unknown }[],
): string[] {
  return table.flatMap((c) =>
    c.field !== null && c.read !== c.wanted ? [`pasted column ${c.header} wrote ${c.field}`] : [],
  );
}

/** E9: no blocked row became a listing. */
export function blockedWrittenProblems(
  blockedCodes: readonly string[],
  written: readonly string[],
): string[] {
  return blockedCodes.filter((c) => written.includes(c)).map((c) => `blocked row written: ${c}`);
}

/** E10: rows past the grid's bottom are never offered as new units. */
export function overflowProblems(r: { addPreviewOpen: boolean; importCalls: number }): string[] {
  return r.addPreviewOpen || r.importCalls > 0 ? ["overflow rows offered as new units"] : [];
}

/** E11: the listings a team lead applies are kept by the list agent chosen. */
export function keeperProblems(keepers: readonly (string | null)[], chosen: string): string[] {
  return keepers.every((k) => k === chosen) ? [] : ["keeper is not the chosen ListAgent"];
}

/** E12: no add row on a phone width. */
export function phoneProblems(addRows: number): string[] {
  return addRows === 0 ? [] : ["add row on a phone width"];
}

/** E17b: the typed code stays after an add that failed. */
export function typedLostProblems(value: string, typed: string): string[] {
  return value === typed ? [] : ["typed code lost after a failed add"];
}

/** E17d: rows past the import's limit are counted, never cut silently. */
export function overLimitProblems(r: {
  pasted: number;
  previewed: number;
  overSaid: number;
}): string[] {
  return r.previewed + r.overSaid === r.pasted ? [] : ["rows over the limit dropped silently"];
}
