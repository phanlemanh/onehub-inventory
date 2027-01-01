// What the browser tests of row ZL-6 share: the brokerage of ZL-3 with reading turned on, a stand-in for Claude that says what
// each reply means, owners whose units are worth 4,2 tỷ, and what a person sees under a message. No test here calls Claude.
import { randomUUID } from "node:crypto";

import { expect, type Browser, type Page, type Route } from "@playwright/test";

import { CLAUDE_PORT } from "../../playwright.db.config";
import {
  startFakeClaude,
  type FakeAnswer,
  type FakeClaude,
  type SeenRequest,
} from "../support/fake-claude-server";
import { pressAnswer, readFirst } from "../e2e/dung-yen";
import { callOpens } from "../e2e/goi-y-tra-loi-cuoc-goi";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { type Crew, into, type Scenes, talkOf, writes } from "./giao-san";
import { door, entryOf, openInbox, PHONE } from "./hop-thu-san";
import { sleep, until } from "./zalo-san";

/** The page looks again by itself every few seconds, and an owner counts as done 20 seconds after their last line. */
export const LOOKED_MS = 60_000;
/** Tỷ đồng, as a whole number: 4.1 times a thousand million is not one. */
export const ty = (n: number) => Math.round(n * 1_000_000_000);

/** What the machine reads in a reply that holds these words; in any other it reads nothing. */
export type Reads = Record<string, FakeAnswer | [outcome: string, priceWords?: string]>;
export type Desk = Crew & {
  machine: FakeClaude;
  /** Adds to what the machine understands. */
  reads(more: Reads): void;
};

/** What was sent to the machine: the question before the reply, and the reply. */
export const wordsIn = (request: SeenRequest) =>
  JSON.parse(String(request.body.messages?.[0]?.content)) as {
    asked: string | null;
    said: string[];
  };

const answerOf = (is: Reads[string]): FakeAnswer =>
  Array.isArray(is) ? { as: "json", value: { outcome: is[0], priceWords: is[1] ?? null } } : is;

/** Adds a scene to those of its file: with the machine there, the service running and connected, and reading on. */
export const desk =
  (all: Scenes) =>
  (
    name: string,
    ms: number,
    run: (page: Page, w: Desk, browser: Browser) => Promise<void>,
    { reading = true } = {},
  ): void =>
    into(all)(name, ms, async (page, w, browser) => {
      const known: Reads = {};
      // A press that never lands is said after a minute, with what stood in its way, and not when the whole scene runs out.
      const newContext = browser.newContext.bind(browser);
      page.context().setDefaultTimeout(LOOKED_MS);
      browser.newContext = async (options) => {
        const context = await newContext(options);
        context.setDefaultTimeout(LOOKED_MS);
        return context;
      };
      const machine = await startFakeClaude((request) => {
        const said = wordsIn(request).said.join("\n");
        const found = Object.keys(known).find((words) => said.includes(words));
        return answerOf(found === undefined ? ["none"] : known[found]!);
      }, CLAUDE_PORT);
      try {
        if (reading) await turn(w, true);
        w.startService();
        await w.connect();
        await run(
          page,
          { ...w, machine, reads: (more) => void Object.assign(known, more) },
          browser,
        );
      } finally {
        browser.newContext = newContext;
        await machine.stop();
      }
    });

/** Turns reading on or off as the company admin, past the door that asks for the marks. */
export const turn = (w: Crew, on: boolean) =>
  w.owner.query(
    `insert into owner_reply_switches (company_id, reading, changed_by, changed_name) values ($1, $2, $3, $4)
     on conflict (company_id) do update set reading = excluded.reading`,
    [w.companyId, on, w.Q.id, w.Q.name],
  );

