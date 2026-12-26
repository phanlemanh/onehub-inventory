// What an owner wrote stays in the conversation, is gone with them, and never reaches a customer (row ZL-6, E9).
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { DIST_DIR } from "../../playwright.db.config";
import { jpeg } from "../fixtures/anh/sinh-anh";
import { another, enter, entryOf, openInbox } from "./hop-thu-san";
import type { Scenes } from "./giao-san";
import {
  callsOf,
  desk,
  type Desk,
  ended,
  LOOKED_MS,
  nothingOffered,
  offered,
  panel,
  press,
  type Reads,
  RECORD,
  said,
  says,
  seller,
  spend,
  turn,
} from "./goi-y-tra-loi-san";
import { button, seenIn, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
/**
 * Words of this one scene: what another one left behind, one that broke off halfway, is never taken for its own. Letters only: a
 * number nobody knows would silence the reading.
 */
const marked = () =>
  `chuoi-tin-cua-chu-${randomUUID()
    .replace(/[^a-f]/g, "")
    .slice(0, 8)}`;

/** What the dev server of this run wrote on its console. */
const serverLog = () =>
  readdirSync(DIST_DIR, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith("next-development.log"))
    .map((name) => readFileSync(join(DIST_DIR, name), "utf8"))
    .join("\n");
/** Every row of the company in this table, as text. */
const rowsOf = async (w: Desk, table: string) =>
  (
    await w.rows<{ row: string }>(`select t::text as row from ${table} t where company_id = $1`, [
      w.companyId,
    ])
  )
    .map(({ row }) => row)
    .join("\n");
const OWN_TABLES = [
  "owner_reply_suggestions",
  "owner_reply_records",
  "owner_reply_dismissals",
  "owner_reply_call_days",
];
const BOOKS = ["owner_calls", "listing_events", "listings"];

scene("E9 · chữ của tin chỉ ở bảng tin", 900_000, async (page, w) => {
  const MARK = marked();
  const fault = `loi kem ${MARK}`;
  const ENDS: [what: string, reads: Reads[string], state: string][] = [
    ["ghi", ["PriceLowered", "4 tỷ 1"], "suggested"],
    ["sua", ["PriceLowered", "4 tỷ 1"], "suggested"],
    ["bo qua", ["PriceLowered", "4 tỷ 1"], "suggested"],
    ["khong ro", ["none"], "none"],
    ["tu choi", { as: "refusal" }, "failed"],
    ["loi may", { as: "status", status: 500, message: fault }, "failed"],
    ["tra rac", { as: "text", text: fault }, "failed"],
    ["im", { as: "wait", ms: 11_000, then: { as: "refusal" } }, "failed"],
    ["xem lai", ["Deposited"], "suggested"],
    ["gia lech", ["PriceLowered", "3 tỷ"], "suggested"],
    ["doi ket qua", ["PriceKept"], "suggested"],
    ["tang gia", ["PriceRaised", "4 tỷ 4"], "suggested"],
  ];
  const WORDS: Record<string, string> = {
    "xem lai": "Chị nhận cọc rồi",
    "gia lech": "Để 3 tỷ nhé",
    "doi ket qua": "Chị vẫn giữ giá",
    "tang gia": "Giờ lên 4 tỷ 4 nhé",
  };
  const RECORDED = ["ghi", "sua", ...Object.keys(WORDS)];
  await enter(page, w.D.email);
  for (const [n, [what, reads, state]] of ENDS.entries()) {
    const a = await seller(w, n + 1, `S1.01-${901 + n}`);
    w.reads({ [`(${what})`]: reads });
    const id = await said(w, a, `${WORDS[what] ?? "Để 4 tỷ 1 nhé"} ${MARK} (${what})`);
    await openInbox(page, a);
    await expect(entryOf(page, MARK)).toBeVisible();
    await ended(w, id, state, `never ended: ${what}`);
    if (what === "ghi") await press(page, RECORD).click({ timeout: LOOKED_MS });
    if (what === "sua") {
      await press(page, "Sửa").click({ timeout: LOOKED_MS });
      await panel(page).getByRole("textbox", { name: "Giá mới" }).fill("4,15 tỷ");
      await button(page, "Lưu").click();
    }
    if (what === "bo qua") await press(page, "Bỏ qua").click({ timeout: LOOKED_MS });
    if (what === "xem lai" || what === "gia lech") {
      await press(page, "Xem lại rồi ghi").click({ timeout: LOOKED_MS });
      await button(page, "Lưu").click();
      if (what === "gia lech") await pressAnswer(button(page, "Đúng, lưu giá này"));
    }
    if (what === "doi ket qua") {
      await press(page, "Sửa").click({ timeout: LOOKED_MS });
      await panel(page).locator("[data-call-choice=lower]").click();
      await panel(page).getByRole("textbox", { name: "Giá mới" }).fill("4,1 tỷ");
      await button(page, "Lưu").click();
    }
    if (what === "tang gia") await press(page, RECORD).click({ timeout: LOOKED_MS });
    if (RECORDED.includes(what)) await says(page, /Đã ghi cho S1\.01-/, `not recorded: ${what}`);
  }
  // Used up, then off: nobody is asked, and nothing is said of the words either.
  for (const [n, [what, set]] of (
    [
      ["het luot", () => spend(w, 200)],
      ["tat", () => turn(w, false)],
    ] as const
  ).entries()) {
    await set();
    const before = w.machine.requests.length;
    const a = await seller(w, ENDS.length + n + 1, `S1.01-${951 + n}`);
    await said(w, a, `Để 4 tỷ 1 nhé ${MARK} (${what})`);
    await openInbox(page, a);
    await expect(entryOf(page, MARK)).toBeVisible();
    await nothingOffered(page, w, what);
    expect(w.machine.requests, what).toHaveLength(before);
  }
  await until(
    async () =>
      (await w.rows("select 1 from owner_reply_dismissals where company_id = $1", [w.companyId]))
        .length === 1,
    "nothing was set aside",
    LOOKED_MS,
  );
  expect(await rowsOf(w, "conversation_entries"), "the mark was never here").toContain(MARK);
  expect(w.machine.requests[0]!.raw, "the mark never left").toContain(MARK);
  for (const table of [...OWN_TABLES, ...BOOKS]) {
    const rows = await rowsOf(w, table);
    expect(rows, `${table} is empty`).not.toBe("");
    expect(rows, `message text in ${table}`).not.toContain(MARK);
  }
  expect(w.output(), "the service logged nothing").toContain("message-handed-over");
  expect(await seenIn(w, MARK), "message text in log").not.toContain("log");
  // The log is written a moment after the line is said.
  await expect.poll(serverLog, "the server logged no reading").toContain("[tra-loi-chu-nha]");
  expect(serverLog(), "message text in log").not.toContain(MARK);
});

scene("E9 · xoá dữ liệu của chủ nhà", 420_000, async (page, w, browser) => {
  const MARK = marked();
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  const id = await said(w, a, `Để 4 tỷ 1 nhé ${MARK}`);
  await enter(page, w.D.email);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
  const [{ suggestion }] = (await w.rows<{ suggestion: string }>(
    "select id::text as suggestion from owner_reply_suggestions where conversation_id = $1",
    [id],
  )) as [{ suggestion: string }];
  await press(page, RECORD).click();
  await says(page, /Đã ghi cho S1\.01-0905: /);

  const lead = await another(browser, page, w.G.email);
  const [{ version }] = (await w.rows<{ version: number }>(
    "select version from contacts where id = $1",
    [a.contactId],
  )) as [{ version: number }];
  const erased = await lead.request.post(`/api/v1/contacts/${a.contactId}/erase`, {
    data: { version, requestedOn: new Date().toISOString().slice(0, 10) },
  });
  expect(erased.status(), await erased.text()).toBe(200);
  for (const table of OWN_TABLES.filter((name) => name !== "owner_reply_call_days"))
    expect(await rowsOf(w, table), `still linked to a person: ${table}`).toBe("");
  expect(await callsOf(w, a.listing), "the call went with the person").toEqual([
    { outcome: "PriceLowered", source: "ZaloMessage", note: null },
  ]);
  for (const table of BOOKS)
    for (const pointer of [id, a.contactId, suggestion, a.user])
      expect(await rowsOf(w, table), `still linked to a person: ${table}`).not.toContain(pointer);
  expect(await seenIn(w, MARK), "still linked to a person").not.toContain("database");
});

scene("E9 · không gì của lần đọc tới khách", 420_000, async (page, w) => {
  const MARK = marked();
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Để 4 tỷ 1 nhé ${MARK}`);
  await enter(page, w.D.email);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
  await press(page, RECORD).click();
  await says(page, /Đã ghi cho S1\.01-0905: /);

  const link = await page.request.post("/api/v1/share-links", {
    data: { listingIds: [a.listing], recipientName: "[Tên]" },
  });
  expect(link.status(), await link.text()).toBe(201);
  const links = await page.request.get("/api/v1/share-links");
  expect(await links.text(), "the link is not in the list").toContain(a.listing);
  const units = await (await page.request.get("/inventory")).text();
  const copied = /copyText\W+([^"\\]*)/.exec(units)?.[1] ?? "";
  // The new price is what a customer is meant to see, and nothing of how it came.
  expect(copied, "no text for a customer").toContain("4,1 tỷ");
  // The photos that go with the unit: what the screen is told of them, and the very bytes of one.
  const bytes = Buffer.from(jpeg(64, 48));
  const file = (name: string) => ({ name, mimeType: "image/jpeg", buffer: bytes });
  const added = await page.request.post(`/api/v1/listings/${a.listing}/photos`, {
    multipart: { tab: "Public", full: file("full"), thumb: file("thumb") },
  });
  expect(added.status(), await added.text()).toBe(201);
  const { photo } = (await added.json()) as { photo: { id: string } };
  const photos = await page.request.get(`/api/v1/listings/${a.listing}/photos`);
  expect(await photos.text(), "the photo is not in the list").toContain(photo.id);
  const picture = await page.request.get(`/api/v1/listing-photos/${photo.id}/full`);
  expect(picture.status(), "the photo cannot be sent").toBe(200);
  const inside = [(await picture.body()).toString("utf8"), JSON.stringify(picture.headers())];
  for (const text of [
    ...[await link.text(), await links.text(), copied],
    ...[await photos.text(), ...inside],
  ])
    for (const inner of [
      MARK,
      "ZaloMessage",
      "PriceLowered",
      "Hạ giá",
      "Zalo",
      "Máy đoán",
      "4,2 tỷ",
    ])
      expect(text, `${inner} went to a customer`).not.toContain(inner);
  // The customer's own page is row 17. The day it answers, this turns red: look for the same words on it.
  const { url } = (await link.json()) as { url: string };
  expect((await page.request.get(url)).status(), "the customer's page is there").toBe(404);
});
