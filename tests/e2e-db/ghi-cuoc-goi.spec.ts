// Row 14a (ghi-cuoc-goi, _acceptance/ghi-cuoc-goi/evals.yaml E9U and the browser half of E7), signed in, on the lane's
// Postgres: the list agent keeping a unit on offer turns its record to the call mode, saves «Giữ giá» with a note — one
// call row, the listing confirmed and one version on, the record back to reading with the call in «Lịch sử» — then saves
// «Không nghe máy»: a second call row and the listing untouched. At 1024 and 1440 it also saves «Hạ giá» with two
// missing details answered in one PATCH (luu-cuoc-goi-tron-luong), and sends nothing without an outcome (thieu-ket-qua).
// The history is read on its call line, not on the whole panel (S4 round 1, AC-7). Test data only: «[Tên]».
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { label } from "../../src/modules/company-config";
import { HISTORY_COPY } from "../../src/modules/listings/ui/history-copy";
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

/**
 * A company with the sample inventory kept by one list agent P, and one of P's units on offer with a price; that unit
 * lacks two details the call mode asks for (furnished, occupant type).
 */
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
  await owner.query("update listings set furnished = null, occupant_type = null where id = $1", [
    listing,
  ]);
  return { company, agent: { id, email }, listing };
}

const state = async (listing: string) => {
  const row = (
    await owner.query<{
      version: number;
      confirmed: string | null;
      price: string | null;
      furnished: string | null;
      legalStatus: string | null;
      financing: string | null;
      occupantType: string | null;
    }>(
      `select version, last_confirmed_at::text as confirmed, list_price::text as price, furnished,
              legal_status as "legalStatus", financing, occupant_type as "occupantType"
         from listings where id = $1`,
      [listing],
    )
  ).rows[0]!;
  const events = (
    await owner.query<{ kind: string }>(
      "select kind from listing_events where listing_id = $1 order by seq",
      [listing],
    )
  ).rows.map((e) => e.kind);
  const calls = (
    await owner.query<{ outcome: string; note: string | null }>(
      "select outcome, note from owner_calls where listing_id = $1 order by called_at, id",
      [listing],
    )
  ).rows;
  return { ...row, calls, events };
};

/** The call lines of «Lịch sử», newest first (history.tsx keys them «c-…»). */
const callLines = (page: Page) =>
  page.locator('[data-slot="record-panel"] [data-history-item^="c-"]');
const callLine = (outcome: Parameters<typeof label>[0]) => HISTORY_COPY.call(label(outcome));

/** PATCH requests to the listing door while `act` runs. */
async function patches(page: Page, act: () => Promise<void>): Promise<string[]> {
  const seen: string[] = [];
  const on = (r: { method(): string; url(): string }) => {
    if (r.method() === "PATCH" && r.url().includes("/api/v1/listings/")) seen.push(r.url());
  };
  page.on("request", on);
  try {
    await act();
  } finally {
    page.off("request", on);
  }
  return seen;
}

