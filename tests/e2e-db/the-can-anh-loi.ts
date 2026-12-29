// A photo that cannot be had says why, in its own place (row ZL-7, E7): the good ones of the group go in all the same, nothing says
// that all of them did, and «Thử lại» asks once more for the one that is missing and for no other.
import { expect, type Page } from "@playwright/test";

import { addPhoto, toast } from "./anh-can-the-gioi";
import { into, writes, type Scenes } from "./giao-san";
import { enter } from "./hop-thu-san";
import {
  connectedFor,
  groups,
  heavy,
  ONE,
  photosIn,
  photosOf,
  placesOf,
  productLog,
  SEEN,
  sendsPhoto,
  sendsPhotos,
} from "./the-can-anh-san";
import type { FakePicture } from "../support/fake-zalo-server";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const GONE = "Zalo không còn giữ ảnh này. Nhờ chủ nhà gửi lại.";
const FAILED = "Chưa tải được ảnh.";
const BAD = "Ảnh này không đọc được. Nhờ chủ nhà gửi lại.";
const LARGE = "Ảnh lớn hơn 20 MB. Nhờ chủ nhà gửi bản nhỏ hơn.";
/** Written by hand from the approved table: how the stand-in answers, what is said, and whether it is worth trying again. */
const ENDS: [FakePicture, string, boolean][] = [
  ["gone", GONE, false],
  ["silent", FAILED, true],
  ["broken-off", FAILED, true],
  ["too-large", LARGE, false],
  ["endless", LARGE, false],
  ["no-picture", BAD, false],
  ["cut-short", BAD, false],
];
const ADD = `Thêm 3 ảnh vào căn ${ONE}`;
const MINUTE = 60_000;
const inGroup = (page: Page, words: string) => groups(page).last().getByText(words);

