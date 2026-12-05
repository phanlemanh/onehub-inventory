// Row 15 `anh-va-san-sang-ban`, signed in, on the lane's Postgres (_acceptance/anh-va-san-sang-ban/evals.yaml): adding
// three photos, by the picker, a drop and a paste (E1), a network or server failure in the middle of a pick (E2 «lỗi khi
// tải»), setting the cover and moving a photo between tabs (E5), removing at once with «Hoàn tác» and the purge after 30
// days (E6). Each case reads the page, the door and the database. The red side of a rule the page measures is a function
// run on a broken input, with its message pinned. The photo server's own rules (counts, races, purge clock) are held by
// tests/db/anh-can.db.test.ts.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { exifApp1, jpegHiddenSegments } from "../fixtures/anh/sinh-anh";

import {
  addPhoto,
  byteCount,
  jpegOf,
  openRecord,
  panel,
  part,
  photoMenu,
  photoRows,
  photoWorld,
  signIn,
  tileIds,
  tiles,
  toast,
  UNIT_1604,
  type Who,
} from "./anh-can-the-gioi";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const BOTH = ["360", "1440"];
const fileInput = (page: Page) => part(page).locator('[data-slot="photo-file-input"]');
const head = (page: Page) => panel(page).locator('[data-slot="record-photos"]');

/** Opens the record without waiting for the photo list: the list may be held or failing. */
async function openWhileReading(page: Page, listingId: string): Promise<void> {
  await page.goto(`/inventory?record=${listingId}`);
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
}

/** The first shareable photo of a listing is its cover: says what is wrong, or nothing. */
function coverWrong(rows: readonly { permission: string; is_cover: boolean }[]): string | null {
  const shareable = rows.filter((r) => r.permission === "Public");
  if (shareable.length > 0 && !shareable[0]!.is_cover)
    return "first shareable photo is not the cover";
  if (rows.filter((r) => r.is_cover).length > 1) return "two covers on one listing";
  return null;
}

/** A photo dropped or pasted while a tab is open lands in that tab: says what is wrong, or nothing. */
function landedWrong(open: "Public" | "Private", landed: string): string | null {
  if (open === landed) return null;
  return open === "Private"
    ? "photo landed in shareable, wanted internal"
    : "photo landed in internal, wanted shareable";
}

/** A failed upload stays as a red tile with its two buttons: says what is wrong, or nothing. */
function failedTileWrong(red: number, retry: number, dismiss: number): string | null {
  return red === 1 && retry === 1 && dismiss === 1
    ? null
    : "failed upload vanished without a red tile";
}

// ---- E3 · không vị trí: a photo added on the screen keeps no location -------------------------------------------------

test("E3 không vị trí: a JPEG carrying GPS added on the screen is stored and read back without it", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "1440");
  const w = await photoWorld(owner, info, "e3");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  await openRecord(page, listing);
  // The camera's file: a canvas JPEG with an APP1 Exif block pointing at GPS right after its start marker.
  const plain = await jpegOf(page, "#7d97b4");
  const withGps = Buffer.concat([plain.subarray(0, 2), Buffer.from(exifApp1()), plain.subarray(2)]);
  // Positive control: the fixture's reader sees the GPS block in the file sent.
  expect(jpegHiddenSegments(withGps).some((s) => s.gps)).toBe(true);
  await fileInput(page).setInputFiles({
    name: "IMG_3001.JPG",
    mimeType: "image/jpeg",
    buffer: withGps,
  });
  await expect(tiles(page)).toHaveCount(1);
  const [row] = await photoRows(owner, listing);
  const variants = (
    await owner.query<{ variant: string }>(
      "select variant from photo_bytes where photo_id = $1 order by variant",
      [row!.id],
    )
  ).rows.map((r) => r.variant);
  expect(variants, "no original kept").toEqual(["full", "thumb"]);
  for (const variant of variants) {
    const res = await page.request.get(`/api/v1/listing-photos/${row!.id}/${variant}`);
    expect(res.status()).toBe(200);
    const bytes = await res.body();
    const text = bytes.toString("latin1");
    expect(
      text.includes("Exif") || text.includes("GPS"),
      `${variant}: location in stored bytes`,
    ).toBe(false);
    expect(jpegHiddenSegments(bytes).filter((s) => s.marker === 0xe1)).toEqual([]);
  }
});

