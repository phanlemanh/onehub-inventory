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
import { currentSession } from "@/modules/identity/server";
import { myRevealsToday } from "@/modules/contacts/server";
import type { Role } from "@/generated/ontology";
import { noReveals, readToday, type RevealsReader, type TodayData } from "./today-read";
import { readInventory } from "./inventory-read";
import { createEventsHandlers, type EventsHandlers } from "./events-http";
import { createComparablesHandlers, type ComparablesHandlers } from "./comparables-read";
import { createListingsHandlers, type ListingsHandlers } from "./listings-http";
import { createRemoveListingHandler } from "./remove";
import {
  createChangeListAgentHandler,
  createClaimHandler,
  createReadKeeperHandler,
} from "./keeper";
import { postgresPhotoStore, photoStoreFromEnv, type PhotoStore } from "./photo-store";
import { createPhotoHandlers, type PhotoHandlers } from "./photos-http";
import type { SavedView, SavedViewScreen } from "./saved-view";
import { listSavedViews, readSavedView, type RunAs } from "./saved-views";
import { createSavedViewsHandlers, type SavedViewsHandlers } from "./saved-views-http";
import { createUnitSearchHandlers, type UnitSearchHandlers } from "./unit-search";
export {
  addListing,
  createAddListingHandlers,
  type AddListingDeps,
  type AddListingHandlers,
} from "./add-listing";
import { createAddListingHandlers, type AddListingHandlers } from "./add-listing";

export {
  createSavedViewsHandlers,
  type SavedViewsDeps,
  type SavedViewsHandlers,
} from "./saved-views-http";

export { createListingsHandlers, type ListingsDeps, type ListingsHandlers } from "./listings-http";
// The one writer of a listing's history (row 3c): rows 12 and 15 call it, never a second insert.
export { recordListingEvents } from "./record-events";
export {
  createEventsHandlers,
  HISTORY_LIMIT,
  type EventView,
  type EventsDeps,
  type EventsHandlers,
  type HistoryBody,
} from "./events-http";

// Row 14b (can-cu-tra-gia): the comparables of a listing, read with viewListings.
export {
  createComparablesHandlers,
  readComparables,
  type ComparablesDeps,
  type ComparablesHandlers,
  type ComparablesView,
  type ComparableView,
} from "./comparables-read";

// Row 12 (them-can): searching a unit by its code for adding a unit, with the open listing on it.
export {
  createUnitSearchHandlers,
  searchUnits,
  type FoundUnit,
  type NearUnit,
  type UnitSearch,
  type UnitSearchDeps,
  type UnitSearchHandlers,
} from "./unit-search";

// Row 11 (nhap-excel): the create door of listings and the removal of an import's untouched listings.
export {
  createListings,
  removeImportListings,
  setFileValues,
  type FileValuesOutcome,
  type NewListing,
  type Queryable,
} from "./create";

// Row 15 (anh-va-san-sang-ban): the photo server and its swappable byte store (decision 0064).
export {
  postgresPhotoStore,
  photoStoreFromEnv,
  type PhotoKey,
  type PhotoStore,
} from "./photo-store";
export { supabasePhotoStore } from "./photo-store-supabase";
export {
  addPhoto,
  listPhotos,
  movePhoto,
  PhotoError,
  purgeAllDue,
  purgeRemovedPhotos,
  readPhotoBytes,
  removePhoto,
  restorePhoto,
  setCover,
  type ListingPhotoView,
  type PhotoActor,
  type PhotoErrorCode,
  type PhotoTab,
  type PhotoVariant,
  type PurgeAllSummary,
  type RunInCompany,
} from "./photos-server";

// Row 15 Task 5: the /api/v1 doors of listing photos.
export {
  createPhotoHandlers,
  PHOTO_BODY_LIMIT,
  type PhotoDeps,
  type PhotoHandlers,
  type PhotosErrorCode,
} from "./photos-http";

