// Today's record frame while the page is read again, signed in, on Postgres (row hom-nay-dung-khung-chung, AC-4, AC-9,
// AC-13): the unit leaves the list, or the inventory, while a call of it is typed; the reading is the frame's own «read again».
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
  type Request,
  type TestInfo,
} from "@playwright/test";

import { dungYen } from "../e2e/dung-yen";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { closeOwner, makeWorld, owner, rows, signedIn, type World } from "./them-can-san";

const NOTE = "[Tên] hẹn chiều mai";

test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");
test.afterAll(closeOwner);

const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
const note = (page: Page) => page.locator('[data-call-field="note"]');
const question = (page: Page) => page.locator('[data-slot="record-leave"]');
const gone = (page: Page) => page.locator('[data-slot="record-gone"]');
const callers = (page: Page) => page.getByRole("button", { name: /^Ghi cuộc gọi · / });
const pathOf = (page: Page) => new URL(page.url()).pathname;
const isReading = (r: Request) =>
  r.headers()["rsc"] === "1" && !r.headers()["next-router-prefetch"];

/** The parts of a unit drawn in the frame's body, by their names; the frame's own head and foot are not of the unit. */
const parts = (page: Page) =>
  frame(page)
    .locator('[data-slot="record-panel-body"]')
    .evaluate((root) =>
      [...root.querySelectorAll("[data-slot]")]
        .filter((el) => el.checkVisibility())
        .map((el) => el.getAttribute("data-slot")!)
        .filter((name) => /^(owner|listing|unit|call)-|^record-(?!panel|gone|leave)/.test(name)),
    );

/** Every unit the list agent keeps has stood at its price for twenty days, so Today asks for a call. */
async function due(w: World): Promise<void> {
  const c = await owner().connect();
  try {
    await c.query("begin");
    await c.query("alter table listings disable trigger listings_price_set_at");
    await c.query(
      `update listings set price_set_at = now() - interval '20 days', last_confirmed_at = null
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'`,
      [w.companyId, w.people.ListAgent!.userId],
    );
    await c.query("alter table listings enable trigger listings_price_set_at");
    await c.query("commit");
  } catch (error) {
    await c.query("rollback");
    throw error;
  } finally {
    c.release();
  }
}

/** Another tab of the same person: the unit is taken off the inventory, or its price is confirmed and Today lets it go. */
async function elsewhere(context: BrowserContext, id: string, what: "removed" | "confirmed") {
  const [now] = await rows<{ version: number; list_price: string }>(
    "select version from listings where id = $1",
    [id],
  );
  const tab = await context.newPage();
  await tab.goto("/inventory");
  const status = await tab.evaluate(
    async ([id, method, body]) =>
      (
        await fetch(`/api/v1/listings/${id}`, {
          method,
          headers: { "content-type": "application/json" },
          body,
        })
      ).status,
    [
      id,
      what === "removed" ? "DELETE" : "PATCH",
      JSON.stringify(
        what === "removed"
          ? { version: now!.version }
          : { version: now!.version, change: { field: "call", outcome: "PriceKept" } },
      ),
    ] as const,
  );
  expect(status, `the scene: the unit was not ${what}`).toBeLessThan(300);
  await tab.close();
}

/** Today, come to from the inventory, with a call of its first unit typed and not saved. */
async function start(browser: Browser, info: TestInfo, tag: string) {
  const w = await makeWorld(info, tag, ["ListAgent"]);
  await due(w);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await page.goto("/inventory");
  await pageReady(page);
  await page.locator('a[href="/"]:visible').first().click();
  await expect(callers(page).first()).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  const listed = await callers(page).count();
  await callers(page).first().click();
  await expect(note(page)).toBeVisible();
  const id = (await frame(page).getAttribute("data-record-id"))!;
  await note(page).fill(NOTE);
  await page.locator('[data-call-choice="keep"]').click();
  await dungYen(page);
  // Read by the names they have now: a name that changed would let «nothing of it is left» pass with everything there.
  expect(await parts(page), "the scene: no part of the record is found").not.toEqual([]);
  return { context, page, id, listed };
}

/** Saves, which the server refuses, then presses «read again» in the frame; the request that read the page. */
async function refusedThenReadAgain(page: Page): Promise<URL> {
  await page.locator('[data-slot="call-save"]').click();
  const failed = page.locator('[data-slot="call-failed"]');
  await expect(failed, "the save was not refused").toBeVisible();
  const reading = page.waitForRequest(isReading);
  await failed.getByRole("button").click();
  const request = await reading;
  // The whole answer, not its first line.
  await (await request.response())?.body();
  await dungYen(page);
  return new URL(request.url());
}