// ---- States of the part (design/states.md): waiting, could not read, a long file name ----------------------------------

test("states: three waiting squares while the list is read, «Thử lại» when it fails, a long file name cut on one line", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "1440");
  const w = await photoWorld(owner, info, "trang-thai");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  // Waiting: the list answers after 1.5 s.
  let slow: () => void = () => {};
  const late = new Promise<void>((r) => (slow = r));
  await page.route(`**/api/v1/listings/${listing}/photos`, async (route) => {
    if (route.request().method() === "GET") await late;
    await route.continue();
  });
  await openWhileReading(page, listing);
  await expect(part(page).locator('[data-slot="photo-loading"] > div')).toHaveCount(3);
  slow();
  await expect(part(page).locator('[data-slot="photo-loading"]')).toHaveCount(0);
  await page.unroute(`**/api/v1/listings/${listing}/photos`);
  // Could not read: a 500, then «Thử lại» with the server back reads the list.
  let fail = true;
  await page.route(`**/api/v1/listings/${listing}/photos`, async (route) => {
    if (route.request().method() === "GET" && fail)
      return route.fulfill({ status: 500, body: "{}", contentType: "application/json" });
    await route.continue();
  });
  await openWhileReading(page, listing);
  const error = part(page).locator('[data-slot="region-state"][data-kind="error"]');
  await expect(error).toContainText("Chưa tải được ảnh");
  fail = false;
  await error.getByRole("button", { name: "Thử lại" }).click();
  await expect(error).toHaveCount(0);
  await expect(part(page).locator('[data-slot="region-state"][data-kind="empty"]')).toBeVisible();
  await page.unroute(`**/api/v1/listings/${listing}/photos`);
  // A long file name: the pending tile keeps it on one line inside the tile.
  let release: () => void = () => {};
  const held = new Promise<void>((r) => (release = r));
  await page.route(`**/api/v1/listings/${listing}/photos`, async (route) => {
    if (route.request().method() === "POST") await held;
    await route.continue();
  });
  const name = `${"anh-chup-can-ho-mat-tien-huong-dong-nam-".repeat(4)}1.jpg`;
  await fileInput(page).setInputFiles({
    name,
    mimeType: "image/jpeg",
    buffer: await jpegOf(page, "#7d97b4"),
  });
  const pending = part(page).locator('[data-slot="photo-pending"]');
  await expect(pending).toHaveCount(1);
  const fits = await pending.evaluate((tile) => {
    const box = tile.getBoundingClientRect();
    return [...tile.querySelectorAll("span")].every((s) => {
      const b = s.getBoundingClientRect();
      return b.right <= box.right + 1 && b.height <= 24;
    });
  });
  expect(fits, "long file name runs out of its tile").toBe(true);
  release();
  await expect(tiles(page)).toHaveCount(1);
});

// ---- E1 · three photos ---------------------------------------------------------------------------------------------

