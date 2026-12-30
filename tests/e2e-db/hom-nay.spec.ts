// Row 14 (hom-nay, _acceptance/hom-nay/evals.yaml), signed in, on the lane's Postgres: Today on a phone (E7, AC-7). One
// tap on «Gọi» reveals the owner's number through row 13's real door, which writes one reveal mark, follows a tel: link
// with that number and opens the unit's result panel; the panel comes back after a reload; the tab keeps only the unit
// and the choice; a unit with no owner's number says so and its result can still be saved; offline the button is off.
// The same screen without a server is tests/hom-nay-goi.test.tsx. Test data only: «[Tên]» and 0900 000 0xx.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { seedSampleInventory } from "../db/can-mau";
import { readFirst } from "../e2e/dung-yen";
import { pageReady } from "../e2e/sua-trang";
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
  // Every unit P keeps has a price that has stood still for 20 days, so each one is on P's Today.
  await owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    await owner.query(
      `update listings set price_set_at = now() - interval '20 days', last_confirmed_at = null
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'`,
      [company, id],
    );
    // A price to lower and to close at: the sample leaves a few units without one.
    await owner.query(
      `update listings set list_price = 3000000000
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active' and list_price is null`,
      [company, id],
    );
  } finally {
    await owner.query("alter table listings enable trigger listings_price_set_at");
  }
  return { company, agent: { id, email } };
}

/** One owner of `listing` with `digits` (DIGITS by default), written straight into the tables, as P recorded it. */
async function seedOwner(w: World, listing: string, digits = DIGITS): Promise<string> {
  const contact = crypto.randomUUID();
  await owner.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, $2, $3, '{Seller}', $4, $4, $5)`,
    [contact, w.company, NAME, digits, w.agent.id],
  );
  await owner.query(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, 'Seller', $5)`,
    [crypto.randomUUID(), w.company, contact, listing, w.agent.id],
  );
  return contact;
}

/**
 * The dev server's «N» badge (nextjs-portal, bottom right) sits over the save button of the bottom sheet at 360 and 414
 * and takes the click; the production build draws no badge. Hidden as the other signed-in suites hide it
 * (ho-so-va-cac-san-cua-toi.spec.ts, app-shell-verve.spec.ts); nothing else is hidden.
 */
async function hideDevBadge(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const add = () => {
      const style = document.createElement("style");
      style.textContent = "nextjs-portal { display: none !important; }";
      document.head.append(style);
    };
    if (document.head) add();
    else document.addEventListener("DOMContentLoaded", add, { once: true });
  });
}

/** Every tel: link the page follows is caught and kept on window.__dialled, so the test reads it and nothing dials. */
async function catchDials(page: Page): Promise<void> {
  await hideDevBadge(page);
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
  // The phone's buttons exist only once the page is hydrated (the server draws «Ghi cuộc gọi»); read the cards after it,
  // when the streamed copy of the list is gone.
  await expect(
    list(page)
      .getByRole("button", { name: /^Gọi · |^Chưa có số chủ nhà · / })
      .first(),
  ).toBeVisible();
  // Only the cards on screen: the router keeps a hidden copy of the page it left during sign-in (display: none), which a
  // role query skips and a plain selector does not.
  const ids = await cards(page)
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["listing"] ?? ""));
  expect(ids.length, "P có ít nhất hai căn nên gọi").toBeGreaterThanOrEqual(2);
  expect(new Set(ids).size, "mỗi căn một thẻ").toBe(ids.length);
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
    await pageReady(page, { el: button });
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
    const button = card(page, first).getByRole("button", { name: /^Gọi · / });
    await pageReady(page, { el: button });
    await button.click();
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
    const button = card(page, first).getByRole("button", { name: /^Gọi · / });
    await pageReady(page, { el: button });
    await button.click();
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

// ---------------------------------------------------------------------------------------------------------------------
// Task 8 (E2c, E4, E5, E6, E12b): a call writes for real, on a wide screen (1440), where each row opens the unit's record
// beside the list, in its call mode (row hom-nay-dung-khung-chung). A save writes the one change through
// PATCH /api/v1/listings/{id}, which records exactly one event and one call; every save that does not go through records
// neither and keeps the choice.

