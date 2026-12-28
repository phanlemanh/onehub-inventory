// What is said with an owner stays inside (row ZL-5, E9, SP-4). The customer's own page is row 17 and is not there yet: what leaves for
// a customer today is the link, the list of links and the text to copy, as in giao-du-lieu.ts.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect } from "@playwright/test";

import { into, pagesOf, type Scenes } from "./giao-san";
import type { Inbox } from "./hop-thu-san";
import {
  arrived,
  askDoor,
  askedOn,
  askFor,
  ASKS,
  enterToday,
  oneAsk,
  openToday,
  ownerOf,
  questions,
  SOON,
  wroteBefore,
} from "./nhan-chu-nha-san";
import { seenIn, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
const ASK = "chuoi-cau-hoi-chu-nha";
const FAILED = "chuoi-cau-khong-di";
const REPLY = "chuoi-tra-loi-cua-A";
/** What the unit went for and the least its owner takes, as the database holds them and as a person reads them. */
const CLOSED = { amount: 8_910_000_000, said: "8,91" };
const FLOOR = { amount: 7_130_000_000, said: "7,13" };

async function pricesOf(w: Inbox, listing: string): Promise<void> {
  await w.owner.query("update listings set close_price = $2 where id = $1", [
    listing,
    CLOSED.amount,
  ]);
  await w.owner.query(
    `with c as (insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, called_at)
                select company_id, id, 'PriceKept', list_agent_user_id, '{ListAgent}', now() - interval '30 days'
                  from listings where id = $1 returning id, company_id, listing_id, caller_user_id)
     insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
     select company_id, listing_id, id, $2, current_date - 30, caller_user_id from c`,
    [listing, FLOOR.amount],
  );
}

const PRODUCT_LOG = "next-development.log";
/** What the product's own server and the page have written since it started: the development server keeps one file for each run. */
const productLog = (): string =>
  readFileSync(
    join(
      "node_modules/.cache/onehub-e2e-db",
      process.env["E2E_DB_RUN"]!,
      "next/dev/logs",
      PRODUCT_LOG,
    ),
    "utf8",
  );
/** The texts to copy of a page, whole: they stand in it inside a string, where a quote is \" and a new line \\n. */
const copiedIn = (page: string): string[] =>
  [...page.matchAll(/copyText\\":\\"((?:\\\\.|\\\\\\"|[^\\])*)\\"/g)].map(([, text]) =>
    text!.replaceAll("\\\\n", "\n"),
  );

scene(
  "E9 · tin với chủ nhà không ra khách, không ra nhật ký; số không ra màn",
  420_000,
  async (page, w) => {
    const earlier = productLog().length;
    const logged = () => productLog().slice(earlier);
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    a.zalo.shows = a.phone;
    await pricesOf(w, a.listing);
    w.startService();
    await w.connect();
    await wroteBefore(w, a);
    await enterToday(page, w.D.email);
    await askFor(page, a, ASK);
    await arrived(w, page, a);
    w.zalo.message({ from: a.user, text: REPLY });
    await expect(askedOn(page, a)).toContainText(REPLY, { timeout: 60_000 });
    // The branches where something goes wrong write to a log too.
    for (const how of ["broken", { refuse: 221 }] as const) {
      w.zalo.answerNext(how);
      await askFor(page, a, `${FAILED} ${JSON.stringify(how)}`);
      await until(
        async () =>
          !["sending", "waiting"].includes((await questions(w, a.listing)).at(-1)!.delivery!),
        "no outcome",
        60_000,
      );
    }
    await w.asked(2);
    // And the product's own server: the database refuses the row while it is being written.
    const refuses = "refuses_the_row_of_e9";
    await w.owner.query(
      `alter table conversation_entries add constraint ${refuses} check (text <> '${FAILED} ở máy chủ') not valid`,
    );
    try {
      const { status } = await askDoor(
        page,
        a.listing,
        await oneAsk(w, a.contactId, `${FAILED} ở máy chủ`),
      );
      expect(status, "the server did not fail").toBe(500);
    } finally {
      await w.owner.query(`alter table conversation_entries drop constraint ${refuses}`);
    }

    const words = [ASK, FAILED, REPLY, a.name];
    const amounts = [CLOSED, FLOOR].map(({ amount }) => String(amount));
    const markers = [...words, ...amounts, CLOSED.said, FLOOR.said];
    for (const marker of [...words, ...amounts])
      expect(await seenIn(w, marker), `${marker} was never here`).toContain("database");
    await expect
      .poll(logged, { message: "the product's log has no line of the failure", ...SOON })
      .toMatch(/\[messaging\] \S+ call failed: \W*23514/);
    for (const [log, file] of [
      [w.output(), "the service's log"],
      [logged(), PRODUCT_LOG],
    ] as const)
      for (const marker of [...words, ...amounts])
        expect(log, `${marker} in ${file}`).not.toContain(marker);
    expect(w.output(), "the log has no line of a message that went").toMatch(
      /"event":"task-ended"[^\n]*"kind":"send-text"/,
    );

    const { request } = page;
    const link = await request.post("/api/v1/share-links", {
      data: { listingIds: [a.listing], recipientName: "[Tên]" },
    });
    expect(link.status(), await link.text()).toBe(201);
    const links = await request.get("/api/v1/share-links");
    expect(await links.text(), "the link is not in the list").toContain(a.listing);
    const units = copiedIn(await (await request.get("/inventory")).text());
    const copied = units.join("\n");
    expect(copied, "no text for a customer").toContain("3,25 tỷ");
    // The code of the unit stands in no text of a customer; the last line of one is its price.
    for (const text of units) expect(text.split("\n").at(-1), "not the whole text").toMatch(/tỷ/);
    for (const text of [await link.text(), await links.text(), copied])
      for (const marker of markers)
        expect(text, "message on the customer page").not.toContain(marker);

    // What Today is told before anybody opens a number.
    for (const path of ["/", ASKS, `${ASKS}/${a.listing}`, "/api/v1/messaging/next-tasks"]) {
      const answer = await request.get(path);
      expect(answer.status(), path).toBe(200);
      const text = await answer.text();
      for (const form of [a.phone, `84${a.phone.slice(1)}`])
        expect(text, `full phone in the page: ${path}`).not.toContain(form);
    }
  },
);

scene(
  "E9 · xoá dữ liệu cá nhân của chủ nhà: Hôm nay không còn gì của họ",
  420_000,
  async (page, w, browser) => {
    const { D, G } = w;
    // A name of this scene alone: the contacts of the scenes before stay in the database.
    const a = await ownerOf(w, `Xoa-${randomUUID().slice(0, 8)}`, 1, "SA5 12.08");
    w.startService();
    await w.connect();
    await wroteBefore(w, a);
    const pages = await pagesOf(browser, page, { D, G });
    await openToday(page);
    await askFor(page, a, ASK);
    await arrived(w, page, a);
    w.zalo.message({ from: a.user, text: REPLY });
    await expect(askedOn(page, a)).toContainText(REPLY, SOON);
    // Both doors tell of them until they are erased.
    const answered = async (path: string) => {
      const answer = await page.request.get(path);
      return { status: answer.status(), text: await answer.text() };
    };
    for (const path of [ASKS, `${ASKS}/${a.listing}`]) {
      const { status, text } = await answered(path);
      expect(status, path).toBe(200);
      expect(text, `nothing of them before the erasure: ${path}`).toContain(REPLY);
    }
    const [{ version }] = (await w.rows<{ version: number }>(
      "select version from contacts where id = $1",
      [a.contactId],
    )) as [{ version: number }];
    const erased = await pages.G.request.post(`/api/v1/contacts/${a.contactId}/erase`, {
      data: { version, requestedOn: new Date().toISOString().slice(0, 10) },
    });
    expect(erased.status(), await erased.text()).toBe(200);
    await openToday(page);
    await expect(askedOn(page, a)).toHaveCount(0);
    const { status, text: told } = await answered(ASKS);
    expect(status, "Today is not told").toBe(200);
    for (const marker of [ASK, REPLY, a.name]) {
      expect(told).not.toContain(marker);
      expect(await seenIn(w, marker), `erased person still in the inbox: ${marker}`).not.toContain(
        "database",
      );
    }
    expect((await answered(`${ASKS}/${a.listing}`)).status, "the drawer still opens").toBe(409);
  },
);