// Row 15 AC-9: public photo data, the input of the customer page (row 17).
export { publicPhotos, type PublicPhoto } from "./public-photos";

let handlers: SavedViewsHandlers | undefined;
let listingHandlers: ListingsHandlers | undefined;
let unitSearch: UnitSearchHandlers | undefined;
let addHandlers: AddListingHandlers | undefined;

/** The handler behind POST /api/v1/listings (row 12): one listing added by hand. */
export function addListingHandlers(): AddListingHandlers {
  addHandlers ??= createAddListingHandlers({ door: actionDoor, withCompany });
  return addHandlers;
}

/** The handler behind GET /api/v1/catalog/units (row 12). */
export function unitSearchHandlers(): UnitSearchHandlers {
  unitSearch ??= createUnitSearchHandlers({ door: actionDoor, withCompany });
  return unitSearch;
}

/** The handlers behind /api/v1/listings (row 10). */
export function listingsHandlers(): ListingsHandlers {
  listingHandlers ??= createListingsHandlers({ door: actionDoor, withCompany });
  return listingHandlers;
}

let removeHandler: ((req: Request, id: string) => Promise<Response>) | undefined;

/** Row 18b: DELETE /api/v1/listings/[id], removing a listing created by mistake (app.remove_listing). */
export function removeListingHandler(): (req: Request, id: string) => Promise<Response> {
  removeHandler ??= createRemoveListingHandler({ door: actionDoor, withCompany });
  return removeHandler;
}

let claimHandler: ((req: Request, id: string) => Promise<Response>) | undefined;
let changeKeeperHandler: ((req: Request, id: string) => Promise<Response>) | undefined;
let readKeeperHandler: ((req: Request, id: string) => Promise<Response>) | undefined;

/** Row 18d: GET /api/v1/listings/[id]/list-agent, who keeps a unit now, read as the change box opens. */
export function readListAgentHandler(): (req: Request, id: string) => Promise<Response> {
  readKeeperHandler ??= createReadKeeperHandler({ door: actionDoor, withCompany });
  return readKeeperHandler;
}

/** Row 18d: POST /api/v1/listings/[id]/claim, a list agent taking a unit nobody keeps (app.claim_listing). */
export function claimListingHandler(): (req: Request, id: string) => Promise<Response> {
  claimHandler ??= createClaimHandler({ door: actionDoor, withCompany });
  return claimHandler;
}

/** Row 18d: PATCH /api/v1/listings/[id]/list-agent, the team lead changing who keeps a unit (app.change_list_agent). */
export function changeListAgentHandler(): (req: Request, id: string) => Promise<Response> {
  changeKeeperHandler ??= createChangeListAgentHandler({ door: actionDoor, withCompany });
  return changeKeeperHandler;
}

let historyHandlers: EventsHandlers | undefined;

/** The handler behind GET /api/v1/listings/{id}/events (row 3c): a unit's history. */
export function eventsHandlers(): EventsHandlers {
  historyHandlers ??= createEventsHandlers({ door: actionDoor, withCompany });
  return historyHandlers;
}

let comparables: ComparablesHandlers | undefined;

/** The handler behind GET /api/v1/listings/{id}/comparables (row 14b): the company's own units to compare with. */
export function comparablesHandlers(): ComparablesHandlers {
  comparables ??= createComparablesHandlers({ door: actionDoor, withCompany });
  return comparables;
}

let photoHandlersCache: PhotoHandlers | undefined;
let liveStore: "postgres" | PhotoStore | undefined;

/** Where the bytes of photos are kept, for one transaction; also for a photo that comes from a conversation (row ZL-7). */
export function photoStore(client: Parameters<typeof postgresPhotoStore>[0]): PhotoStore {
  liveStore ??= photoStoreFromEnv();
  return liveStore === "postgres" ? postgresPhotoStore(client) : liveStore;
}