export type Told = {
  user: string;
  phone: string;
  contactId: string;
  listing: string;
  code: string;
};
/** An owner of a unit of `keeper` at 4,2 tỷ, whose number Zalo tells. */
export async function seller(
  w: Desk,
  n: number,
  code: string,
  { keeper = w.D, price = ty(4.2), name = `Chu${n}`, status = "Active" } = {},
): Promise<Told> {
  const phone = PHONE(n);
  const user = `zalo-chu-${n}`;
  const contactId = await w.contact(name, [phone]);
  const listing = await w.unit(keeper, code, [contactId], { price });
  if (status !== "Active")
    await w.owner.query(
      // What a unit that is sold or taken off has to say, as its own rule asks (migration 013).
      `update listings set standard_status = $2,
              close_price = case when $2 = 'Closed' then list_price end,
              close_date = case when $2 = 'Closed' then current_date - 9 end,
              withdrawn_reason = case when $2 = 'Withdrawn' then 'owner_changed_mind' end
        where id = $1`,
      [listing, status],
    );
  w.zalo.addPerson({ user, phone, shows: phone, name: `[Tên] Zalo ${n}` });
  return { user, phone, contactId, listing, code };
}
/** The owner writes these lines, and then nothing for 25 seconds; gives the conversation. */
export async function said(w: Desk, a: { user: string }, ...lines: string[]): Promise<string> {
  for (const line of lines) await writes(w, a.user, line);
  await w.pass(25);
  return talkOf(w, a.user);
}

// The screen, by the words the owner approved

export const offer = (page: Page) => page.getByRole("group", { name: "Gợi ý từ tin này" });
/** The suggestion under this very message, and under no other. */
export const offerUnder = (page: Page, text: string) =>
  entryOf(page, text)
    .locator("xpath=following-sibling::*[@data-slot='reply-block']")
    .getByRole("group", { name: "Gợi ý từ tin này" });
export const press = (page: Page, name: string) =>
  offer(page).getByRole("button", { name, exact: true });
/** «Sửa», or the button in its place where the call has to be looked at first; the call opens where this size takes it. */
export async function edit(page: Page, name = "Sửa"): Promise<void> {
  await pressAnswer(press(page, name));
  await callOpens(page);
}
export const RECORD = "Ghi kết quả";

/** Opens the conversation and waits until these words stand in the suggestion. */
export async function offered(
  page: Page,
  a: { contactId: string },
  words: string,
  message: string,
) {
  await openInbox(page, a);
  await expect(offer(page).getByText(words), message).toBeVisible({ timeout: LOOKED_MS });
}
export const says = (page: Page, sentence: string | RegExp, message = String(sentence)) =>
  expect(page.getByRole("log").getByText(sentence).first(), message).toBeVisible({
    timeout: LOOKED_MS,
  });
/** The person has the conversation open long enough for a suggestion to have come, and none did. */
export async function nothingOffered(page: Page, w: Desk, message: string): Promise<void> {
  await w.asked(2);
  await expect(offer(page), message).toHaveCount(0);
}

/** Writes «Giữ giá» down by hand, as before this row: the record of the unit, its call button, the key and «Lưu». */
export async function callByHand(page: Page, w: Desk, listing: string, message: string) {
  const before = await callsOf(w, listing);
  await page.goto(`/inventory?record=${listing}`);
  await page.locator('[data-slot="record-call-open"]').filter({ visible: true }).first().click();
  await expect(page.locator('[data-slot="call-result"]').first(), message).toBeFocused();
  await page.keyboard.press("g");
  await page.keyboard.press("Control+Enter");
  await until(
    async () => (await callsOf(w, listing)).length === before.length + 1,
    `a call by hand was not saved: ${message}`,
    LOOKED_MS,
  );
  expect(await callsOf(w, listing), message).toEqual([
    ...before,
    { outcome: "PriceKept", source: "Call", note: null },
  ]);
}

/** Asks the door of the suggestion as the person of `page`. */
export const askDoor = (page: Page, talk: string) =>
  door(page, "POST", `/conversations/${talk}/reply`, { about: null });
type Offered = { listingId: string; version: number; outcome: string; to: number | null };
/** What the screen would send for one unit of the suggestion this person is given by the door. */
export async function pressBody(page: Page, talk: string, listing?: string) {
  const { body, text } = await askDoor(page, talk);
  const of = body["suggestion"] as
    | { id: string; offers: { kind: "one"; offer: Offered } | { kind: "pick"; offers: Offered[] } }
    | null
    | undefined;
  if (!of) throw new Error(`nothing is suggested: ${text}`);
  const offers = of.offers.kind === "one" ? [of.offers.offer] : of.offers.offers;
  const one = listing ? offers.find((offer) => offer.listingId === listing) : offers[0];
  if (!one) throw new Error(`nothing is suggested for this unit: ${text}`);
  const { listingId, version, outcome, to } = one;
  return {
    ...{ requestId: randomUUID(), suggestionId: of.id, listingId, version },
    ...{ as: "offered", outcome, price: to },
  };
}
/** Turned away, and not by a server that fell over: a 500 is no refusal. */
export const turnedAway = (status: number) => status >= 400 && status < 500;
export const recordDoor = (page: Page, talk: string, body: object) =>
  door(page, "POST", `/conversations/${talk}/reply/record`, body);

