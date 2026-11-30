// A company of the sample inventory and its people, signed in through the real sign-in screen, for the browser tests of
// row 15 (anh-can.spec.ts, san-sang-ban.spec.ts, anh-can-axe.spec.ts) on this lane's Postgres. Test data only.
import { existsSync, readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

import { expect, type Page, type TestInfo } from "@playwright/test";
import type pg from "pg";

import { OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { shellReady } from "./dang-nhap-vai";

export interface Company {
  id: string;
  name: string;
}

export const SAMPLE = sampleInventoryData();

/** An open sample listing the person viewing keeps: a list agent may add its photos and list it. */
export const KEPT = SAMPLE.current.find(
  (l) =>
    ["Incomplete", "Active", "Hold"].includes(l.standardStatus) &&
    SAMPLE.keepers[l.id]?.kind === "viewer",
)!;

/** Another open sample listing, for turning from one record to another. */
export const OTHER = SAMPLE.current.find(
  (l) => l.id !== KEPT.id && ["Incomplete", "Active", "Hold", "Pending"].includes(l.standardStatus),
)!;

/** A company with the sample inventory and one list agent keeping the viewer's listings; a buyer agent beside. */
export async function sampleCompany(owner: pg.Client, info: TestInfo, tag: string) {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const name = `[MAU ${stamp}]`;
  const mau: Company = {
    id: (
      await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
        name,
      ])
    ).rows[0]!.id,
    name,
  };
  const person = async (email: string, who: string, roles: string[]) => {
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) on conflict (email) do update set name = excluded.name returning id",
        [email, who],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [mau.id, id, who, roles],
    );
    return id;
  };
  const email = `${tag}-${stamp}@example.test`;
  const buyer = `${tag}-k-${stamp}@example.test`;
  const agent = "[Tên] Đầu chủ";
  const id = await person(email, agent, ["ListAgent"]);
  await person(buyer, "[Tên] Đầu khách", ["BuyerAgent"]);
  await seedSampleInventory(owner, mau.id, { id, name: agent });
  return {
    email,
    buyer,
    mau,
    listing: companyListingId(mau.id, KEPT.id),
    other: companyListingId(mau.id, OTHER.id),
  };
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

export async function signIn(page: Page, email: string, into: Company) {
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

export async function openRecord(page: Page, listing: string) {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]').first()).toBeVisible();
}

export const record = (page: Page) => page.locator('[data-slot="record-panel"]');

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
export function png(width: number, height: number, rgb: [number, number, number]): Buffer {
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
export const SIX: { name: string; mimeType: string; buffer: Buffer }[] = [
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

/**
 * A heavy placeholder photo, as a phone camera makes one: `width` × `height` with every `every`-th row random noise (which
 * does not compress), so the file weighs about width × height × 3 / every bytes — 6000 × 4000 every 6th row ≈ 12 MB.
 */
export function heavyPng(width: number, height: number, every: number): Buffer {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const line = width * 3 + 1;
  const rows = Buffer.alloc(line * height, 0x80);
  for (let y = 0; y < height; y += 1) {
    rows[y * line] = 0;
    if (y % every === 0)
      for (let x = 1; x < line; x += 1) rows[y * line + x] = (Math.random() * 256) | 0;
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(rows, { level: 1 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
