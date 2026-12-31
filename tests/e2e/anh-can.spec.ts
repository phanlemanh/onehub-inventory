// decision:record-panel
// Row 15 `anh-va-san-sang-ban` without a database (_acceptance/anh-va-san-sang-ban/evals.yaml): the photo at the head of
// the unit record (E4 on the showcase /proto/ho-so-can, E12 on the product record /inventory), the «Hình ảnh» part's
// states, its hit areas and focus (E11), a pick with a HEIC among JPEGs (E2 «tệp lỗi»), and nothing kept on the device
// (E8 «không lưu trên máy»). The sample company reads the sample photos (src/modules/listings/ui/photos/sample-source.ts):
// unit 1202 (sample listing 3) has eight shareable photos and two internal ones, unit 1604 (listing 6) three, unit 1101
// (listing 2) none. Every measure is a function; its break case runs the same function on a broken input and pins the
// message. With ANH_CAN_ANH=1 the pictures go to _acceptance/anh-va-san-sang-ban/evidence/; without it none is written.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";
import { openTab } from "./photo-tab";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
/** Where a picture goes: only with ANH_CAN_ANH=1, so an ordinary run writes into no record. */
function evidence(name: string): string | null {
  if (process.env["ANH_CAN_ANH"] !== "1") return null;
  return join(ROOT, "_acceptance/anh-va-san-sang-ban/evidence", name);
}
const PHONE = new Set(["360", "414"]);
const SHOWCASE = "/proto/ho-so-can";
const PRODUCT = "/inventory";