/** The doors of the suggestion, as the browser calls them. */
export const READS = /\/api\/v1\/messaging\/conversations\/[^/]+\/reply$/;
export const RECORDS = /\/api\/v1\/messaging\/conversations\/[^/]+\/reply\/record$/;
/** What happens to the next press on its way; those after it go through. */
export const onPress = (page: Page, run: (route: Route) => Promise<void>) =>
  page.route(RECORDS, run, { times: 1 });
/** `change` happens while the next press is on its way; gives what the page is told there is to suggest after it. */
export const readAfter = (page: Page, change: () => Promise<unknown>) =>
  new Promise<{ suggestion: object | null }>((told, broken) => {
    void onPress(page, async (route) => {
      try {
        await change();
        const read = page.waitForResponse(READS, { timeout: LOOKED_MS });
        await route.continue();
        told((await (await read).json()) as { suggestion: object | null });
      } catch (error) {
        broken(error as Error);
      }
    });
  });
/** The connection is gone for every press until `back` is called: the first one was heard by the server, or was not. */
export async function cutPresses(page: Page, heard: boolean): Promise<{ back(): Promise<void> }> {
  let first = true;
  const cut = async (route: Route) => {
    if (first && heard) {
      first = false;
      const answer = await route.fetch();
      expect(answer.status(), await answer.text()).toBe(200);
    }
    await route.abort("connectionreset");
  };
  await page.route(RECORDS, cut);
  return { back: () => page.unroute(RECORDS, cut) };
}
/** Where a page reads its conversation again by itself, every few seconds: the inbox, and the drawer of Today. */
const TALKS = /\/api\/v1\/messaging\/(inbox|conversations|asks)\/[^/?]+(\?.*)?$/;
/**
 * From here the page asks for its conversation again and hears nothing, until `tells` is called, which is done once it has heard.
 * `asked`: resolves when it has asked at least once, so what stands there by then is what it knew before.
 */
export async function untold(page: Page) {
  let letThrough = () => {};
  let heard = () => {};
  const open = new Promise<void>((go) => (letThrough = go));
  const asked = new Promise<void>((go) => (heard = go));
  const hold = async (route: Route) => {
    if (route.request().method() === "GET") {
      heard();
      await open;
    }
    await route.continue();
  };
  await page.route(TALKS, hold);
  return {
    asked: () => asked,
    tells: async () => {
      const read = page.waitForResponse(TALKS, { timeout: LOOKED_MS });
      letThrough();
      await read;
      await page.unroute(TALKS, hold);
    },
  };
}
/** The next answer of this door comes three seconds late; done once the page has it. */
export const late = (page: Page, doors: RegExp) =>
  new Promise<void>((arrived, broken) => {
    void page.route(
      doors,
      async (route) => {
        try {
          const answer = await route.fetch();
          await sleep(3_000);
          await route.fulfill({ response: answer });
          arrived();
        } catch (error) {
          broken(error as Error);
        }
      },
      { times: 1 },
    );
  });

// Today, whose rows open the drawer of row ZL-5

/**
 * The units of this company are work for Today: their price has stood for twenty days, and one that waits has waited for forty.
 * None of it is a change of the unit, which would be newer than what its owner wrote.
 */
export async function due(w: Desk): Promise<void> {
  await w.owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    await w.owner.query(
      `update listings set price_set_at = now() - interval '20 days', original_entry_timestamp = now() - interval '40 days'
        where company_id = $1`,
      [w.companyId],
    );
  } finally {
    await w.owner.query("alter table listings enable trigger listings_price_set_at");
  }
}
export async function openToday(page: Page): Promise<void> {
  await page.goto("/");
  await pageReady(page);
  // The badge of the dev server lies over the foot of a sheet on a phone; a product that is built has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await expect(page.getByRole("heading", { name: "Hôm nay", exact: true })).toBeVisible();
}
/** The row of a unit, in either frame. */
export const workOf = (page: Page, { listing }: { listing: string }) =>
  page.locator(`[data-listing="${listing}"]`).filter({ visible: true });
