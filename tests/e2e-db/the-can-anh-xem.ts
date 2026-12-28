// Who sees the photos an owner sends, and where the product goes to fetch them (row ZL-7, E4, SP-1): one group on the screen, the
// very bytes for whoever reads the conversation, none for anybody else, and no call to any place but the photo hosts of the chat app.
import { expect, type Page } from "@playwright/test";

import { give, into, openTalk, writes, type Scenes } from "./giao-san";
import { another, box, door, entryOf } from "./hop-thu-san";
import { allOver } from "./nhan-chu-nha-san";
import {
  bytesAt,
  connectedFor,
  groups,
  heavy,
  largeOne,
  photo,
  photoHost,
  photosIn,
  photosOf,
  placesAsked,
  placesOf,
  pressed,
  puts,
  readCard,
  refused,
  SEEN,
  sendsPhoto,
  sendsPhotos,
  sentTo,
  standsAfter,
  told,
  type Sent,
} from "./the-can-anh-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
const NOT_LOADED = "Chưa tải được ảnh.";
const drawnPlaces = (page: Page) => placesOf(page).locator("img");

/** Whoever asks gets the picture's own bytes, both sizes. */
async function whole(page: Page, entry: string, sent: Sent, who: string): Promise<void> {
  for (const size of ["small", "large"] as const) {
    const { status, type, answer } = await bytesAt(page, entry, size);
    expect(status, `${who} did not get the ${size} photo`).toBe(200);
    expect((await answer.body()).equals(sent[size]), `${who}: other bytes`).toBe(true);
    expect(type).toBe("image/jpeg");
    expect(answer.headers()["x-content-type-options"]).toBe("nosniff");
    expect(answer.headers()["cache-control"]).toContain("no-store");
  }
}

scene("E4 · ba ảnh thành một nhóm, mở lớn, không lộ địa chỉ", 300_000, async (page, w) => {
  const { a, id } = await told(page, w);
  const caption = "<b onclick=alert(1)>chuoi-loi-kem</b> ảnh phòng khách";
  const sent = sendsPhotos(w, a.user, [{}, { caption }, { large: { bytes: heavy(19) } }]);
  await expect(placesOf(page), "three photos within 30 seconds").toHaveCount(3, SEEN);
  await expect(groups(page)).toHaveCount(1);
  await expect(drawnPlaces(page)).toHaveCount(3, SEEN);
  await expect(groups(page).getByText(caption, { exact: true })).toBeVisible();
  await expect(groups(page).locator("b")).toHaveCount(0);
  const lines = await photosIn(w, a, 3);
  for (const [n, entry] of lines.entries()) await whole(page, entry, sent[n]!, "D");

  await photo(page, 1, 3).click();
  for (const [n, move] of [
    [1, "Ảnh sau"],
    [2, "Ảnh sau"],
    [3, "Ảnh trước"],
    [2, null],
  ] as const) {
    await expect(largeOne(page).getByRole("heading")).toContainText(`Ảnh ${n}/3 chủ nhà gửi lúc`);
    await expect(largeOne(page).locator("img"), `photo ${n} large`).toBeVisible(SEEN);
    if (move) await largeOne(page).getByRole("button", { name: move }).click();
  }
  await page.keyboard.press("Escape");
  await expect(largeOne(page)).toHaveCount(0);

  // Where they are kept is in nothing that comes to the browser.
  const said = await door(page, "GET", `/conversations/${id}`);
  const html = await (await page.request.get(`/inbox/${a.contactId}`)).text();
  expect(said.text, "the photos are not in the answer").toContain(lines[0]!);
  for (const text of [said.text, html, await page.content()])
    for (const word of ["zdn.vn", "/picture/", ...sent.map(({ paths }) => paths.large)])
      expect(text, "the address of a photo reached the browser").not.toContain(word);

  // An answer in between, or more than five minutes, parts them.
  await box(page).fill("Em cảm ơn chị");
  await button(page, "Gửi").click();
  await expect(entryOf(page, "Em cảm ơn chị")).toContainText("Đã chuyển", SEEN);
  const now = Date.now();
  await connectedFor(w, 60);
  sendsPhoto(w, a.user, { at: now - 6 * 60_000 });
  await photosIn(w, a, 4);
  sendsPhoto(w, a.user, { at: now });
  await photosIn(w, a, 5);
  await expect(groups(page)).toHaveCount(3, SEEN);

  // As a phone sends it: a photo, then the words as a message of their own. Both in this conversation, one below the other.
  const alone = "chuoi-tin-rieng sau ảnh";
  sendsPhoto(w, a.user);
  await photosIn(w, a, 6);
  expect(await writes(w, a.user, alone), "the words went to another conversation").toBe(id);
  const line = entryOf(page, alone);
  await expect(line).toBeVisible(SEEN);
  await expect(groups(page).getByText(alone), "the words became those of a photo").toHaveCount(0);
  expect(await standsAfter(line, groups(page).last()), "the words stand above").toBe(true);
  expect(await standsAfter(groups(page).last(), line), "the order was not looked at").toBe(false);
  const came = (await w.entries(a.contactId)).slice(-2).map(({ body }) => body);
  expect(came, "the photo, then the words").toEqual(["photo", "text"]);
});

