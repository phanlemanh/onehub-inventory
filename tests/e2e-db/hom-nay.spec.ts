// Row 14 (hom-nay, _acceptance/hom-nay/evals.yaml), signed in, on the lane's Postgres: Today on a phone (E7, AC-7). One
// tap on «Gọi» reveals the owner's number through row 13's real door, which writes one reveal mark, follows a tel: link
// with that number and opens the unit's result panel; the panel comes back after a reload; the tab keeps only the unit
// and the choice; a unit with no owner's number says so and its result can still be saved; offline the button is off.
// The same screen without a server is tests/hom-nay-goi.test.tsx. Test data only: «[Tên]» and 0900 000 0xx.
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

const DIGITS = "0900000012";
const NAME = "[Tên] Chủ hôm nay";
const KEY = "hom-nay:goi";
const PHONES = ["360", "414"];

interface World {
  company: string;
  agent: { id: string; email: string };
}

/** A company with the sample inventory, kept by one list agent P. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU hôm nay ${stamp}]`,
    ])
  ).rows[0]!.id;
  const email = `hn-p-${stamp}@example.test`;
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
  return { company, agent: { id, email } };
}

/** One owner of `listing` with DIGITS, written straight into the tables, as P recorded it. */
async function seedOwner(w: World, listing: string): Promise<string> {
  const contact = crypto.randomUUID();
  await owner.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, $2, $3, '{Seller}', $4, $4, $5)`,
    [contact, w.company, NAME, DIGITS, w.agent.id],
  );
  await owner.query(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, 'Seller', $5)`,
    [crypto.randomUUID(), w.company, contact, listing, w.agent.id],
  );
  return contact;
}

/** Every tel: link the page follows is caught and kept on window.__dialled, so the test reads it and nothing dials. */
async function catchDials(page: Page): Promise<void> {
  await page.addInitScript(() => {
    document.addEventListener(
      "click",
      (e) => {
        const a = (e.target as Element | null)?.closest?.('a[href^="tel:"]');
        if (!a) return;
        e.preventDefault();
        const w = window as unknown as { __dialled?: string[] };
        (w.__dialled ??= []).push(a.getAttribute("href") ?? "");
      },
      true,
    );
  });
}

const dialled = (page: Page) =>
  page.evaluate(() => (window as unknown as { __dialled?: string[] }).__dialled ?? []);

const list = (page: Page) => page.locator('[data-slot="today-list"]');
const cards = (page: Page) => list(page).locator("[data-listing]");
const card = (page: Page, id: string) => list(page).locator(`[data-listing="${id}"]`);
const panel = (page: Page) => page.getByRole("dialog");

/** P signed in on Today, the list drawn; the ids of the cards, in order. */
async function openToday(page: Page, w: World): Promise<string[]> {
  await catchDials(page);
  await signInWithCode(page, w.agent.email);
  await expect(cards(page).first()).toBeVisible();
  const ids = await cards(page).evaluateAll((els) =>
    els.map((e) => (e as HTMLElement).dataset["listing"] ?? ""),
  );
  expect(ids.length, "P có ít nhất hai căn nên gọi").toBeGreaterThanOrEqual(2);
  return ids;
}

const reveals = async (w: World, listing: string) =>
  (
    await owner.query<{ user_id: string; contact_id: string }>(
      "select user_id, contact_id from owner_phone_reveals where company_id = $1 and listing_id = $2",
      [w.company, listing],
    )
  ).rows;

