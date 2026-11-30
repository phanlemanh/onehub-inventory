// Row 15 (_acceptance/anh-va-san-sang-ban), signed in, on the lane's Postgres with the database photo store; evals E2 (AC-1,
// AC-3, AC-10) and the browser part of E5 (AC-4). Test pictures are drawn here (tests/e2e-db/phien-can-mau.ts), no real
// photos. With ANH_CAN_ANH=1 the viewer's pictures go to the row's evidence folder.
//   - anh-xem: six photos uploaded through the record open in the large photo viewer (the owner's «Lối 3», 30/11) on the
//     photo pressed; → changes it, a swipe changes it on a phone, Esc closes it and the focus goes back to the photo.
//   - thu-nho-truoc-khi-gui (1440): a 6000 × 4000 photo of about 12 MB goes up shrunk — no request to /api/v1 carries
//     more than 4 MB, the stored photo's long side is at most 2048 — while an 800 × 600 photo goes at its own size.
//     Break: the same photo sent without shrinking is caught as «upload body over 4 MB».
//   - keo-tha-va-dan: a photo dropped on the Internal drawer lands there, one pasted (Ctrl+V) on the Sendable one lands
//     there.
//   - lo-hong-giua-chung: of a batch of five, the second is cut off, the third answered 413, the fourth 500: five lines,
//     each «đã lưu» or «Không lưu được — Thử lại»; «Thử lại» on the second saves it.
//   - anh-bia-the-dien-thoai: setting photo 3 as the cover turns the head of the record and, at 360, the phone card to
//     photo 3; removing photo 3 takes it from the head, the strip and the card.
//   - chuyen-gui-duoc (E5): «Chuyển sang Gửi được» on an Internal photo asks «Ảnh này sẽ gửi được cho khách»; «Huỷ»
//     leaves its drawer, confirming moves exactly that row, and the customer page's door gives it exactly once.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page, type Request } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import type { DbClient } from "../../src/modules/identity/with-company";
import { publicPhotosOf } from "../../src/modules/listings/photos/public-photos";
import { chupAnh, themKieu } from "../e2e/sua-trang";
import { heavyPng, openRecord, png, record, sampleCompany, signIn, SIX } from "./phien-can-mau";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const LIMIT = 4 * 1024 * 1024;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const viewer = (page: Page) => page.getByRole("dialog", { name: "Xem ảnh" });
const inView = (page: Page) =>
  viewer(page).locator('[data-slot="photo-viewer-strip"] [aria-current="true"]');
const manager = (page: Page) => record(page).locator('[data-slot="record-photo-manager"]');
const drawerOf = (page: Page, drawer: "Sendable" | "Internal") =>
  manager(page).locator(`[data-slot="photo-drawer"][data-drawer="${drawer}"]`);
const lines = (page: Page, drawer: "Sendable" | "Internal" = "Sendable") =>
  drawerOf(page, drawer).locator('[data-slot="photo-upload-lines"] li');
const tileMenu = (page: Page, drawer: "Sendable" | "Internal", photo: string) =>
  drawerOf(page, drawer)
    .locator(`[data-slot="photo-tile"][data-photo="${photo}"]`)
    .getByRole("button");

/**
 * The photos of a listing's unit as the database keeps them, in upload order (removed ones left out). Of the listing's
 * company only: every test makes its own company on the same sample units, and the owner's connection sees them all.
 */
async function stored(listing: string) {
  return (
    await owner.query<{ id: string; drawer: string; width: number; height: number }>(
      `select p.id, p.drawer, p.width, p.height from unit_photos p
         join listing_units u on u.upi = p.upi and u.company_id = p.company_id and u.listing_id = $1
        where p.removed_at is null order by p.seq`,
      [listing],
    )
  ).rows;
}

/** Waits until the large photo stops sliding: the carousel's track keeps one place over two looks 200 ms apart. */
async function settled(page: Page) {
  const track = viewer(page).locator('[data-slot="carousel-content"] > div');
  await expect
    .poll(async () => {
      const a = await track.evaluate((el) => getComputedStyle(el).transform);
      await page.waitForTimeout(200);
      return a === (await track.evaluate((el) => getComputedStyle(el).transform));
    })
    .toBe(true);
}