scene("E4 · ai xem được, ai chỉ xem, ai bị chặn", 420_000, async (page, w, browser) => {
  const { E, F, G, Q, K } = w;
  const { a, id, one, three } = await told(page, w);
  const [sent] = sendsPhotos(w, a.user, [{}]);
  const [entry] = await photosIn(w, a, 1);
  const next = await w.neighbour();
  const strangers: Record<string, Page> = {
    F: await another(browser, page, F.email),
    K: await another(browser, page, K.email),
    "another company": await another(browser, page, next.agent.email),
  };
  for (const [who, theirs] of Object.entries(strangers)) {
    const { status, answer } = await bytesAt(theirs, entry!);
    const body = await answer.body();
    refused(status, "picture read by a stranger");
    expect(body.equals(sent!.large), "picture read by a stranger").toBe(false);
    expect(body.includes(Buffer.from([0xff, 0xd8, 0xff])), `${who} got a picture`).toBe(false);
  }

  const readers = {
    G: await another(browser, page, G.email),
    Q: await another(browser, page, Q.email),
    E: await another(browser, page, E.email),
  };
  await give(readers.G, w, id, F.id);
  const all: Record<string, Page> = { ...readers, F: strangers["F"]!, D: page };
  for (const [who, theirs] of Object.entries(all)) await whole(theirs, entry!, sent!, who);

  const { digest } = await readCard(page, id, one);
  const message = () => pressed({ listingId: one, digest }, "thử");
  for (const who of ["G", "Q", "F"]) {
    const theirs = all[who]!;
    await openTalk(theirs, id);
    await expect(drawnPlaces(theirs), `${who} sees it`).toHaveCount(1, SEEN);
    await expect(button(theirs, "Kèm căn"), who).toHaveCount(0);
    await expect(theirs.getByRole("button", { name: /^Thêm/ }), who).toHaveCount(0);
    const card = await door(theirs, "POST", `/conversations/${id}/messages`, message());
    refused(card.status, `${who} sent a card`);
    refused((await puts(theirs, entry!, one)).status, `${who} added a photo`);
  }
  // E keeps a unit of this owner until it is handed over.
  await w.handOver(three, w.D);
  const seen = await bytesAt(readers.E, entry!);
  refused(seen.status, "E reads the photo of an owner of none of their units");
  expect((await seen.answer.body()).equals(sent!.large), "E still gets the picture").toBe(false);
  await whole(page, entry!, sent!, "D, who keeps it now");
  refused((await puts(readers.E, entry!, three)).status, "E added a photo");
  refused(
    (await door(readers.E, "GET", `/conversations/${id}/cards/${three}`)).status,
    "E reads the card",
  );
  await allOver(w);
  expect(sentTo(w, a.user), "somebody who only reads sent a card").toHaveLength(0);
  for (const listing of [one, three]) expect(await photosOf(w, listing)).toEqual([]);
  // The same calls of who keeps it.
  expect((await door(page, "POST", `/conversations/${id}/messages`, message())).status).toBe(200);
  expect((await puts(page, entry!, one)).status).toBe(200);
  expect(await photosOf(w, one)).toHaveLength(1);
});

