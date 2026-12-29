// What the browser tests of row ZL-5 share: a unit that stands on Today, its row, the drawer that writes to its owner, and what must
// not have happened. The world is that of hop-thu-san.ts with the people of giao-san.ts. The words are written by hand from the
// design's state table, never read from the code. Test data only.
import { randomUUID } from "node:crypto";

import { expect, type Locator, type Page } from "@playwright/test";

import { pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { type Inbox, PHONE } from "./hop-thu-san";
import { button, until } from "./zalo-san";

export const ASKS = "/api/v1/messaging/asks";
export const QUESTION = "Căn này anh chị còn bán không ạ?";
export const LOOK = "Tìm trên Zalo";
/** How long an answer of the fake Zalo may take to reach the screen: Today asks again every 15 seconds. */
export const SOON = { timeout: 30_000 };

export type Asked = {
  user: string;
  phone: string;
  contactId: string;
  listing: string;
  name: string;
  code: string;
  /** The person as the fake Zalo holds them: what is written here is what the next lookup answers. */
  zalo: { relation?: "friend" | "asked" | "asked-us" | "none"; shows?: string };
};
type Keeper = { id: string; name: string };

/** The price was set twenty days ago, so Today asks for it; `status` puts the unit in the frame of those that wait. */
export async function dueToday(
  w: Inbox,
  listing: string,
  status: "Active" | "Hold" | "Pending" = "Active",
): Promise<void> {
  await w.owner.query("begin");
  try {
    // The database stamps a price with the moment it was set.
    await w.owner.query("alter table listings disable trigger listings_price_set_at");
    await w.owner.query(
      `update listings set standard_status = $2, price_set_at = now() - interval '20 days',
              original_entry_timestamp = now() - interval '40 days' where id = $1`,
      [listing, status],
    );
    await w.owner.query("alter table listings enable trigger listings_price_set_at");
    await w.owner.query("commit");
  } catch (error) {
    await w.owner.query("rollback");
    throw error;
  }
}

/** An owner with one unit of `keeper` that stands on Today. */
export async function ownerOf(
  w: Inbox,
  name: string,
  n: number,
  code: string,
  more: {
    keeper?: Keeper;
    relation?: "friend" | "none";
    status?: "Active" | "Hold" | "Pending";
  } = {},
): Promise<Asked> {
  const phone = PHONE(n);
  const user = `zalo-${name.toLowerCase()}`;
  const contactId = await w.contact(name, [phone]);
  const listing = await w.unit(more.keeper ?? w.D, code, [contactId]);
  await dueToday(w, listing, more.status);
  const zalo = { user, phone, name: `[Tên] Zalo ${name}`, relation: more.relation ?? "none" };
  w.zalo.addPerson(zalo);
  return { user, phone, contactId, listing, name: `[Tên] ${name}`, code, zalo };
}

/** They wrote to the brokerage a while ago, from a profile that shows their number: the conversation knows them. */
export async function wroteBefore(w: Inbox, a: Asked, text = "Chào sàn"): Promise<void> {
  a.zalo.shows = a.phone;
  w.zalo.message({ from: a.user, text });
  await until(
    async () => (await w.entries(a.contactId)).length > 0,
    "the owner's message never came in",
    30_000,
  );
}

// Today

export const rowOn = (page: Page, { listing }: { listing: string }): Locator =>
  page.locator(`[data-listing="${listing}"]`).filter({ visible: true });
export const askedOn = (page: Page, of: { listing: string }) =>
  rowOn(page, of).locator('[data-part="ask"]').filter({ visible: true });
export const writeOn = (page: Page, of: { listing: string }) =>
  rowOn(page, of).getByRole("button", { name: /^Nhắn · / });
export const counts = (page: Page) =>
  page
    .locator('[data-slot="today-result"], [data-slot="today-waiting-result"]')
    .filter({ visible: true })
    .allTextContents();
/** The units on the page, in the order they stand in. */
export const order = (page: Page): Promise<string[]> =>
  page
    .locator("[data-listing]")
    .filter({ visible: true })
    .evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset["listing"]!));

