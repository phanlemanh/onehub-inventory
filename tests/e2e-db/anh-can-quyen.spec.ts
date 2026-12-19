// Row 15 `anh-va-san-sang-ban`, E7 (_acceptance/anh-va-san-sang-ban/evals.yaml): five people × six things to do with the
// photos of unit 1604 = 30 cases, each measured three ways — on the screen (the button or tab is there or not), at the
// door called directly (/api/v1: 2xx, or 403/404), and in SQL under the app role with that person's session (the row is
// seen, the write goes through, or row level security refuses it) — so 90 answers. The expected answer of every case is
// read from the real permission table (ontology/actions.yaml through actionVisibility), never written here. Writes that
// go through are undone at once, and every SQL case runs in a transaction that is rolled back.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { APP_DB_URL, DB_URL } from "../../playwright.db.config";
import { ACTIONS, type Role } from "../../src/generated/ontology";
import { actionVisibility, type ActionName } from "../../src/modules/identity/permissions";
import { withCompany } from "../../src/modules/identity/with-company";
import { jpeg } from "../fixtures/anh/sinh-anh";
import { openTab } from "../e2e/photo-tab";

import {
  addPhoto,
  panel,
  part,
  photoWorld,
  ROLE_OF,
  signIn,
  tiles,
  UNIT_1604,
  type PhotoWorld,
  type Who,
} from "./anh-can-the-gioi";

let owner: pg.Client;
let app: pg.Pool;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  app = new pg.Pool({ connectionString: APP_DB_URL, max: 2 });
});
test.afterAll(async () => {
  await owner.end();
  await app.end();
});

type Thing = "viewShareable" | "viewInternal" | "add" | "cover" | "move" | "remove";
const THINGS: readonly Thing[] = [
  "viewShareable",
  "viewInternal",
  "add",
  "cover",
  "move",
  "remove",
];
const ACTION_OF: Readonly<Record<Thing, ActionName>> = {
  viewShareable: "viewListings",
  viewInternal: "viewInternalPhotos",
  add: "addListingPhoto",
  cover: "updateListingPhoto",
  move: "updateListingPhoto",
  remove: "removeListingPhoto",
};
const PEOPLE: readonly Who[] = ["keeper", "otherAgent", "buyerAgent", "teamLead", "admin"];

/** What the permission table says `who` may do with the photos of a unit the keeper keeps. */
const expected = (who: Who, thing: Thing) =>
  actionVisibility([ROLE_OF[who] as Role], ACTION_OF[thing], who === "keeper") === "show";

interface Photos {
  cover: string;
  other: string;
  inside: string;
}

/** The screen: whether the thing is offered (or shown) to the person on the record. */
async function onScreen(page: Page, listing: string): Promise<Record<Thing, boolean>> {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  const record = panel(page).locator('[data-slot="listing-record"]');
  const shown = await record
    .waitFor({ timeout: 15_000 })
    .then(() => true)
    .catch(() => false);
  if (!shown) return Object.fromEntries(THINGS.map((t) => [t, false])) as Record<Thing, boolean>;
  await expect(part(page).locator('[data-slot="photo-count"]').first()).not.toHaveText("");
  const out = {} as Record<Thing, boolean>;
  out.viewShareable = (await tiles(page).count()) > 0;
  out.add = (await part(page).locator('[data-slot="photo-add"]').count()) > 0;
  const menu = tiles(page).nth(1).locator('[data-slot="row-actions"]');
  if ((await menu.count()) > 0) {
    await menu.click();
    // The menu is open before its items are counted, and closed before the tabs are read: an Escape that reaches the
    // panel instead would close the record.
    await expect(page.getByRole("menu")).toBeVisible();
    const item = (name: string) =>
      page
        .getByRole("menuitem", { name })
        .count()
        .then((n) => n > 0);
    out.cover = await item("Đặt làm ảnh bìa");
    out.move = await item("Chuyển sang Nội bộ");
    out.remove = await item("Xoá ảnh");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toBeHidden();
  } else out.cover = out.move = out.remove = false;
  const internal = part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]');
  await expect(internal).toBeVisible();
  if ((await internal.getAttribute("data-locked")) !== null) out.viewInternal = false;
  else {
    await openTab(part(page), "Private");
    out.viewInternal = (await tiles(page).count()) > 0;
  }
  return out;
}

const okOrRefused = (status: number, ok: number) => {
  if (status === ok) return true;
  if (status === 403 || status === 404) return false;
  throw new Error(`unexpected answer ${status}`);
};

/** The door called directly with the person's session; a write that goes through is undone at once. */
async function atTheDoor(page: Page, listing: string, p: Photos): Promise<Record<Thing, boolean>> {
  const r = page.request;
  const patch = (id: string, body: object) =>
    r.patch(`/api/v1/listing-photos/${id}`, { data: body });
  const list = await r.get(`/api/v1/listings/${listing}/photos`);
  const ids =
    list.status() === 200
      ? ((await list.json()) as { photos: { id: string }[] }).photos.map((x) => x.id)
      : [];
  if (![200, 403, 404].includes(list.status())) throw new Error(`list ${list.status()}`);
  const internal = await r.get(`/api/v1/listing-photos/${p.inside}/thumb`);
  const bytes = Buffer.from(jpeg(64, 48));
  const add = await r.post(`/api/v1/listings/${listing}/photos`, {
    multipart: {
      tab: "Public",
      full: { name: "full", mimeType: "image/jpeg", buffer: bytes },
      thumb: { name: "thumb", mimeType: "image/jpeg", buffer: bytes },
    },
  });
  if (add.status() === 201) {
    const id = ((await add.json()) as { photo: { id: string } }).photo.id;
    await patch(id, { action: "remove" });
  }
  const cover = await patch(p.other, { action: "cover" });
  if (cover.status() === 200) await patch(p.cover, { action: "cover" });
  const move = await patch(p.other, { action: "move", tab: "Private" });
  if (move.status() === 200) await patch(p.other, { action: "move", tab: "Public" });
  const remove = await patch(p.other, { action: "remove" });
  if (remove.status() === 200) await patch(p.other, { action: "restore" });
  return {
    viewShareable: ids.includes(p.cover),
    viewInternal: okOrRefused(internal.status(), 200),
    add: okOrRefused(add.status(), 201),
    cover: okOrRefused(cover.status(), 200),
    move: okOrRefused(move.status(), 200),
    remove: okOrRefused(remove.status(), 200),
  };
}

