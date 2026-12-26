// What the brokerage says among itself stays there, and an erased person is gone whole (row ZL-3, E10, SP-4). The customer's own page
// is row 17 and is not there yet: what leaves for a customer today is the link, the list of links and the text to copy.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { bare, give, hidden, into, openTalk, pagesOf, type Scenes, writes } from "./giao-san";
import { door, PHONE } from "./hop-thu-san";
import { seenIn, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
const NOTE = "chuoi-ghi-chu-noi-bo";
const STRANGER = "chuoi-tin-cua-X";

scene("E10 · không gì nội bộ ra khách, ra Zalo, ra nhật ký", 420_000, async (page, w, browser) => {
  const { G, D } = w;
  const F = await w.person("ListAgent", "chuoinguoiphutrach");
  const a = await w.known("A", 1, "SA5 12.08");
  const x = hidden(w, "zalo-x", PHONE(9));
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "Căn còn không em");
  const stranger = await writes(w, x.user, STRANGER);
  const pages = await pagesOf(browser, page, { G, D });
  const at = `/conversations/${id}`;
  await give(page, w, id, F.id);
  await give(page, w, stranger, F.id);
  expect(
    (await door(page, "POST", `${at}/notes`, { requestId: randomUUID(), text: NOTE })).status,
  ).toBe(200);
  for (const how of ["accept", "broken", { refuse: 221 }] as const) {
    w.zalo.answerNext(how);
    const body = { requestId: randomUUID(), text: `Dạ còn ạ ${JSON.stringify(how)}` };
    expect((await door(page, "POST", `${at}/messages`, body)).status).toBe(200);
  }
  await until(() => w.calls("send-text").length === 3, "nothing was sent", 60_000);
  await w.asked(2);

  const markers = [NOTE, F.name, STRANGER];
  for (const marker of markers)
    expect(await seenIn(w, marker), `${marker} was never here`).toContain("database");
  const toZalo = JSON.stringify(w.zalo.calls);
  expect(toZalo, "nothing was read").toContain("Dạ còn ạ");
  for (const marker of [NOTE, F.name]) {
    expect(toZalo, `${marker} went to Zalo`).not.toContain(marker);
    expect(w.line.answers.join("\n"), `${marker} went to the service`).not.toContain(marker);
  }
  for (const marker of markers) expect(w.output(), `${marker} in the log`).not.toContain(marker);
  const logged = await w.rows(
    "select 1 from conversation_entries where conversation_id = $1 and kind = 'assign'",
    [id],
  );
  expect(logged, "the assignment left no line").toHaveLength(1);

  // Its text for a customer has two lines: the bedrooms, then the price.
  await w.rows(
    "update listings set bedrooms_total = 2, bedrooms_total_source = 'Typed' where id = $1 returning id",
    [a.listing],
  );
  const request = pages.D.request;
  const link = await request.post("/api/v1/share-links", {
    data: { listingIds: [a.listing], recipientName: "[Tên]" },
  });
  expect(link.status(), await link.text()).toBe(201);
  const links = await request.get("/api/v1/share-links");
  expect(await links.text(), "the link is not in the list").toContain(a.listing);
  const units = await request.get("/inventory");
  const copied = /copyText\\*":\\*"((?:(?!\\*").)*)/.exec(await units.text())?.[1] ?? "";
  expect(copied, "no text for a customer").toContain("3,25 tỷ");
  // Written as data in the page, its line ends are signs: with none, only the first line was read.
  expect(copied, "the text was cut at its first line").toMatch(/\\n/);
  for (const text of [await link.text(), await links.text(), copied])
    for (const marker of markers)
      expect(text, `${marker} went to a customer`).not.toContain(marker);
  const { url } = (await link.json()) as { url: string };
  expect((await request.get(url)).status(), "the customer's page is there").toBe(404);

  for (const theirs of [pages.G, pages.D])
    for (const path of ["/inbox", at]) {
      const { status, text } = await door(theirs, "GET", path);
      expect(status).toBe(200);
      for (const phone of [a.phone, x.phone])
        expect(bare(text), "a whole number").not.toContain(phone.slice(1));
    }
});

scene(
  "E10 · xoá dữ liệu cá nhân của chủ nhà đang được giao tay",
  420_000,
  async (page, w, browser) => {
    const { G, D, F } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    w.startService();
    await w.connect();
    const id = await writes(w, a.user, "chuoi-nguoi-bi-xoa");
    const pages = await pagesOf(browser, page, { G, D });
    await give(page, w, id, F.id);
    expect(
      (
        await door(page, "POST", `/conversations/${id}/notes`, {
          requestId: randomUUID(),
          text: NOTE,
        })
      ).status,
    ).toBe(200);
    await openTalk(pages.D, id);
    const left = async () => {
      const counts = await w.rows<{ name: string; n: number }>(
        `select 'conversations' as name, count(*)::int as n from conversations where id = $1
       union all select 'lines', count(*)::int from conversation_entries where conversation_id = $1
       union all select 'viewers', count(*)::int from conversation_viewers where conversation_id = $1
       union all select 'numbers', count(*)::int from contact_numbers where contact_id = $2
       order by 1`,
        [id, a.contactId],
      );
      return Object.fromEntries(counts.map(({ name, n }) => [name, n]));
    };
    expect(await left()).toMatchObject({ conversations: 1, lines: 3, numbers: 1 });
    await expect(async () => expect((await left())["viewers"]).toBeGreaterThan(0)).toPass();

    const [{ version }] = (await w.rows<{ version: number }>(
      "select version from contacts where id = $1",
      [a.contactId],
    )) as [{ version: number }];
    const erased = await page.request.post(`/api/v1/contacts/${a.contactId}/erase`, {
      data: { version, requestedOn: new Date().toISOString().slice(0, 10) },
    });
    expect(erased.status(), await erased.text()).toBe(200);
    expect(await left(), "assignment row left").toEqual({
      conversations: 0,
      lines: 0,
      viewers: 0,
      numbers: 0,
    });
    await w.asked(3);
    for (const marker of ["chuoi-nguoi-bi-xoa", NOTE, a.user])
      expect(await seenIn(w, marker), "erased person still in the inbox").not.toContain("database");
  },
);