/** The button of a row that opens the drawer. */
export const askOf = (page: Page, of: { listing: string }) =>
  workOf(page, of).getByRole("button", { name: /^Nhắn · / });
/** What the drawer holds, seen or not: on a computer it stays in the frame, unseen, while the unit's record stands there. */
export const inDrawer = (page: Page) => page.locator('[data-slot="ask-panel"]');
/** The drawer, as long as a person sees it. The frame around it is there for the unit's record too, so it alone says nothing. */
export const drawer = (page: Page) =>
  page.getByRole("dialog").filter({ has: inDrawer(page).filter({ visible: true }) });
export async function openAsk(page: Page, of: { listing: string }): Promise<void> {
  await askOf(page, of).click();
  await expect(drawer(page)).toBeVisible();
}
/** Closes the drawer; with words typed into its box it asks first. */
export async function closeAsk(page: Page, { typed = false } = {}): Promise<void> {
  await drawer(page).getByRole("button", { name: "Đóng", exact: true }).click();
  if (typed)
    await pressAnswer(page.getByRole("alertdialog").getByRole("button", { name: "Bỏ thay đổi" }));
  await expect(inDrawer(page)).toHaveCount(0);
}
/** Opens the drawer of this unit and waits until these words stand in the suggestion. */
export async function offeredToday(
  page: Page,
  of: { listing: string },
  words: string,
  message: string,
): Promise<void> {
  await openAsk(page, of);
  await expect(offer(page).getByText(words), message).toBeVisible({ timeout: LOOKED_MS });
  // «Bỏ qua» comes up right where «Nhắn» was: pressed at once it is the second click of a double click, which is dropped.
  await readFirst(page);
}

/** Changes the unit as its keeper does from another screen. */
async function changeUnit(page: Page, listing: string, version: number, change: object) {
  const answer = await page.request.patch(`/api/v1/listings/${listing}`, {
    data: { version, change },
  });
  expect(answer.status(), await answer.text()).toBe(200);
}
export const priceTo = (page: Page, listing: string, version: number, listPrice: number) =>
  changeUnit(page, listing, version, { field: "call", outcome: "PriceLowered", listPrice });
/** Something of the unit that says nothing of its price: the papers it has. */
export const legalTo = (page: Page, listing: string, version: number) =>
  changeUnit(page, listing, version, { field: "details", legalStatus: "Sổ hồng [MAU]" });

// The book

export type Call = { outcome: string; source: string; note: string | null };
export const callsOf = (w: Desk, listing: string) =>
  w.rows<Call>(
    "select outcome, source, note from owner_calls where listing_id = $1 order by called_at",
    [listing],
  );
export const unitOf = async (w: Desk, listing: string) =>
  (
    await w.rows<{ price: number; status: string; version: number; confirmed: boolean }>(
      `select list_price::float8 as price, standard_status as status, version,
              coalesce(last_confirmed_at > now() - interval '5 minutes', false) as confirmed
         from listings where id = $1`,
      [listing],
    )
  )[0]!;
/** Everything of the book a press may write, as one line for each row. */
export const book = async (w: Desk) =>
  Promise.all(
    ["owner_calls", "listings", "listing_events", "owner_reply_records"].map(async (table) =>
      (
        await w.rows<{ row: string }>(
          `select t::text as row from ${table} t where company_id = $1 order by 1`,
          [w.companyId],
        )
      ).map(({ row }) => row),
    ),
  );
/** The readings of today, counted. */
export const counted = async (w: Desk) =>
  (
    await w.rows<{ calls: number }>(
      "select calls from owner_reply_call_days where company_id = $1",
      [w.companyId],
    )
  )[0]?.calls ?? 0;
export const spend = (w: Desk, calls: number) =>
  w.owner.query(
    `insert into owner_reply_call_days (company_id, day, calls)
     values ($1, (now() at time zone 'Asia/Ho_Chi_Minh')::date, $2)
     on conflict (company_id, day) do update set calls = excluded.calls`,
    [w.companyId, calls],
  );
/** The reading of the last reply came to this end. */
export const ended = (w: Desk, talk: string, state: string, message: string) =>
  until(
    async () =>
      (
        await w.rows<{ state: string }>(
          "select state from owner_reply_suggestions where conversation_id = $1 order by to_seq desc limit 1",
          [talk],
        )
      )[0]?.state === state,
    message,
    LOOKED_MS,
  );