async function uploadSix(page: Page) {
  await manager(page).scrollIntoViewIfNeeded();
  await manager(page).getByLabel("Tải ảnh — Gửi được").setInputFiles(SIX);
  await expect(lines(page)).toHaveCount(6);
  for (const f of SIX)
    await expect(lines(page).filter({ hasText: f.name })).toContainText("đã lưu");
}

test("anh-xem: six photos uploaded through the record open in the viewer; → Esc, a swipe, and the focus back", async ({
  page,
}, info) => {
  const w = await sampleCompany(owner, info, "anh");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await uploadSix(page);

  const strip = record(page).locator('[data-slot="record-photo-strip"]');
  await expect(strip.getByRole("button")).toHaveCount(6);
  const opener = strip.getByRole("button", { name: "Ảnh 2 / 6" });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await expect(viewer(page)).toBeVisible();
  await expect(inView(page), "anh-xem: mở đúng ảnh bấm").toHaveAttribute("aria-label", "Ảnh 2 / 6");
  // The tall photo shows whole: its drawn box keeps the 3:4 shape of the file.
  const big = viewer(page).locator('[data-slot="carousel-item"]').nth(1).locator("img");
  await expect(big).toBeVisible();
  const box = (await big.boundingBox())!;
  expect(Math.abs(box.width / box.height - 450 / 600), "anh-xem: ảnh dọc bị cắt").toBeLessThan(
    0.02,
  );

  await page.keyboard.press("ArrowRight");
  await expect(inView(page), "anh-xem: phím →").toHaveAttribute("aria-label", "Ảnh 3 / 6");

  if (["360", "414"].includes(info.project.name)) {
    // A swipe to the left on the large photo goes to the next one.
    const slide = viewer(page).locator('[data-slot="carousel-content"]');
    const s = (await slide.boundingBox())!;
    const y = s.y + s.height / 2;
    await page.mouse.move(s.x + s.width * 0.8, y);
    await page.mouse.down();
    for (let k = 1; k <= 8; k += 1) await page.mouse.move(s.x + s.width * (0.8 - 0.07 * k), y);
    await page.mouse.up();
    await expect(inView(page), "anh-xem: vuốt").toHaveAttribute("aria-label", "Ảnh 4 / 6");
  }

  const dir =
    process.env.ANH_CAN_ANH === "1" ? join(ROOT, "_acceptance/anh-va-san-sang-ban/evidence") : null;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    await settled(page);
    // The development build's own badge is no part of the screen.
    await themKieu(page, { content: "nextjs-portal{display:none!important}" });
    await chupAnh(page, { path: join(dir, `khung-xem-${info.project.name}.png`) });
  }

  await page.keyboard.press("Escape");
  await expect(viewer(page)).toBeHidden();
  await expect(opener, "anh-xem: tiêu điểm về ảnh vừa mở").toBeFocused();
});

/** Every request to /api/v1 and the size of its body. */
function recordBodies(page: Page) {
  const sent: { url: string; size: number }[] = [];
  page.on("request", (r: Request) => {
    if (r.url().includes("/api/v1/"))
      sent.push({ url: r.url(), size: r.postDataBuffer()?.length ?? 0 });
  });
  return sent;
}
/** The pinned message of each request over the limit one upload may send. */
const overLimit = (sent: { size: number }[]) =>
  sent.filter((r) => r.size > LIMIT).map(() => "upload body over 4 MB");