async function enterCall(page: Page, listing: string): Promise<void> {
  // Below 1200 px the App Shell's second column is folded first: open at 1024 it leaves a work area under 800.
  if ((page.viewportSize()?.width ?? 1440) < 1200)
    await page
      .context()
      .addCookies([{ name: "app_shell_cot2", value: "0", url: new URL(page.url()).origin }]);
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
    ({ viewport }) => ![1024, 1440].includes(viewport?.width ?? 0),
    "the call mode opens from a work area of 800: 1024 with the second column folded, and 1440",
  );

  test("luu-giu-gia-roi-khong-nghe-may", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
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
    // Back to reading: «Lịch sử» has one call line, «Gọi chủ nhà · Giữ giá» with its note on that same line.
    await expect(callLines(page)).toHaveCount(1);
    await expect(callLines(page).first()).toContainText(callLine("OwnerCallPriceKept"));
    await expect(callLines(page).first()).toContainText(NOTE);

    await enterCall(page, w.listing);
    await page.keyboard.press("k");
    await page.keyboard.press("Control+Enter");
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const after = await state(w.listing);
    expect(after.calls.map((c) => c.outcome)).toEqual(["PriceKept", "NoAnswer"]);
    expect(after.version, "Không nghe máy đổi phiên bản").toBe(kept.version);
    expect(after.confirmed).toBe(kept.confirmed);
    // Newest first: «Không nghe máy» above «Giữ giá», each with only its own note.
    await expect(callLines(page)).toHaveCount(2);
    await expect(callLines(page).nth(0)).toContainText(callLine("OwnerCallNoAnswer"));
    await expect(callLines(page).nth(0)).not.toContainText(NOTE);
    await expect(callLines(page).nth(1)).toContainText(callLine("OwnerCallPriceKept"));
    await expect(callLines(page).nth(1)).toContainText(NOTE);
  });

  test("luu-cuoc-goi-tron-luong", async ({ page }, info) => {
    const w = await world(info);
    const before = await state(w.listing);
    expect(before.furnished).toBeNull();
    expect(before.occupantType).toBeNull();
    const lower = Math.floor((Number(before.price) * 0.95) / 1_000_000) * 1_000_000;
    await signInWithCode(page, w.agent.email);

    await enterCall(page, w.listing);
    await page.keyboard.press("h");
    await page
      .locator('[data-call-field="price"]')
      .fill(new Intl.NumberFormat("vi-VN").format(lower));
    // Two missing details, answered by Tab to the group and its number.
    await page.getByRole("tab", { name: /Còn thiếu/ }).click();
    const groups = page.locator("[data-call-detail]");
    expect(await groups.count()).toBeGreaterThanOrEqual(2);
    const answered: string[] = [];
    for (const i of [0, 1]) {
      answered.push((await groups.nth(i).getAttribute("data-call-detail"))!);
      await groups.nth(i).focus();
      await page.keyboard.press("1");
      await expect(groups.nth(i).locator('[aria-pressed="true"]')).toHaveCount(1);
    }
    await page.locator('[data-call-field="note"]').fill(NOTE);
    const sent = await patches(page, async () => {
      await page.keyboard.press("Control+Enter");
      await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    });
    expect(sent, "luu-cuoc-goi-tron-luong: không đúng một PATCH").toHaveLength(1);

    const after = await state(w.listing);
    expect(after.calls).toEqual([{ outcome: "PriceLowered", note: NOTE }]);
    expect(Number(after.price)).toBe(lower);
    expect(after.version).toBe(before.version + 1);
    expect(after.confirmed).not.toBeNull();
    for (const detail of answered) {
      expect(before[detail as keyof typeof before], `${detail} đã có trước`).toBeNull();
      expect(after[detail as keyof typeof after], `${detail} không được ghi`).not.toBeNull();
    }
    expect(after.events.slice(before.events.length)).toContain("PriceChanged");
    await expect(callLines(page)).toHaveCount(1);
    await expect(callLines(page).first()).toContainText(callLine("OwnerCallPriceLowered"));
    await expect(callLines(page).first()).toContainText(NOTE);
  });

  // S4 round 1 (AC-3): the call mode's «Lịch sử» tab holds the very lines of «Lịch sử» in Xem, in the same order.
  test("tab-lich-su-cung-nguon", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    const w = await world(info);
    await signInWithCode(page, w.agent.email);
    await enterCall(page, w.listing);
    await page.keyboard.press("g");
    await page.locator('[data-call-field="note"]').fill(NOTE);
    await page.keyboard.press("Control+Enter");
    await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
    const lines = (scope: string) =>
      page.locator(`[data-slot="record-panel"] ${scope} [data-history-item]`);
    const read = (scope: string) =>
      lines(scope).evaluateAll((els) =>
        els.map((e) => `${e.getAttribute("data-history-item")} ${e.textContent}`),
      );
    await expect(callLines(page)).toHaveCount(1);
    const inView = await read("");
    expect(inView.length, "tab-lich-su-cung-nguon: Xem chỉ có một dòng").toBeGreaterThan(1);
    await page.locator('[data-slot="record-call-open"]').click();
    await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
    await page.getByRole("tab", { name: "Lịch sử" }).click();
    await expect(lines('[role="tabpanel"]')).toHaveCount(inView.length);
    expect(await read('[role="tabpanel"]'), "tab-lich-su-cung-nguon: khác Lịch sử ở Xem").toEqual(
      inView,
    );
  });

  test("thieu-ket-qua", async ({ page }, info) => {
    const w = await world(info);
    const before = await state(w.listing);
    await signInWithCode(page, w.agent.email);
    await enterCall(page, w.listing);
    const sent = await patches(page, async () => {
      await page.keyboard.press("Control+Enter");
      await expect(page.locator('[data-slot="call-problem"]').first()).toContainText(
        "Chọn kết quả cuộc gọi",
      );
    });
    expect(sent, "thieu-ket-qua: có yêu cầu ghi").toHaveLength(0);
    await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
    expect(await state(w.listing)).toEqual(before);
  });
});
