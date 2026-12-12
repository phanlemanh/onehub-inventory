// Row 14a (ghi-cuoc-goi, _acceptance/ghi-cuoc-goi/evals.yaml E9U and the browser half of E7), signed in, on the lane's
// Postgres: the list agent keeping a unit on offer turns its record to the call mode, saves «Giữ giá» with a note — one
// call row, the listing confirmed and one version on, the record back to reading with the call in «Lịch sử» — then saves
// «Không nghe máy»: a second call row and the listing untouched. Test data only: «[Tên]».
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { seedSampleInventory } from "../db/can-mau";
import { signInWithCode } from "./dang-nhap-vai";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const NOTE = "[Tên] hẹn xem nhà chiều thứ bảy";

interface World {
  company: string;
  agent: { id: string; email: string };
  listing: string;
}

/** A company with the sample inventory kept by one list agent P, and one of P's units on offer with a price. */
async function world(info: TestInfo): Promise<World> {
  const stamp = `${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU gọi ${stamp}]`,
    ])
  ).rows[0]!.id;
  const email = `gcg-p-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên] P') returning id",
      [email],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] P', '{ListAgent}')",
    [company, id],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] P" });
  const listing = (
    await owner.query<{ id: string }>(
      `select id from listings
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active' and list_price is not null
        order by id limit 1`,
      [company, id],
    )
  ).rows[0]!.id;
  return { company, agent: { id, email }, listing };
}

const state = async (listing: string) => {
  const row = (
    await owner.query<{ version: number; confirmed: string | null }>(
      "select version, last_confirmed_at::text as confirmed from listings where id = $1",
      [listing],
    )
  ).rows[0]!;
  const calls = (
    await owner.query<{ outcome: string; note: string | null }>(
      "select outcome, note from owner_calls where listing_id = $1 order by called_at, id",
      [listing],
    )
  ).rows;
  return { ...row, calls };
};

async function enterCall(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute(
    "data-record-id",
    listing,
  );
  await page.locator('[data-slot="record-call-open"]').click();
  await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
  await expect(page.locator('[data-slot="call-result"]')).toBeFocused();
}

test.describe("call mode, signed in (row 14a)", () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) !== 1440,
    "the call mode opens from a work area of 800: 1440",
  );

  test("luu-giu-gia-roi-khong-nghe-may", async ({ page }, info) => {
    const w = await world(info);
    const before = await state(w.listing);
    await signInWithCode(page, w.agent.email);

    await enterCall(page, w.listing);
    await page.keyboard.press("g");
    await page.locator('[data-call-field="note"]').fill(NOTE);
    await page.locator('[data-slot="call-save"]').click();
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const kept = await state(w.listing);
    expect(kept.calls).toEqual([{ outcome: "PriceKept", note: NOTE }]);
    expect(kept.version).toBe(before.version + 1);
    expect(kept.confirmed).not.toBeNull();
    // Back to reading: «Lịch sử» has the call, with its note.
    await expect(page.locator('[data-slot="record-panel"]')).toContainText("Gọi chủ nhà");
    await expect(page.locator('[data-slot="record-panel"]')).toContainText(NOTE);

    await enterCall(page, w.listing);
    await page.keyboard.press("k");
    await page.keyboard.press("Control+Enter");
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const after = await state(w.listing);
    expect(after.calls.map((c) => c.outcome)).toEqual(["PriceKept", "NoAnswer"]);
    expect(after.version, "Không nghe máy đổi phiên bản").toBe(kept.version);
    expect(after.confirmed).toBe(kept.confirmed);
  });
});
