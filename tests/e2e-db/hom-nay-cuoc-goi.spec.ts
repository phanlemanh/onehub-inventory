// Row hom-nay-dung-khung-chung, AC-2 and AC-3 (evals.yaml E2), signed in, on Postgres: a call saved from Today is a call of the unit,
// beside the list at 1440 and in the sheet at 360. In each status Today asks about, every outcome of that status is saved from
// Today and, on a second unit alike, from the unit's record on the inventory: one row of owner_calls each, and the same
// change of the listing, column by column. The list on the screen is then the one the server gives next. Two presses are one
// call; a save that does not go through keeps none; «Không nghe máy» after a price was typed writes the call alone.
import { expect, test, type Page, type TestInfo } from "@playwright/test";

import type { OwnerCallOutcome } from "../../src/generated/ontology";
import { OUTCOMES_BY_STATUS } from "../../src/modules/listings/owner-call";
import { readFirst } from "../e2e/dung-yen";
import {
  as,
  callsOf,
  callSave,
  dueUnits,
  frame,
  keepNothing,
  moneyBox,
  openToday,
  pick,
  PRICE,
  results,
  rowOf,
  type DueStatus,
  quiet,
} from "./hom-nay-san";
import { closeOwner, makeWorld, openInventory, owner, rows, type World } from "./them-can-san";

test.skip(
  ({ viewport }) => ![1440, 360].includes(viewport?.width ?? 0),
  "beside a list, and on a phone",
);
test.afterAll(closeOwner);

const LOWER = 2_850_000_000;
const CLOSE = 2_900_000_000;
/** The server keeps the hour of a call and of the confirmation it makes within one save. */
const SAME_SAVE_MS = 10_000;

interface Listing {
  list_price: string;
  standard_status: string;
  version: number;
  close_price: string | null;
  close_date: string | null;
  withdrawn_reason: string | null;
  confirmed: number;
  priced: number;
}
async function listingOf(id: string): Promise<Listing> {
  return (
    await rows<Listing>(
      `select list_price::text, standard_status, version, close_price::text, close_date::text, withdrawn_reason,
              (extract(epoch from last_confirmed_at) * 1000)::float8 as confirmed,
              (extract(epoch from price_set_at) * 1000)::float8 as priced
         from listings where id = $1`,
      [id],
    )
  )[0]!;
}

/** What one call did to its listing: two units have two clocks, so an hour is read against the call's own. */
function changeOf(before: Listing, after: Listing, calledAt: number) {
  const moved = (was: number, now: number) =>
    now === was
      ? "as it was"
      : Math.abs(now - calledAt) < SAME_SAVE_MS
        ? "at the call"
        : "another hour";
  const { confirmed, priced, version, ...rest } = after;
  return {
    ...rest,
    version: version - before.version,
    last_confirmed_at: moved(before.confirmed, confirmed),
    price_set_at: moved(before.priced, priced),
  };
}
type Change = ReturnType<typeof changeOf>;

const today = async () =>
  (await rows<{ d: string }>("select (now() at time zone 'Asia/Ho_Chi_Minh')::date::text as d"))[0]!
    .d;

/** The change each outcome makes (the contract's table), of a unit in `status`. */
function expected(status: DueStatus, outcome: OwnerCallOutcome, day: string): Change {
  const still: Change = {
    list_price: String(PRICE),
    standard_status: status,
    close_price: null,
    close_date: null,
    withdrawn_reason: null,
    version: 0,
    last_confirmed_at: "as it was",
    price_set_at: "as it was",
  };
  const made = { ...still, version: 1, last_confirmed_at: "at the call" };
  const by: Partial<Record<OwnerCallOutcome, Change>> = {
    PriceLowered: { ...made, list_price: String(LOWER), price_set_at: "at the call" },
    PriceKept: made,
    Deposited: { ...made, standard_status: "Pending" },
    SoldHere: { ...made, standard_status: "Closed", close_price: String(CLOSE), close_date: day },
    SoldElsewhere: {
      ...made,
      standard_status: "Withdrawn",
      withdrawn_reason: "sold_elsewhere",
    },
    OwnerPaused: { ...made, standard_status: "Hold" },
    OwnerChangedMind: {
      ...made,
      standard_status: "Withdrawn",
      withdrawn_reason: "owner_changed_mind",
    },
    DepositFell: { ...made, standard_status: "Active" },
    OwnerResumed: { ...made, standard_status: "Active" },
  };
  return by[outcome] ?? still;
}

/** Nobody answered, or what was said settles nothing of a price: the unit still waits for a call. */
const staysListed = (status: DueStatus, outcome: OwnerCallOutcome) =>
  outcome === "NoAnswer" || (status === "Active" && outcome === "Talked");

