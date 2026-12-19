// Row BH-4 (_acceptance/bang-hang-mot-dong-cong-cu), AC-7 on this lane's Postgres: the status picked with the status
// button is the column's filter, so a saved view keeps it, opens with it, and marks itself changed when another status
// is picked. Rename and remove stay measured by goc-nhin.spec.ts (row 2c), whose steps row BH-4 moved to «Hiển thị».
// Each check throws a pinned message (evals.yaml E7) and has its red twin on a reading fed by hand. While the view is
// changed, the toolbar with its two saves is measured on one line at 1024 and 1440 (AC-1's widest case).
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { STATUS_ORDER } from "../../src/components/candidate/grid-view";
import type { ListingStandardStatus } from "../../src/generated/ontology";
import { statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { seedSampleInventory } from "../db/can-mau";
import { pickStatus, statusButton } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { regionReady } from "../e2e/phone-list";
import { signInWithCode } from "./dang-nhap-vai";

const SAVE = label("AddSavedView");
const NAME = "[MAU] Đang bán theo nút";
const STATUS_FIELD = "Listing.standardStatus";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

async function person(info: TestInfo, tag: string): Promise<{ email: string; id: string }> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Công ty ${tag}]`,
    ])
  ).rows[0]!.id;
  const email = `bh4-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] BH4"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] BH4", ["ListAgent"]],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] BH4" });
  return { email, id };
}

async function settled(page: Page): Promise<void> {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await expect(
    page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]').first(),
  ).toBeVisible();
}

const viewsList = (page: Page) => page.locator('[data-slot="views-list"]');

async function changedMarks(page: Page): Promise<number> {
  await page.locator('[data-slot="views-button"]:visible').click();
  await expect(viewsList(page)).toBeVisible();
  const n = await viewsList(page).locator('[data-slot="place-changed"]').count();
  await page.keyboard.press("Escape");
  await expect(viewsList(page)).toBeHidden();
  return n;
}

/** The statuses the status column's filter holds, read from its open list. */
async function columnHolds(page: Page): Promise<string[]> {
  await page
    .locator(`th[data-col-id="${STATUS_FIELD}"] [data-slot="column-filter"] button`)
    .filter({ visible: true })
    .first()
    .click();
  const list = page.locator('[data-slot="popover-content"]');
  // The list is read once it stands open: reading at once may find nothing drawn yet.
  await expect(list.getByRole("button").first()).toBeVisible();
  const held = await list
    .locator('[aria-pressed="true"]')
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  const words = STATUS_ORDER.map((s) => statusLabel(s));
  return held.map((h) => words.find((w) => h.startsWith(w)) ?? h);
}

/** AC-7: the stored view carries the status the button picked. */
function storedProblems(view: Record<string, unknown>, status: ListingStandardStatus): string[] {
  const filters = (view["filters"] ?? {}) as Record<string, unknown>;
  const held = filters[STATUS_FIELD];
  const has = Array.isArray(held) ? held.includes(status) : held === status;
  return has ? [] : [`saved view lost status ${status}`];
}

/** AC-7: a view reopened from a new tab lights the button and the column with its status. */
function reopenedProblems(
  lit: string | null,
  column: readonly string[],
  status: ListingStandardStatus,
): string[] {
  return lit === status && column.join("|") === statusLabel(status)
    ? []
    : [`saved view lost status ${status}`];
}

function changedProblems(marks: number): string[] {
  return marks === 1 ? [] : ["view not marked changed after status pick"];
}

/** AC-1, widest case: every visible toolbar button stands on the status button's line. */
async function wraps(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
      (e) => e.getBoundingClientRect().width > 0,
    )!;
    const buttons = [...bar.querySelectorAll<HTMLElement>("button")].filter(
      (b) => b.getBoundingClientRect().width > 0,
    );
    const at = bar.querySelector('[data-slot="status-menu"]')!.getBoundingClientRect().top;
    return buttons
      .filter((b) => Math.abs(b.getBoundingClientRect().top - at) > 2)
      .map(
        (b) =>
          `toolbar wraps: ${b.getAttribute("data-slot") ?? b.textContent} at ${Math.round(b.getBoundingClientRect().top)}, expected ${Math.round(at)}`,
      );
  });
}

test("AC-7 · saved views: the button's status is saved, reopened and marks the view changed", async ({
  page,
  context,
}, info) => {
  test.skip(info.project.name !== "1440", "measured at 1440");
  test.setTimeout(240_000);
  const me = await person(info, "bh4");
  await signInWithCode(page, me.email);
  await page.goto("/inventory");
  await settled(page);

  await pickStatus(page, statusLabel("Active"));
  await expect(page).toHaveURL(/status=Active/);
  await page.locator('[data-slot="region-toolbar"]').getByRole("button", { name: SAVE }).click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill(NAME);
  await dialog.getByLabel("Tên").press("Enter");
  await expect(dialog).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("view"));
  const viewId = new URL(page.url()).searchParams.get("view")!;
  const [stored] = (
    await owner.query<{ view: Record<string, unknown> }>(
      "select view from saved_view where user_id = $1 order by created_at",
      [me.id],
    )
  ).rows;
  expect(storedProblems(stored!.view, "Active")).toEqual([]);

  const tab = await context.newPage();
  await tab.setViewportSize({ width: 1440, height: 900 });
  await tab.goto(`/inventory?view=${encodeURIComponent(viewId)}`);
  await settled(tab);
  // The saved views load after the page settles, so the button is read until it lights (or the poll gives up), not once.
  const reopenedColumn = await columnHolds(tab);
  await expect
    .poll(async () =>
      reopenedProblems(await statusButton(tab).getAttribute("data-lit"), reopenedColumn, "Active"),
    )
    .toEqual([]);

  await pickStatus(tab, statusLabel("Closed"));
  await expect(
    tab.locator('[data-slot="save-view-changes"]').filter({ visible: true }),
  ).toBeVisible();
  expect(changedProblems(await changedMarks(tab))).toEqual([]);
  let measured = 0;
  for (const width of [1024, 1440]) {
    await tab.setViewportSize({ width, height: width === 1024 ? 768 : 900 });
    await expect.poll(() => wraps(tab)).toEqual([]);
    measured += 1;
  }
  expect(measured).toBe(2);
  await tab.close();
});

test("AC-7 · red: the saved view checks fail on a lost status and an unmarked change", () => {
  expect(storedProblems({ filters: {} }, "Active")).toEqual(["saved view lost status Active"]);
  expect(storedProblems({ filters: { [STATUS_FIELD]: ["Active"] } }, "Active")).toEqual([]);
  expect(reopenedProblems("all", [], "Active")).toEqual(["saved view lost status Active"]);
  expect(changedProblems(0)).toEqual(["view not marked changed after status pick"]);
});