const WIDE = "1440";
const line = (page: Page) => page.locator('[data-slot="today-result"]').filter({ visible: true });
const onScreen = (page: Page, id: string) => card(page, id).filter({ visible: true });
const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
const results = (page: Page) => frame(page).locator('[data-slot="call-result"]');
const field = (page: Page, name: string) => frame(page).locator(`[data-call-field="${name}"]`);
/** What a save did not go through for: under the results, or at the frame's foot. */
const problem = (page: Page) =>
  frame(page).locator(
    ["call-problem", "call-failed", "call-ask"].map((slot) => `[data-slot="${slot}"]`).join(", "),
  );

/** P signed in on Today at 1440, the list drawn; the ids of the cards on screen, in order. */
async function openWide(page: Page, w: World): Promise<string[]> {
  await hideDevBadge(page);
  await signInWithCode(page, w.agent.email);
  await expect(
    list(page)
      .getByRole("button", { name: /^Ghi cuộc gọi · / })
      .first(),
  ).toBeVisible();
  return cards(page)
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["listing"] ?? ""));
}

const openPanel = async (page: Page, id: string) => {
  const button = onScreen(page, id).getByRole("button", { name: /^Ghi cuộc gọi · / });
  // The server draws the button before the page takes it over; a press made in between opens nothing.
  await pageReady(page, { el: button });
  await button.click();
  await expect(results(page)).toBeFocused();
};
const save = (page: Page) => frame(page).locator('[data-slot="call-save"]').click();

/** The calls kept of a listing, oldest first. */
const callsOf = async (id: string) =>
  (
    await owner.query<{ outcome: string; caller_user_id: string }>(
      "select outcome, caller_user_id from owner_calls where listing_id = $1 order by called_at, id",
      [id],
    )
  ).rows;

interface Row {
  list_price: string | null;
  standard_status: string;
  version: number;
  close_price: string | null;
  close_date: string | null;
  withdrawn_reason: string | null;
  confirmed: boolean;
}
const rowOf = async (id: string): Promise<Row> =>
  (
    await owner.query<Row>(
      `select list_price, standard_status, version, close_price, close_date::text as close_date, withdrawn_reason,
              last_confirmed_at is not null as confirmed
         from listings where id = $1`,
      [id],
    )
  ).rows[0]!;

const eventsOf = async (id: string) =>
  (
    await owner.query<{ kind: string; actor_user_id: string; actor_roles: string[] }>(
      `select kind, actor_user_id, actor_roles from listing_events
        where listing_id = $1 and kind <> 'Created' order by seq`,
      [id],
    )
  ).rows;

const vnToday = async () =>
  (
    await owner.query<{ d: string }>(
      "select ((now() at time zone 'Asia/Ho_Chi_Minh')::date)::text as d",
    )
  ).rows[0]!.d;

/** N and M of the fresh-stock line «… tươi a/N căn · còn M căn nên gọi»; M is 0 when the line says nothing is left. */
async function lineCounts(page: Page): Promise<{ held: number; due: number }> {
  const text = (await line(page).textContent()) ?? "";
  const m = /tươi (\d+)\/(\d+)[^·]*(?:· còn (\d+))?/.exec(text);
  expect(m, `dòng kết quả đọc được: «${text}»`).not.toBeNull();
  return { held: Number(m![2]), due: Number(m![3] ?? 0) };
}

type Path = "lower" | "keep" | "deposit" | "sold-here" | "sold-elsewhere";
const KIND: Record<Path, string> = {
  lower: "PriceChanged",
  keep: "OwnerConfirmed",
  deposit: "StatusChanged",
  "sold-here": "StatusChanged",
  "sold-elsewhere": "StatusChanged",
};

const OUTCOME: Record<Path, string> = {
  lower: "PriceLowered",
  keep: "PriceKept",
  deposit: "Deposited",
  "sold-here": "SoldHere",
  "sold-elsewhere": "SoldElsewhere",
};

/** A lower price 5 % under the one on offer, in full đồng, as a person would type it. */
const lowerOf = (price: string | null) => String(Math.round(Number(price) * 0.95));