const worlds = new Map<string, Promise<World>>();
/** One company at each width: its list agent signs in once. */
function worldOf(info: TestInfo): Promise<World> {
  const have = worlds.get(info.project.name);
  if (have) return have;
  const made = makeWorld(info, "khung-goi", ["ListAgent"]).then(async (w) => {
    await keepNothing(w);
    return w;
  });
  worlds.set(info.project.name, made);
  return made;
}

/** The writes of this listing the page sends. */
function writesOf(page: Page, id: string): unknown[] {
  const sent: unknown[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes(id)) sent.push(r.postDataJSON());
  });
  return sent;
}

async function callFromToday(page: Page, id: string): Promise<void> {
  await rowOf(page, id).getByRole("button").first().click();
  await expect(results(page)).toBeVisible();
  // One place for a call at each width: the record's frame beside a list, a sheet on a phone.
  await expect(frame(page).locator('[data-slot="call-result"]')).toHaveCount(
    page.viewportSize()!.width === 1440 ? 1 : 0,
  );
}

async function callFromInventory(page: Page, id: string): Promise<void> {
  await openInventory(page, `?record=${id}`);
  await page.locator('[data-slot="record-call-open"]').filter({ visible: true }).first().click();
  await expect(results(page)).toBeVisible();
}

/** Makes the choice with what it needs, and saves; resolves once the server answered and the call has closed. */
async function record(page: Page, id: string, status: DueStatus, outcome: OwnerCallOutcome) {
  await pick(page, status, outcome);
  if (outcome === "PriceLowered") await moneyBox(page).fill(String(LOWER));
  if (outcome === "SoldHere") await moneyBox(page).fill(String(CLOSE));
  const answer = page.waitForResponse(
    (r) => r.request().method() === "PATCH" && r.url().includes(id),
  );
  await callSave(page).click();
  expect((await answer).status(), `${status} ${outcome}: the save was refused`).toBe(200);
  await expect(results(page)).toHaveCount(0);
}

/** The one call of a listing, or the sentence the measure is known by. */
async function theCall(id: string, where: string) {
  const calls = await callsOf(id);
  expect(calls.length, `owner_calls: ${calls.length} dòng, ${where}`).toBe(1);
  return calls[0]!;
}

for (const status of ["Active", "Pending", "Hold"] as const)
  test(`${status}: every outcome from Today is one call, and changes the unit as the inventory's does`, async ({
    browser,
  }, info) => {
    test.setTimeout(420_000);
    const w = await worldOf(info);
    const me = w.people.ListAgent!;
    const outcomes = OUTCOMES_BY_STATUS[status];
    const made = await dueUnits(
      w,
      [...outcomes, ...outcomes].map(() => ({ status })),
    );
    const here = made.slice(0, outcomes.length);
    const there = made.slice(outcomes.length);
    const day = await today();
    const { context, page } = await as(browser, info, me);
    const other = await context.newPage();
    await openToday(page);
    for (const [i, outcome] of outcomes.entries())
      await test.step(outcome, async () => {
        const [mine, twin] = [here[i]!, there[i]!];
        const [before, twinBefore] = [await listingOf(mine), await listingOf(twin)];
        await callFromToday(page, mine);
        await record(page, mine, status, outcome);
        const call = await theCall(mine, `${status} ${outcome} từ Hôm nay`);
        expect(call).toMatchObject({ outcome, listing: mine, caller: me.userId });

        await callFromInventory(other, twin);
        await record(other, twin, status, outcome);
        const twinCall = await theCall(twin, `${status} ${outcome} từ Bảng hàng`);

        const change = changeOf(before, await listingOf(mine), call.at);
        expect
          .soft(change, `${outcome}: not the outcome's change`)
          .toEqual(expected(status, outcome, day));
        expect
          .soft(change, `${outcome}: not the change the inventory makes`)
          .toEqual(changeOf(twinBefore, await listingOf(twin), twinCall.at));
        await expect
          .soft(rowOf(page, mine), `${outcome}: the unit on the list after the save`)
          .toHaveCount(staysListed(status, outcome) ? 1 : 0);
      });

    // The next reading of the server says the same of every unit, in the same order.
    const listOnScreen = async () =>
      (
        await page
          .locator("[data-listing]")
          .evaluateAll((all) => all.map((el) => el.getAttribute("data-listing")!))
      ).filter((id) => here.includes(id));
    const before = await listOnScreen();
    await openToday(page);
    await expect(rowOf(page, before[0]!)).toBeVisible();
    expect(await listOnScreen(), "the server's next list is another").toEqual(before);
    await context.close();
  });

