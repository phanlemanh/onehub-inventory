// Row 15 `anh-va-san-sang-ban`, E10 and Review Focus 5, signed in, on the lane's Postgres: the ready-to-list label at the
// end of part 4 and the move-to-Active button beside it (Hỏi-9, figure 7 B). Not ready: the label names what is missing,
// no button; filled through «Sửa»: «Sẵn sàng bán» and «Đưa lên Đang bán», which moves the listing on sale; changed in
// another session meanwhile: the toast «Chưa lên Đang bán được · Còn thiếu: …» and nothing moves; a held listing moves
// too; the door refuses a direct move of a listing that is not ready; people without activateListing on the unit see
// the label only; a listing on sale shows neither. Review Focus 5: the keeper is changed while the record is open, the
// next write is refused with the frame's own sentence.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { readyToList } from "../../src/modules/listings";
import { themKieu } from "../e2e/sua-trang";

import {
  addPhoto,
  openRecord,
  panel,
  photoMenu,
  photoWorld,
  signIn,
  thongBaoTat,
  toast,
  UNIT_1101,
  UNIT_1202,
  UNIT_1604,
} from "./anh-can-the-gioi";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const BOTH = ["360", "1440"];
const DATA = sampleInventoryData();
/** A listing not ready yet, for the door's own refusal: unit 1202, untouched in that test's own company. */
const NOT_READY = DATA.current.find((l) => l.id === UNIT_1202)!;
/** A held listing. */
const HELD = DATA.current.find((l) => l.standardStatus === "Hold")!;

const line = (page: Page) => panel(page).locator('[data-slot="record-ready-line"]');
const label = (page: Page) => line(page).locator('[data-slot="record-ready-label"]');
const button = (page: Page) => panel(page).locator('[data-slot="record-ready"]');
const status = async (id: string) =>
  (
    await owner.query<{ standard_status: string }>(
      "select standard_status from listings where id = $1",
      [id],
    )
  ).rows[0]!.standard_status;

/** The server moves a listing to Active only when it was ready: says what is wrong, or nothing. */
function movedWrong(before: { ready: boolean }, after: string): string | null {
  return !before.ready && after === "Active" ? "server moved an unready listing to Active" : null;
}

test("E10 chưa sẵn sàng → sửa → sẵn sàng → Đang bán: the label, the button, and the listing on sale", async ({
  page,
}, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "e10");
  const listing = w.idOf(UNIT_1202);
  await signIn(page, w, "teamLead");
  await openRecord(page, listing);
  // The dev server's badge sits over «Lưu» at the bottom right (next.config.ts).
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await expect(label(page)).toContainText("Chưa sẵn sàng bán");
  await expect(line(page).locator('[data-slot="record-ready-missing"]')).toHaveText(
    "thiếu pháp lý, hiện trạng",
  );
  await expect(button(page)).toHaveCount(0);
  // Fill the two through the record's one «Sửa».
  await page.locator('[data-slot="record-edit"]').first().click();
  await page.locator('input[data-edit-field="legalStatus"]').fill("Sổ hồng [MAU]");
  await page.locator('[data-edit-field="occupantType"]').click();
  await page.getByRole("option").first().click();
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
  await expect(label(page)).toHaveText("Sẵn sàng bán");
  await expect(button(page)).toHaveText("Đưa lên Đang bán");
  await button(page).click();
  await expect(toast(page, "Đang bán")).toBeVisible();
  await expect(panel(page).locator('[data-slot="record-status"]')).toHaveText("Đang bán");
  await expect(label(page)).toHaveCount(0);
  await expect(button(page)).toHaveCount(0);
  expect(await status(listing)).toBe("Active");
});

test("E10 dữ liệu đổi ở phiên khác: the toast names what is missing, nothing moves, the label is drawn again", async ({
  page,
}, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "e10b");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "teamLead");
  await openRecord(page, listing);
  await expect(button(page)).toBeVisible();
  await owner.query(
    "update listings set legal_status = null, version = version + 1 where id = $1",
    [listing],
  );
  await button(page).click();
  await expect(toast(page, "Chưa lên Đang bán được · Còn thiếu: Pháp lý")).toBeVisible();
  expect(await status(listing)).toBe("Incomplete");
  await expect(label(page)).toContainText("Chưa sẵn sàng bán");
  await expect(button(page)).toHaveCount(0);
});