test.describe("hom-nay «Gọi» (Postgres của dãy)", () => {
  test.beforeEach(() => {
    test.skip(!PHONES.includes(test.info().project.name), "«Gọi» is the phone's (360, 414)");
  });

  test("goi-3-o: có số — one reveal mark, the tel: link with the number, the panel opens", async ({
    page,
  }, info) => {
    const w = await world(info, "co-so");
    await catchDials(page);
    await signInWithCode(page, w.agent.email);
    const first = (await cards(page).first().getAttribute("data-listing"))!;
    const contact = await seedOwner(w, first);
    await page.reload();
    const button = card(page, first).getByRole("button", { name: /^Gọi · / });
    await button.click();
    await expect(panel(page)).toBeVisible();
    expect(await dialled(page)).toEqual([`tel:${DIGITS}`]);
    expect(await reveals(w, first)).toEqual([{ user_id: w.agent.id, contact_id: contact }]);
  });

  test("goi-3-o: chưa có số — the card says so, nothing is revealed, «Giữ giá» still saves", async ({
    page,
  }, info) => {
    const w = await world(info, "chua-so");
    const ids = await openToday(page, w);
    const id = ids[0]!;
    const button = card(page, id).getByRole("button", { name: /^Chưa có số chủ nhà · / });
    await expect(button).toBeVisible();
    await button.click();
    await panel(page)
      .getByRole("button", { name: /Giữ giá/ })
      .click();
    await panel(page).getByRole("button", { name: /^Lưu/ }).click();
    await expect(panel(page)).toHaveCount(0);
    await expect(card(page, id)).toHaveCount(0);
    const saved = await owner.query<{ confirmed: boolean }>(
      "select last_confirmed_at is not null as confirmed from listings where id = $1",
      [id],
    );
    expect(saved.rows).toEqual([{ confirmed: true }]);
    expect(await reveals(w, id)).toEqual([]);
    expect(await dialled(page)).toEqual([]);
  });

  test("goi-3-o: mất mạng — every «Gọi» is off and says «Cần mạng để mở số»", async ({
    page,
    context,
  }, info) => {
    const w = await world(info, "mat-mang");
    const ids = await openToday(page, w);
    await context.setOffline(true);
    const off = list(page).getByRole("button", { name: /^Cần mạng để mở số · / });
    await expect(off).toHaveCount(ids.length);
    for (const b of await off.all()) await expect(b).toBeDisabled();
    await context.setOffline(false);
    await expect(
      list(page).getByRole("button", { name: /^Gọi · |^Chưa có số chủ nhà · / }),
    ).toHaveCount(ids.length);
  });

  test("goi-tai-lai-giu-ngan: after «Gọi» and a choice, a reload opens the same panel with that choice", async ({
    page,
  }, info) => {
    const w = await world(info, "tai-lai");
    await catchDials(page);
    await signInWithCode(page, w.agent.email);
    const first = (await cards(page).first().getAttribute("data-listing"))!;
    await seedOwner(w, first);
    await page.reload();
    await card(page, first)
      .getByRole("button", { name: /^Gọi · / })
      .click();
    await panel(page)
      .getByRole("button", { name: /Giữ giá/ })
      .click();
    await page.reload();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).getByRole("button", { name: /Giữ giá/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await reveals(w, first), "tải lại không mở số lần nữa").toHaveLength(1);
  });

  test("goi-luu-phien-chi-id: the tab keeps the unit's id and the choice, never a number, a name or a price", async ({
    page,
  }, info) => {
    const w = await world(info, "phien");
    await catchDials(page);
    await signInWithCode(page, w.agent.email);
    const first = (await cards(page).first().getAttribute("data-listing"))!;
    await seedOwner(w, first);
    await page.reload();
    await card(page, first)
      .getByRole("button", { name: /^Gọi · / })
      .click();
    await panel(page)
      .getByRole("button", { name: /Giữ giá/ })
      .click();
    const kept = await page.evaluate(() => ({ ...sessionStorage }));
    expect(JSON.parse(kept[KEY]!)).toEqual({ listingId: first, choice: "keep" });
    for (const v of Object.values(kept)) {
      expect(v.replace(/\D/g, ""), "goi-luu-phien-chi-id: có số trong phiên").not.toContain(DIGITS);
      expect(v).not.toContain(NAME);
    }
  });
});
