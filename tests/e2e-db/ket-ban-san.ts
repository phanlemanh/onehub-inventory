// The world of the tests of an owner on Zalo (row ZL-4): the brokerage of hop-thu-san.ts, connected, with the real service in
// front of the fake Zalo, and the places on the screen where an owner is looked up and invited. The words are written by
// hand from the state table the owner of the product approved, never read from the code. Test data only.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { readFirst } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { makeInbox, type Inbox } from "./hop-thu-san";

export const LOOK = "Tìm trên Zalo";
export const INVITE = "Kết bạn";
export const SEND = "Gửi lời mời";
export const NOT_FRIEND = "Chưa kết bạn với Zalo của sàn.";
export const FRIEND = "Đã là bạn với Zalo của sàn.";
export const MARK = /Đã mời kết bạn \d\d\/\d\d/;
export const NUMBER_CHANGED = "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời.";
/** How long an answer of the fake Zalo may take to reach the screen. */
export const SOON = { timeout: 10_000 };

/** A brokerage of its own for each test of the file, connected and served; measured once, at 1440. */
export function peopleWorld() {
  const held = {} as { owner: pg.Client; w: Inbox };
  test.beforeAll(async () => {
    held.owner = new pg.Client({ connectionString: DB_URL });
    await held.owner.connect();
  });
  test.afterAll(() => held.owner.end());
  test.beforeEach(async ({ baseURL, page }, info) => {
    test.skip(
      info.project.name !== "1440",
      "the way through the service is measured once, at 1440",
    );
    test.setTimeout(150_000);
    // A step that finds nothing to press says so at once, not when the whole test runs out of time.
    page.setDefaultTimeout(15_000);
    held.w = await makeInbox(held.owner, baseURL!);
    held.w.startService();
    await held.w.connect();
  });
  test.afterEach(() => held.w?.stop());
  return {
    get owner() {
      return held.owner;
    },
    get w() {
      return held.w;
    },
    /**
     * This much time passes for a person at the screen while the service goes on asking, as it does every five seconds.
     * `w.pass` alone also makes the service look silent for as long, and past 90 seconds that is a lost connection.
     */
    async later(seconds: number) {
      await held.w.pass(seconds);
      // The first question after it says that the service is there; the second, that the product has taken that in.
      await held.w.asked(2);
    },
    asked: (kind: "find-user" | "ask-friend") =>
      held.w.zalo.calls.filter((call) => call.kind === kind),
    /** An owner on Zalo nobody has looked up, with one unit of `keeper`; `more` are further numbers of theirs. */
    async person(
      n: number,
      keeper: { id: string; name: string } = held.w.D,
      more: string[] = [],
      relation: "none" | "friend" = "none",
    ) {
      const phone = `09000000${n}`;
      const user = `nguoi-${n}`;
      held.w.zalo.addPerson({ user, phone, name: `[Tên] Zalo ${n}`, relation });
      const contact = await held.w.contact(`Chủ ${n}`, [phone, ...more]);
      const listing = await held.w.unit(keeper, `MAU-03${n}`, [contact]);
      return { user, phone, contact, listing, name: `[Tên] Chủ ${n}`, zalo: `[Tên] Zalo ${n}` };
    },
  };
}

// Every page and every door, read from the source

export type Way = { name: string; method: string; path: string };
/** Every page and every method of every door below src/app; `fill` gives what stands for a part in brackets. */
export function ways(fill: (before: string, part: string) => string): Way[] {
  const app = "src/app";
  return readdirSync(app, { recursive: true, encoding: "utf8" })
    .filter((file) => /(^|\/)(page|route)\.tsx?$/.test(file))
    .sort()
    .flatMap((file) => {
      const parts = file.split("/").slice(0, -1);
      const address = `/${parts
        .filter((part) => !part.startsWith("("))
        .map((part, n, all) => (part.startsWith("[") ? fill(all[n - 1] ?? "", part) : part))
        .join("/")}`;
      const shown = `/${parts.join("/")}`;
      if (/page\.tsx?$/.test(file)) return [{ name: shown, method: "GET", path: address }];
      const text = readFileSync(join(app, file), "utf8");
      const methods = [
        ...text.matchAll(/export (?:async )?(?:function|const) (GET|POST|PUT|PATCH|DELETE)\b/g),
      ].map(([, method]) => method!);
      expect(methods.length, `${file} answers nothing this test can read`).toBeGreaterThan(0);
      return methods.map((method) => ({ name: `${method} ${shown}`, method, path: address }));
    });
}

// The screen

export const part = (page: Page) => page.locator('[data-slot="record-owner"]');
export const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
export const result = (page: Page) => page.locator('[data-slot="zalo-result"]').first();
export const inResult = (page: Page, name: string) =>
  result(page).getByRole("button", { name, exact: true });
export const greeting = (page: Page) => result(page).getByRole("textbox", { name: "Lời chào" });
/** The column «Zalo» of the contacts, by the one word it says. */
export const cell = (page: Page, word: string) =>
  page.getByRole("gridcell", { name: word, exact: true });
/** Filters the contacts to one word of the column «Zalo». A value of the grid's filter is a button that stays pressed. */
export async function filterZalo(
  page: Page,
  word: string,
  press = (filter: Locator) => filter.click(),
): Promise<void> {
  const list = page.locator('[data-slot="popover-content"]');
  await press(
    page.getByRole("columnheader", { name: /Zalo/ }).locator('[data-slot="popover-trigger"]'),
  );
  // Its name may end in how many rows hold it.
  const value = list.getByRole("button", { name: new RegExp(`^${word}( ?\\d+)?$`) });
  await value.click();
  await expect(value).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
}

export async function openUnit(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await regionReady(page);
  await pageReady(page);
}
export async function openContacts(page: Page): Promise<void> {
  await page.goto("/contacts");
  await regionReady(page);
  await pageReady(page);
}
export async function openContact(page: Page, name: string): Promise<void> {
  await openContacts(page);
  await page.getByText(name, { exact: true }).first().click();
  await expect(panel(page)).toContainText(name);
}
/** One press in the «…» of the owner of the unit that is open. */
export async function look(page: Page): Promise<void> {
  await part(page)
    .getByRole("button", { name: /^Việc với/ })
    .click();
  await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
}
/** Found, on the unit that is opened here: the person's card and that they are not a friend yet. */
export async function lookUp(page: Page, who: { listing: string; zalo: string }): Promise<void> {
  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page)).toContainText(who.zalo, SOON);
  await expect(result(page)).toContainText(NOT_FRIEND);
}
/** Writes the greeting and presses send, once: «Gửi lời mời» may come up under the press on «Kết bạn», and is then still that press. */
export async function greet(page: Page, text = "Chào chị, em xin kết bạn ạ."): Promise<void> {
  await inResult(page, INVITE).click();
  await greeting(page).fill(text);
  await pressOnceRead(inResult(page, SEND));
}
/**
 * Presses a button that came up with something to read, once it could be read: any sooner is still the press before. The time
 * counts from when it can be pressed, not from the press that brought it up: the inbox reads the conversation first.
 */
export async function pressOnceRead(button: Locator): Promise<void> {
  await expect(button).toBeEnabled(SOON);
  await readFirst(button.page());
  await button.click();
}
/** Send, with the greeting as the box opened with it. */
export const sendAsItIs = (where: Locator) =>
  pressOnceRead(where.getByRole("button", { name: SEND, exact: true }));
