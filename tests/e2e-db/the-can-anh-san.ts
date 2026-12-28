// What the browser tests of row ZL-7 share: an owner with units of two list agents, the card a person chose, and photos the owner
// sends. Where a photo is kept names the port of the stand-in for Zalo; tests/support/pictures-from-fake-zalo.mjs, loaded into the
// product by the configuration of this record (_acceptance/the-can-va-anh-chu-gui/rang), leads the product's own call there and keeps
// every place it asked. The world is hop-thu-san.ts, the crew giao-san.ts.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

import { expect, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { test } from "../../tools/e2e_templates/fixture";
import { jpeg } from "../fixtures/anh/sinh-anh";
import type { FakePicture } from "../support/fake-zalo-server";
import { runAll, writes, type Crew, type Scenes } from "./giao-san";
import { API, box, door, enter, talk, type Entry, type Inbox, type Owner } from "./hop-thu-san";
import { button, until } from "./zalo-san";

export const SEEN = { timeout: 30_000 };
export const ONE = "SA5 12.08";
export const TWO = "S2 03.11";
export const THREE = "S3 07.02";
const PLACES = process.env["PICTURES_LOG"];
const SAID = process.env["PRODUCT_LOG"];

/** Scenes with photos: without the file above no photo of the stand-in can be read, so there is nothing to measure. */
export function runWithPictures(scenes: Scenes): void {
  test.skip(
    !PLACES,
    "photos come from the stand-in for Zalo only under rang/playwright.config.ts of the-can-va-anh-chu-gui",
  );
  runAll(scenes);
}

/** A keeps three units: `one` and `two` of D, `three` of E. They wrote, and D has the conversation open. */
export type Told = { a: Owner; id: string; one: string; two: string; three: string };
export async function told(page: Page, w: Crew): Promise<Told> {
  const a = await w.known("A", 1, ONE);
  const two = await w.unit(w.D, TWO, [a.contactId]);
  const three = await w.unit(w.E, THREE, [a.contactId]);
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "Căn này còn không em");
  await enter(page, w.D.email, a);
  await expect(box(page)).toBeVisible();
  return { a, id, one: a.listing, two, three };
}

// The card

export type Card = { listingId: string; code: string; text: string; digest: string };
export const cardOnBox = (page: Page) => page.locator('[data-slot="card-on-box"]');
/** The text of the card in front of the person, without the line that says what stays here. */
export const cardText = (page: Page) => cardOnBox(page).locator("p").nth(1);
/** A card that came up is looked at before «Gửi»: any sooner is still the press that brought it up. */
export async function cardRead(page: Page, code: string): Promise<void> {
  await expect(cardOnBox(page)).toContainText(code);
  await page.waitForTimeout(OWN_PRESS_MS + 50);
}
export async function attach(page: Page, code: string): Promise<void> {
  await button(page, "Kèm căn").click();
  await page.getByRole("menuitem", { name: code }).click();
  await cardRead(page, code);
}
export async function readCard(page: Page, talkId: string, listing: string): Promise<Card> {
  const { status, body, text } = await door(
    page,
    "GET",
    `/conversations/${talkId}/cards/${listing}`,
  );
  expect(status, text).toBe(200);
  return body as Card;
}
export const pressed = (card: Pick<Card, "listingId" | "digest">, text = "") => ({
  requestId: randomUUID(),
  text,
  card: { listingId: card.listingId, digest: card.digest },
});
/** What this owner was sent, by the stand-in's own count. */
export const sentTo = (w: Inbox, user: string) =>
  w.calls("send-text").filter((call) => call["to"] === user);
export const lastOut = async (w: Inbox, { contactId }: Owner): Promise<Entry | undefined> =>
  (await w.entries(contactId)).filter(({ kind }) => kind === "out").at(-1);