scene("E4 · bốn địa chỉ xấu: không gọi ra ngoài miền ảnh", 240_000, async (page, w) => {
  const { a } = await told(page, w);
  const sent = {
    good: sendsPhoto(w, a.user),
    inside: sendsPhoto(w, a.user, { origin: (port) => `https://127.0.0.1:${port}` }),
    strange: sendsPhoto(w, a.user, { origin: () => "https://anh.example.test" }),
    elsewhere: sendsPhoto(w, a.user, { small: { how: "elsewhere" }, large: { how: "elsewhere" } }),
    plain: sendsPhoto(w, a.user, { origin: (port) => `http://p${port}.zdn.vn` }),
  };
  const lines = await photosIn(w, a, 5);
  await expect(drawnPlaces(page)).toHaveCount(1, SEEN);
  await expect(placesOf(page).filter({ hasText: NOT_LOADED })).toHaveCount(3, SEEN);
  // One whose address is no https at all is not kept: that photo is seen on the phone.
  await expect(page.getByText("Mở Zalo của sàn trên điện thoại để xem.")).toBeVisible();
  // Not a refusal of the person: 502, their photo cannot be had from there; the last one has no address at all.
  for (const [n, entry] of lines.slice(1).entries())
    for (const size of ["small", "large"] as const) {
      const { status, answer } = await bytesAt(page, entry, size);
      expect(status, `address ${n + 1}`).toBe(n < 3 ? 502 : 404);
      expect(await answer.text()).not.toMatch(/https?:|zdn/);
    }
  const host = `https://${photoHost(w)}`;
  const asked = placesAsked();
  const mine = Object.values(sent).flatMap(({ paths }) => [paths.small, paths.large]);
  expect(
    [
      ...placesAsked(mine),
      ...asked.filter((place) => !/^https:\/\/p\d+\.zdn\.vn$/.test(place)),
    ].filter((place) => place !== host),
    "left the picture hosts",
  ).toEqual([]);
  expect(new Set(placesAsked([sent.good.paths.small])), "the good one").toEqual(new Set([host]));
  // One look is one call. Measured on the door with the size the screen has not opened: a development build runs every effect twice.
  const { large } = sent.good.paths;
  expect(placesAsked([large]), "asked for before anybody opened it").toEqual([]);
  expect((await bytesAt(page, lines[0]!, "large")).status).toBe(200);
  expect(placesAsked([large]), "one look, one call").toEqual([host]);
  expect(w.zalo.pictureCalls.filter(({ path }) => path === large)).toHaveLength(1);
  const { inside, strange, plain } = sent;
  const never = [inside, strange, plain].flatMap(({ paths }) => Object.values(paths));
  expect(w.zalo.pictureCalls.filter(({ path }) => never.includes(path))).toEqual([]);
  for (const { headers } of w.zalo.pictureCalls) {
    expect(headers.cookie, "a session went with the call").toBeUndefined();
    expect(headers.referer).toBeUndefined();
  }
});

scene("E4 · mất vai Đầu chủ, rồi bị khoá, khi cuộc đang mở", 300_000, async (page, w, browser) => {
  const { D, Q } = w;
  const { a, id, one } = await told(page, w);
  sendsPhotos(w, a.user, [{}, {}]);
  const [entry] = await photosIn(w, a, 2);
  await expect(drawnPlaces(page)).toHaveCount(2, SEEN);
  await expect(button(page, "Kèm căn")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Thêm 2 ảnh/ })).toBeVisible();

  await w.owner.query(
    "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
    [w.companyId, D.id],
  );
  await expect(button(page, "Kèm căn"), "attaches without the role").toHaveCount(0, SEEN);
  await expect(page.getByRole("button", { name: /^Thêm/ }), "adds without the role").toHaveCount(0);
  await expect(drawnPlaces(page), "a team lead still reads it").toHaveCount(2);
  refused((await puts(page, entry!, one)).status, "added without the role");

  const admin = await another(browser, page, Q.email);
  const locked = await admin.request.post(`/api/v1/members/${D.id}/lock`);
  expect(locked.status(), await locked.text()).toBe(200);
  await expect(groups(page), "photos stay in front of somebody locked").toHaveCount(0, SEEN);
  const { status } = await bytesAt(page, entry!);
  refused(status, "picture read by a stranger");
  refused((await door(page, "GET", `/conversations/${id}`)).status, "read by somebody locked");
  expect(await photosOf(w, one)).toEqual([]);
});
