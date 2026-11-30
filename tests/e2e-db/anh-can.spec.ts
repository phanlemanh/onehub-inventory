// Row 15 (_acceptance/anh-va-san-sang-ban), signed in, on the lane's Postgres with the database photo store: a list
// agent uploads six photos of three shapes through the record (AC-1), each ends «đã lưu», the cover and the strip show at
// the head of the record, and the large photo viewer (the owner's «Lối 3», 30/11) opens on the photo pressed, → changes
// it, a swipe changes it on a phone, Esc closes it and the focus goes back to the photo pressed (AC-10). With
// ANH_CAN_ANH=1 the viewer's pictures go to the row's evidence folder. Test pictures are drawn here (no real photos).
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { shellReady } from "./dang-nhap-vai";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const DATA = sampleInventoryData();
/** An open sample listing the person viewing keeps: a list agent may add its photos. */
const KEPT = DATA.current.find(
  (l) =>
    ["Incomplete", "Active", "Hold"].includes(l.standardStatus) &&
    DATA.keepers[l.id]?.kind === "viewer",
)!;

// A plain PNG of one colour with a darker band, so two pictures never look alike: width × height pixels, RGB.
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(width: number, height: number, rgb: [number, number, number]): Buffer {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const band = y > height * 0.4 && y < height * 0.6 ? 0.6 : 1;
    for (let x = 0; x < width; x += 1) {
      const at = y * (width * 3 + 1) + 1 + x * 3;
      rows[at] = Math.round(rgb[0] * band);
      rows[at + 1] = Math.round(rgb[1] * band);
      rows[at + 2] = Math.round(rgb[2] * band);
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
/** Six photos, three shapes: landscape, tall (3:4) and square. */
const SIX: { name: string; mimeType: string; buffer: Buffer }[] = [
  [800, 450, [70, 130, 180]],
  [450, 600, [180, 110, 60]],
  [500, 500, [90, 150, 90]],
  [800, 450, [150, 90, 160]],
  [450, 600, [60, 150, 150]],
  [500, 500, [170, 150, 70]],
].map(([w, h, c], i) => ({
  name: `anh-mau-${i + 1}.png`,
  mimeType: "image/png",
  buffer: png(w as number, h as number, c as [number, number, number]),
}));

interface Company {
  id: string;
  name: string;
}

async function world(info: TestInfo) {
  const stamp = `anh-${info.project.name}-${Date.now()}`;
  const name = `[MAU ${stamp}]`;
  const mau: Company = {
    id: (
      await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
        name,
      ])
    ).rows[0]!.id,
    name,
  };
  const email = `anh-${stamp}@example.test`;
  const person = "[Tên] Đầu chủ";
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) on conflict (email) do update set name = excluded.name returning id",
      [email, person],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
    [mau.id, id, person],
  );
  await seedSampleInventory(owner, mau.id, { id, name: person });
  return { email, mau, listing: companyListingId(mau.id, KEPT.id) };
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => (m.text.match(/\b\d{6}\b/g) ?? [])[0] ?? "");
}

async function signIn(page: Page, email: string, into: Company) {
  await page.context().clearCookies();
  const before = codes(email).length;
  await page.goto("/login");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 10_000 }).toBe(before + 1);
  const code = page.getByLabel("Mã đăng nhập");
  await code.fill(codes(email).at(-1)!);
  await code.press("Enter");
  const choose = page.locator('[data-state="choose-company"]');
  const shell = page.locator(
    '[data-slot="account-menu"][data-ready], [data-slot="app-shell-top-bar"] [data-slot="company-name"]',
  );
  await expect(choose.or(shell.filter({ visible: true }).first())).toBeVisible();
  if (await choose.isVisible()) await choose.getByRole("button", { name: into.name }).click();
  await shellReady(page);
}

async function openRecord(page: Page, listing: string) {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]').first()).toBeVisible();
}

const record = (page: Page) => page.locator('[data-slot="record-panel"]');
const viewer = (page: Page) => page.getByRole("dialog", { name: "Xem ảnh" });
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
const inView = (page: Page) =>
  viewer(page).locator('[data-slot="photo-viewer-strip"] [aria-current="true"]');

test("anh-xem: six photos uploaded through the record open in the viewer; → Esc, a swipe, and the focus back", async ({
  page,
}, info) => {
  const w = await world(info);
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  const manager = record(page).locator('[data-slot="record-photo-manager"]');
  await manager.scrollIntoViewIfNeeded();
  await manager.getByLabel("Tải ảnh — Gửi được").setInputFiles(SIX);
  const lines = manager.locator('[data-slot="photo-upload-lines"] li');
  await expect(lines).toHaveCount(6);
  for (const f of SIX) await expect(lines.filter({ hasText: f.name })).toContainText("đã lưu");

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