test("the one unit that waited: «Cọc bể» takes it off both frames, now and at the next reading", async ({
  browser,
}, info) => {
  const w = await makeWorld(info, "khung-coc", ["ListAgent"]);
  await keepNothing(w);
  const [only] = await dueUnits(w, [{ status: "Pending" }]);
  const { context, page } = await as(browser, info, w.people.ListAgent!);
  await openToday(page);
  await callFromToday(page, only!);
  await record(page, only!, "Pending", "DepositFell");
  await theCall(only!, "Cọc bể ở căn duy nhất");
  await expect(rowOf(page, only!)).toHaveCount(0);
  await openToday(page);
  await expect(page.locator('[data-slot="today-list"]')).toBeVisible();
  await expect(rowOf(page, only!)).toHaveCount(0);
  await context.close();
});

test("two presses of the save are one call", async ({ browser }, info) => {
  const w = await worldOf(info);
  const wide = info.project.use.viewport?.width === 1440;
  // «Không nghe máy» leaves the version as it is, so the server alone would keep the second one too.
  const [mouse, keys] = await dueUnits(w, [{ status: "Active" }, { status: "Active" }]);
  const { context, page } = await as(browser, info, w.people.ListAgent!);
  await openToday(page);
  const again = async (id: string, twice: () => Promise<void>) => {
    const sent = writesOf(page, id);
    await callFromToday(page, id);
    await pick(page, "Active", "NoAnswer");
    await twice();
    await expect(results(page)).toHaveCount(0);
    await quiet(page);
    expect(sent, "the page sent more than one call").toHaveLength(1);
    await theCall(id, "bấm lưu hai lần liền");
  };
  await again(mouse!, () => callSave(page).dblclick());
  if (wide)
    await again(keys!, async () => {
      await page.keyboard.press("Control+Enter");
      await page.keyboard.press("Control+Enter");
    });
  await context.close();
});

test("«Không nghe máy» once a price was typed: the call alone, no column of the unit", async ({
  browser,
}, info) => {
  const w = await worldOf(info);
  const [id] = await dueUnits(w, [{ status: "Active" }]);
  const before = await listingOf(id!);
  const { context, page } = await as(browser, info, w.people.ListAgent!);
  await openToday(page);
  const sent = writesOf(page, id!);
  await callFromToday(page, id!);
  await pick(page, "Active", "PriceLowered");
  await moneyBox(page).fill(String(LOWER));
  await record(page, id!, "Active", "NoAnswer");
  expect(await theCall(id!, "«Không nghe máy» sau khi gõ giá")).toMatchObject({
    outcome: "NoAnswer",
  });
  expect(sent).toEqual([
    { version: before.version, change: { field: "call", outcome: "NoAnswer" } },
  ]);
  expect(await listingOf(id!)).toEqual(before);
  await expect(rowOf(page, id!)).toHaveCount(1);
  await context.close();
});

test("a save that does not go through keeps no call, and what was typed stays", async ({
  browser,
}, info) => {
  const w = await worldOf(info);
  const me = w.people.ListAgent!;
  const [id] = await dueUnits(w, [{ status: "Active" }]);
  const { context, page } = await as(browser, info, me);
  const roles = (held: string) =>
    owner().query("update company_members set roles = $3 where company_id = $1 and user_id = $2", [
      w.companyId,
      me.userId,
      held,
    ]);
  await openToday(page);
  await callFromToday(page, id!);
  await pick(page, "Active", "PriceLowered");
  await moneyBox(page).fill(String(LOWER));
  const before = await listingOf(id!);
  const why = page.locator('[data-slot="call-failed"], [data-slot="call-problem"]');

  const refused = async (what: string, status: number | null, says: RegExp) => {
    const answer =
      status === null
        ? null
        : page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes(id!));
    await callSave(page).click();
    if (answer) expect((await answer).status(), `the scene: ${what}`).toBe(status);
    await expect(why, what).toHaveText(says);
    const calls = await callsOf(id!);
    expect(calls.length, `owner_calls: ${calls.length} dòng khi ${what}`).toBe(0);
    await expect(moneyBox(page), what).toHaveValue(String(LOWER));
    await expect(results(page).locator('[data-call-outcome="PriceLowered"]'), what).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // A press right after a sentence came up is not one made after reading it.
    await readFirst(page);
  };

  await context.setOffline(true);
  await refused("mất mạng", null, /mất kết nối mạng/);
  await context.setOffline(false);
  await page.route(
    `**/api/v1/listings/${id}`,
    (r) =>
      r.continue({
        postData: JSON.stringify({ version: before.version, change: { khong: "hop-le" } }),
      }),
    { times: 1 },
  );
  await refused("400", 400, /^Chưa lưu: /);
  await roles("{CompanyAdmin}");
  try {
    await refused("403", 403, /vai hiện tại không được sửa/);
  } finally {
    await roles("{ListAgent}");
  }
  expect(await listingOf(id!), "a refused call changed the unit").toEqual(before);
  await owner().query("update listings set version = version + 1 where id = $1", [id]);
  await refused("409", 409, /vừa đổi từ chỗ khác/);
  expect(await listingOf(id!)).toEqual({ ...before, version: before.version + 1 });
  await context.close();
});