test("E10 tạm ngừng, cửa ghi, người không có quyền, đang bán", async ({ page }, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "e10c");
  // A held listing that is ready moves to Active.
  const held = w.idOf(HELD.id);
  await owner.query(
    "update listings set legal_status = 'Sổ hồng [MAU]', occupant_type = 'Vacant', list_price = coalesce(list_price, 3000000000) where id = $1",
    [held],
  );
  await signIn(page, w, "teamLead");
  await openRecord(page, held);
  await expect(label(page)).toHaveText("Sẵn sàng bán");
  await button(page).click();
  await expect(panel(page).locator('[data-slot="record-status"]')).toHaveText("Đang bán");
  expect(await status(held)).toBe("Active");
  // The door: a direct move of a listing that is not ready is refused with what it misses, and the row stays.
  const unready = w.idOf(NOT_READY.id);
  const before = (
    await owner.query<{ version: number }>("select version from listings where id = $1", [unready])
  ).rows[0]!;
  const res = await page.request.patch(`/api/v1/listings/${unready}`, {
    data: {
      version: before.version,
      change: { field: "standardStatus", standardStatus: "Active" },
      via: "record-ready",
    },
  });
  expect(res.status()).toBe(400);
  const body = (await res.json()) as { error: string; missing: string[] };
  expect(body.error).toBe("listing-not-ready");
  expect(body.missing).toEqual((readyToList(NOT_READY) as { missing: string[] }).missing);
  expect(movedWrong(readyToList(NOT_READY), await status(unready))).toBeNull();
  // A buyer agent, and a list agent who does not keep the unit: the label, no button.
  for (const who of ["buyerAgent", "otherAgent"] as const) {
    await signIn(page, w, who);
    await openRecord(page, w.idOf(UNIT_1604));
    await expect(label(page)).toHaveText("Sẵn sàng bán");
    await expect(button(page)).toHaveCount(0);
  }
  // A listing on sale: no label, no button.
  await openRecord(page, w.idOf(UNIT_1101));
  await expect(line(page)).toBeHidden();
  await expect(label(page)).toHaveCount(0);
});

test("E10 break: an unready listing moved to Active is named", ({ browserName }, info) => {
  void browserName;
  test.skip(info.project.name !== "1440", "once");
  expect(movedWrong({ ready: false }, "Incomplete")).toBeNull();
  expect(movedWrong({ ready: true }, "Active")).toBeNull();
  expect(movedWrong({ ready: false }, "Active")).toBe("server moved an unready listing to Active");
});

test("Review Focus 5: the keeper changed while the record is open; the next write is refused with the frame's sentence", async ({
  page,
}, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "rf5");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  await addPhoto(page, listing);
  await addPhoto(page, listing);
  await openRecord(page, listing);
  await expect(button(page)).toBeVisible();
  await owner.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [listing, w.people.otherAgent.id, w.people.otherAgent.name],
  );
  await button(page).click();
  const refused = "Không đủ quyền làm việc này. Tải lại trang để thấy đúng các nút.";
  await expect(toast(page, refused)).toBeVisible();
  expect(await status(listing)).toBe("Incomplete");
  // A photo write as well: the photo stays. The first refusal's notice may cover «Xoá ảnh» at 1440: wait until it is
  // gone, so the refusal read below is the second one.
  await thongBaoTat(page);
  const notices = await page.locator("[data-sonner-toast]").count();
  expect(notices).toBe(0);
  console.log(`K-RF5 truoc-menu: thông báo ${notices}`);
  await photoMenu(page, 1, "Xoá ảnh");
  await expect(page.locator("[data-sonner-toast]").filter({ hasText: refused })).not.toHaveCount(0);
  await expect
    .poll(async () =>
      Number(
        (
          await owner.query<{ n: string }>(
            "select count(*) as n from listing_photos where listing_id = $1 and removed_at is null",
            [listing],
          )
        ).rows[0]!.n,
      ),
    )
    .toBe(2);
});