/** A press that finds nothing says so in half a minute, not when the whole scene is over. A first page may still be building. */
export function inTime(page: Page): void {
  page.setDefaultTimeout(30_000);
  page.setDefaultNavigationTimeout(120_000);
}
export async function openToday(page: Page): Promise<void> {
  inTime(page);
  await page.goto("/");
  await pageReady(page);
  await expect(page.locator('[data-slot="today-list"]').filter({ visible: true })).toBeVisible();
  // The badge of the development server lies over the foot of the panel; the product has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
export async function enterToday(page: Page, email: string): Promise<void> {
  await signInWithCode(page, email);
  await openToday(page);
}

// The drawer

export const drawer = (page: Page) => page.getByRole("dialog").filter({ visible: true });
export const askBox = (page: Page) =>
  drawer(page).getByRole("textbox", { name: "Tin nhắn", exact: true });
/** The messages in it, by the name of their region: the body of the record frame is a region too (row hom-nay-dung-khung-chung). */
export const said = (page: Page) =>
  drawer(page).getByRole("region", { name: /^Cuộc trò chuyện với / });
export async function openAsk(page: Page, of: { listing: string; name: string }): Promise<void> {
  await writeOn(page, of).click();
  await expect(drawer(page)).toContainText(of.name);
  await expect(drawer(page).locator('[data-slot="pane-waiting"]')).toHaveCount(0);
}
/** The whole way of one question: open, write, press once. The drawer closes by itself. */
export async function askFor(
  page: Page,
  of: { listing: string; name: string },
  text = QUESTION,
): Promise<void> {
  await openAsk(page, of);
  await askBox(page).fill(text);
  await button(page, "Gửi").click();
  await expect(drawer(page)).toHaveCount(0);
}
const CLOCK = new Intl.DateTimeFormat("en-GB", {
  ...{ hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" },
});
/** The row says that the question went, and the hour it was asked at, as the database holds it. */
export async function arrived(
  w: Inbox,
  page: Page,
  { listing }: { listing: string },
): Promise<void> {
  await expect(askedOn(page, { listing })).toContainText(/Đã nhắn \d\d:\d\d · chờ chủ nhà/, SOON);
  const [last] = await w.rows<{ at: Date }>(
    `select wrote_at as at from conversation_entries
      where listing_id = $1 and delivery = 'delivered' order by seq desc limit 1`,
    [listing],
  );
  await expect(
    askedOn(page, { listing }),
    "another hour than the question was asked at",
  ).toContainText(`Đã nhắn ${CLOCK.format(last!.at)} · chờ chủ nhà`);
}

// The doors, and what was counted

/** What the door answers with, by name: a field it does not have is a type error, never two nothings that are the same. */
type AskAnswer = {
  entry?: { id: string; delivery?: string; why?: string };
  taskId?: string;
  why?: string;
};
export async function askDoor(
  page: Page,
  listing: string,
  body: unknown,
): Promise<{ status: number; body: AskAnswer }> {
  const answer = await page.request.post(`${ASKS}/${listing}`, { data: body });
  return { status: answer.status(), body: (await answer.json()) as AskAnswer };
}
/**
 * One press as the drawer makes it, with the last conversation of this owner as the database holds it: whoever is refused is refused
 * with the right id in hand. An owner without any has none to name, and a scene says itself which one it presses with.
 */
export async function oneAsk(w: Inbox, contactId: string, text = QUESTION, named?: string) {
  const [last] = await w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1 order by last_entry_at desc nulls last, id limit 1",
    [contactId],
  );
  const conversationId = named ?? last?.id;
  if (!conversationId) throw new Error("no conversation of this owner: the scene has to name one");
  return { requestId: randomUUID(), contactId, conversationId, text };
}
/**
 * Whatever was asked of Zalo by now has come to its end, so that what is counted next is all there is. The service is offered a task,
 * asks for it, and only then calls: it may have asked twice before the call is made, and a count made then misses the call.
 */
export async function allOver(w: Inbox, times = 2): Promise<void> {
  await w.asked(times);
  await until(
    async () =>
      (
        await w.rows("select 1 from messaging_tasks where company_id = $1 and ended_at is null", [
          w.companyId,
        ])
      ).length === 0,
    "a task that never ended",
    90_000,
  );
}
export const kinds = (w: Inbox, from = 0) => w.zalo.calls.slice(from).map(({ kind }) => kind);
/** The questions the database holds about a unit, the oldest first. */
export const questions = (w: Inbox, listing: string) =>
  w.rows<{
    id: string;
    text: string;
    delivery: string | null;
    why: string | null;
    contact: string;
  }>(
    `select e.id, e.text, e.delivery, e.why, v.contact_id as contact
       from conversation_entries e join conversations v on v.id = e.conversation_id
      where e.listing_id = $1 order by e.seq`,
    [listing],
  );
/** Notes a call from its row: the outcome is picked, «Không nghe máy» too, then kept (row hom-nay-dung-khung-chung). */
export async function call(page: Page, of: { listing: string }, result: RegExp): Promise<void> {
  await rowOn(page, of)
    .getByRole("button", { name: /^Ghi cuộc gọi · / })
    .click();
  await drawer(page).getByRole("button", { name: result }).click();
  await drawer(page).getByRole("button", { name: /^Lưu/ }).click();
  await expect(drawer(page)).toHaveCount(0);
}