test("thu-nho-truoc-khi-gui: a 12 MB photo goes up shrunk, a small one at its own size; unshrunk is caught", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "1440",
    "one size: the shrinking is the browser's, not the screen's",
  );
  test.setTimeout(180_000);
  const w = await sampleCompany(owner, info, "thu-nho");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  const heavy = heavyPng(6000, 4000, 6);
  expect(heavy.length, "thu-nho: ảnh giữ chỗ không đủ nặng").toBeGreaterThan(11 * 1024 * 1024);
  const sent = recordBodies(page);
  await manager(page).scrollIntoViewIfNeeded();
  await manager(page)
    .getByLabel("Tải ảnh — Gửi được")
    .setInputFiles([
      { name: "may-anh.png", mimeType: "image/png", buffer: heavy },
      { name: "nho.png", mimeType: "image/png", buffer: png(800, 600, [70, 130, 180]) },
    ]);
  await expect(lines(page)).toHaveCount(2);
  for (const name of ["may-anh.png", "nho.png"])
    await expect(lines(page).filter({ hasText: name })).toContainText("đã lưu", {
      timeout: 60_000,
    });
  expect(overLimit(sent), "thu-nho: một yêu cầu quá 4 MB").toEqual([]);
  const rows = await stored(w.listing);
  expect(rows.map((r) => Math.max(r.width, r.height))).toEqual([2048, 800]);
  expect([rows[1]!.width, rows[1]!.height], "thu-nho: ảnh nhỏ bị đổi cỡ").toEqual([800, 600]);

  // Break: the very photo sent as it is, without the browser's shrinking.
  await page.evaluate(
    async ({ id, bytes }) => {
      const blob = new Blob([new Uint8Array(bytes)], { type: "image/png" });
      const form = new FormData();
      form.set("drawer", "Sendable");
      form.set("width", "6000");
      form.set("height", "4000");
      form.set("name", "may-anh.png");
      form.set("original", blob);
      form.set("thumb", blob);
      await fetch(`/api/v1/listings/${id}/photos`, { method: "POST", body: form }).catch(
        () => null,
      );
    },
    { id: w.listing, bytes: [...heavy] },
  );
  expect(overLimit(sent)).toContain("upload body over 4 MB");
});

test("keo-tha-va-dan: a photo dropped lands in the drawer it was dropped on, one pasted in the drawer it was pasted in", async ({
  page,
}, info) => {
  test.skip(
    !["1024", "1440"].includes(info.project.name),
    "dropping and pasting are desk gestures",
  );
  const w = await sampleCompany(owner, info, "keo-tha");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await manager(page).scrollIntoViewIfNeeded();
  const give = async (drawer: "Sendable" | "Internal", how: "drop" | "paste", name: string) =>
    drawerOf(page, drawer).evaluate(
      (el, { how, name, bytes }) => {
        const data = new DataTransfer();
        data.items.add(new File([new Uint8Array(bytes)], name, { type: "image/png" }));
        const target =
          how === "drop" ? el.querySelector('[data-slot="photo-upload"]')! : (el as HTMLElement);
        target.dispatchEvent(
          how === "drop"
            ? new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data })
            : new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }),
        );
      },
      { how, name, bytes: [...png(400, 300, [150, 90, 160])] },
    );
  await give("Internal", "drop", "keo-vao.png");
  await expect(lines(page, "Internal").filter({ hasText: "keo-vao.png" })).toContainText("đã lưu");
  await give("Sendable", "paste", "dan-vao.png");
  await expect(lines(page, "Sendable").filter({ hasText: "dan-vao.png" })).toContainText("đã lưu");
  expect((await stored(w.listing)).map((r) => r.drawer)).toEqual(["Internal", "Sendable"]);
});

test("lo-hong-giua-chung: a batch of five with three dropped ends five lines, and «Thử lại» saves the second", async ({
  page,
}, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "the lines are one list at every size");
  const w = await sampleCompany(owner, info, "lo-hong");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  let n = 0;
  const route = `**/api/v1/listings/${w.listing}/photos`;
  await page.route(route, async (r) => {
    if (r.request().method() !== "POST") return r.continue();
    n += 1;
    if (n === 2) return r.abort("connectionreset");
    if (n === 3) return r.fulfill({ status: 413, body: "Request Entity Too Large" });
    if (n === 4) return r.fulfill({ status: 500, body: "{}" });
    return r.continue();
  });
  const five = SIX.slice(0, 5);
  await manager(page).scrollIntoViewIfNeeded();
  await manager(page).getByLabel("Tải ảnh — Gửi được").setInputFiles(five);
  await expect(lines(page)).toHaveCount(5);
  for (const [i, f] of five.entries())
    await expect(lines(page).filter({ hasText: f.name }), `lo-hong: tệp ${i + 1}`).toContainText(
      i >= 1 && i <= 3 ? "Không lưu được — Thử lại" : "đã lưu",
    );
  await page.unroute(route);
  await lines(page)
    .filter({ hasText: five[1]!.name })
    .getByRole("button", { name: "Thử lại" })
    .click();
  await expect(lines(page).filter({ hasText: five[1]!.name })).toContainText("đã lưu");
  expect(await stored(w.listing)).toHaveLength(3);
});