/** The sample listing `n` (src/modules/listings/sample.ts, sampleId of kind 1). */
const listingId = (n: number) => `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;
const UNIT_1202 = listingId(3);
const UNIT_1604 = listingId(6);
const NO_PHOTOS = listingId(2);

type Box = { x: number; y: number; width: number; height: number };

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const part = (page: Page) => panel(page).locator('section[data-slot="record-photo-manager"]');
const tiles = (page: Page) =>
  part(page).locator('[data-slot="tabs-content"]:visible [data-slot="photo-tile"]');

async function openRecord(page: Page, path: string, id: string, role = "TeamLead") {
  await page.goto(`${PRODUCT}?role=${role}`);
  await rowsShown(page);
  await regionHydrated(page);
  await page.goto(`${path}?role=${role}&record=${id}`);
  // The panel is drawn once the page is hydrated: on a busy machine that alone took more than the 5 s below (CI, 31/12/2026).
  await pageReady(page);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
  // The photo part has read its list: its tab counts are drawn.
  await expect(part(page).locator('[data-slot="photo-count"]').first()).not.toHaveText("");
}

async function shot(target: Page | Locator, name: string) {
  const path = evidence(name);
  if (path === null) return;
  mkdirSync(dirname(path), { recursive: true });
  // The dev server's badge is not part of the screen.
  await chupAnh(target, { path, style: "nextjs-portal { display: none !important; }" } as never);
}

const box = async (l: Locator): Promise<Box> => (await l.boundingBox())!;

// ---- the measures ----------------------------------------------------------------------------------------------------

/**
 * The large photo runs edge to edge on a phone (the record's width) and stays inside the body's padding from 768 px:
 * says what is wrong, or nothing (±1 px).
 */
function coverEdgeWrong(phone: boolean, image: Box, body: Box, padLeft: number, padRight: number) {
  const left = phone ? body.x : body.x + padLeft;
  const right = phone ? body.x + body.width : body.x + body.width - padRight;
  if (Math.abs(image.x - left) > 1 || Math.abs(image.x + image.width - right) > 1)
    return phone ? "phone cover does not run edge to edge" : "computer cover leaves the padding";
  return null;
}

/** The hit area of a control: 44 px under 768 px, 28 px from 768 px. */
function hitWrong(phone: boolean, what: string, hit: Box): string | null {
  const need = phone ? 44 : 28;
  if (Math.min(hit.width, hit.height) + 0.5 < need)
    return `${what} below ${need} px on ${phone ? "phone" : "computer"}`;
  if (!phone && Math.round(hit.height) !== 28) return `${what} is not 28 px on computer`;
  return null;
}

const meet = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The «…» of a photo: its touch target on a phone, the button itself from 768 px. */
const menuHit = (tile: Locator, phone: boolean) =>
  phone ? tile.locator('[data-slot="touch-target"]') : tile.locator('[data-slot="row-actions"]');

/** Distinct left edges of the first row of the grid. */
async function columns(page: Page): Promise<number> {
  const xs = await tiles(page).evaluateAll((els) =>
    els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().x)),
  );
  return new Set(xs.slice(0, 3)).size === 3 && xs[3] === xs[0] ? 3 : new Set(xs).size;
}

// ---- E4 · the photo at the head of the record (showcase) --------------------------------------------------------------

test.describe("E4 · the photo at the head of the record", () => {
  test("unit 1202: large photo «1/8», strip under it, the third small photo shows «3/8»", async ({
    page,
  }, info) => {
    await openRecord(page, SHOWCASE, UNIT_1202);
    const head = panel(page).locator('[data-slot="record-photos"]');
    await expect(head).toBeVisible();
    await expect(head.locator('[data-slot="photo-head-place"]')).toHaveText("1/8");
    await expect(head.locator('[data-slot="photo-head-thumb"]')).toHaveCount(8);
    const phone = PHONE.has(info.project.name);
    const body = panel(page).locator('[data-slot="record-panel-body"]');
    const pad = await body.evaluate((el) => {
      const s = getComputedStyle(el);
      return [parseFloat(s.paddingLeft), parseFloat(s.paddingRight)] as const;
    });
    const image = head.locator('[data-slot="photo-head-image"]');
    expect(coverEdgeWrong(phone, await box(image), await box(body), pad[0], pad[1])).toBeNull();
    await shot(page, `e4-dau-ho-so-${info.project.name}.png`);
    const first = await image.getAttribute("data-photo-id");
    await head.locator('[data-slot="photo-head-thumb"]').nth(2).click();
    await expect(head.locator('[data-slot="photo-head-place"]')).toHaveText("3/8");
    expect(await image.getAttribute("data-photo-id")).not.toBe(first);
  });

  test("a unit without photos: no photo part at the top, the summary opens the record", async ({
    page,
  }, info) => {
    await openRecord(page, SHOWCASE, NO_PHOTOS);
    await expect(panel(page).locator('[data-slot="record-photos"]')).toHaveCount(0);
    const first = await panel(page)
      .locator('[data-slot="listing-record"] > *')
      .evaluateAll(
        (els) =>
          els
            .filter((e) => e.getClientRects().length > 0)
            .map((e) => e.getAttribute("data-slot"))
            .filter((s) => s !== "record-edit-bar")[0],
      );
    expect(first).toBe("record-summary");
    await shot(page, `e4-khong-anh-${info.project.name}.png`);
  });

  test("break: a phone cover inside the padding is named", ({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    const body = { x: 0, y: 0, width: 360, height: 800 };
    expect(coverEdgeWrong(true, { x: 0, y: 0, width: 360, height: 270 }, body, 16, 16)).toBeNull();
    expect(coverEdgeWrong(true, { x: 16, y: 0, width: 328, height: 246 }, body, 16, 16)).toBe(
      "phone cover does not run edge to edge",
    );
  });
});

// ---- E12 · sizes and hit areas on the product record --------------------------------------------------------------

test.describe("E12 · sizes and hit areas", () => {
  test("unit 1202 on /inventory: the cover first, three columns, «…» and the head button big enough, «Bìa» apart", async ({
    page,
  }, info) => {
    const phone = PHONE.has(info.project.name);
    await openRecord(page, PRODUCT, UNIT_1202);
    const head = panel(page).locator('[data-slot="record-photos"]');
    const body = panel(page).locator('[data-slot="record-panel-body"]');
    const pad = await body.evaluate((el) => {
      const s = getComputedStyle(el);
      return [parseFloat(s.paddingLeft), parseFloat(s.paddingRight)] as const;
    });
    expect(
      coverEdgeWrong(
        phone,
        await box(head.locator('[data-slot="photo-head-image"]')),
        await box(body),
        pad[0],
        pad[1],
      ),
    ).toBeNull();
    // The cover stands first in the grid and at the head.
    await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
    expect(await head.locator('[data-slot="photo-head-image"]').getAttribute("data-photo-id")).toBe(
      await tiles(page).first().getAttribute("data-photo-id"),
    );
    await expect(tiles(page)).toHaveCount(8);
    expect(await columns(page)).toBe(3);
    const first = tiles(page).first();
    await first.scrollIntoViewIfNeeded();
    expect(hitWrong(phone, "photo menu", await box(menuHit(first, phone)))).toBeNull();
    const add = part(page).locator('[data-slot="photo-add"]');
    expect(hitWrong(phone, "head button", await box(add))).toBeNull();
    const cover = await box(first.locator('[data-slot="photo-cover"]'));
    expect(meet(cover, await box(menuHit(first, phone)))).toBe(false);
    // A unit without photos: no photo part at the top.
    await openRecord(page, PRODUCT, NO_PHOTOS);
    await expect(panel(page).locator('[data-slot="record-photos"]')).toHaveCount(0);
  });

  test("break: a 32 px «…» on a phone, and «Bìa» under the «…», are named", ({
    browserName,
  }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    expect(hitWrong(true, "photo menu", { x: 0, y: 0, width: 44, height: 44 })).toBeNull();
    expect(hitWrong(true, "photo menu", { x: 0, y: 0, width: 32, height: 32 })).toBe(
      "photo menu below 44 px on phone",
    );
    expect(hitWrong(false, "photo menu", { x: 0, y: 0, width: 32, height: 32 })).toBe(
      "photo menu is not 28 px on computer",
    );
    expect(
      meet({ x: 0, y: 0, width: 30, height: 18 }, { x: 70, y: 4, width: 28, height: 28 }),
    ).toBe(false);
    expect(
      meet({ x: 0, y: 0, width: 80, height: 18 }, { x: 70, y: 4, width: 28, height: 28 }),
    ).toBe(true);
  });
});

// ---- E11 · the part's states, its hit areas and focus ---------------------------------------------------------------

test.describe("E11 · the «Hình ảnh» part and the ready line", () => {
  test("with photos, internal tab, part 4 not ready; locked tab for a person who may not see it", async ({
    page,
  }, info) => {
    await openRecord(page, PRODUCT, UNIT_1202);
    await part(page).scrollIntoViewIfNeeded();
    await shot(part(page), `e11-co-anh-${info.project.name}.png`);
    await openTab(part(page), "Private");
    await expect(tiles(page)).toHaveCount(2);
    await shot(part(page), `e11-noi-bo-${info.project.name}.png`);
    // Part 4: «Chưa sẵn sàng bán» with what is missing, no button.
    const line = panel(page).locator('[data-slot="record-ready-line"]');
    await expect(line.locator('[data-slot="record-ready-label"]')).toContainText(
      "Chưa sẵn sàng bán",
    );
    await expect(line.locator('[data-slot="record-ready-missing"]')).toHaveText(
      "thiếu pháp lý, hiện trạng",
    );
    await expect(line.locator('[data-slot="record-ready"]')).toHaveCount(0);
    await line.scrollIntoViewIfNeeded();
    await shot(line, `e11-chua-san-sang-${info.project.name}.png`);
    // A list agent who does not keep 1202: the grid to view, the internal tab locked with no count.
    await openRecord(page, PRODUCT, UNIT_1202, "ListAgent");
    await expect(part(page).locator('[data-slot="photo-add"]')).toHaveCount(0);
    await expect(part(page).locator('[data-slot="row-actions"]')).toHaveCount(0);
    const locked = part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]');
    await expect(locked).toHaveAttribute("data-locked", "");
    await expect(locked.locator('[data-slot="photo-count"]')).toHaveCount(0);
    await locked.click();
    await expect(part(page).locator('[data-slot="photo-locked"]')).toHaveText(
      "Chỉ người giữ căn và trưởng nhóm xem",
    );
    await part(page).scrollIntoViewIfNeeded();
    await shot(part(page), `e11-noi-bo-khoa-${info.project.name}.png`);
  });

  test("empty, pending and a red tile; part 4 ready with its button", async ({ page }, info) => {
    const phone = PHONE.has(info.project.name);
    await openRecord(page, PRODUCT, NO_PHOTOS);
    const empty = part(page).locator('[data-slot="region-state"][data-kind="empty"]');
    await expect(empty).toContainText("Chưa có ảnh gửi được cho khách");
    await expect(empty).toContainText("Ảnh ở ngăn này mới ra trang khách.");
    if (phone) await expect(empty.locator('[data-slot="photo-drop-hint"]')).toBeHidden();
    else
      await expect(empty.locator('[data-slot="photo-drop-hint"]')).toHaveText(
        "Kéo ảnh vào đây, hoặc dán bằng ⌘V (Ctrl+V trên Windows)",
      );
    await part(page).scrollIntoViewIfNeeded();
    await shot(part(page), `e11-trong-${info.project.name}.png`);
    // Pending: the sample upload waits on the page's clock, held still while the picture is taken.
    await page.clock.install();
    const jpeg = await jpegOf(page, "#7d97b4");
    await part(page)
      .locator('[data-slot="photo-file-input"]')
      .setInputFiles([
        { name: "IMG_2041.JPG", mimeType: "image/jpeg", buffer: jpeg },
        { name: "so-do.heic", mimeType: "image/heic", buffer: Buffer.from("not a photo") },
      ]);
    await expect(part(page).locator('[data-slot="photo-pending"]')).toHaveCount(1);
    await expect(part(page).locator('[data-slot="photo-refused"]')).toContainText(
      "Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại",
    );
    await shot(part(page), `e11-dang-gui-o-do-${info.project.name}.png`);
    await page.clock.runFor(2_000);
    await expect(part(page).locator('[data-slot="photo-pending"]')).toHaveCount(0);
    await expect(tiles(page)).toHaveCount(1);
    // Part 4 of unit 1604, ready: the label and, for the team lead, the button beside it.
    await openRecord(page, PRODUCT, UNIT_1604);
    const line = panel(page).locator('[data-slot="record-ready-line"]');
    await expect(line.locator('[data-slot="record-ready-label"]')).toHaveText("Sẵn sàng bán");
    const button = line.locator('[data-slot="record-ready"]');
    await expect(button).toHaveText("Đưa lên Đang bán");
    const hit = phone
      ? await button.evaluate((el) => el.getBoundingClientRect().toJSON())
      : await box(button);
    expect(hitWrong(phone, "head button", hit as Box)).toBeNull();
    await line.scrollIntoViewIfNeeded();
    await shot(line, `e11-san-sang-${info.project.name}.png`);
  });

  test("after a removal the keyboard is on the next photo; after the last, on «Thêm ảnh»", async ({
    page,
  }) => {
    await openRecord(page, PRODUCT, UNIT_1604);
    await expect(tiles(page)).toHaveCount(3);
    const second = await tiles(page).nth(1).getAttribute("data-photo-id");
    const third = await tiles(page).nth(2).getAttribute("data-photo-id");
    await removeAt(page, 1);
    await expect(tiles(page)).toHaveCount(2);
    expect(
      await tiles(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-photo-id"))),
    ).not.toContain(second);
    await expect(focusedTile(page)).resolves.toBe(third);
    await removeAt(page, 1);
    await removeAt(page, 0);
    await expect(tiles(page)).toHaveCount(0);
    await expect(part(page).locator('[data-slot="photo-add"]')).toBeFocused();
  });
});

/** Removes the photo at `i` of the open tab through its «…»: at once, with «Hoàn tác» in the toast. */
async function removeAt(page: Page, i: number) {
  const id = await tiles(page).nth(i).getAttribute("data-photo-id");
  expect(id, `tile ${i} has no data-photo-id`).toBeTruthy();
  await tiles(page).nth(i).locator('[data-slot="row-actions"]').click();
  await page.getByRole("menuitem", { name: "Xoá ảnh" }).click();
  // The photo itself goes, not only a toast: the toast of an earlier removal may still be on the screen. The menu is
  // pressed once; a press that removes nothing is a fault to see, never one to press again.
  await expect(
    tiles(page).and(page.locator(`[data-photo-id="${id}"]`)),
    `one press on «Xoá ảnh» did not remove ${id}`,
  ).toHaveCount(0);
  await expect(
    page.locator("[data-sonner-toast]").filter({ hasText: "Đã xoá ảnh" }).first(),
  ).toBeVisible();
}

const focusedTile = (page: Page) =>
  page.evaluate(
    () => document.activeElement?.closest("[data-photo-id]")?.getAttribute("data-photo-id") ?? null,
  );

/** A small JPEG drawn by the page's own canvas, as a camera would hand it over. */
async function jpegOf(page: Page, colour: string): Promise<Buffer> {
  const data = await page.evaluate((fill) => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = fill;
    pen.fillRect(0, 0, 640, 480);
    pen.fillStyle = "#ffffff";
    pen.fillRect(80, 60, 200, 160);
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1]!;
  }, colour);
  return Buffer.from(data, "base64");
}

// ---- E2 · a pick with a HEIC among JPEGs ------------------------------------------------------------------------------

test.describe("E2 · tệp lỗi", () => {
  test("a HEIC and two JPEGs: one red tile with «Bỏ», two photos go in", async ({ page }, info) => {
    test.skip(info.project.name !== "360", "360");
    await openRecord(page, PRODUCT, NO_PHOTOS);
    const a = await jpegOf(page, "#5f9269");
    const b = await jpegOf(page, "#c9845d");
    await part(page)
      .locator('[data-slot="photo-file-input"]')
      .setInputFiles([
        { name: "so-do.heic", mimeType: "image/heic", buffer: Buffer.from("ftypheic") },
        { name: "phong-khach.jpg", mimeType: "image/jpeg", buffer: a },
        { name: "phong-ngu.jpg", mimeType: "image/jpeg", buffer: b },
      ]);
    const red = part(page).locator('[data-slot="photo-refused"]');
    await expect(red).toHaveCount(1);
    await expect(red).toContainText("Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại");
    await expect(red.getByRole("button", { name: "Bỏ" })).toBeVisible();
    await expect(tiles(page)).toHaveCount(2);
    // The first shareable photo is the cover.
    await expect(tiles(page).first()).toHaveAttribute("data-cover", "");
    await red.getByRole("button", { name: "Bỏ" }).click();
    await expect(red).toHaveCount(0);
  });
});

// ---- E8 · nothing of the photos is kept on the device ---------------------------------------------------------------

/** Says which store of the browser holds a photo's id or address, or nothing. */
async function keptOnDevice(page: Page, marks: readonly string[]): Promise<string | null> {
  return page.evaluate(async (needles) => {
    const dbs = (await indexedDB.databases?.()) ?? [];
    if (dbs.length > 0) return `IndexedDB: ${dbs.map((d) => d.name).join(", ")}`;
    const caches = await globalThis.caches?.keys();
    if (caches && caches.length > 0) return `Cache Storage: ${caches.join(", ")}`;
    for (const [name, store] of [
      ["localStorage", localStorage],
      ["sessionStorage", sessionStorage],
    ] as const) {
      for (let i = 0; i < store.length; i++) {
        const value = store.getItem(store.key(i)!) ?? "";
        const hit = needles.find((n) => n !== "" && value.includes(n));
        if (hit) return `${name} holds ${hit.slice(0, 40)}`;
      }
    }
    return null;
  }, marks);
}

test.describe("E8 · không lưu trên máy", () => {
  test("after viewing, adding and removing photos no store of the browser holds one", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await openRecord(page, PRODUCT, UNIT_1202);
    await part(page)
      .locator('[data-slot="photo-file-input"]')
      .setInputFiles([
        { name: "a.jpg", mimeType: "image/jpeg", buffer: await jpegOf(page, "#8f7bb0") },
      ]);
    await expect(tiles(page)).toHaveCount(9);
    await removeAt(page, 8);
    const marks = await panel(page)
      .locator("[data-photo-id], img[src]")
      .evaluateAll((els) =>
        els.flatMap((e) => [e.getAttribute("data-photo-id") ?? "", e.getAttribute("src") ?? ""]),
      );
    expect(marks.length).toBeGreaterThan(0);
    expect(await keptOnDevice(page, marks)).toBeNull();
    // Positive control: the scan finds an id the test writes itself.
    await suaTrang(page, (id: string) => localStorage.setItem("anh-can-doi-chung", id), marks[0]!);
    expect(await keptOnDevice(page, marks)).toMatch(/^localStorage holds /);
    await suaTrang(page, () => localStorage.removeItem("anh-can-doi-chung"));
  });
});
