// Row mot-lan-luu-mot-dong (E4, and the pictures of E8), signed in, on the lane's Postgres. The server really keeps the call and
// only then is its answer cut off, so the table holds one call before «Lưu» is pressed again. The places that record a call:
// the call mode of a record (1440), the result sheet of a record (360), and Today's two lists, whose button opens the unit's
// record in its call mode beside the list (1440) and the sheet on a phone (360).
// Test data only: «[Tên]», «@example.test».
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";

import type { OwnerCallOutcome } from "../../src/generated/ontology";
import { CALL_COPY as C } from "../../src/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY as M } from "../../src/modules/listings/ui/record-parts/call-mode-copy";
import { HISTORY_COPY } from "../../src/modules/listings/ui/history-copy";
import { dungYen, pressAnswer, readFirst } from "../e2e/dung-yen";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";

import {
  closeOwner,
  freeUnits,
  makeWorld,
  openInventory,
  owner,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

let world: World;
let signed: Awaited<ReturnType<BrowserContext["storageState"]>>;
// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "each case opens the widths it needs");
  test.setTimeout(120_000);
});
test.beforeAll(async ({ browser }, info) => {
  if (info.project.name !== "1440") return;
  test.setTimeout(240_000);
  world = await makeWorld(info, "mld", ["ListAgent"]);
  const { context } = await signedIn(browser, info, world, "ListAgent");
  signed = await context.storageState();
  await context.close();
});
test.afterAll(closeOwner);

const PRICE = 3_000_000_000;
const LOWER = "2,9 tỷ";
/** Longer than the reminder of a paused unit (30 days) and than a price stands before Today asks about it (10). */
const DAYS = 40;

/** A unit the list agent keeps, ready to go on sale, in its status and at its price for `DAYS` days. */
async function unit(status: "Active" | "Hold"): Promise<string> {
  const [free] = await freeUnits(world, 1);
  const keeper = world.people.ListAgent!;
  const db = await owner().connect();
  try {
    await db.query("begin");
    const id = (
      await db.query<{ id: string }>(
        `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
           occupant_type, list_agent_user_id, list_agent_full_name, original_entry_timestamp, last_confirmed_at)
         values (gen_random_uuid(), $1, $2, $3, 'Sổ hồng', 'Excluded', 'Furnished', 'Owner', $4, $5,
           now() - make_interval(days => $6), now() - make_interval(days => $6))
         returning id::text`,
        [world.companyId, status, PRICE, keeper.userId, keeper.name, DAYS],
      )
    ).rows[0]!.id;
    await db.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, world.companyId, free!.upi],
    );
    // The trigger writes the hour the price was set as the row comes in: aged with it off, in this transaction alone.
    await db.query("alter table listings disable trigger listings_price_set_at");
    await db.query(
      "update listings set price_set_at = now() - make_interval(days => $2) where id = $1",
      [id, DAYS],
    );
    await db.query("alter table listings enable trigger listings_price_set_at");
    await db.query("commit");
    return id;
  } catch (error) {
    await db.query("rollback");
    throw error;
  } finally {
    db.release();
  }
}
/** What the table holds of a unit; the hours as a clock in Vietnam shows them. */
const kept = async (id: string) =>
  (
    await rows<{ calls: number; floors: number; prices: number; hours: string[] | null }>(
      `select (select count(*)::int from owner_calls where listing_id = $1) as calls,
              (select count(*)::int from owner_floor_prices where listing_id = $1) as floors,
              (select count(*)::int from listing_events where listing_id = $1 and kind = 'PriceChanged') as prices,
              (select array_agg(to_char(called_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI') order by called_at desc)
                 from owner_calls where listing_id = $1) as hours`,
      [id],
    )
  )[0]!;
async function holds(where: string, id: string, calls: number): Promise<void> {
  const now = (await kept(id)).calls;
  expect(now, `${where}: ${now} calls in the table, not ${calls}`).toBe(calls);
}

const PLACES = {
  "the call mode, 1440": { width: 1440, height: 900, today: false, mode: true },
  "the sheet of the record, 360": { width: 360, height: 800, today: false, mode: false },
  "Today, 1440": { width: 1440, height: 900, today: true, mode: true },
  "Today, 360": { width: 360, height: 800, today: true, mode: false },
} as const;
type Where = keyof typeof PLACES;
const everywhere = Object.keys(PLACES) as Where[];

