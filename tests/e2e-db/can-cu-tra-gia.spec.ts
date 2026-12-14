// Row 14b (can-cu-tra-gia, _acceptance/can-cu-tra-gia/evals.yaml E6U, E9b and the browser half of E5), signed in, on
// the lane's Postgres at 1440: the list agent keeping a unit on offer types «2,6 tỷ» in «Giá đáy mới», saves «Giữ giá»
// — one floor row with the call — and on the next call reads it back in «Giá đáy chủ nói» with its day. Once the number
// is on the tab (the positive control), the browser's four stores (khong-luu-tren-may), the record in Xem and its
// «Lịch sử» (khong-o-xem) hold it neither raw nor formatted. A buyer agent asking the floor door straight gets 403 and no number. Test data only: «[Tên]».
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { formatDate, formatMoney } from "../../src/lib/format";
import { vnDay } from "../../src/modules/listings/today-queue";
import { DB_URL } from "../../playwright.db.config";
import { seedSampleInventory } from "../db/can-mau";
import { signInWithCode } from "./dang-nhap-vai";
import { MARK, markStores, spills, stored, STORES } from "../can-cu-tra-gia-kho";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const FLOOR = 2_600_000_000;

interface World {
  agent: string;
  buyer: string;
  listing: string;
}

/** A company with the sample inventory kept by one list agent, and a buyer agent of the same company. */
async function world(info: TestInfo): Promise<World> {
  const stamp = `${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU so giá ${stamp}]`,
    ])
  ).rows[0]!.id;
  const member = async (who: string, role: string) => {
    // identity.users keeps e-mail addresses in lower case (002_dang_nhap_ma_email.sql).
    const email = `ccg-${who}-${stamp}@example.test`.toLowerCase();
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, `[Tên] ${who}`],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, `[Tên] ${who}`, `{${role}}`],
    );
    return { id, email };
  };
  const agent = await member("P", "ListAgent");
  const buyer = await member("K", "BuyerAgent");
  await seedSampleInventory(owner, company, { id: agent.id, name: "[Tên] P" });
  const listing = (
    await owner.query<{ id: string }>(
      `select id from listings
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active' and list_price is not null
        order by id limit 1`,
      [company, agent.id],
    )
  ).rows[0]!.id;
  return { agent: agent.email, buyer: buyer.email, listing };
}

async function enterCall(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute(
    "data-record-id",
    listing,
  );
  await page.locator('[data-slot="record-call-open"]').click();
  await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
}

/** The keeper's floor on the listing, recorded with a call, as the save of «Giữ giá» leaves it. */
async function recordFloor(listing: string): Promise<void> {
  const call = (
    await owner.query<{ id: string; company: string; agent: string }>(
      `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
       select company_id, id, 'PriceKept', list_agent_user_id, '{ListAgent}' from listings where id = $1
       returning id, company_id as company, caller_user_id as agent`,
      [listing],
    )
  ).rows[0]!;
  await owner.query(
    `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
     values ($1, $2, $3, $4, current_date, $5)`,
    [call.company, listing, call.id, FLOOR, call.agent],
  );
}

const FORMS = [String(FLOOR), formatMoney(FLOOR)];

test.describe("the floor saved with the call, signed in (row 14b)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) !== 1440, "1440");

  test("ghi-roi-doc-lai-gia-day", async ({ page }, info) => {
    const w = await world(info);
    await signInWithCode(page, w.agent);

    await enterCall(page, w.listing);
    await page.getByRole("tab", { name: "So giá" }).click();
    await page.locator("#call-floor-new").fill("2,6 tỷ");
    await page.locator('[data-call-choice="keep"]').click();
    await page.locator('[data-slot="call-save"]').click();
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const rows = (
      await owner.query<{ net: string; day: string; called: Date }>(
        `select f.net_amount::text as net, to_char(f.stated_on, 'YYYY-MM-DD') as day, c.called_at as called
           from owner_floor_prices f join owner_calls c on c.id = f.owner_call_id
          where f.listing_id = $1`,
        [w.listing],
      )
    ).rows;
    expect(rows).toEqual([
      { net: String(FLOOR), day: vnDay(rows[0]!.called), called: rows[0]!.called },
    ]);

    // Read back on the next call: the number on the tab is the positive control of khong-o-xem.
    await enterCall(page, w.listing);
    await page.getByRole("tab", { name: "So giá" }).click();
    const floorFact = page.locator('[data-slot="summary-floor"]');
    await expect(floorFact).toContainText(formatMoney(FLOOR));
    await expect(floorFact).toContainText(formatDate(rows[0]!.day));

    // khong-luu-tren-may: a floor read from the server reaches none of the four stores. The reading is first shown to
    // see each store, by a mark of its own put in and taken out again.
    await markStores(page, true);
    const marked = await stored(page);
    for (const store of STORES)
      expect(marked, `khong-luu-tren-may: đọc thiếu kho ${store}`).toContain(`${MARK}-${store}`);
    await markStores(page, false);
    const kept = await stored(page);
    for (const form of FORMS)
      expect(kept, "khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt").not.toContain(form);

    // khong-o-xem: the call's «Lịch sử» tab, then the record in Xem, hold the floor in no form.
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    const historyPanel = page.getByRole("tabpanel", { name: "Lịch sử" });
    for (const form of FORMS)
      expect(
        await historyPanel.innerText(),
        "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem",
      ).not.toContain(form);
    await page.locator('[data-slot="call-foot"]').getByRole("button", { name: "Thôi" }).click();
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const xem = await page.locator('[data-slot="record-panel"]').innerText();
    for (const form of FORMS)
      expect(xem, "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem").not.toContain(form);
  });

  test("dau-khach-khong-doc-gia-day", async ({ page }, info) => {
    const w = await world(info);
    await recordFloor(w.listing);
    await signInWithCode(page, w.buyer);
    const res = await page.request.get(`/api/v1/listings/${w.listing}/floor-prices`);
    expect(res.status()).toBe(403);
    const body = await res.text();
    for (const form of FORMS) expect(body).not.toContain(form);
  });

  // Round 4 of 14b: at 1024 with the second column folded the call panel is 367 px wide, and with a floor on the
  // listing the summary's badges («căn này thấp hơn …») spilled past their cells and the panel. Only a saved floor
  // shows the floor cell's badge, so this case needs the lane's Postgres; the sample-company spec cannot reach it.
  test("khong-tran-o-1024", async ({ page }, info) => {
    const w = await world(info);
    await recordFloor(w.listing);
    await signInWithCode(page, w.agent);
    await page.setViewportSize({ width: 1024, height: 768 });
    await page
      .context()
      .addCookies([{ name: "app_shell_cot2", value: "0", url: "http://127.0.0.1" }]);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await enterCall(page, w.listing);
      await page.getByRole("tab", { name: "So giá" }).click();
      await expect(page.locator('[data-slot="summary-floor"]')).toContainText(formatMoney(FLOOR));
      await page.locator("#call-floor-new").fill("2,6 tỷ");
      expect(await spills(page), `khong-tran-o: ${scheme} · So giá · 1024`).toEqual([]);
    }
  });
});