for (const who of ["keeper", "teamLead"] as const satisfies readonly Who[]) {
  test(`E1 thêm ba ảnh (${who}): three pending tiles, three photos, the first the cover; after a reload, and in the database`, async ({
    page,
  }, info) => {
    test.skip(!BOTH.includes(info.project.name), "360 and 1440");
    const w = await photoWorld(owner, info, `e1-${who}`);
    const listing = w.idOf(UNIT_1604);
    await signIn(page, w, who);
    await openRecord(page, listing);
    const files = await Promise.all(
      ["#7d97b4", "#5f9269", "#c9845d"].map(async (c, i) => ({
        name: `IMG_204${i + 1}.JPG`,
        mimeType: "image/jpeg",
        buffer: await jpegOf(page, c),
      })),
    );
    // Hold each upload a moment so its pending tile can be read.
    let release: () => void = () => {};
    const held = new Promise<void>((r) => (release = r));
    await page.route(`**/api/v1/listings/${listing}/photos`, async (route) => {
      if (route.request().method() === "POST") await held;
      await route.continue();
    });
    await fileInput(page).setInputFiles(files);
    const pending = part(page).locator('[data-slot="photo-pending"]');
    await expect(pending).toHaveCount(3);
    for (const f of files) await expect(pending.filter({ hasText: f.name })).toHaveCount(1);
    release();
    await expect(tiles(page)).toHaveCount(3);
    await expect(pending).toHaveCount(0);
    await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
    await expect(head(page)).toBeVisible();
    await page.unroute(`**/api/v1/listings/${listing}/photos`);
    await openRecord(page, listing);
    await expect(tiles(page)).toHaveCount(3);
    const rows = await photoRows(owner, listing);
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.company_id === w.company.id)).toBe(true);
    expect(coverWrong(rows)).toBeNull();
    const added = (
      await owner.query<{ added_by: string }>(
        "select added_by from listing_photos where listing_id = $1",
        [listing],
      )
    ).rows;
    expect(added.map((r) => r.added_by)).toEqual(Array(3).fill(w.people[who].id));
    expect(
      await byteCount(
        owner,
        rows.map((r) => r.id),
      ),
    ).toBe(6);

    if (info.project.name !== "1440") return;
    // A drop and a paste go into the tab that is open: here the internal one.
    await part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]').click();
    const dropped = await jpegOf(page, "#8f7bb0");
    const drop = await page.evaluateHandle((b64) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const dt = new DataTransfer();
      dt.items.add(new File([bytes], "keo-tha.jpg", { type: "image/jpeg" }));
      return dt;
    }, dropped.toString("base64"));
    const zone = part(page).locator('[data-slot="photo-drop"]');
    await zone.dispatchEvent("dragover", { dataTransfer: drop });
    await zone.dispatchEvent("drop", { dataTransfer: drop });
    await expect(tiles(page)).toHaveCount(1);
    await page.evaluate(
      (b64) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const dt = new DataTransfer();
        dt.items.add(new File([bytes], "dan.jpg", { type: "image/jpeg" }));
        document.body.dispatchEvent(
          new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }),
        );
      },
      (await jpegOf(page, "#4f7aa5")).toString("base64"),
    );
    await expect(tiles(page)).toHaveCount(2);
    const after = await photoRows(owner, listing);
    for (const r of after.slice(3)) expect(landedWrong("Private", r.permission)).toBeNull();
    expect(after.slice(3)).toHaveLength(2);
  });
}

test("E1 break: a first photo that is not the cover, and a drop into the wrong tab, are named", ({
  browserName,
}, info) => {
  void browserName;
  test.skip(info.project.name !== "1440", "once");
  const ok = [
    { permission: "Public", is_cover: true },
    { permission: "Public", is_cover: false },
  ];
  expect(coverWrong(ok)).toBeNull();
  expect(coverWrong(ok.map((r) => ({ ...r, is_cover: false })))).toBe(
    "first shareable photo is not the cover",
  );
  expect(landedWrong("Private", "Private")).toBeNull();
  expect(landedWrong("Private", "Public")).toBe("photo landed in shareable, wanted internal");
});

// ---- E2 · a failure in the middle of a pick ----------------------------------------------------------------------------

test("E2 lỗi khi tải: a 500 and a cut network leave a red tile with «Thử lại» and «Bỏ», nothing stored; «Thử lại» adds one", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "360", "360");
  const w = await photoWorld(owner, info, "e2");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  await openRecord(page, listing);
  for (const failure of ["500", "network"] as const) {
    let n = 0;
    await page.route(`**/api/v1/listings/${listing}/photos`, async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      n += 1;
      if (n !== 2) return route.continue();
      if (failure === "500")
        return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
      return route.abort("internetdisconnected");
    });
    const before = (await photoRows(owner, listing)).length;
    await fileInput(page).setInputFiles(
      await Promise.all(
        ["#7d97b4", "#5f9269", "#c9845d"].map(async (c, i) => ({
          name: `${failure}-${i + 1}.jpg`,
          mimeType: "image/jpeg",
          buffer: await jpegOf(page, c),
        })),
      ),
    );
    const red = part(page).locator('[data-slot="photo-refused"]');
    await expect(red).toContainText("Chưa tải lên được — thử lại");
    await expect(red).toContainText(`${failure}-2.jpg`);
    await expect(tiles(page)).toHaveCount(before + 2);
    expect(
      failedTileWrong(
        await red.count(),
        await red.getByRole("button", { name: "Thử lại" }).count(),
        await red.getByRole("button", { name: "Bỏ" }).count(),
      ),
    ).toBeNull();
    // Nothing of the failed photo is stored: two new rows, four byte copies, no orphan copy.
    const rows = await photoRows(owner, listing);
    expect(rows).toHaveLength(before + 2);
    const orphans = await owner.query(
      "select 1 from photo_bytes b where b.company_id = $1 and not exists (select from listing_photos p where p.id = b.photo_id)",
      [w.company.id],
    );
    expect(orphans.rowCount).toBe(0);
    await page.unroute(`**/api/v1/listings/${listing}/photos`);
    await red.getByRole("button", { name: "Thử lại" }).click();
    await expect(red).toHaveCount(0);
    await expect(tiles(page)).toHaveCount(before + 3);
    expect(await photoRows(owner, listing)).toHaveLength(before + 3);
  }
});

