// Photos of a conversation into the right unit (row ZL-7, E5, SP-1): always into the tab that stays inside, never twice, with a
// mark that says where they are to who keeps that unit, and only that they are somewhere to everybody else.
import { expect } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { openRecord, part, photoMenu, tiles, toast } from "./anh-can-the-gioi";
import { into, writes, type Scenes } from "./giao-san";
import { another, box, door, enter, openInbox } from "./hop-thu-san";
import {
  changes,
  groups,
  inUse,
  largeOne,
  ONE,
  photo,
  photosIn,
  photosOf,
  placesOf,
  puts,
  refused,
  SEEN,
  sendsPhoto,
  sendsPhotos,
  told,
  TWO,
} from "./the-can-anh-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene(
  "E5 · cả nhóm vào một căn, một ảnh vào căn khác, dấu nói đúng",
  420_000,
  async (page, w, browser) => {
    const { a, id, one, two } = await told(page, w);
    sendsPhotos(w, a.user, [{}, {}, {}]);
    const [, middle] = await photosIn(w, a, 3);
    await expect(placesOf(page)).toHaveCount(3, SEEN);

    await button(page, "Thêm 3 ảnh vào căn…").click();
    const units = page.getByRole("menuitem");
    await expect(units).toHaveCount(2);
    for (const code of [ONE, TWO]) await expect(units.filter({ hasText: code })).toHaveCount(1);
    await units.filter({ hasText: ONE }).click();
    await expect(toast(page, `Đã thêm 3 ảnh vào ảnh Nội bộ của căn ${ONE}.`)).toBeVisible(SEEN);
    const first = await photosOf(w, one);
    expect(
      first.filter(({ permission }) => permission === "Public"),
      "public photo from chat",
    ).toEqual([]);
    expect(first.map(({ permission, bytes }) => [permission, bytes])).toEqual([
      ["Private", 2],
      ["Private", 2],
      ["Private", 2],
    ]);

    // The second one large, and that one alone into the other unit: the first is not offered again.
    await photo(page, 2, 3).click();
    await expect(largeOne(page).getByText(`Đã vào ảnh của căn ${ONE}`)).toBeVisible(SEEN);
    await pressAnswer(largeOne(page).getByRole("button", { name: `Thêm ảnh này vào căn ${TWO}` }));
    await until(async () => (await photosOf(w, two)).length === 1, "it never came into the unit");
    await expect(largeOne(page).getByText(`Đã vào ảnh của căn ${TWO}`)).toBeVisible(SEEN);
    await page.keyboard.press("Escape");
    expect((await photosOf(w, two))[0]!.permission, "public photo from chat").toBe("Private");

    const E = await another(browser, page, w.E.email);
    await openInbox(E, a);
    const marks = async (all: string, one_: string) => {
      for (const again of [false, true]) {
        if (again) for (const theirs of [page, E]) await theirs.reload();
        await expect(groups(page).getByText(all)).toBeVisible(SEEN);
        await expect(groups(page).getByText(one_)).toBeVisible(SEEN);
        await expect(page.getByRole("button", { name: /^Thêm \d ảnh/ })).toHaveCount(0);
        await expect(groups(E).getByText("Đã vào ảnh của một căn khác")).toBeVisible(SEEN);
        await expect(E.getByRole("button", { name: /^Thêm/ })).toHaveCount(0);
        const heard = (await door(E, "GET", `/conversations/${id}`)).text;
        for (const word of [ONE, one])
          for (const text of [heard, await groups(E).innerHTML()])
            expect(text, "a unit of somebody else is named").not.toContain(word);
        expect((await door(page, "GET", `/conversations/${id}`)).text).toContain(one);
      }
    };
    await marks(`Đã vào ảnh của căn ${ONE}`, `1/3 ảnh đã vào căn ${TWO}`);
    // In the tab for customers, it is still in that unit.
    expect((await changes(page, first[0]!.id, { action: "move", tab: "Public" })).status).toBe(200);
    await marks(`Đã vào ảnh của căn ${ONE}`, `1/3 ảnh đã vào căn ${TWO}`);
    // Taken out, the mark goes, and it can go in again.
    const [inTwo] = await photosOf(w, two);
    expect((await changes(page, first[1]!.id, { action: "remove" })).status).toBe(200);
    await marks(`2/3 ảnh đã vào căn ${ONE}`, `1/3 ảnh đã vào căn ${TWO}`);
    expect((await changes(page, inTwo!.id, { action: "remove" })).status).toBe(200);
    // One photo of the three is in no unit any more: so it says to both, on the page as it stands and on a new one.
    for (const again of [false, true]) {
      if (again) for (const theirs of [page, E]) await theirs.reload();
      await expect(groups(page).getByText(`2/3 ảnh đã vào căn ${ONE}`)).toBeVisible(SEEN);
      await expect(groups(page).getByText(TWO)).toHaveCount(0, SEEN);
      await expect(groups(E).getByText("Đã vào ảnh của một căn khác")).toBeVisible(SEEN);
      for (const [who, theirs] of Object.entries({ D: page, E })) {
        const { body } = await door(theirs, "GET", `/conversations/${id}`);
        const places = (body["entries"] as { photo?: { units: string[]; elsewhere?: true } }[])
          .flatMap(({ photo: of }) => (of ? [of.units.length > 0 || !!of.elsewhere] : []))
          .sort();
        expect(places, `what ${who} hears of the one in no unit`).toEqual([false, true, true]);
      }
    }
    expect((await puts(page, middle!, two)).status).toBe(200);
    expect(await inUse(w, two)).toHaveLength(1);
  },
);