/** What «Gửi cho khách» of the inventory copies for this unit, from the page this person gets. */
export async function customerText(page: Page, listing: string): Promise<string | null> {
  const html = await (await page.request.get("/inventory")).text();
  const flight = [...html.matchAll(/self\.__next_f\.push\((\[1,"(?:[^"\\]|\\.)*"\])\)/g)]
    .map(([, chunk]) => (JSON.parse(chunk!) as [number, string])[1])
    .join("");
  const found = new RegExp(`"id":"${listing}"[^{}]*?"copyText":("(?:[^"\\\\]|\\\\.)*")`).exec(
    flight,
  );
  return found ? (JSON.parse(found[1]!) as string) : null;
}

/** The unit as a person may have filled it, every internal field with a word of its own; gives those words. */
export async function fillIn(w: Inbox, listing: string, owner: Owner): Promise<string[]> {
  const [free] = await w.rows<{ upi: string }>(
    `select u.upi from catalog_units u
      where not exists (select from listing_units l where l.upi = u.upi)
        and u.building_key is not null and u.living_area is not null and u.direction_faces is not null
      order by u.unit_key limit 1`,
  );
  await w.owner.query("delete from listing_pending_units where listing_id = $1", [listing]);
  await w.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [listing, w.companyId, free!.upi],
  );
  await w.owner.query(
    `update listings set furnished = 'Partially', legal_status = 'chuoi-phap-ly', financing = 'chuoi-vay',
        custom_fields = '{"ghi_chu": "chuoi-truong-rieng"}',
        living_area = 68.5, living_area_source = 'Typed', bedrooms_total = 2, bedrooms_total_source = 'Typed',
        floor = '17B', floor_source = 'Typed', direction_faces = 'Đông Nam', direction_faces_source = 'Typed',
        property_sub_type = 'Condominium', property_sub_type_source = 'Typed'
      where id = $1`,
    [listing],
  );
  const [call] = await w.rows<{ id: string }>(
    `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
     values ($1, $2, 'PriceKept', 'chuoi-ghi-chu-goi', $3, '{ListAgent}') returning id`,
    [w.companyId, listing, w.D.id],
  );
  await w.owner.query(
    `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
     values ($1, $2, $3, 2987654321, current_date, $4)`,
    [w.companyId, listing, call!.id, w.D.id],
  );
  return [
    ...["chuoi-phap-ly", "chuoi-vay", "chuoi-truong-rieng", "chuoi-ghi-chu-goi", "17B"],
    ...["2987654321", "2.987.654.321", owner.name, owner.phone, w.D.name, listing, w.D.id],
  ];
}
export const codeOf = async (page: Page, talkId: string, listing: string): Promise<string> => {
  const { body } = await door(page, "GET", `/conversations/${talkId}`);
  const units = body["myUnits"] as { listingId: string; unitCode: string }[];
  return units.find((unit) => unit.listingId === listing)!.unitCode;
};

// Photos

/** A picture whose bytes no other picture of the test has. */
let drawn = 0;
export const bytesOf = (meta: Uint8Array[] = []) => {
  drawn += 1;
  return Buffer.from(jpeg(64 + 8 * (drawn % 60), 48 + 8 * Math.floor(drawn / 60), meta));
};
export const SMALL = Buffer.from(jpeg(64, 48));
/** A picture as heavy as asked for: what follows its end mark changes nothing of what is seen. */
export const heavy = (megabytes: number) => {
  const picture = bytesOf();
  return Buffer.concat([picture, Buffer.alloc(megabytes * 1024 ** 2 - picture.length)]);
};

export type Sent = { small: Buffer; large: Buffer; paths: { small: string; large: string } };
type Photo = {
  small?: { bytes?: Buffer; how?: FakePicture };
  large?: { bytes?: Buffer; how?: FakePicture };
  caption?: string;
  set?: { id: string; index: number };
  at?: number;
  /** What stands before the path; the photo host of this test when nothing is said. */
  origin?: (port: string) => string;
};
/** The account was connected this long ago already: the product keeps no message written before it was. */
export const connectedFor = (w: Inbox, minutes: number) =>
  w.owner.query(
    `update messaging_channels set account_since = account_since - make_interval(mins => $2)
      where company_id = $1`,
    [w.companyId, minutes],
  );
export const photoHost = (w: Inbox) => `p${new URL(w.zalo.url).port}.zdn.vn`;

/** The owner sends one photo. */
export function sendsPhoto(w: Inbox, user: string, of: Photo = {}): Sent {
  const small = of.small?.bytes ?? bytesOf();
  const large = of.large?.bytes ?? bytesOf();
  const paths = {
    small: w.zalo.addPicture(small, of.small?.how),
    large: w.zalo.addPicture(large, of.large?.how),
  };
  const before = (of.origin ?? ((port) => `https://p${port}.zdn.vn`))(new URL(w.zalo.url).port);
  w.zalo.message({
    from: user,
    kind: "photo",
    ...(of.at !== undefined && { at: of.at }),
    picture: {
      small: before + paths.small,
      large: before + paths.large,
      ...(of.caption && { caption: of.caption }),
      ...(of.set && { set: of.set }),
    },
  });
  return { small, large, paths };
}
/** Several at once, in the order they were picked. */
export function sendsPhotos(w: Inbox, user: string, photos: Photo[]): Sent[] {
  const id = randomUUID().slice(0, 8);
  return photos.map((of, index) => sendsPhoto(w, user, { set: { id, index }, ...of }));
}
/** The lines of a conversation that came as photos, once there are this many. */
export async function photosIn(w: Inbox, owner: Owner, n: number): Promise<string[]> {
  const read = async () =>
    (await w.entries(owner.contactId)).filter(({ body }) => body === "photo").map(({ id }) => id);
  await until(async () => (await read()).length >= n, "a photo never came in", SEEN.timeout);
  return read();
}

export const groups = (page: Page) => talk(page).locator('[data-kind="photos"]');
export const placesOf = (page: Page, group = groups(page).last()) => group.locator("ul > li");
export const photo = (page: Page, n: number, of: number) =>
  groups(page)
    .last()
    .getByRole("button", { name: new RegExp(`^Ảnh ${n}/${of} chủ nhà gửi lúc \\d{2}:\\d{2}`) });
export const largeOne = (page: Page) => page.getByRole("dialog");
/** Whether `later` stands below `earlier` in the page, as somebody who reads down the conversation meets them. */
export const standsAfter = async (later: Locator, earlier: Locator): Promise<boolean> =>
  later.evaluate(
    (one, other) =>
      !!other && !!(other.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING),
    await earlier.elementHandle(),
  );

export async function bytesAt(page: Page, entry: string, size: "small" | "large" = "large") {
  const answer = await page.request.get(`${API}/photos/${entry}/${size}`);
  return { status: answer.status(), type: answer.headers()["content-type"], answer };
}
/** The door that puts a photo into a unit, called without the screen. The small copy is within the edge the product allows. */
export async function puts(
  page: Page,
  entry: string,
  listing: string,
  more: Record<string, string> = {},
  full = SMALL,
) {
  const part = (name: string, buffer: Buffer) => ({ name, mimeType: "image/jpeg", buffer });
  const answer = await page.request.post(`${API}/photos/${entry}/listings`, {
    multipart: { listing, ...more, full: part("full", full), thumb: part("thumb", SMALL) },
  });
  return { status: answer.status(), text: await answer.text() };
}

/** The product said no: a 5xx is a product that fell over, and no answer to who may do what. */
export const refused = (status: number, what = "not refused") =>
  expect(status >= 400 && status < 500, `${what}: ${status}`).toBe(true);

export type Row = {
  id: string;
  permission: "Public" | "Private";
  removed: boolean;
  erased: boolean;
  bytes: number;
};
/** The photos of a unit with how many copies of each are kept, the oldest first. */
export const photosOf = (w: Inbox, listing: string) =>
  w.rows<Row>(
    `select p.id, p.permission, p.removed_at is not null as removed, p.erased_at is not null as erased,
            (select count(*)::int from photo_bytes b where b.photo_id = p.id) as bytes
       from listing_photos p where p.listing_id = $1 order by p.added_at, p.id`,
    [listing],
  );
export const inUse = async (w: Inbox, listing: string) =>
  (await photosOf(w, listing)).filter(({ removed }) => !removed);
export async function changes(page: Page, photoId: string, change: object) {
  const answer = await page.request.patch(`/api/v1/listing-photos/${photoId}`, { data: change });
  return { status: answer.status(), text: await answer.text() };
}
export const versionOf = async (w: Inbox, table: "contacts" | "listings", id: string) =>
  (await w.rows<{ version: number }>(`select version from ${table} where id = $1`, [id]))[0]!
    .version;

/** The places the product asked for one of these pictures, in order; every picture when none is named. */
export function placesAsked(paths?: readonly string[]): string[] {
  let lines: { protocol: string; host: string; path: string }[] = [];
  try {
    lines = readFileSync(PLACES!, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as (typeof lines)[number]);
  } catch {
    // The product has not asked for a picture yet.
  }
  return lines
    .filter(({ path }) => !paths || paths.includes(path))
    .map(({ protocol, host }) => `${protocol}//${host}`);
}
/** What the product has written to its log so far. */
export const productLog = () => readFileSync(SAID!, "utf8");
/**
 * The same, for a scene without photos: the suite of every pull request runs it too, where the product keeps no log, and the run
 * says so. Under the configuration of this record, which names the file of the photos as well, no log is a failure.
 */
export function productLogs(): string[] {
  if (SAID) return [productLog()];
  if (PLACES) throw new Error("the configuration of this record names no log of the product");
  console.log(
    "the product's own log is not read in this run: only this record's configuration keeps one",
  );
  return [];
}
