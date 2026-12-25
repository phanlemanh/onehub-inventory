// The world of row 15's signed-in browser tests (`anh-va-san-sang-ban`, tests/e2e-db/anh-can*.spec.ts and
// san-sang-ban.spec.ts): one test company with the sample inventory and five people — the list agent who keeps the
// sample's «viewer» units, another list agent, a buyer agent, a team lead and a company admin — each signed in through
// the real sign-in page with the code from this run's outbox. Photos are added through the real door (/api/v1). Test
// data only: names are «[Tên]», e-mails end in example.test.
import { existsSync, readFileSync } from "node:fs";

import { expect, type Page, type TestInfo } from "@playwright/test";
import type pg from "pg";

import { OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { jpeg } from "../fixtures/anh/sinh-anh";

import { shellReady } from "./dang-nhap-vai";

export type Who = "keeper" | "otherAgent" | "buyerAgent" | "teamLead" | "admin";

export const ROLE_OF: Readonly<Record<Who, string>> = {
  keeper: "ListAgent",
  otherAgent: "ListAgent",
  buyerAgent: "BuyerAgent",
  teamLead: "TeamLead",
  admin: "CompanyAdmin",
};

export interface Person {
  id: string;
  email: string;
  name: string;
}

export interface PhotoWorld {
  company: { id: string; name: string };
  people: Record<Who, Person>;
  /** A sample listing's id in this company. */
  idOf: (sampleId: string) => string;
}

const DATA = sampleInventoryData();

/** The sample listing `n` (src/modules/listings/sample.ts, kind 1). */
export const sampleListing = (n: number) =>
  `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;

/** Unit 1604: Incomplete and ready, kept by the sample's «viewer» (here the keeper). */
export const UNIT_1604 = sampleListing(6);
/** Unit 1202: Incomplete, missing legal status and occupant, kept by another person. */
export const UNIT_1202 = sampleListing(3);
/** Unit 1101: Active. */
export const UNIT_1101 = sampleListing(2);

export const sample = (id: string) => DATA.current.find((l) => l.id === id)!;

export async function photoWorld(
  owner: pg.Client,
  info: TestInfo,
  tag: string,
): Promise<PhotoWorld> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const name = `[MAU ${stamp}]`;
  const id = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      name,
    ])
  ).rows[0]!.id;
  const people = {} as Record<Who, Person>;
  for (const who of Object.keys(ROLE_OF) as Who[]) {
    const email = `anh-${who}-${stamp}@example.test`.toLowerCase();
    const person = `[Tên] ${who}`;
    const userId = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, person],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, userId, person, [ROLE_OF[who]]],
    );
    people[who] = { id: userId, email, name: person };
  }
  await seedSampleInventory(owner, id, { id: people.keeper.id, name: people.keeper.name });
  return { company: { id, name }, people, idOf: (s) => companyListingId(id, s) };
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

/** Signs `who` in through the real sign-in page, into the world's company. */
export async function signIn(page: Page, w: PhotoWorld, who: Who): Promise<void> {
  const { email } = w.people[who];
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
  if (await choose.isVisible()) await choose.getByRole("button", { name: w.company.name }).click();
  await shellReady(page);
}

export const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
export const part = (page: Page) =>
  panel(page).locator('section[data-slot="record-photo-manager"]');
export const tiles = (page: Page) =>
  part(page).locator('[data-slot="tabs-content"]:visible [data-slot="photo-tile"]');
export const tileIds = (page: Page) =>
  tiles(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-photo-id") ?? ""));

/** Opens the record of `listingId` on the inventory and waits until its photo part has read its list. */
export async function openRecord(page: Page, listingId: string): Promise<void> {
  await page.goto(`/inventory?record=${listingId}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
  await expect(part(page).locator('[data-slot="photo-count"]').first()).not.toHaveText("");
}

/** Adds one photo through the real door with the session of `page`; returns its id. */
export async function addPhoto(
  page: Page,
  listingId: string,
  tab: "Public" | "Private" = "Public",
): Promise<string> {
  const bytes = Buffer.from(jpeg(64, 48));
  const res = await page.request.post(`/api/v1/listings/${listingId}/photos`, {
    multipart: {
      tab,
      full: { name: "full", mimeType: "image/jpeg", buffer: bytes },
      thumb: { name: "thumb", mimeType: "image/jpeg", buffer: bytes },
    },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { photo: { id: string } }).photo.id;
}

/** A JPEG drawn by the page's own canvas, as a camera would hand it over. */
export async function jpegOf(page: Page, colour: string): Promise<Buffer> {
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

/** The listing's photo rows as the database keeps them, oldest first. */
export async function photoRows(owner: pg.Client, listingId: string) {
  return (
    await owner.query<{
      id: string;
      company_id: string;
      permission: string;
      is_cover: boolean;
      removed_at: Date | null;
      removed_by: string | null;
      purged_at: Date | null;
    }>(
      `select id, company_id, permission, is_cover, removed_at, removed_by, purged_at
         from listing_photos where listing_id = $1 order by added_at, id`,
      [listingId],
    )
  ).rows;
}

/** How many byte copies the database keeps for `photoIds`. */
export async function byteCount(owner: pg.Client, photoIds: readonly string[]): Promise<number> {
  return Number(
    (
      await owner.query<{ n: string }>(
        "select count(*) as n from photo_bytes where photo_id = any($1::uuid[])",
        [photoIds],
      )
    ).rows[0]!.n,
  );
}

/** Opens the «…» of the photo at `i` of the open tab and picks `item`. */
export async function photoMenu(page: Page, i: number, item: string): Promise<void> {
  await tiles(page).nth(i).locator('[data-slot="row-actions"]').click();
  await page.getByRole("menuitem", { name: item }).click();
}

export const toast = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text }).first();

/**
 * Moves the pointer to the top-left corner and waits until no notice is left on screen, as a person does when a notice
 * covers the menu item they want. At 1440 a notice sits over the lower right of the record, and sonner holds a notice
 * while the pointer rests on it, so a click that lands on it would wait for it forever (thong-bao-khong-che-menu).
 */
export async function thongBaoTat(page: Page): Promise<void> {
  await page.mouse.move(0, 0);
  await expect(page.locator("[data-sonner-toast]")).toHaveCount(0);
}