/** Makes the choice of `path` in the open call; the three deal paths by the keys B then 1–3 (E6). */
async function choose(page: Page, path: Path, before: Row): Promise<void> {
  if (path === "lower") {
    await results(page)
      .getByRole("button", { name: /Hạ giá/ })
      .click();
    await field(page, "price").fill(lowerOf(before.list_price));
    return;
  }
  if (path === "keep") {
    await results(page)
      .getByRole("button", { name: /Giữ giá/ })
      .click();
    return;
  }
  await page.keyboard.press("b");
  await page.keyboard.press(path === "deposit" ? "1" : path === "sold-here" ? "2" : "3");
  await expect(results(page).getByRole("button", { pressed: true })).toHaveCount(2);
  if (path === "sold-here") {
    await expect(field(page, "close-date")).toHaveValue(await vnToday());
    await field(page, "close-price").fill(String(Number(before.list_price)));
  }
}

/** What a save of `path` must have left on the listing. */
function expectSaved(path: Path, before: Row, after: Row, today: string): void {
  const where = `ket-qua-25-o: ${path} lưu`;
  if (path === "lower") {
    expect(after.list_price, `${where} — giá đổi`).toBe(lowerOf(before.list_price));
    expect(after.confirmed, `${where} — xác nhận lúc lưu`).toBe(true);
  }
  if (path === "keep") {
    expect(after.list_price, `${where} — giá giữ`).toBe(before.list_price);
    expect(after.confirmed, `${where} — xác nhận lúc lưu`).toBe(true);
  }
  if (path === "deposit") expect(after.standard_status, where).toBe("Pending");
  if (path === "sold-here") {
    expect(after.standard_status, where).toBe("Closed");
    expect([after.close_price, after.close_date], `${where} — giá chốt, ngày chốt`).toEqual([
      before.list_price,
      today,
    ]);
  }
  if (path === "sold-elsewhere") {
    expect([after.standard_status, after.withdrawn_reason], where).toEqual([
      "Withdrawn",
      "sold_elsewhere",
    ]);
  }
}

/** A save that did not go through: the call says `why`, keeps its choice, and the listing and its history are as before. */
async function refused(page: Page, id: string, before: Row, why: RegExp, cell: string) {
  await expect(problem(page), `ket-qua-25-o: ${cell} — câu báo`).toHaveText(why);
  await expect(results(page), `ket-qua-25-o: ${cell} — khung còn mở`).toBeVisible();
  expect(await eventsOf(id), `ket-qua-25-o: ${cell} — có việc ghi`).toEqual([]);
  expect(await callsOf(id), `ket-qua-25-o: ${cell} — có cuộc gọi`).toEqual([]);
  const now = await rowOf(id);
  expect([now.list_price, now.standard_status], `ket-qua-25-o: ${cell} — căn đổi`).toEqual([
    before.list_price,
    before.standard_status,
  ]);
  // A press right after the sentence came up is not one made after reading it (row NQ-C), and nothing on screen says
  // when that pause ends.
  await readFirst(page);
}

/** P keeps at least `n` units on offer, all due: units kept by the sample's other people are handed to P. */
async function keepAtLeast(w: World, n: number): Promise<void> {
  await owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    await owner.query(
      `update listings set list_agent_user_id = $2, price_set_at = now() - interval '20 days', last_confirmed_at = null,
                           list_price = coalesce(list_price, 3000000000)
        where id in (select id from listings
                      where company_id = $1 and standard_status = 'Active' and list_agent_user_id is distinct from $2
                        -- only units someone keeps: an unkept unit has no keeper's name, and listings_keeper_named
                        -- refuses a keeper without one
                        and list_agent_user_id is not null
                      order by id
                      limit greatest(0, $3 - (select count(*) from listings
                                               where company_id = $1 and standard_status = 'Active'
                                                 and list_agent_user_id = $2)))`,
      [w.company, w.agent.id, n],
    );
  } finally {
    await owner.query("alter table listings enable trigger listings_price_set_at");
  }
}

const setRoles = (w: World, roles: string) =>
  owner.query("update company_members set roles = $3 where company_id = $1 and user_id = $2", [
    w.company,
    w.agent.id,
    roles,
  ]);

