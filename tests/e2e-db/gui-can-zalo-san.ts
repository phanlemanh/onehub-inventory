// The world of the browser tests of units sent to a buyer (row ZL-8, gui-can-qua-zalo-cua-san): the brokerage and the buyers of
// khach-san.ts, connected, with the real service in front of the fake Zalo, and units that may go. The words are written by hand
// from the state table the owner of the product approved, never read from the code. Test data only.
import { createHash, randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { stripOf, tickShown } from "../e2e/gui-link-chon";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { door } from "./hop-thu-san";
import { SOON } from "./ket-ban-san";
import { buyersWorld, known, SEEN } from "./khach-san";

type Buyer = { user: string; contact: string; name: string };
export type SentTo = { talk: string; entry: string; text: string };

const digestOf = (text: string) => createHash("sha256").update(text).digest("hex");
/** The message as it reaches the buyer: the person's words, then each unit under its number. */
const message = (words: string, texts: readonly string[]) =>
  [words, ...texts.map((text, i) => `${i + 1}. ${text}`)].join("\n\n");

export function unitsWorld() {
  const world = buyersWorld();
  const { at } = world;
  let last = 0;
  const pressed = (page: Page, talk: string, listingIds: string[], words: string, text: string) =>
    door(page, "POST", `/conversations/${talk}/listings`, {
      ...{ requestId: randomUUID(), listingIds, words, digest: digestOf(text) },
    });
  return {
    at,
    asLead: world.asLead,
    wrote: world.wrote,
    secondAgent: world.secondAgent,
    buyer: (...of: Parameters<typeof world.buyer>) => world.buyer(...of),
    // Read when asked: the brokerage of a test is made after this file is read.
    get K() {
      return world.K;
    },
    get lead() {
      return world.lead;
    },
    pressed,
    /** A unit D keeps that may go to a customer. */
    async unit(price = 3_250_000_000): Promise<{ id: string; code: string }> {
      last += 1;
      const code = `MAU-07.${String(last).padStart(2, "0")}`;
      return { id: await at.w.unit(at.w.D, code, [], { price }), code };
    },
    /** A buyer of the person of this page, a friend on Zalo, who wrote to the brokerage: they may be written to. */
    async inTouch(page: Page, n: number, agent: { id: string }): Promise<Buyer & { talk: string }> {
      const who = await world.buyer(n, agent, undefined, "friend");
      await known(page, who);
      return { ...who, talk: await world.wrote(who, `[lời đầu ${n}]`) };
    },
    /**
     * One press as the drawer makes it. The text of a unit is not known to a test: the first press says a text nobody was shown, and the
     * door answers with every unit as it is now, sending nothing.
     */
    async send(
      page: Page,
      to: { talk: string },
      units: readonly { id: string }[],
      words = "Em gửi chị mấy căn phù hợp:",
    ): Promise<SentTo> {
      const ids = units.map((unit) => unit.id);
      const first = await pressed(page, to.talk, ids, words, "chưa ai xem");
      expect(first.status, `sent what nobody was shown: ${first.text}`).toBe(409);
      const now = first.body["units"] as { listingId: string; copyText?: string }[];
      const text = message(
        words,
        ids.map((id) => now.find((unit) => unit.listingId === id)?.copyText ?? ""),
      );
      const answer = await pressed(page, to.talk, ids, words, text);
      expect(answer.status, answer.text).toBeLessThan(300);
      return { talk: to.talk, entry: answer.body["entryId"] as string, text };
    },
    /** What Zalo made of it has come back to the product. */
    ended: (entry: string, how: "delivered" | "not-sent" | "unclear") =>
      expect
        .poll(
          async () =>
            (
              await at.w.rows<{ delivery: string }>(
                "select delivery from conversation_entries where id = $1",
                [entry],
              )
            )[0]?.delivery,
          SEEN,
        )
        .toBe(how),
    texts: () => at.w.calls("send-text").map((call) => call["text"]),
  };
}

// The drawer of Inventory

export const drawer = (page: Page) => page.getByRole("dialog").filter({ visible: true });
export const whom = (page: Page) => drawer(page).getByRole("combobox");
export const wordsOf = (page: Page) =>
  drawer(page).getByRole("textbox", { name: "Lời nhắn", exact: true });
/** «Khách sẽ nhận», every character of it. */
export const willGet = async (page: Page) =>
  (await drawer(page).locator('[data-slot="units-message"]').textContent()) ?? "";
/** The units still in the message, by their codes, in the order they go. */
export const codesIn = (page: Page) =>
  drawer(page)
    .getByRole("button", { name: /^Bỏ căn .+ khỏi lần gửi$/ })
    .evaluateAll((all) =>
      all.map((el) => el.getAttribute("aria-label")!.replace(/^Bỏ căn | khỏi lần gửi$/g, "")),
    );
/** Inventory with these units ticked, in this order, and the drawer open on them. */
export async function openDrawer(page: Page, units: readonly { code: string }[]): Promise<void> {
  await page.goto("/inventory");
  await regionReady(page);
  await pageReady(page);
  for (const { code } of units) await tickShown(page, code);
  await openAgain(page);
}
export async function openAgain(page: Page): Promise<void> {
  await stripOf(page, false)
    .getByRole("button", { name: /^Gửi cho khách/ })
    .click();
  await expect(whom(page)).toBeVisible();
}
export async function choose(page: Page, name: string): Promise<void> {
  await whom(page).fill(name);
  await page.getByRole("option", { name }).click();
  await expect(whom(page)).toHaveValue(name);
}
export const sendTo = (page: Page, n: number, name: string) =>
  drawer(page).getByRole("button", { name: `Gửi ${n} căn cho ${name}`, exact: true });
/** A press right as the button is drawn belongs to the press before it: the person reads first. */
export async function pressSend(page: Page, n: number, name: string): Promise<void> {
  await expect(sendTo(page, n, name)).toBeVisible(SOON);
  await page.waitForTimeout(OWN_PRESS_MS + 100);
  await sendTo(page, n, name).click();
}

// The screen «Đã gửi»

export async function openSent(page: Page): Promise<void> {
  await page.goto("/sent");
  await regionReady(page);
  await pageReady(page);
}
export const record = (page: Page) => page.locator('[data-slot="record-panel"]');
const HEADERS = ["Khách", "Kết quả", "Khách trả lời", "Gửi lúc", "Số căn", "Người gửi"] as const;
export type Column = (typeof HEADERS)[number];
/** The rows of the list from the top, each by its headers; a time says only whether there is one. */
export async function listed(page: Page): Promise<Record<Column, string>[]> {
  const rows = page.locator('[data-slot="data-region"] tbody tr:has([data-record-open])');
  const cells = await rows.evaluateAll((all) =>
    all.map((row) => [...row.querySelectorAll("td")].map((cell) => cell.textContent?.trim() ?? "")),
  );
  return cells.map(
    ([, ...values]) =>
      Object.fromEntries(
        HEADERS.map((header, i) => [
          header,
          (values[i] ?? "").replace(/^.*\d\d:\d\d.*$/, "có giờ"),
        ]),
      ) as Record<Column, string>,
  );
}
/** Only whom each row is for. */
export const buyersListed = async (page: Page) => (await listed(page)).map((row) => row["Khách"]);
export async function sortBy(page: Page, header: Column, way: "Tăng dần" | "Giảm dần") {
  // «Khách» is how the name of another column begins too.
  const head = page
    .getByRole("columnheader", { name: new RegExp(`^${header}`) })
    .nth(HEADERS.filter((name) => name.startsWith(header)).indexOf(header));
  await head
    .getByRole("button", { name: new RegExp(`^${header}`) })
    .first()
    .click();
  await page.getByRole("menuitem", { name: way }).click();
  await expect(head).toHaveAttribute("aria-sort", way === "Tăng dần" ? "ascending" : "descending");
}