scene("E5 · một căn: nút ghi mã căn, bấm đúp và hai thẻ vẫn một ảnh", 420_000, async (page, w) => {
  const a = await w.known("B", 2, ONE);
  w.startService();
  await w.connect();
  await writes(w, a.user, "Căn này còn không em");
  await enter(page, w.D.email, a);
  sendsPhoto(w, a.user);
  const [entry] = await photosIn(w, a, 1);
  const add = `Thêm ảnh này vào căn ${ONE}`;
  await expect(button(page, add)).toBeVisible(SEEN);
  const second = await page.context().newPage();
  await openInbox(second, a);
  await expect(button(second, add)).toBeVisible(SEEN);
  await Promise.all([button(page, add).dblclick(), button(second, add).dblclick()]);
  for (const theirs of [page, second])
    await expect(groups(theirs).getByText(`Đã vào ảnh của căn ${ONE}`)).toBeVisible(SEEN);
  await w.asked(2);
  expect(await photosOf(w, a.listing), "duplicate photo").toHaveLength(1);
  await expect(page.getByRole("menuitem")).toHaveCount(0);

  // Taken out in the record, put in again from the conversation, then the removal undone.
  await openRecord(second, a.listing);
  await part(second)
    .getByRole("tab", { name: /Nội bộ/ })
    .click();
  await expect(tiles(second)).toHaveCount(1);
  await photoMenu(second, 0, "Xoá ảnh");
  const undo = toast(second, "Đã xoá ảnh").getByRole("button", { name: "Hoàn tác" });
  await expect(undo).toBeVisible();
  await until(async () => (await inUse(w, a.listing)).length === 0, "it was never removed");
  expect((await puts(page, entry!, a.listing)).status).toBe(200);
  await undo.click();
  await expect(second.getByText("Ảnh này đã có lại trong căn.")).toBeVisible(SEEN);
  expect(await inUse(w, a.listing), "duplicate photo").toHaveLength(1);
});

scene(
  "E5 · gọi thẳng cửa và căn đổi người giữa chừng: không ảnh nào vào",
  420_000,
  async (page, w, browser) => {
    const { a, one, two, three } = await told(page, w);
    const b = await w.known("B", 2, "S5 05.05");
    const next = await w.neighbour();
    await writes(w, b.user, "chuoi-cua-B");
    const text = (await w.entries(a.contactId))[0]!.id;
    sendsPhoto(w, b.user);
    sendsPhotos(w, a.user, [{}, {}]);
    const [ofB] = await photosIn(w, b, 1);
    const [ofA] = await photosIn(w, a, 2);
    const stranger = await another(browser, page, next.agent.email);

    // The tab first: this one alone would come in, only at the wrong place.
    const said = await puts(page, ofA!, one, { tab: "Public" });
    const wrong = (await photosOf(w, one)).filter(({ permission }) => permission === "Public");
    expect(wrong, "public photo from chat").toEqual([]);
    expect(said.status, "the caller names the tab").toBe(400);
    for (const [what, status] of Object.entries({
      "a colleague's unit": (await puts(page, ofA!, three)).status,
      "a line of text": (await puts(page, text, one)).status,
      "a photo of another owner": (await puts(page, ofB!, one)).status,
      "another company": (await puts(stranger, ofA!, one)).status,
    }))
      refused(status, what);

    // The unit is somebody else's when the drawn copies arrive.
    await page.route("**/api/v1/messaging/photos/*/listings", async (route) => {
      await w.handOver(one, w.E);
      await route.continue();
    });
    await expect(button(page, "Thêm 2 ảnh vào căn…")).toBeVisible(SEEN);
    await button(page, "Thêm 2 ảnh vào căn…").click();
    await page.getByRole("menuitem", { name: ONE }).click();
    await expect(
      page.getByText("Bạn không còn giữ căn này nên ảnh chưa vào."),
      "nothing was said of the unit",
    ).toBeVisible(SEEN);
    await expect(box(page)).toBeVisible();
    for (const listing of [one, two, three, b.listing])
      expect(await photosOf(w, listing)).toEqual([]);
    expect(
      await w.rows("select 1 from conversation_photos where company_id = $1", [w.companyId]),
      "a mark without a photo",
    ).toEqual([]);
  },
);