test("E2 break: a failed upload with no red tile is named", ({ browserName }, info) => {
  void browserName;
  test.skip(info.project.name !== "1440", "once");
  expect(failedTileWrong(1, 1, 1)).toBeNull();
  expect(failedTileWrong(0, 0, 0)).toBe("failed upload vanished without a red tile");
});

// ---- E5 · cover and tabs -----------------------------------------------------------------------------------------------

test("E5 đổi bìa và chuyển ngăn: the third becomes the cover; the cover moved inside hands it on; one moved back goes last", async ({
  page,
}, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "e5");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  const p = [
    await addPhoto(page, listing),
    await addPhoto(page, listing),
    await addPhoto(page, listing),
  ];
  const inside = await addPhoto(page, listing, "Private");
  await openRecord(page, listing);
  expect(await tileIds(page)).toEqual(p);
  // «Đặt làm ảnh bìa» on photo 3: it carries «Bìa», stands first, and is the large photo at the head.
  await photoMenu(page, 2, "Đặt làm ảnh bìa");
  await expect(tiles(page).first()).toHaveAttribute("data-photo-id", p[2]!);
  await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
  await expect(head(page).locator('[data-slot="photo-head-image"]')).toHaveAttribute(
    "data-photo-id",
    p[2]!,
  );
  await expect(toast(page, "Đã đặt ảnh bìa")).toBeVisible();
  // «Chuyển sang Nội bộ» on the cover: the oldest shareable photo left becomes the cover.
  await photoMenu(page, 0, "Chuyển sang Nội bộ");
  await expect(tiles(page)).toHaveCount(2);
  await expect(tiles(page).first()).toHaveAttribute("data-photo-id", p[0]!);
  await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
  // «Chuyển sang Gửi được» on an internal photo: it goes last of the shareable tab, not the cover.
  await part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]').click();
  const at = (await tileIds(page)).indexOf(inside);
  await photoMenu(page, at, "Chuyển sang Gửi được");
  await part(page).locator('[data-slot="tabs-trigger"][data-tab="Public"]').click();
  await expect(tiles(page)).toHaveCount(3);
  expect((await tileIds(page)).at(-1)).toBe(inside);
  await expect(tiles(page).last()).not.toHaveAttribute("data-cover", "");
  const rows = await photoRows(owner, listing);
  expect(rows.filter((r) => r.is_cover && !r.removed_at)).toHaveLength(1);
  // The table refuses an internal cover.
  const refused = await owner
    .query("update listing_photos set is_cover = true where id = $1", [p[2]])
    .then(
      () => null,
      (e: { constraint?: string }) => e.constraint ?? "refused",
    );
  expect(refused).not.toBeNull();
  // A cover change the server fails: the toast says so and «Bìa» goes back.
  await page.route("**/api/v1/listing-photos/*", (route) =>
    route.request().method() === "PATCH"
      ? route.fulfill({ status: 500, contentType: "application/json", body: "{}" })
      : route.continue(),
  );
  await photoMenu(page, 1, "Đặt làm ảnh bìa");
  await expect(toast(page, "Không đặt được ảnh bìa — thử lại")).toBeVisible();
  await expect(tiles(page).first()).toHaveAttribute("data-photo-id", p[0]!);
  await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
});