scene(
  "E7 · bảy cách một ảnh trong ba không lấy được, ngăn còn hai chỗ",
  600_000,
  async (page, w) => {
    const a = await w.known("A", 1, ONE);
    w.startService();
    await w.connect();
    await writes(w, a.user, "Căn này còn không em");
    await enter(page, w.D.email, a);
    await connectedFor(w, 120);
    let at = Date.now() - 100 * MINUTE;
    let came = 0;
    /** Three together, far enough from the last ones to stand as a group of their own. */
    const three = async (how: FakePicture, n: number) => {
      at += 8 * MINUTE;
      const sent = sendsPhotos(w, a.user, [{ at }, { at, large: { how } }, { at }]);
      came += 3;
      await photosIn(w, a, came);
      await expect(groups(page)).toHaveCount(n, SEEN);
      await expect(placesOf(page).locator("img")).toHaveCount(3, SEEN);
      return sent;
    };
    const whole = async (n: number) => {
      const rows = await photosOf(w, a.listing);
      expect(rows, "photos in the unit").toHaveLength(n);
      expect(
        rows.filter(({ bytes }) => bytes !== 2),
        "a row without its bytes",
      ).toEqual([]);
    };

    let stored = 0;
    let missing: string[] = [];
    for (const [n, [how, why, again]] of ENDS.entries()) {
      const sent = await three(how, n + 1);
      const middle = sent[1]!.paths.large;
      if (how === "gone") missing = Object.values(sent[1]!.paths);
      await button(page, ADD).click();
      await until(
        async () =>
          (await inGroup(page, "Đã vào 2/3 ảnh.").count()) > 0 ||
          (await toast(page, "Đã thêm 3 ảnh").count()) > 0,
        `${how}: nothing was said`,
        SEEN.timeout,
      );
      // At once: a notice that is waited for goes away by itself.
      expect(await toast(page, "Đã thêm 3 ảnh").count(), "said all were added").toBe(0);
      await expect(inGroup(page, "Đã vào 2/3 ảnh."), how).toBeVisible();
      await expect(placesOf(page).nth(1), how).toContainText(why);
      for (const good of [0, 2]) await expect(placesOf(page).nth(good), how).toHaveText("");
      await whole((stored += 2));
      const retry = groups(page).last().getByRole("button", { name: "Thử lại" });
      await expect(retry, how).toHaveCount(again ? 1 : 0);
      if (!again) continue;
      w.zalo.changePicture(middle, "picture");
      const calls = w.zalo.pictureCalls.length;
      await retry.click();
      await expect(toast(page, `Đã thêm 3 ảnh vào ảnh Nội bộ của căn ${ONE}.`)).toBeVisible(SEEN);
      expect(
        w.zalo.pictureCalls.slice(calls).map(({ path }) => path),
        "asked for a photo that is in already",
      ).toEqual([middle]);
      await whole((stored += 1));
      await expect(toast(page, "Đã thêm 3 ảnh")).toHaveCount(0, SEEN);
    }

    // Known to be gone: seen again, nobody asks for it any more.
    await page.reload();
    const first = groups(page).first();
    await first.scrollIntoViewIfNeeded();
    await expect(placesOf(page, first).nth(1)).toContainText(GONE, SEEN);
    await expect(placesOf(page, first).locator("img")).toHaveCount(2, SEEN);
    const old = w.zalo.pictureCalls.length;
    await page.reload();
    await first.scrollIntoViewIfNeeded();
    await expect(placesOf(page, first).nth(1)).toContainText(GONE, SEEN);
    await expect(placesOf(page, first).locator("img")).toHaveCount(2, SEEN);
    const again = w.zalo.pictureCalls.slice(old).map(({ path }) => path);
    expect(again.length, "the others are read again").toBeGreaterThan(0);
    expect(again.filter((path) => missing.includes(path))).toEqual([]);

    // 19 MB goes in; then two places are left in the tab, for three photos.
    at += 8 * MINUTE;
    sendsPhoto(w, a.user, { at, large: { bytes: heavy(19) } });
    await photosIn(w, a, (came += 1));
    await button(page, `Thêm ảnh này vào căn ${ONE}`).click(SEEN);
    await until(
      async () => (await photosOf(w, a.listing)).length === stored + 1,
      "19 MB did not go in",
      SEEN.timeout,
    );
    stored += 1;
    for (; stored < 18; stored += 1) await addPhoto(page, a.listing, "Private");
    await three("picture", ENDS.length + 2);
    await button(page, ADD).click();
    await expect(
      inGroup(
        page,
        "Đã vào 2/3 ảnh. Ảnh Nội bộ của căn này đã đủ 20. Gỡ bớt ở hồ sơ căn rồi thêm lại.",
      ),
    ).toBeVisible(SEEN);
    await whole(20);
  },
);

scene(
  "E7 · tin ảnh không có địa chỉ thì mời mở điện thoại, nhật ký không giữ gì",
  240_000,
  async (page, w) => {
    const a = await w.known("A", 1, ONE);
    w.startService();
    await w.connect();
    await writes(w, a.user, "Căn này còn không em");
    await enter(page, w.D.email, a);
    w.zalo.message({ from: a.user, kind: "photo" });
    await expect(page.getByText("Mở Zalo của sàn trên điện thoại để xem.")).toBeVisible(SEEN);
    await expect(groups(page)).toHaveCount(0);

    const caption = "chuoi-loi-kem-anh";
    const { paths } = sendsPhoto(w, a.user, { caption, small: { how: "refused" } });
    await photosIn(w, a, 1);
    await expect(groups(page)).toContainText(FAILED, SEEN);
    await expect(groups(page)).toContainText(caption);
    for (const log of [w.output(), productLog()])
      for (const word of [caption, paths.small, paths.large, "zdn.vn"])
        expect(log, "a word of the message in a log").not.toContain(word);
    expect(await photosOf(w, a.listing), "seen, and kept").toEqual([]);
  },
);
