// Row 15 (_acceptance/anh-va-san-sang-ban), eval E10 (AC-8), signed in, on the lane's Postgres: the list agent's record of
// a listing Chưa đủ để rao lacking only its legal status offers «Sẵn sàng bán»; pressed, it names exactly «Pháp lý» under
// the button and the database still says Incomplete; pressing «Pháp lý» opens the edit on that field; once filled, a
// second press sends exactly one PATCH, the database says Active, the button is gone and the grid's status cell says
// Đang bán. Turning to another unit while the list shows drops it; a buyer agent sees no button.
// Break: a list kept by the record rather than by the unit shows under the next unit — «missing list of previous unit
// shown» (the check reads whose list it is, data-listing, against the record's listing).
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { label } from "../../src/modules/company-config";
import { openRecord, record, sampleCompany, signIn } from "./phien-can-mau";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const READY = label("ReadyToList");
const button = (page: Page) => record(page).locator('[data-slot="record-ready"]');
const missingList = (page: Page) => record(page).locator('[data-slot="record-ready-missing"]');

/** The pinned message when the list under the record is another listing's. */
function stale(shown: { list: string | null; record: string }) {
  return shown.list !== null && shown.list !== shown.record
    ? ["missing list of previous unit shown"]
    : [];
}
async function shownOn(page: Page, recordId: string) {
  const list = missingList(page);
  return {
    list: (await list.count()) > 0 ? await list.first().getAttribute("data-listing") : null,
    record: recordId,
  };
}

const statusOf = async (id: string) =>
  (
    await owner.query<{ s: string }>("select standard_status as s from listings where id = $1", [
      id,
    ])
  ).rows[0]!.s;

/** The kept listing made Chưa đủ để rao with every readiness part but its legal status. */
async function lackingLegal(id: string) {
  await owner.query(
    `update listings set standard_status = 'Incomplete', list_price = 4650000000, fee_inclusion = 'Included',
            occupant_type = 'Vacant', legal_status = null where id = $1`,
    [id],
  );
}

test("san-sang-ban: lacking Pháp lý it writes nothing and names it; filled, one press lists it", async ({
  page,
}, info) => {
  const w = await sampleCompany(owner, info, "ssb");
  await lackingLegal(w.listing);
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await expect(button(page)).toHaveText(READY);
  await button(page).click();
  await expect(missingList(page)).toBeVisible();
  const parts = await missingList(page).locator('[data-slot="missing-part"]').allInnerTexts();
  expect(parts, "san-sang-ban: Còn thiếu").toEqual([label("LegalStatus")]);
  expect(await statusOf(w.listing), "san-sang-ban: thiếu mà đã đổi trạng thái").toBe("Incomplete");

  await missingList(page).locator('[data-slot="missing-part"]').first().click();
  const dialog = page.locator('[data-slot="listing-details-edit"]');
  const legal = dialog.locator('input[data-detail="legalStatus"]');
  await expect(legal, "san-sang-ban: tiêu điểm không vào ô Pháp lý").toBeFocused();
  await legal.fill("Sổ hồng [MAU]");
  await dialog.getByRole("button", { name: "Lưu" }).click();
  await expect(dialog).toBeHidden();

  const patches: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes(`/api/v1/listings/${w.listing}`))
      patches.push(r.postData() ?? "");
  });
  await button(page).click();
  await expect.poll(() => statusOf(w.listing)).toBe("Active");
  await expect(button(page), "san-sang-ban: nút còn sau khi đã Đang bán").toHaveCount(0);
  expect(patches, "san-sang-ban: số lệnh ghi").toHaveLength(1);
  expect(JSON.parse(patches[0]!).change).toEqual({
    field: "standardStatus",
    standardStatus: "Active",
  });
  if (!["360", "414"].includes(info.project.name)) {
    await page.keyboard.press("Escape");
    const cell = page.locator(`[id$="${w.listing}-Listing_standardStatus"]`).first();
    await expect(cell, "san-sang-ban: ô Trạng thái trên lưới").toContainText(label("StatusActive"));
  }
});

test("san-sang-ban: turning to another unit drops the list", async ({ page }, info) => {
  const w = await sampleCompany(owner, info, "ssb-doi");
  await lackingLegal(w.listing);
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await button(page).click();
  await expect(missingList(page)).toBeVisible();
  await openRecord(page, w.other);
  expect(stale(await shownOn(page, w.other))).toEqual([]);
  await expect(missingList(page)).toHaveCount(0);
});

test("san-sang-ban: a buyer agent sees no button", async ({ page }, info) => {
  const w = await sampleCompany(owner, info, "ssb-k");
  await lackingLegal(w.listing);
  await signIn(page, w.buyer, w.mau);
  await openRecord(page, w.listing);
  await expect(record(page).locator('[data-slot="listing-record"]').first()).toBeVisible();
  await expect(button(page)).toHaveCount(0);
});

test("san-sang-ban break: a list kept by the record shows under the next unit", () => {
  expect(stale({ list: "listing-a", record: "listing-b" })).toContain(
    "missing list of previous unit shown",
  );
});