test("E5 break: two covers on one listing are named", ({ browserName }, info) => {
  void browserName;
  test.skip(info.project.name !== "1440", "once");
  expect(
    coverWrong([
      { permission: "Public", is_cover: true },
      { permission: "Public", is_cover: true },
    ]),
  ).toBe("two covers on one listing");
});

// ---- E6 · removing ---------------------------------------------------------------------------------------------------

test("E6 xoá ảnh: at once with «Hoàn tác», from part 1 and part 7; the row keeps who and when; undo; purge after 30 days", async ({
  page,
}, info) => {
  test.skip(!BOTH.includes(info.project.name), "360 and 1440");
  const w = await photoWorld(owner, info, "e6");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  const p = [
    await addPhoto(page, listing),
    await addPhoto(page, listing),
    await addPhoto(page, listing),
  ];
  await openRecord(page, listing);
  // Remove photo 2: no dialog, it leaves the grid and the strip at once.
  await photoMenu(page, 1, "Xoá ảnh");
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expect(tiles(page)).toHaveCount(2);
  await expect(head(page).locator(`[data-photo-id="${p[1]}"]`)).toHaveCount(0);
  const done = toast(page, "Đã xoá ảnh");
  await expect(done.getByRole("button", { name: "Hoàn tác" })).toBeVisible();
  await expect
    .poll(async () => (await photoRows(owner, listing)).find((r) => r.id === p[1])?.removed_at)
    .not.toBeNull();
  const gone = (await photoRows(owner, listing)).find((r) => r.id === p[1])!;
  expect(gone.removed_by).toBe(w.people.keeper.id);
  expect((await page.request.get(`/api/v1/listing-photos/${p[1]}/full`)).status()).toBe(404);
  // «Hoàn tác»: back in its tab, not the cover, its bytes read again.
  await done.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(toast(page, "Đã đưa ảnh về chỗ cũ")).toBeVisible();
  await expect(tiles(page)).toHaveCount(3);
  const back = (await photoRows(owner, listing)).find((r) => r.id === p[1])!;
  expect(back.removed_at).toBeNull();
  expect(back.is_cover).toBe(false);
  expect((await page.request.get(`/api/v1/listing-photos/${p[1]}/full`)).status()).toBe(200);
  // Remove the cover: the oldest shareable photo left becomes the cover.
  await photoMenu(page, 0, "Xoá ảnh");
  await expect(tiles(page)).toHaveCount(2);
  await expect(tiles(page).first()).toHaveAttribute("data-photo-id", p[1]!);
  await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
  // Purge: a photo removed 31 days ago loses both byte copies at the next write, one removed 29 days ago keeps them.
  await photoMenu(page, 1, "Xoá ảnh");
  await expect(tiles(page)).toHaveCount(1);
  await expect
    .poll(async () => (await photoRows(owner, listing)).filter((r) => r.removed_at).length)
    .toBe(2);
  await owner.query(
    "update listing_photos set removed_at = now() - interval '31 days' where id = $1",
    [p[0]],
  );
  await owner.query(
    "update listing_photos set removed_at = now() - interval '29 days' where id = $1",
    [p[2]],
  );
  await addPhoto(page, listing);
  expect(await byteCount(owner, [p[0]!])).toBe(0);
  expect(await byteCount(owner, [p[2]!])).toBe(2);
  const purged = (await photoRows(owner, listing)).find((r) => r.id === p[0])!;
  expect(purged.purged_at).not.toBeNull();
  expect(purged.removed_at).not.toBeNull();
  // A removal the server fails: the toast says so and the photo stays.
  await openRecord(page, listing);
  const count = await tiles(page).count();
  await page.route("**/api/v1/listing-photos/*", (route) =>
    route.request().method() === "PATCH"
      ? route.fulfill({ status: 500, contentType: "application/json", body: "{}" })
      : route.continue(),
  );
  await photoMenu(page, 0, "Xoá ảnh");
  await expect(toast(page, "Không xoá được ảnh — thử lại")).toBeVisible();
  await expect(tiles(page)).toHaveCount(count);
});
