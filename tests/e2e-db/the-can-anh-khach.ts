// A photo an owner sends stays inside until a person moves it (row ZL-7, E6, SP-1, SP-4): the customer's door has none of it before,
// one after; the inbox has no way to move it; and it counts for the unit exactly as the same photo added by hand.
import { expect, type Page } from "@playwright/test";

import { exifApp1, jpegHiddenSegments } from "../fixtures/anh/sinh-anh";
import { jpegOf, openRecord, panel } from "./anh-can-the-gioi";
import { into, type Scenes } from "./giao-san";
import { another } from "./hop-thu-san";
import {
  changes,
  largeOne,
  ONE,
  photo,
  photosIn,
  photosOf,
  puts,
  SEEN,
  sendsPhoto,
  SMALL,
  told,
} from "./the-can-anh-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

/** What a customer would be sent of this unit: every picture behind the customer's door, by its bytes. */
async function forCustomer(page: Page, listing: string): Promise<Buffer[]> {
  const answer = await page.request.get(`/api/v1/listings/${listing}/photos?for=share`);
  expect(answer.status(), await answer.text()).toBe(200);
  const { photos } = (await answer.json()) as { photos: { href: string }[] };
  return Promise.all(
    photos.map(async ({ href }) => {
      const picture = await page.request.get(href);
      expect(picture.status()).toBe(200);
      return picture.body();
    }),
  );
}
const stored = async (page: Page, id: string, size: "full" | "thumb") => {
  const answer = await page.request.get(`/api/v1/listing-photos/${id}/${size}`);
  expect(answer.status()).toBe(200);
  return answer.body();
};

scene(
  "E6 · ảnh vào Nội bộ không tới khách cho tới khi có người chuyển",
  420_000,
  async (page, w, browser) => {
    const { a, one } = await told(page, w);
    // As a phone takes it: with the place it was taken.
    const plain = await jpegOf(page, "#7d97b4");
    const taken = Buffer.concat([plain.subarray(0, 2), exifApp1(), plain.subarray(2)]);
    expect(jpegHiddenSegments(taken).some(({ gps }) => gps)).toBe(true);
    sendsPhoto(w, a.user, { large: { bytes: taken } });
    await photosIn(w, a, 1);
    await button(page, "Thêm ảnh này vào căn…").click(SEEN);
    await page.getByRole("menuitem", { name: ONE }).click();
    await until(
      async () => (await photosOf(w, one)).length === 1,
      "it never came in",
      SEEN.timeout,
    );
    const { id } = (await photosOf(w, one))[0]!;
    for (const size of ["full", "thumb"] as const)
      expect(jpegHiddenSegments(await stored(page, id, size)), `hidden words in ${size}`).toEqual(
        [],
      );

    expect(await forCustomer(page, one), "chat photo reached a customer").toEqual([]);
    // Nothing in the inbox moves it, beside the photo or over it.
    await photo(page, 1, 1).click();
    await expect(largeOne(page)).toBeVisible();
    const move = page.getByRole("button", { name: /Gửi được|Chuyển sang/ });
    await expect(move).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(move).toHaveCount(0);

    const { E, F, G, Q, K } = w;
    const pages: [string, Page, boolean][] = [["D", page, true]];
    for (const [who, person, may] of [
      ["E", E, false],
      ["F", F, false],
      ["K", K, false],
      ["Q", Q, false],
      ["G", G, true],
    ] as const)
      pages.unshift([who, await another(browser, page, person.email), may]);
    for (const [who, theirs, may] of pages) {
      const { status } = await changes(theirs, id, { action: "move", tab: "Public" });
      expect(status === 200, `${who} moves it`).toBe(may);
      if (!may) expect(await forCustomer(page, one), "chat photo reached a customer").toEqual([]);
      else if (who !== "D")
        expect((await changes(theirs, id, { action: "move", tab: "Private" })).status).toBe(200);
    }
    const now = await forCustomer(page, one);
    expect(now, "moved, and still not there").toHaveLength(1);
    expect(now[0]!.equals(await stored(page, id, "full"))).toBe(true);
  },
);

scene("E6 · tính như ảnh tải tay: hai căn giống hệt nhau", 300_000, async (page, w) => {
  const { a, one, two } = await told(page, w);
  // On hold: the record says whether a unit is ready to list only while it is not on sale.
  await w.owner.query(
    "update listings set standard_status = 'Hold', legal_status = null where id = any($1)",
    [[one, two]],
  );
  const readiness = async (listing: string) => {
    await openRecord(page, listing);
    return panel(page).locator('[data-slot="record-ready-line"]').innerText();
  };
  const count = async (listing: string) =>
    w.rows(
      `select permission, is_cover, width, height, thumb_width, thumb_height, removed_at
         from listing_photos where listing_id = $1`,
      [listing],
    );
  sendsPhoto(w, a.user);
  const [entry] = await photosIn(w, a, 1);
  const file = Buffer.from(await jpegOf(page, "#a35d3a"));
  const part = (buffer: Buffer) => ({ name: "p", mimeType: "image/jpeg", buffer });
  const LEVELS = [
    [null, "Chưa sẵn sàng bán"],
    ["Sổ hồng", "Sẵn sàng bán"],
  ] as const;
  /** What the record says of both units, short of a legal paper and with one. */
  const said = async () => {
    const all: string[] = [];
    for (const [paper, words] of LEVELS) {
      await w.owner.query("update listings set legal_status = $2 where id = any($1)", [
        [one, two],
        paper,
      ]);
      const [first, second] = [await readiness(one), await readiness(two)];
      expect(first.startsWith(words), "the record says nothing of readiness").toBe(true);
      expect(second, "two units alike, and one is readier").toBe(first);
      all.push(first);
    }
    return all;
  };
  const before = await said();
  expect((await puts(page, entry!, one, {}, file)).status).toBe(200);
  const byHand = await page.request.post(`/api/v1/listings/${two}/photos`, {
    multipart: { tab: "Private", full: part(file), thumb: part(SMALL) },
  });
  expect(byHand.status()).toBe(201);
  expect(await count(one)).toEqual(await count(two));
  expect(await count(one)).toHaveLength(1);
  expect(await said(), "a photo that stays inside counted for the unit").toEqual(before);
});