const ROLLBACK = new Error("roll back");

/** SQL under the app role with the person's session, each case in a transaction that is rolled back. */
async function inSql(
  w: PhotoWorld,
  who: Who,
  listing: string,
  p: Photos,
): Promise<Record<Thing, boolean>> {
  const ctx = { userId: w.people[who].id, companyId: w.company.id };
  const run = async (fn: (c: pg.ClientBase) => Promise<boolean>): Promise<boolean> => {
    let answer = false;
    try {
      await withCompany(app, ctx, async (c) => {
        try {
          answer = await fn(c as unknown as pg.ClientBase);
        } catch {
          answer = false;
        }
        throw ROLLBACK;
      });
    } catch (e) {
      if (e !== ROLLBACK) throw e;
    }
    return answer;
  };
  const seen = (id: string) =>
    run(
      async (c) =>
        ((await c.query("select 1 from listing_photos where id = $1", [id])).rowCount ?? 0) > 0,
    );
  const changed = (sql: string, values: unknown[]) =>
    run(async (c) => ((await c.query(sql, values)).rowCount ?? 0) > 0);
  return {
    viewShareable: await seen(p.cover),
    viewInternal: await seen(p.inside),
    add: await run(async (c) => {
      const id = crypto.randomUUID();
      for (const variant of ["full", "thumb"])
        await c.query(
          "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, $3, $4)",
          [w.company.id, id, variant, Buffer.from([1, 2, 3])],
        );
      await c.query(
        `insert into listing_photos (id, company_id, listing_id, permission, mime_type, width, height, thumb_width,
                                     thumb_height, full_bytes, thumb_bytes, added_by)
         values ($1, $2, $3, 'Public', 'image/webp', 2560, 1920, 480, 360, 3, 3, $4)`,
        [id, w.company.id, listing, w.people[who].id],
      );
      return true;
    }),
    cover: await run(async (c) => {
      const off = await c.query("update listing_photos set is_cover = false where id = $1", [
        p.cover,
      ]);
      const on = await c.query("update listing_photos set is_cover = true where id = $1", [
        p.other,
      ]);
      return (off.rowCount ?? 0) > 0 && (on.rowCount ?? 0) > 0;
    }),
    move: await changed("update listing_photos set permission = 'Private' where id = $1", [
      p.other,
    ]),
    remove: await changed(
      "update listing_photos set removed_at = now(), removed_by = $2 where id = $1",
      [p.other, w.people[who].id],
    ),
  };
}

test("E7 năm vai × sáu việc: the screen, the door and SQL each answer as the permission table says", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "1440");
  test.setTimeout(300_000);
  const w = await photoWorld(owner, info, "e7");
  const listing = w.idOf(UNIT_1604);
  // The team lead adds the photos in a session of their own.
  const lead = await browser.newPage();
  await signIn(lead, w, "teamLead");
  const p: Photos = {
    cover: await addPhoto(lead, listing),
    other: await addPhoto(lead, listing),
    inside: await addPhoto(lead, listing, "Private"),
  };
  await lead.close();
  let asserts = 0;
  const wrong: string[] = [];
  for (const who of PEOPLE) {
    const ways = await test.step(who, async () => {
      await signIn(page, w, who);
      return {
        screen: await onScreen(page, listing),
        door: await atTheDoor(page, listing, p),
        sql: await inSql(w, who, listing, p),
      };
    });
    for (const thing of THINGS)
      for (const [way, got] of Object.entries(ways)) {
        asserts += 1;
        if (got[thing] !== expected(who, thing))
          wrong.push(`${who} ${thing} ${way}: ${got[thing]}, table says ${expected(who, thing)}`);
      }
  }
  expect(wrong).toEqual([]);
  expect(asserts).toBe(30 * 3);
});

test("E7 break: a buyer agent given addListingPhoto in a copy of the table is named", ({
  browserName,
}, info) => {
  void browserName;
  test.skip(info.project.name !== "1440", "once");
  const added = (who: Who, thing: Thing, table: typeof ACTIONS) =>
    actionVisibility([ROLE_OF[who] as Role], ACTION_OF[thing], false, table) === "show";
  // The real table: a buyer agent adds no photo.
  expect(expected("buyerAgent", "add")).toBe(false);
  const loose = ACTIONS.map((a) =>
    a.name === "addListingPhoto" ? { ...a, scope: { ...a.scope, BuyerAgent: "company" } } : a,
  ) as unknown as typeof ACTIONS;
  const verdict = added("buyerAgent", "add", loose) ? "BuyerAgent added a photo" : null;
  expect(verdict).toBe("BuyerAgent added a photo");
});
