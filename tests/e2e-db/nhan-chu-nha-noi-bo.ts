// What is said with an owner stays inside (row ZL-5, E9, SP-4). The customer's own page is row 17 and is not there yet: what leaves for
// a customer today is the link, the list of links and the text to copy, as in giao-du-lieu.ts.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { into, pagesOf, type Scenes } from "./giao-san";
import {
  arrived,
  askedOn,
  askFor,
  ASKS,
  enterToday,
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

scene(
  "E9 · tin với chủ nhà không ra khách, không ra nhật ký; số không ra màn",
  420_000,
  async (page, w) => {
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    a.zalo.shows = a.phone;
    w.startService();
    await w.connect();
    await wroteBefore(w, a);
    await enterToday(page, w.D.email);
    await askFor(page, a, ASK);
    await arrived(page, a);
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

    const markers = [ASK, FAILED, REPLY, a.name];
    for (const marker of markers)
      expect(await seenIn(w, marker), `${marker} was never here`).toContain("database");
    for (const marker of markers) expect(w.output(), `${marker} in the log`).not.toContain(marker);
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
    const units = await (await request.get("/inventory")).text();
    const copied = /copyText\W+([^"\\]*)/.exec(units)?.[1] ?? "";
    expect(copied, "no text for a customer").toContain("3,25 tỷ");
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
    await arrived(page, a);
    w.zalo.message({ from: a.user, text: REPLY });
    await expect(askedOn(page, a)).toContainText(REPLY, SOON);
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
    const told = await (await page.request.get(ASKS)).text();
    for (const marker of [ASK, REPLY, a.name]) {
      expect(told).not.toContain(marker);
      expect(await seenIn(w, marker), `erased person still in the inbox: ${marker}`).not.toContain(
        "database",
      );
    }
    expect((await page.request.get(`${ASKS}/${a.listing}`)).ok()).toBe(false);
  },
);