test("anh-bia-the-dien-thoai: the cover set on photo 3 heads the record and the phone card; removed, it leaves all three", async ({
  page,
}, info) => {
  test.skip(
    !["360", "1440"].includes(info.project.name),
    "the record at a desk, the card on a phone",
  );
  const w = await sampleCompany(owner, info, "bia");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await manager(page).scrollIntoViewIfNeeded();
  await manager(page).getByLabel("Tải ảnh — Gửi được").setInputFiles(SIX.slice(0, 3));
  await expect(lines(page).filter({ hasText: "đã lưu" })).toHaveCount(3);
  const third = (await stored(w.listing))[2]!.id;
  await tileMenu(page, "Sendable", third).click();
  await page.getByRole("menuitem", { name: "Đặt làm ảnh bìa" }).click();
  const coverImg = record(page).locator('[data-slot="record-cover"] img').first();
  await expect(coverImg, "anh-bia: đầu ngăn").toHaveAttribute("src", new RegExp(third));
  const card = page
    .locator('[data-slot="listing-card"]')
    .filter({ has: page.locator(`img[src*="${third}"]`) });
  if (info.project.name === "360") {
    await page.keyboard.press("Escape");
    await expect(card, "anh-bia: thẻ điện thoại").toHaveCount(1);
    await openRecord(page, w.listing);
  }
  await manager(page).scrollIntoViewIfNeeded();
  await tileMenu(page, "Sendable", third).click();
  await page.getByRole("menuitem", { name: "Gỡ ảnh" }).click();
  await page.getByRole("button", { name: "Gỡ ảnh" }).last().click();
  await expect(
    record(page).locator(`img[src*="${third}"]`),
    "anh-bia: ảnh đã gỡ còn ở hồ sơ",
  ).toHaveCount(0);
  if (info.project.name === "360") {
    await page.keyboard.press("Escape");
    await expect(card, "anh-bia: ảnh đã gỡ còn ở thẻ").toHaveCount(0);
  }
});

test("chuyen-gui-duoc: moving an Internal photo into Sendable asks first; cancelled nothing moves, confirmed one row does", async ({
  page,
}, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "one dialog at every size");
  const w = await sampleCompany(owner, info, "chuyen");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  await manager(page).scrollIntoViewIfNeeded();
  await manager(page).getByLabel("Tải ảnh — Nội bộ").setInputFiles(SIX.slice(0, 1));
  await expect(lines(page, "Internal").filter({ hasText: "đã lưu" })).toHaveCount(1);
  const [paper] = await stored(w.listing);
  const move = async () => {
    await tileMenu(page, "Internal", paper!.id).click();
    await page.getByRole("menuitem", { name: "Chuyển sang Gửi được" }).click();
    const ask = page.getByRole("alertdialog").or(page.getByRole("dialog")).last();
    await expect(ask, "chuyen-gui-duoc: không hỏi trước").toContainText(
      "Ảnh này sẽ gửi được cho khách",
    );
    return ask;
  };
  await (await move()).getByRole("button", { name: "Huỷ" }).click();
  expect(
    (await stored(w.listing)).map((r) => r.drawer),
    "chuyen-gui-duoc: huỷ mà vẫn chuyển",
  ).toEqual(["Internal"]);
  const before = await stored(w.listing);
  await (await move()).getByRole("button", { name: "Chuyển sang Gửi được" }).click();
  await expect.poll(async () => (await stored(w.listing))[0]!.drawer).toBe("Sendable");
  const after = await stored(w.listing);
  expect(after.filter((r, i) => r.drawer !== before[i]!.drawer)).toHaveLength(1);
  const upi = (
    await owner.query<{ upi: string }>("select upi from listing_units where listing_id = $1", [
      w.listing,
    ])
  ).rows[0]!.upi;
  const shown = await publicPhotosOf(owner as unknown as DbClient, { upi }, (id) => `/p/${id}`);
  expect(
    shown.filter((p) => p.id === paper!.id),
    "chuyen-gui-duoc: cửa trang khách",
  ).toHaveLength(1);
});
