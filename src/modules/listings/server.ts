import "server-only";

// Server API of the listings module. Saved views (row 2c) go through the identity module's shared action door and its
// query door, withCompany; nothing here reads a session or a table by itself.
import {
  actionDoor,
  sessionDoor,
  withCompany,
  type DoorError,
  type OpenedDoor,
} from "@/modules/identity/server";

import type { InventoryData } from "./inventory-data";
import { readInventory } from "./inventory-read";
import { createListingsHandlers, type ListingsHandlers } from "./listings-http";
import { createPhotosHandlers, type PhotosHandlers } from "./photos/photos-http";
import { dbPhotoStore } from "./photos/storage-db";
import { supabasePhotoStore } from "./photos/storage-supabase";
import type { PhotoStore } from "./photos/store";
import type { SavedView, SavedViewScreen } from "./saved-view";
import { listSavedViews, readSavedView, type RunAs } from "./saved-views";
import { createSavedViewsHandlers, type SavedViewsHandlers } from "./saved-views-http";

export {
  createSavedViewsHandlers,
  type SavedViewsDeps,
  type SavedViewsHandlers,
} from "./saved-views-http";

export { createListingsHandlers, type ListingsDeps, type ListingsHandlers } from "./listings-http";

// Row 11 (nhap-excel): the create door of listings and the removal of an import's untouched listings.
export {
  createListings,
  removeImportListings,
  setFileValues,
  type FileValuesOutcome,
  type NewListing,
  type Queryable,
} from "./create";

// Row 15 (anh-va-san-sang-ban): a unit's photos — the doors, the byte stores, the history drafts.
export { createPhotosHandlers, type PhotosDeps, type PhotosHandlers } from "./photos/photos-http";
export { dbPhotoStore } from "./photos/storage-db";
export { supabasePhotoStore } from "./photos/storage-supabase";
export type { PhotoStore } from "./photos/store";
// The customer page's door (row 16 uses it; SP-4): Sendable photos only, the cover first.
export { publicPhotosOf, type PublicPhoto } from "./photos/public-photos";

/**
 * The byte store of this server: the private Supabase bucket on the real environments (APP_ENV staging or production),
 * not ready until the owner sets its key; the database table on a development machine, in CI and in a grading round.
 */
export function photoStore(env: Record<string, string | undefined> = process.env): PhotoStore {
  const real = ["staging", "production"].includes((env.APP_ENV ?? "").trim());
  return real ? supabasePhotoStore(env) : dbPhotoStore;
}

let photoHandlers: PhotosHandlers | undefined;

/** The handlers behind /api/v1/listings/[id]/photos (row 15). */
export function photosHandlers(): PhotosHandlers {
  photoHandlers ??= createPhotosHandlers({
    door: actionDoor,
    withCompany,
    store: () => photoStore(),
  });
  return photoHandlers;
}

let handlers: SavedViewsHandlers | undefined;
let listingHandlers: ListingsHandlers | undefined;

/** The handlers behind /api/v1/listings (row 10). */
export function listingsHandlers(): ListingsHandlers {
  listingHandlers ??= createListingsHandlers({ door: actionDoor, withCompany });
  return listingHandlers;
}

/** What the inventory read gives a screen: the company's inventory, or why there is none to show. */
export type MyInventory =
  | { kind: "ready"; data: InventoryData }
  | { kind: "signed-out" }
  | { kind: "forbidden" }
  | { kind: "unreadable" };

/**
 * The signed-in company's inventory (row 10), through the shared door with viewListings and withCompany. No session is
 * «signed-out»; a role that may not view listings is «forbidden»; a database that cannot be read is «unreadable» — never
 * a throw, so the screen shows its error state with «Tải lại».
 */
export async function myInventory(): Promise<MyInventory> {
  try {
    return await inventoryThrough(await sessionDoor("viewListings"), withCompany);
  } catch (err) {
    console.error("[bang-hang] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}

/** The inventory read through a door already opened with viewListings; the database tests call it directly. */
export async function inventoryThrough(
  door: OpenedDoor | DoorError,
  run: typeof withCompany,
): Promise<MyInventory> {
  try {
    if (door === "server-error") return { kind: "unreadable" };
    if (door === "unauthenticated") return { kind: "signed-out" };
    if (door === "forbidden") return { kind: "forbidden" };
    const data = await run(door.pool, door.ctx, (c) => readInventory(c, door.ctx.userId));
    return { kind: "ready", data };
  } catch (err) {
    console.error("[bang-hang] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}

/** The handlers behind /api/v1/saved-views. */
export function savedViewsHandlers(): SavedViewsHandlers {
  handlers ??= createSavedViewsHandlers({ door: actionDoor, withCompany });
  return handlers;
}

/**
 * The signed-in person's saved views of one screen, for the App Shell's second column: the list; null when there is
 * no session or the person's roles do not list saved views; "unreadable" when the database could not be read (not
 * configured here, or it failed), so the column says so and the rest of the shell still works.
 */
export async function mySavedViews(
  screen: SavedViewScreen,
): Promise<SavedView[] | null | "unreadable"> {
  try {
    const door = await sessionDoor("listSavedViews");
    if (door === "server-error") return "unreadable";
    if (typeof door === "string") return null;
    const run: RunAs = (fn) => withCompany(door.pool, door.ctx, fn);
    return await listSavedViews(run, door.ctx.userId, screen);
  } catch (err) {
    console.error("[goc-nhin] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return "unreadable";
  }
}

/** One of the signed-in person's own views, or null when it is gone, someone else's, or not readable. */
export async function mySavedView(id: string): Promise<SavedView | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  try {
    const door = await sessionDoor("listSavedViews");
    if (typeof door === "string") return null;
    const run: RunAs = (fn) => withCompany(door.pool, door.ctx, fn);
    return await readSavedView(run, door.ctx.userId, id);
  } catch (err) {
    console.error("[goc-nhin] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return null;
  }
}

// Row 10: statements that load a company's listings, run by the table owner (development machine, tests).
export { listingLoadStatements, type Statement as ListingStatement } from "./load-sql";