/** The page of a place, on a computer whose clock is not the one of Vietnam: the hour asked about is Vietnam's all the same. */
async function openPlace(browser: Browser, where: Where, id: string): Promise<Page> {
  const { width, height } = PLACES[where];
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL!,
    storageState: signed,
    viewport: { width, height },
    timezoneId: "America/New_York",
  });
  const page = await context.newPage();
  await toPlace(page, where, id);
  return page;
}
async function toPlace(page: Page, where: Where, id: string): Promise<void> {
  if (!PLACES[where].today) return openInventory(page, `?record=${id}`);
  await page.goto("/");
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
const panel = (page: Page) => page.locator('[data-slot="call-result"]');
async function openCall(page: Page, where: Where, id: string): Promise<void> {
  await (
    PLACES[where].today
      ? page.locator(`[data-listing="${id}"]`).filter({ visible: true }).getByRole("button").first()
      : page.locator('[data-slot="record-call-open"]')
  ).click();
  await expect(panel(page)).toBeVisible();
  await expect(page.locator('[data-record-mode="call"]')).toHaveCount(PLACES[where].mode ? 1 : 0);
  await dungYen(page);
}
const saveButton = (page: Page, where: Where) =>
  PLACES[where].mode
    ? page.locator('[data-slot="call-save"]')
    : page.getByRole("button", { name: C.save, exact: true });
const closed = (page: Page) => expect(panel(page)).toHaveCount(0);
const problem = (page: Page) =>
  page.locator('[data-slot="call-failed"], [data-slot="call-problem"]').filter({ visible: true });
const question = (page: Page) =>
  page.locator('[data-slot="call-ask"], [data-slot="call-problem"]').filter({ visible: true });
const more = (page: Page) => page.getByRole("button", { name: C.confirmOnceMore, exact: true });
/** `typed`: a price was, so «Bỏ thay đổi?» comes first. */
async function leave(page: Page, where: Where, typed = false): Promise<void> {
  await (
    PLACES[where].mode
      ? page.locator('[data-slot="call-cancel"]')
      : page.getByRole("button", { name: C.cancel, exact: true })
  ).click();
  if (typed) await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
  await closed(page);
  // What stood under the sheet takes no press right after it closes (src/components/candidate/second-press.ts).
  await readFirst(page);
}

type What = "nobody answered" | "a lower price" | "a result that moves the unit" | "a floor price";
async function pick(page: Page, where: Where, what: What): Promise<void> {
  const { today, mode } = PLACES[where];
  if (what === "nobody answered")
    await panel(page)
      .locator(today ? '[data-call-outcome="NoAnswer"]' : '[data-call-choice="no-answer"]')
      .click();
  else if (what === "a lower price") {
    await panel(page).locator('[data-call-choice="lower"]').click();
    await (
      mode ? page.locator('[data-call-field="price"]') : panel(page).locator("input").first()
    ).fill(LOWER);
  } else if (what === "a floor price") {
    await panel(page).locator('[data-call-choice="keep"]').click();
    await page.getByRole("tab", { name: "So giá" }).click();
    await page.locator("#call-floor-new").fill("2,6 tỷ");
  } else if (today) await panel(page).locator('[data-call-outcome="OwnerChangedMind"]').click();
  else {
    await panel(page).locator('[data-call-choice="deal"]').click();
    await panel(page)
      .locator('[data-call-deal], fieldset [data-call-outcome="Deposited"]')
      .first()
      .click();
  }
}

/** The next save is kept by the server, and its answer never comes. */
async function loseNextAnswer(page: Page): Promise<void> {
  await page.route(
    "**/api/v1/listings/*",
    async (route) => {
      if (route.request().method() !== "PATCH") return route.fallback();
      const answer = await route.fetch();
      expect(answer.status(), await answer.text()).toBe(200);
      await route.abort("connectionreset");
    },
    { times: 1 },
  );
}
const AGAIN = (where: Where) => C.pressAgain("offline", PLACES[where].mode ? M.save : C.save);
const LOOK = "Xem «Lịch sử» của căn trước khi ghi lại";
const QUESTION = (outcome: OwnerCallOutcome, hour: string) =>
  `Bạn vừa ghi «${C.outcome(outcome)}» cho căn này lúc ${hour}. Ghi thêm một cuộc nữa?`;

async function loseOne(page: Page, where: Where, id: string, what: What): Promise<void> {
  await openCall(page, where, id);
  await pick(page, where, what);
  await loseNextAnswer(page);
  await saveButton(page, where).click();
  await expect(problem(page)).toContainText(AGAIN(where));
  await holds(where, id, 1);
  await readFirst(page);
}

/** One line of a call in the history of the unit's record. */
async function historyShowsOne(page: Page, id: string, outcome: OwnerCallOutcome): Promise<void> {
  // Beside Today's list the record closes with its call and the browser steps back to the list: until it is there the address
  // still names a record that is no longer on the page.
  if (new URL(page.url()).pathname !== "/inventory") {
    await expect(page.locator('[data-slot="record-panel"]')).toHaveCount(0);
    await expect(page).not.toHaveURL(/[?&]record=/);
  }
  if (!page.url().includes(`record=${id}`)) await openInventory(page, `?record=${id}`);
  const lines = page.locator('[data-slot="record-panel"] [data-history-item^="c-"]');
  await expect(lines).toHaveCount(1);
  await expect(lines.first()).toContainText(HISTORY_COPY.call(C.outcome(outcome)));
}

const RESULT: Record<What, (where: Where) => OwnerCallOutcome> = {
  "nobody answered": () => "NoAnswer",
  "a lower price": () => "PriceLowered",
  "a floor price": () => "PriceKept",
  "a result that moves the unit": (where) =>
    PLACES[where].today ? "OwnerChangedMind" : "Deposited",
};
const statusAt = (where: Where) => (PLACES[where].today ? "Hold" : "Active");

for (const where of everywhere) {
  // A paused unit takes no lower price and no price kept; Today's own «Hạ giá» stands below.
  const said: What[] = PLACES[where].today
    ? ["nobody answered", "a result that moves the unit"]
    : ["nobody answered", "a lower price", "a result that moves the unit"];
  if (PLACES[where].mode && !PLACES[where].today) said.push("a floor price");
  for (const what of said)
    test(`${where} · ${what}: the answer is lost, pressed again it is one call`, async ({
      browser,
    }) => {
      const id = await unit(statusAt(where));
      const page = await openPlace(browser, where, id);
      await loseOne(page, where, id, what);
      await saveButton(page, where).click();
      await closed(page);
      await holds(where, id, 1);
      expect((await kept(id)).floors, "floor prices of the one call").toBe(
        what === "a floor price" ? 1 : 0,
      );
      await historyShowsOne(page, id, RESULT[what](where));
      await page.context().close();
    });

  test(`${where} · left and opened again: asked with its hour, one more only when agreed`, async ({
    browser,
  }) => {
    const id = await unit(statusAt(where));
    const page = await openPlace(browser, where, id);
    await loseOne(page, where, id, "nobody answered");
    await leave(page, where);
    await openCall(page, where, id);
    await pick(page, where, "nobody answered");
    await saveButton(page, where).click();
    await expect(more(page)).toBeVisible();
    await expect(question(page)).toContainText(QUESTION("NoAnswer", (await kept(id)).hours![0]!));
    await holds(where, id, 1);
    await readFirst(page);
    await more(page).click();
    await closed(page);
    await holds(where, id, 2);
    await page.context().close();
  });

  test(`${where} · the lost call moved the unit, then other words: look once, then kept with no reload`, async ({
    browser,
  }) => {
    const id = await unit(statusAt(where));
    const page = await openPlace(browser, where, id);
    await loseOne(page, where, id, "a result that moves the unit");
    await pick(page, where, "nobody answered");
    await saveButton(page, where).click();
    await expect(problem(page)).toContainText(LOOK);
    await holds(where, id, 1);
    await readFirst(page);
    await saveButton(page, where).click();
    await closed(page);
    await holds(where, id, 2);
    await page.context().close();
  });

  test(`${where} · two real calls one after the other: two, and no question`, async ({
    browser,
  }) => {
    const id = await unit(statusAt(where));
    const page = await openPlace(browser, where, id);
    for (const calls of [1, 2]) {
      await openCall(page, where, id);
      await pick(page, where, "nobody answered");
      await saveButton(page, where).click();
      await closed(page);
      await holds(where, id, calls);
    }
    await page.context().close();
  });

  test(`${where} · the page loaded anew: asked with Vietnam's hour, «Thôi» keeps one, agreed keeps two`, async ({
    browser,
  }) => {
    const id = await unit(statusAt(where));
    const page = await openPlace(browser, where, id);
    await openCall(page, where, id);
    await pick(page, where, "nobody answered");
    await saveButton(page, where).click();
    await closed(page);
    const hour = (await kept(id)).hours![0]!;
    for (const agrees of [false, true]) {
      await toPlace(page, where, id);
      await openCall(page, where, id);
      await pick(page, where, "nobody answered");
      await saveButton(page, where).click();
      await expect(more(page)).toBeVisible();
      await expect(question(page)).toContainText(QUESTION("NoAnswer", hour));
      await readFirst(page);
      if (agrees) {
        await more(page).click();
        await closed(page);
      } else await leave(page, where);
      await holds(where, id, agrees ? 2 : 1);
    }
    await page.context().close();
  });
}

for (const where of everywhere.filter((w) => !PLACES[w].today))
  test(`${where} · a lower price lost, the data read again, opened again: look first, and one call`, async ({
    browser,
  }) => {
    const id = await unit("Active");
    const page = await openPlace(browser, where, id);
    await loseOne(page, where, id, "a lower price");
    await leave(page, where, true);
    // The page reads its data again as it does by itself after a save (`router.refresh`); what it remembers stays.
    await page.evaluate(() =>
      (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
    );
    // The price at the head, not the line of the history: that one is read on its own, sooner.
    await expect(page.locator('[data-slot="record-price"]')).toContainText("2,9");
    await openCall(page, where, id);
    await pick(page, where, "a lower price");
    await saveButton(page, where).click();
    await expect(problem(page)).toContainText(LOOK);
    await holds(where, id, 1);
    await page.context().close();
  });

for (const where of everywhere.filter((w) => PLACES[w].today))
  test(`${where} · «Hạ giá» of «Gọi chỉnh giá»: its answer is lost, pressed again it is one call and the price fell once`, async ({
    browser,
  }) => {
    const id = await unit("Active");
    const page = await openPlace(browser, where, id);
    await loseOne(page, where, id, "a lower price");
    await saveButton(page, where).click();
    await closed(page);
    expect(await kept(id)).toMatchObject({ calls: 1, prices: 1 });
    await historyShowsOne(page, id, "PriceLowered");
    await page.context().close();
  });

test("shots · the four sentences, for a person to look at", async ({ browser }) => {
  const into = process.env["MLD_SHOTS"];
  test.skip(!into, "pictures are taken when a folder is named");
  mkdirSync(into!, { recursive: true });
  for (const [where, scheme] of [
    ["the call mode, 1440", "light"],
    ["the sheet of the record, 360", "dark"],
  ] as const) {
    const id = await unit("Active");
    const page = await openPlace(browser, where, id);
    await page.emulateMedia({ colorScheme: scheme });
    const shoot = async (name: string) => {
      await dungYen(page);
      await chupAnh(page, { path: join(into!, `${name}-${PLACES[where].width}-${scheme}.png`) });
    };
    await loseOne(page, where, id, "nobody answered");
    await shoot("lost");
    await leave(page, where);
    await openCall(page, where, id);
    await pick(page, where, "nobody answered");
    await saveButton(page, where).click();
    await expect(more(page)).toBeVisible();
    await shoot("asked");
    // The page anew knows of no call; this one is left before the server says it has one like it.
    await toPlace(page, where, id);
    await openCall(page, where, id);
    await pick(page, where, "nobody answered");
    let go = () => {};
    const left = new Promise<void>((resolve) => (go = resolve));
    await page.route(
      "**/api/v1/listings/*",
      async (route) => {
        if (route.request().method() !== "PATCH") return route.fallback();
        await left;
        await route.continue();
      },
      { times: 1 },
    );
    await saveButton(page, where).click();
    await leave(page, where);
    go();
    const notice = page.getByText("Chưa ghi thêm cuộc gọi của").first();
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(`lúc ${(await kept(id)).hours![0]!}`);
    await holds(where, id, 1);
    await shoot("left");
    // A result the unit takes once: told when it was saved, with nothing to agree to.
    const taken = await unit("Active");
    await toPlace(page, where, taken);
    await loseOne(page, where, taken, "a result that moves the unit");
    await leave(page, where);
    await openCall(page, where, taken);
    await pick(page, where, "a result that moves the unit");
    await saveButton(page, where).click();
    await expect(question(page)).toContainText("Bạn vừa ghi");
    await expect(more(page)).toHaveCount(0);
    await holds(where, taken, 1);
    await shoot("once");
    await page.context().close();
  }
});