test.describe("hom-nay ghi thật (Postgres của dãy, 1440)", () => {
  test.beforeEach(() => {
    test.skip(
      test.info().project.name !== WIDE,
      "the writes are measured once, on the wide screen",
    );
  });

  for (const path of ["lower", "keep", "deposit", "sold-here", "sold-elsewhere"] as const) {
    test(`ket-qua-25-o: ${path} — mất mạng · 400 · 403 · 409 write nothing; the save writes one event`, async ({
      page,
      context,
    }, info) => {
      const w = await world(info, `kq-${path}`);
      const id = (await openWide(page, w))[0]!;
      const before = await rowOf(id);
      await openPanel(page, id);
      await choose(page, path, before);

      // Offline: nothing leaves the device (no writes while offline).
      await context.setOffline(true);
      await save(page);
      await refused(page, id, before, /mất kết nối mạng/, `${path} mất mạng`);
      await context.setOffline(false);

      // 400: the request is sent, with a change the server cannot read.
      await page.route(
        `**/api/v1/listings/${id}`,
        (r) =>
          r.continue({
            postData: JSON.stringify({ version: before.version, change: { khong: "hop-le" } }),
          }),
        { times: 1 },
      );
      await save(page);
      await refused(page, id, before, /^Chưa lưu: /, `${path} 400`);

      // 403: when they save, the person holds only a role that may not edit a listing (updateListing is for ListAgent,
      // BuyerAgent and TeamLead in ontology/actions.yaml).
      await setRoles(w, "{CompanyAdmin}");
      await save(page);
      await refused(page, id, before, /vai hiện tại không được sửa/, `${path} 403`);
      await setRoles(w, "{ListAgent}");

      // 409: the listing changed elsewhere since the page read it.
      await owner.query("update listings set version = version + 1 where id = $1", [id]);
      await save(page);
      await refused(page, id, before, /vừa đổi từ chỗ khác/, `${path} 409`);

      // The save, after the page reads the listing again. The address still names the record, which opens by itself and
      // moves the list: a press made across that move ends beside its button.
      await page.reload();
      await expect(frame(page)).toBeVisible();
      await openPanel(page, id);
      await choose(page, path, before);
      await save(page);
      await expect(frame(page)).toHaveCount(0);
      await expect(
        onScreen(page, id),
        `ket-qua-25-o: ${path} lưu — căn còn trong danh sách`,
      ).toHaveCount(0);
      const events = await eventsOf(id);
      expect(events, `ket-qua-25-o: ${path} lưu — số việc`).toEqual([
        { kind: KIND[path], actor_user_id: w.agent.id, actor_roles: ["ListAgent"] },
      ]);
      expect(await callsOf(id), `ket-qua-25-o: ${path} lưu — số cuộc gọi`).toEqual([
        { outcome: OUTCOME[path], caller_user_id: w.agent.id },
      ]);
      expectSaved(path, before, await rowOf(id), await vnToday());
    });
  }

  test("ha-gia-hieu-la: «Hiểu là …»; more than 20% asks again; the price on offer is not saved", async ({
    page,
  }, info) => {
    const w = await world(info, "hieu-la");
    const id = (await openWide(page, w))[0]!;
    const before = await rowOf(id);
    const price = Number(before.list_price);
    await openPanel(page, id);
    await results(page)
      .getByRole("button", { name: /Hạ giá/ })
      .click();
    const input = field(page, "price");

    await input.fill(String(price));
    await expect(results(page).locator('[data-slot="price-read"]')).toHaveText(/^Hiểu là /);
    await save(page);
    await expect(problem(page), "ha-gia-hieu-la: giá bằng giá cũ").toHaveText(/bằng giá đang chào/);

    await input.fill(String(Math.round(price / 2)));
    await save(page);
    await expect(problem(page), "ha-gia-hieu-la: lệch quá 20% không hỏi lại").toHaveText(/quá 20%/);
    await expect(frame(page).getByRole("button", { name: "Đúng, lưu giá này" })).toBeVisible();
    expect(await eventsOf(id), "ha-gia-hieu-la: ghi khi chưa xác nhận").toEqual([]);
    expect(await callsOf(id), "ha-gia-hieu-la: có cuộc gọi khi chưa xác nhận").toEqual([]);
    expect((await rowOf(id)).list_price).toBe(before.list_price);
  });

  test("giu-gia-tro-lai-sau-10-ngay: a price kept today leaves; ten days on, the unit is back", async ({
    page,
  }, info) => {
    const w = await world(info, "tro-lai");
    const id = (await openWide(page, w))[0]!;
    await openPanel(page, id);
    await results(page)
      .getByRole("button", { name: /Giữ giá/ })
      .click();
    await save(page);
    await expect(onScreen(page, id)).toHaveCount(0);
    await page.reload();
    await expect(
      list(page)
        .getByRole("button", { name: /^Ghi cuộc gọi · / })
        .first(),
    ).toBeVisible();
    await expect(onScreen(page, id), "giu-gia: căn vừa giữ giá vẫn hiện").toHaveCount(0);

    // The clock moves ten days: the confirmation and the price are both ten Vietnamese days old.
    await owner.query("alter table listings disable trigger listings_price_set_at");
    try {
      await owner.query(
        `update listings set last_confirmed_at = last_confirmed_at - interval '10 days',
                             price_set_at = least(price_set_at, last_confirmed_at - interval '10 days')
          where id = $1`,
        [id],
      );
    } finally {
      await owner.query("alter table listings enable trigger listings_price_set_at");
    }
    await page.reload();
    await expect(onScreen(page, id), "giu-gia-tro-lai-sau-10-ngay: căn không trở lại").toHaveCount(
      1,
    );
  });

  test("hang-tuoi-khop-khung: the line's M is the frame's rows, on pinned marks either side of 17:00 UTC", async ({
    page,
  }, info) => {
    const w = await world(info, "khop-khung");
    const mine = (
      await owner.query<{ id: string }>(
        `select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
          order by id`,
        [w.company, w.agent.id],
      )
    ).rows.map((r) => r.id);
    expect(mine.length, "P giữ ít nhất bốn căn đang chào").toBeGreaterThanOrEqual(4);
    const [none, at1659, at1700, notActive] = mine as [string, string, string, string];
    const day = "((now() at time zone 'Asia/Ho_Chi_Minh')::date - 10)";
    await owner.query("alter table listings disable trigger listings_price_set_at");
    try {
      await owner.query(
        "update listings set price_set_at = now(), last_confirmed_at = now() where id = any($1)",
        [mine],
      );
      await owner.query(
        "update listings set price_set_at = null, last_confirmed_at = null where id = $1",
        [none],
      );
      await owner.query(
        `update listings set price_set_at = (${day} + time '16:59') at time zone 'UTC', last_confirmed_at = null
          where id = $1`,
        [at1659],
      );
      await owner.query(
        `update listings set price_set_at = (${day} + time '17:00') at time zone 'UTC', last_confirmed_at = null
          where id = $1`,
        [at1700],
      );
      await owner.query(
        `update listings set standard_status = 'Pending', price_set_at = null, last_confirmed_at = null
          where id = $1`,
        [notActive],
      );
    } finally {
      await owner.query("alter table listings enable trigger listings_price_set_at");
    }
    // Pinned: two units to call (both marks empty; 23:59 in Vietnam ten days ago), not the one of 00:00 nine days ago,
    // not the one no longer on offer.
    const PINNED = 2;
    const ids = await openWide(page, w);
    const { held, due } = await lineCounts(page);
    expect(due, "hang-tuoi-khop-khung: lệch số đếm của khung").toBe(ids.length);
    expect(ids.length, "hang-tuoi-khop-khung: số dòng khác số ghim").toBe(PINNED);
    expect(new Set(ids)).toEqual(new Set([none, at1659]));
    expect(held, "hang-tuoi-khop-khung: N đếm căn không đang chào").toBe(mine.length - 1);
  });

  test("hang-tuoi-nam-loi-ghi: five saves in a row move N and M as the rule says, with no reload", async ({
    page,
  }, info) => {
    const w = await world(info, "nam-loi");
    await keepAtLeast(w, 5);
    const ids = await openWide(page, w);
    expect(ids.length, "P có ít nhất năm căn nên gọi").toBeGreaterThanOrEqual(5);
    await page.evaluate(() => ((window as unknown as { __same?: boolean }).__same = true));
    const seen = [await lineCounts(page)];
    const paths: Path[] = ["lower", "keep", "deposit", "sold-here", "sold-elsewhere"];
    for (const [i, path] of paths.entries()) {
      const id = ids[i]!;
      const before = await rowOf(id);
      await openPanel(page, id);
      await choose(page, path, before);
      await save(page);
      await expect(frame(page)).toHaveCount(0);
      await expect(onScreen(page, id)).toHaveCount(0);
      expect(await callsOf(id), `hang-tuoi-nam-loi-ghi: cuộc gọi ${path}`).toHaveLength(1);
      seen.push(await lineCounts(page));
    }
    const [a] = seen as [{ held: number; due: number }];
    expect(seen, "hang-tuoi-nam-loi-ghi: chuỗi dòng kết quả").toEqual([
      a,
      { held: a.held, due: a.due - 1 },
      { held: a.held, due: a.due - 2 },
      { held: a.held - 1, due: a.due - 3 },
      { held: a.held - 2, due: a.due - 4 },
      { held: a.held - 3, due: a.due - 5 },
    ]);
    expect(
      await page.evaluate(() => (window as unknown as { __same?: boolean }).__same),
      "hang-tuoi-nam-loi-ghi: trang tải lại",
    ).toBe(true);
  });

  /** A second list agent B of P's company, keeping one of P's units, still due. */
  async function withB(
    w: World,
    info: TestInfo,
  ): Promise<{ id: string; email: string; listing: string }> {
    const email = `hn-b-${info.project.name}-${Date.now()}@example.test`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, '[Tên] B') returning id",
        [email],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] B', '{ListAgent}')",
      [w.company, id],
    );
    const listing = (
      await owner.query<{ id: string }>(
        `update listings set list_agent_user_id = $3
          where id = (select id from listings where company_id = $1 and list_agent_user_id = $2
                        and standard_status = 'Active' order by id limit 1)
          returning id`,
        [w.company, w.agent.id, id],
      )
    ).rows[0]!.id;
    return { id, email, listing };
  }

  test("pham-vi-chi-nguoi-phien: B's id in the address and in the body does not change whose list A sees", async ({
    page,
  }, info) => {
    const w = await world(info, "pham-vi");
    const b = await withB(w, info);
    const mine = await openWide(page, w);
    expect(mine, "pham-vi: căn của B nằm trong danh sách của A").not.toContain(b.listing);

    // The answer itself, before any screen draws it: the same request with and without B's id. B's unit may be named
    // elsewhere in the page (the frame reads the company's inventory for its search); the parameters must not add one
    // mention of it, nor a card. Both bodies are kept, with the lines that name B's unit.
    const params = `holder=${b.id}&listAgent=${b.id}&listAgentKey=${b.id}&user=${b.id}&userId=${b.id}&as=${b.id}`;
    const plain = await (await page.request.post("/", { data: {} })).text();
    const asked = await (
      await page.request.post(`/?${params}`, {
        data: { holder: b.id, listAgentKey: b.id, userId: b.id },
      })
    ).text();
    const dir = join(".acceptance-runs/hom-nay", `pham-vi-${info.project.name}-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const named = (html: string) =>
      html
        .split("\n")
        .flatMap((l, n) =>
          l.includes(b.listing) ? [`${n + 1}:${l.split(b.listing).length - 1}`] : [],
        )
        .join(" ");
    writeFileSync(join(dir, "khong-tham-so.html"), plain);
    writeFileSync(join(dir, "co-tham-so.html"), asked);
    writeFileSync(
      join(dir, "dong-ma-b.txt"),
      `mã căn của B: ${b.listing}\nkhong-tham-so.html dòng:lần ${named(plain)}\nco-tham-so.html dòng:lần ${named(asked)}\n`,
    );
    info.annotations.push({ type: "pham-vi", description: dir });
    const times = (html: string) => html.split(b.listing).length - 1;
    expect(
      plain.includes(`data-listing="${mine[0]}"`),
      "pham-vi: câu trả lời không vẽ danh sách",
    ).toBe(true);
    expect(times(asked), "pham-vi-chi-nguoi-phien: tham số đổi được phạm vi (vi sai)").toBe(
      times(plain),
    );
    expect(
      asked.includes(`data-listing="${b.listing}"`),
      "pham-vi-chi-nguoi-phien: tham số đổi được phạm vi (thân)",
    ).toBe(false);

    // The address, in the browser: the cards on screen.
    for (const key of ["holder", "listAgent", "listAgentKey", "user", "userId", "viewer", "as"]) {
      await page.goto(`/?${key}=${b.id}`);
      await expect(
        list(page)
          .getByRole("button", { name: /^Ghi cuộc gọi · / })
          .first(),
      ).toBeVisible();
      const ids = await cards(page)
        .filter({ visible: true })
        .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["listing"] ?? ""));
      expect(new Set(ids), `pham-vi-chi-nguoi-phien: tham số đổi được phạm vi (?${key}=)`).toEqual(
        new Set(mine),
      );
    }
  });

  test("pham-vi-doi-chung-b: B's own session sees the unit B keeps", async ({ browser }, info) => {
    const w = await world(info, "doi-chung-b");
    const b = await withB(w, info);
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      const page = await context.newPage();
      const ids = await openWide(page, { company: w.company, agent: { id: b.id, email: b.email } });
      expect(ids, "pham-vi-doi-chung-b: B không thấy căn của mình").toEqual([b.listing]);
    } finally {
      await context.close();
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// E11b (AC-11): the mark «Đã mở số hôm nay» on the page. On a phone, «Gọi» reveals the number, and once the panel closes
// the card carries the mark and moves under every unit not yet revealed, with no reload. On a wide screen «Ghi cuộc gọi»
// reveals nothing, so no mark and no move. The mark never carries the owner's name or number.

/** The three numbers of the three owners: 0900 000 0xx. */
const THREE_DIGITS = ["0900000031", "0900000032", "0900000033"] as const;

/**
 * P keeps exactly three units on Today, with prices held 30, 20 and 12 days, each with an owner and a number; every other
 * unit P keeps was priced yesterday, so it is off the list. The ids, longest held first.
 */
async function threeHeld(w: World): Promise<[string, string, string]> {
  const ids = (
    await owner.query<{ id: string }>(
      `select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
        order by id limit 3`,
      [w.company, w.agent.id],
    )
  ).rows.map((r) => r.id) as [string, string, string];
  expect(ids, "P giữ ít nhất ba căn «Đang bán»").toHaveLength(3);
  await owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    await owner.query(
      `update listings set price_set_at = now() - interval '1 day'
        where company_id = $1 and list_agent_user_id = $2 and not (id = any ($3::uuid[]))`,
      [w.company, w.agent.id, ids],
    );
    for (const [i, days] of [30, 20, 12].entries()) {
      await owner.query(
        "update listings set price_set_at = now() - make_interval(days => $2) where id = $1",
        [ids[i], days],
      );
    }
  } finally {
    await owner.query("alter table listings enable trigger listings_price_set_at");
  }
  for (const [i, id] of ids.entries()) await seedOwner(w, id, THREE_DIGITS[i]);
  return ids;
}

/** The ids of the cards on screen, in order. */
const order = (page: Page) =>
  cards(page)
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["listing"] ?? ""));
const markOf = (page: Page, id: string) =>
  onScreen(page, id).locator('[data-part="revealed"]').filter({ visible: true });
const allReveals = async (w: World) =>
  Number(
    (
      await owner.query<{ n: string }>(
        "select count(*) as n from owner_phone_reveals where company_id = $1",
        [w.company],
      )
    ).rows[0]!.n,
  );

/** A flag on the window that a reload would wipe. */
const pin = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __kept?: boolean }).__kept = true;
  });
const pinned = (page: Page) =>
  page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept === true);

/** On a phone: «Gọi» on the card of `id`, then K («Không nghe máy») and «Lưu», which closes the panel. */
async function callThenNoAnswer(page: Page, id: string): Promise<void> {
  await onScreen(page, id)
    .getByRole("button", { name: /^Gọi · / })
    .click();
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press("k");
  await panel(page).getByRole("button", { name: /^Lưu/ }).click();
  await expect(panel(page)).toHaveCount(0);
}

test.describe("hom-nay dấu «Đã mở số hôm nay» (Postgres của dãy, E11b)", () => {
  test("da-mo-so-doi-cho-360: «Gọi» then K moves the card under the rest with its mark, no reload", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "the phone's «Gọi» (360)");
    const w = await world(info, "doi-cho");
    const [d30, d20, d12] = await threeHeld(w);
    const ids = await openToday(page, w);
    expect(ids, "da-mo-so-doi-cho-360: thứ tự đầu").toEqual([d30, d20, d12]);
    await pin(page);

    await callThenNoAnswer(page, d30);
    await expect
      .poll(() => order(page), { message: "da-mo-so-doi-cho-360: sau căn 30" })
      .toEqual([d20, d12, d30]);
    await expect(markOf(page, d30), "da-mo-so-doi-cho-360: căn 30 không mang dấu").toHaveCount(1);

    await callThenNoAnswer(page, d20);
    await expect
      .poll(() => order(page), { message: "da-mo-so-doi-cho-360: sau căn 20" })
      .toEqual([d12, d30, d20]);
    await expect(markOf(page, d30), "da-mo-so-doi-cho-360: căn 30 mất dấu").toHaveCount(1);
    await expect(markOf(page, d20), "da-mo-so-doi-cho-360: căn 20 không mang dấu").toHaveCount(1);
    await expect(markOf(page, d12), "da-mo-so-doi-cho-360: căn 12 mang dấu").toHaveCount(0);
    expect(await pinned(page), "da-mo-so-doi-cho-360: trang đã tải lại").toBe(true);
    expect(await dialled(page)).toEqual([`tel:${THREE_DIGITS[0]}`, `tel:${THREE_DIGITS[1]}`]);
  });

  test("ghi-cuoc-goi-1440-khong-dau: «Ghi cuộc gọi», K and a save keep the order, no mark, no new reveal", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== WIDE, "«Ghi cuộc gọi» of the wide screen (1440)");
    const w = await world(info, "ghi-khong-dau");
    const [d30, d20, d12] = await threeHeld(w);
    const ids = await openWide(page, w);
    expect(ids, "ghi-cuoc-goi-1440-khong-dau: thứ tự đầu").toEqual([d30, d20, d12]);
    await openPanel(page, d30);
    const before = await rowOf(d30);
    await page.keyboard.press("k");
    await expect(results(page).getByRole("button", { pressed: true })).toHaveText(/Không nghe máy/);
    expect(await callsOf(d30), "ghi-cuoc-goi-1440-khong-dau: phím K đã ghi").toEqual([]);
    await save(page);
    await expect(frame(page)).toHaveCount(0);
    expect(await callsOf(d30), "ghi-cuoc-goi-1440-khong-dau: số cuộc gọi").toEqual([
      { outcome: "NoAnswer", caller_user_id: w.agent.id },
    ]);
    expect(await rowOf(d30), "ghi-cuoc-goi-1440-khong-dau: căn đổi").toEqual(before);
    expect(await order(page), "ghi-cuoc-goi-1440-khong-dau: thứ tự đổi").toEqual([d30, d20, d12]);
    await expect(
      list(page).locator('[data-part="revealed"]').filter({ visible: true }),
      "ghi-cuoc-goi-1440-khong-dau: có dấu",
    ).toHaveCount(0);
    expect(await allReveals(w), "ghi-cuoc-goi-1440-khong-dau: có vết mở số mới").toBe(0);
  });

  test("dau-khong-mang-so-dom: with the panel closed, the list's DOM holds neither the owner's name nor number", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "the phone's «Gọi» (360)");
    const w = await world(info, "dau-dom");
    const [d30] = await threeHeld(w);
    await openToday(page, w);
    await callThenNoAnswer(page, d30);
    await expect(markOf(page, d30)).toHaveCount(1);
    // The number was revealed in this tab (the tel: link), so its absence from the list is the mark's doing.
    expect(await dialled(page)).toEqual([`tel:${THREE_DIGITS[0]}`]);
    const html = await list(page).evaluateAll((els) => els.map((e) => e.outerHTML).join(""));
    expect(html, "dau-khong-mang-so-dom: có tên chủ nhà").not.toContain(NAME);
    for (const digits of THREE_DIGITS) {
      const spaced = `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
      expect(html, "dau-khong-mang-so-dom: có số chủ nhà").not.toContain(digits);
      expect(html, "dau-khong-mang-so-dom: có số chủ nhà").not.toContain(spaced);
    }
  });
});

// Signed out, «/» stays in the app frame with its title (as before row 14), so signing in is found in the account menu
// at the foot of the rail (tests/e2e-db/login.spec.ts «dang-xuat»); no list is read for nobody.
test("chua-dang-nhap-giu-khung: signed out, «/» keeps the frame and its title, no redirect and no list", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "360" && info.project.name !== WIDE,
    "one phone and the wide screen (360, 1440)",
  );
  await page.goto("/");
  // The title first: a redirect drawn after the stream starts leaves «/» in the address for a moment, so the address is
  // read only once the page has settled on its frame.
  await expect(page.locator('[data-slot="page-header"] h1')).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page, "chua-dang-nhap-giu-khung: chuyển sang trang đăng nhập").toHaveURL(
    /127\.0\.0\.1:\d+\/$/,
  );
  await expect(list(page), "chua-dang-nhap-giu-khung: có danh sách khi chưa đăng nhập").toHaveCount(
    0,
  );
});