/**
 * The handlers behind /api/v1/listings/[id]/photos and /api/v1/listing-photos (row 15). The byte store is chosen from
 * the environment on first use (decision 0064): the bucket when its key is set, else photo_bytes on the transaction's
 * client. A key without its URL throws inside the handler's guard, which answers 500.
 */
export function photoHandlers(): PhotoHandlers {
  photoHandlersCache ??= createPhotoHandlers({
    door: actionDoor,
    withCompany,
    store: photoStore,
  });
  return photoHandlersCache;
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

// Row 16 (gui-link): which listings may go into a share link, answered by the module that owns the rule (decision 0072).
export { checkSendable, type SendCheck } from "./send-check";
export { listingUnitCodes } from "./unit-codes";
// Rows ZL-2 and ZL-3: the owners' units the person of the session keeps, and the units beside a conversation.
export {
  keepsListing,
  readHolders,
  readKeptUnits,
  readOwnedUnits,
  readOwnerIds,
  readUnitsById,
  readUnitsOfOwner,
  type KeptUnit,
  type UnitBeside,
  type UnitHolder,
} from "./kept-units";
// Row ZL-6 (tra-loi-thanh-ket-qua-goi): the units a reply of an owner is judged against, and one change saved in the
// transaction of another module, by the rules of the ordinary door.
export {
  ownerHasUnitElsewhere,
  readReplyUnits,
  readUnkeptUnits,
  REPLY_TRANSACTION,
  type UnkeptUnit,
} from "./reply-units";
export {
  ReplyCallBody,
  saveChange,
  type Saved,
  type SaveActor,
  type SaveInput,
  type SaveOptions,
} from "./listings-http";

// Today (row 14): the list agent's «Gọi chỉnh giá» list and fresh-stock line, read for the person of the session only.
export {
  readRoundStarts,
  readToday,
  noReveals,
  type RevealsReader,
  type TodayData,
} from "./today-read";

/** What the Today read gives a screen: the list, a person who is not a list agent, or why there is none to show. */
export type MyToday =
  | { kind: "ready"; data: TodayData }
  | { kind: "not-list-agent" }
  | { kind: "signed-out" }
  | { kind: "forbidden" }
  | { kind: "unreadable" };

/**
 * The signed-in list agent's Today (row 14), through the shared door with viewListings and withCompany. A person without
 * the ListAgent role gets «not-list-agent» and nothing is read; never a throw, so the screen shows its error state.
 */
export async function myToday(): Promise<MyToday> {
  try {
    const roles = (await currentSession())?.roles ?? [];
    return await todayThrough(
      await sessionDoor("viewListings"),
      withCompany,
      roles,
      new Date(),
      myRevealsToday,
    );
  } catch (err) {
    console.error("[hom-nay] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}

/** The Today read through a door already opened with viewListings; the database tests call it directly. */
export async function todayThrough(
  door: OpenedDoor | DoorError,
  run: typeof withCompany,
  roles: readonly Role[],
  now: Date,
  revealsOf: RevealsReader = noReveals,
): Promise<MyToday> {
  try {
    if (door === "server-error") return { kind: "unreadable" };
    if (door === "unauthenticated") return { kind: "signed-out" };
    if (door === "forbidden") return { kind: "forbidden" };
    if (!roles.includes("ListAgent")) return { kind: "not-list-agent" };
    const data = await run(door.pool, door.ctx, (c) =>
      readToday(c, door.ctx.userId, now, revealsOf),
    );
    return { kind: "ready", data };
  } catch (err) {
    console.error("[hom-nay] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}

// Row ZL-7 (the-can-va-anh-chu-gui): a photo taken from a conversation, and one unit read as the inventory shows it.
export { readAsShown } from "./as-shown";
export { readPhotoForm } from "./photos-http";
export { readPhotosOfSource } from "./photos-of-source";
export { holdMyUnitOf, readMyUnitsOf, type MyUnit } from "./my-units";
export type { PhotoOrigin } from "./photos-server";