test("the unit left the list: its record and the words stay, and Back is one step", async ({
  browser,
}, info) => {
  const { context, page, id, listed } = await start(browser, info, "roi-ds");
  const before = await parts(page);
  await elsewhere(context, id, "confirmed");
  const read = await refusedThenReadAgain(page);
  await expect(callers(page), "the scene: the unit is still listed").toHaveCount(listed - 1);
  expect(read.searchParams.get("record"), "the page was read without the open record").toBe(id);
  await expect(frame(page)).toHaveAttribute("data-record-id", id);
  await expect(note(page)).toHaveValue(NOTE);
  await expect(gone(page)).toHaveCount(0);
  expect(await parts(page), "parts of the record went").toEqual(expect.arrayContaining(before));

  await page.goBack();
  await expect(question(page), "Back did not ask").toBeVisible();
  await dungYen(page);
  await page.locator('[data-slot="record-leave-drop"]').click();
  await expect(frame(page)).toHaveCount(0);
  expect(pathOf(page), "Back closes the record first").toBe("/");
  await page.goBack();
  await expect.poll(() => pathOf(page), { message: "a step too many" }).toBe("/inventory");
  await context.close();
});

test("the unit was removed: nothing of it is left, and the words stay to be copied", async ({
  browser,
}, info) => {
  const { context, page, id } = await start(browser, info, "go-kho");
  await elsewhere(context, id, "removed");
  const read = await refusedThenReadAgain(page);
  expect(read.searchParams.get("record")).toBe(id);
  await expect(gone(page), "no word of why").toBeVisible();
  await expect(gone(page).getByRole("alert")).not.toBeEmpty();
  const words = gone(page).locator("textarea");
  await expect(words).toHaveValue(new RegExp(NOTE.replace(/[[\]]/g, "\\$&")));
  await expect(words).toHaveAttribute("readonly", "");
  await expect(note(page)).toHaveCount(0);
  expect(await parts(page), "something of the unit is still drawn").toEqual([]);

  await page.keyboard.press("Escape");
  await expect(question(page), "closing drops the words unasked").toBeVisible();
  await dungYen(page);
  await page.locator('[data-slot="record-leave-drop"]').click();
  await expect(frame(page)).toHaveCount(0);
  await page.goBack();
  await expect.poll(() => pathOf(page), { message: "a step too many" }).toBe("/inventory");
  await context.close();
});

test("a unit whose closed listing was entered last: the call is of the row's own, open one", async ({
  browser,
}, info) => {
  const w = await makeWorld(info, "hai-tin", ["ListAgent"]);
  await due(w);
  const [pair] = await rows<{ open: string; closed: string }>(
    `select o.listing_id as open, c.listing_id as closed
       from listing_units o join listing_units c on c.upi = o.upi and c.company_id = o.company_id and not c.open
       join listings l on l.id = o.listing_id
      where o.open and o.company_id = $1 and l.list_agent_user_id = $2 and l.standard_status = 'Active' limit 1`,
    [w.companyId, w.people.ListAgent!.userId],
  );
  expect(pair, "the scene: no unit with two listings").toBeTruthy();
  const c = await owner().connect();
  try {
    // Straight into the table: when a listing was entered is not a thing the product changes.
    await c.query("set session_replication_role = replica");
    await c.query("update listings set created_at = now() where id = $1", [pair!.closed]);
  } finally {
    await c.query("set session_replication_role = origin");
    c.release();
  }
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await page.goto("/");
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  const all = await callers(page).count();
  let at = -1;
  for (let i = 0; i < all && at < 0; i += 1) {
    await callers(page).nth(i).click();
    await expect(note(page)).toBeVisible();
    await dungYen(page);
    if ((await frame(page).getAttribute("data-record-id")) === pair!.open) at = i;
  }
  expect(at, "the scene: the unit is not on Today").toBeGreaterThanOrEqual(0);
  await page.locator('[data-call-choice="keep"]').click();
  await note(page).fill(NOTE);
  const saving = page.waitForResponse((r) => r.request().method() === "PATCH");
  await page.locator('[data-slot="call-save"]').click();
  const saved = await saving;
  expect(new URL(saved.url()).pathname, "the call went to another listing").toContain(pair!.open);
  expect(saved.status()).toBe(200);
  await expect(frame(page)).toHaveCount(0);
  await context.close();
});
