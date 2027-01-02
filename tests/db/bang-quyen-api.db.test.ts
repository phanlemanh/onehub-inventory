// Permission table at the API (row 9a, _acceptance/bang-quyen-theo-vai/evals.yaml E3). Every person signs in through the
// real sign-in handlers of row 8 and calls the real members handlers of row 9; the database is this lane's Postgres.
import { afterEach, describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { ACTIONS, type ActionSpec } from "@/generated/ontology";
import { createAuthHandlers } from "@/modules/identity/http";
import { captureInviteSender } from "@/modules/identity/invite-mail";
import type { LoginDeps } from "@/modules/identity/login";
import type { MembersDeps } from "@/modules/identity/members";
import { createHandoverHandlers } from "@/modules/identity/handover-http";
import { createMembersHandlers } from "@/modules/identity/members-http";
import { captureSender } from "@/modules/identity/sender";
import { openDoor } from "@/modules/identity/action-door";
import type { ActionName } from "@/modules/identity/permissions";
import { tokenFrom } from "@/modules/identity/http";
import { withCompany } from "@/modules/identity/with-company";
import { createAdminLogHandlers } from "@/modules/identity/admin-log-http";
import { createPermissionsHandlers } from "@/modules/identity/permission-page-http";
import { listingUnitCodes } from "@/modules/listings/unit-codes";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { createFloorPricesHandlers } from "@/modules/contacts/floor-prices-http";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { createFeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { createComparablesHandlers } from "@/modules/listings/comparables-read";
import { createEventsHandlers } from "@/modules/listings/events-http";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { createSavedViewsHandlers } from "@/modules/listings/saved-views-http";
import { createProjectsHandlers } from "@/modules/company-config/projects-http";
import { createUnitSearchHandlers } from "@/modules/listings/unit-search";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import {
  createChangeListAgentHandler,
  createClaimHandler,
  createReadKeeperHandler,
} from "@/modules/listings/keeper";
import { createRemoveListingHandler } from "@/modules/listings/remove";
import { checkSendable } from "@/modules/listings/send-check";
import { newShareCode } from "@/modules/sharing/code";
import { createShareLinksHandlers } from "@/modules/sharing/create-share-link";
import { createListShareLinksHandler } from "@/modules/sharing/list-share-links";
import { createChannelHandlers } from "@/modules/messaging/channel-http";
import { createAskHandlers } from "@/modules/messaging/ask-http";
import { createAssignHandlers } from "@/modules/messaging/assign-http";
import { createSenderHandlers } from "@/modules/messaging/sender-http";
import { createUnlockHandlers } from "@/modules/messaging/unlock-http";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createPeopleHandlers } from "@/modules/messaging/people-http";
import { createPhotosHandlers } from "@/modules/messaging/photos-http";
import { createReplyHandlers } from "@/modules/messaging/reply-http";
import { createSendUnitsHandlers } from "@/modules/messaging/send-units-http";
import { createWebVitalsHandlers } from "@/modules/metrics/web-vitals-http";

import { savingFromNow } from "./fee-seen";
import {
  doorScope,
  dropWorld,
  liveRows,
  ROLE_OF,
  world,
  type Person,
  type World,
} from "./bang-quyen-world";
import { count } from "./helpers";
import { keepingAll } from "./cot-cho-cua";

// The fee store (row 19) reads the editor's name through identity's server door; outside Next.js its "server-only"
// guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
// Written before the code (evals.yaml): 3 API doors × 4 roles; plus row 2c's 4 saved-view doors × 4 roles; plus row
// 7e's 5 company-layer doors × 4 roles; plus row 19's 2 fee-schedule doors × 4 roles; plus row 10's one listing door,
// declared by updateListing and by activateListing, × 4 roles each; plus row 11's six import doors (three of
// importListings, one each of viewImports, continueImport and undoImport) × 4 roles; plus row 12's unit search door of
// readCatalog × 4 roles; plus row 12's add door of createListing × 4 roles; plus row 13's four owner doors (two of
// viewOwnerPhone, one each of addListingOwner and removeListingOwner) × 4 roles; plus row 15's four photo doors, five
// declarations (the add door of addListingPhoto, the change door declared by updateListingPhoto and by
// removeListingPhoto, and the two reads declared by viewListings and by viewInternalPhotos) × 4 roles; plus row 13a's
// seven contact doors (two of viewContacts, one of createContact, two of updateContact, one each of removeContact and
// mergeContacts) × 4 roles; plus row 3c's history door of viewListings × 4 roles; row 16: + 2 doors (POST and GET
// /api/v1/share-links) × 4 roles. Merge of 08/12 (supervisor's rule): the 140 on main plus row 13a's +28 plus row 3c's +4
// plus row 16's +8. Row 19a: + 2 read doors (GET /api/v1/permissions and GET /api/v1/admin-log) × 4 roles.
// Row 14a: recordOwnerCall declares the shared listing door PATCH /api/v1/listings/[id] too, × 4 roles — 4.
// Row 14b: GET /api/v1/listings/[id]/comparables (viewListings) and GET /api/v1/listings/[id]/floor-prices
// (viewOwnerPhone), 2 doors × 4 roles — 8.
// Row 18a: lock and unlock (lockMember, unlockMember), the handovers' list and create (handOverMember) and its undo
// (undoHandover), 5 doors × 4 roles — 20.
// Row 18b: + 2 doors (POST /api/v1/contacts/[id]/erase and DELETE /api/v1/listings/[id]) × 4 roles — 8; counted
// again on the tree with #306 and #315 merged: 220 + 8.
// Row NT-E: the column guess, POST /api/v1/imports/suggest, 1 door × 4 roles — 4. Its cells are those of
// importListings in ontology/actions.yaml (ListAgent own, TeamLead company, the two other roles none).
// Row NT-G: assignPendingUnitProject, one door (POST /api/v1/company-layer/pending-units/assign) × 4 roles — 4.
// Row 18f: GET /api/v1/contacts/[id]/erase, the read-only "was it erased" of eraseContactPersonalData, 1 door × 4
// roles — 4.
// Row 18c: removeMember, one door (POST /api/v1/members/[id]/remove) × 4 roles — 4.
// Row DT-5: the project search of readCatalog, one door (GET /api/v1/catalog/projects) × 4 roles — 4.
// Row 18d: claimListing (POST /api/v1/listings/[id]/claim) and changeListAgent (GET and PATCH
// /api/v1/listings/[id]/list-agent), 3 doors × 4 roles — 12.
// Row 20a: recordWebVitals, one door (POST /api/v1/web-vitals) × 4 roles — 4.
// Row DT-11: linkPendingSubdivision and unlinkPendingSubdivision (POST and DELETE
// /api/v1/company-layer/pending-projects/[id]/link), 2 doors × 4 roles — 8.
// Row ZL-1: the messaging channel (viewMessagingChannel, connectMessagingChannel with two doors,
// disconnectMessagingChannel), 4 doors × 4 roles — 16.
// Row ZL-2: the inbox (viewConversations and findOwnerOnZalo with two doors each, sendMessage, addInternalNote,
// changeConversationStatus), 7 doors × 4 roles — 28.
// Row ZL-4: looking owners up and asking them to be friends (findOwnerOnZalo with five more doors, sendFriendInvitation),
// 6 doors × 4 roles — 24.
// Row ZL-3: assignConversation with two doors, who has a conversation open and one conversation by its own id
// (viewConversations), saveSenderAsContact and unlockConversation with two doors each, 8 doors × 4 roles — 32.
// Row ZL-5: messages from Today, what is still to be done and the way to a conversation (viewConversations with four more
// doors, sendMessage with one), 5 doors × 4 roles — 20.
// Row ZL-7: a photo an owner sent (viewConversations), the card of a unit (attachUnitCard) and a photo into a unit
// (addPhotoFromConversation), and the photos of a person before an erase (eraseContactPersonalData), 4 doors × 4 roles — 16.
// Row ZL-8a: which side a line belongs to (setEntrySide), one door × 4 roles — 4.
// Row ZL-6: reading an owner's reply, setting it aside and recording it (readOwnerReply with two doors, recordOwnerReply), and
// the brokerage's switch (one more door of viewMessagingChannel, setReplyReading), 5 doors × 4 roles — 20.
// Row ZL-8: units to a buyer and whom they can go to (sendListings), what was sent and one message of it (listSentListings),
// 4 doors × 4 roles — 16.
const API_CELLS = 448;

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function apiWorld(suffix: string) {
  const w = await world(suffix);
  worlds.push(w);
  const code = captureSender();
  const invite = captureInviteSender();
  const deps: LoginDeps & MembersDeps = {
    pool: w.pool,
    secret: "test-secret-bang-quyen",
    sender: code.sender,
    invite: invite.sender,
  };
  const auth = createAuthHandlers(() => deps);
  const members = createMembersHandlers(() => deps);
  // Row 18a: lock, unlock and the handovers, on a person and a handover that do not exist. Refused answers 403;
  // allowed answers 404 after the door, and nothing is written either way.
  const handovers = createHandoverHandlers(() => deps);
  // Row 7e: the company layer through the same door.
  const layer = createCompanyLayerHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 19: the fee schedule through the same door.
  const fees = savingFromNow(
    createFeeScheduleHandlers({
      door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
      withCompany,
    }),
  );
  // Row 10: one listing changed through the same door; a listing that does not exist is answered after the door.
  const listings = createListingsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 12: the add door of createListing.
  const adds = createAddListingHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row DT-5: the project search door of readCatalog.
  const projects = createProjectsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 12: the unit search door of readCatalog.
  const units = createUnitSearchHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const NO_LISTING = "00000000-0000-4000-8000-0000000000fe";
  const NO_ONE = "00000000-0000-4000-8000-0000000018fe";
  // Row 3c: a unit's history, read through the same door; a listing that does not exist answers 404 when allowed.
  const history = createEventsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 11: the import doors. Each handler opens its door before it reads the body, so an empty body answers 403 when
  // refused and 400 (or 404 for an import that does not exist) when allowed — nothing is written either way.
  const imports = keepingAll(
    createImportsHandlers({
      door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
      withCompany,
    }),
  );
  const NO_IMPORT = "00000000-0000-4000-8000-0000000000fd";
  // Row 13: the owners of a listing that does not exist. Each handler opens its door first, so refused answers 403 and
  // allowed answers 404 (or 400 for an empty body) — nothing is written either way.
  const owners = createOwnersHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const NO_OWNER = "00000000-0000-4000-8000-0000000000fc";
  // Row 13a: the company's contacts, a contact that does not exist. Refused answers 403; allowed answers 200 (the list),
  // 400 (an empty body) or 404 — nothing is written either way.
  const contacts = createContactsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const NO_CONTACT = "00000000-0000-4000-8000-0000000000fb";
  // Row 18b: removing a listing created by mistake (its own handler, not listings-http).
  const removeListing = createRemoveListingHandler({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 18d: taking a unit nobody keeps, and reading and changing who keeps it (its own handlers, not listings-http).
  const keeperDeps = {
    door: (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  };
  const claim = createClaimHandler(keeperDeps);
  const readKeeper = createReadKeeperHandler(keeperDeps);
  const changeKeeper = createChangeListAgentHandler(keeperDeps);
  const contactsAt = `${ORIGIN}/api/v1/contacts`;
  const ownersOf = `${ORIGIN}/api/v1/listings/${NO_LISTING}/owners`;
  // Row 14b: the comparable units of a listing (viewListings) and the owner's floors (viewOwnerPhone), on a listing
  // that does not exist. Refused answers 403; allowed answers 404 after the door — nothing is written either way.
  const comparables = createComparablesHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const floors = createFloorPricesHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 15: the photo doors. A write opens its door before it reads the body, so a JSON body answers 403 when refused
  // and 400 when allowed; a listing or photo that does not exist is answered 404 after the door.
  const photos = createPhotoHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    store: postgresPhotoStore,
  });
  const NO_PHOTO = "00000000-0000-4000-8000-0000000000fc";
  // Row 16: the share link door. It opens its door before it reads the body, so an empty pick answers 403 when refused
  // and 422 (no_listings) when allowed — nothing is written either way.
  const shares = createShareLinksHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    checkSendable,
    newCode: () => newShareCode(),
  });
  const listShares = createListShareLinksHandler({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row 20a: the speed sample door. It opens its door before it reads the body, so an empty batch answers 403 when
  // refused and 400 when allowed — nothing is written either way.
  const vitals = createWebVitalsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row ZL-1: the messaging channel. Refused answers 403; allowed answers 200 or 404 (a scan nobody asked for), and an
  // empty body for a code answers 400 after the door, so nobody's row is written.
  const channel = createChannelHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row ZL-2: the inbox, on a conversation and a task that do not exist. Refused answers 403; allowed answers 200 (the
  // list), 404, or 400 for an empty body after the door, so no message, note or task is written.
  const inbox = createInboxHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const asks = createAskHandlers({
    door: (req, action) => openDoor(() => w.pool, tokenFrom(req), action),
    withCompany,
  });
  const people = createPeopleHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const replies = createReplyHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    limits: () => ({ shut: null, perDay: 1 }),
    ask: { client: () => null, log: () => undefined, timeoutMs: 1 },
    now: () => new Date(),
  });
  // Row ZL-8: units sent to a buyer, in a conversation and of a message that do not exist.
  const sendUnits = createSendUnitsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row ZL-3: who looks after a conversation, on one that does not exist, in the same way.
  const assigning = createAssignHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const saving = createSenderHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const unlocking = createUnlockHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  // Row ZL-7: the photos of a conversation, on a line that does not exist: 404 after the door, and nothing is fetched.
  const sentPhotos = createPhotosHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    store: postgresPhotoStore,
    load: async () => {
      throw new Error("no photo is fetched here");
    },
  });
  const messagingAt = `${ORIGIN}/api/v1/messaging`;
  // Row 2c: saved views through the identity module's shared door.
  const views = createSavedViewsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const NO_VIEW = "00000000-0000-4000-8000-0000000000ff";
  const EMPTY_VIEW = { filters: {}, sort: [], grouped: false, hidden: [] };
  // Row 19a: the permission table and the admin log through the same door.
  const permissions = createPermissionsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
  });
  const adminLog = createAdminLogHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    unitCodes: listingUnitCodes,
  });
  const signIn = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const mail = [...code.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return cookie;
  };
  /** Calls one API door as the signed-in person. */
  const call = (door: string, cookie: string, n: number): Promise<Response> => {
    switch (door) {
      // Row 19a: the permission table and the admin log, read only.
      case "GET /api/v1/permissions":
        return permissions.read(req(`${ORIGIN}/api/v1/permissions`, "GET", undefined, cookie));
      case "GET /api/v1/admin-log":
        return adminLog.read(req(`${ORIGIN}/api/v1/admin-log`, "GET", undefined, cookie));
      case "GET /api/v1/members":
        return members.list(req(`${ORIGIN}/api/v1/members`, "GET", undefined, cookie));
      case "POST /api/v1/members":
        return members.invite(
          req(
            `${ORIGIN}/api/v1/members`,
            "POST",
            { email: `moi-${n}@example.test`, name: "[Tên] Mới", roles: ["ListAgent"] },
            cookie,
          ),
        );
      case "PUT /api/v1/members/[id]/roles":
        return members.setRoles(
          req(
            `${ORIGIN}/api/v1/members/${w.id.LA}/roles`,
            "PUT",
            { seen: ["ListAgent"], roles: ["ListAgent"] },
            cookie,
          ),
          w.id.LA,
        );
      case "POST /api/v1/members/[id]/lock":
        return members.lock(
          req(`${ORIGIN}/api/v1/members/${NO_ONE}/lock`, "POST", {}, cookie),
          NO_ONE,
        );
      case "POST /api/v1/members/[id]/unlock":
        return members.unlock(
          req(`${ORIGIN}/api/v1/members/${NO_ONE}/unlock`, "POST", {}, cookie),
          NO_ONE,
        );
      // Row 18c: remove a person who does not exist; allowed answers 404 after the door.
      case "POST /api/v1/members/[id]/remove":
        return members.remove(
          req(`${ORIGIN}/api/v1/members/${NO_ONE}/remove`, "POST", {}, cookie),
          NO_ONE,
        );
      case "GET /api/v1/handovers":
        return handovers.list(req(`${ORIGIN}/api/v1/handovers`, "GET", undefined, cookie));
      case "POST /api/v1/handovers":
        return handovers.create(
          req(
            `${ORIGIN}/api/v1/handovers`,
            "POST",
            { from: NO_ONE, listingsTo: w.id.LA, contactsTo: w.id.LA },
            cookie,
          ),
        );
      case "POST /api/v1/handovers/[id]/undo":
        return handovers.undo(
          req(`${ORIGIN}/api/v1/handovers/${NO_ONE}/undo`, "POST", {}, cookie),
          NO_ONE,
        );
      case "GET /api/v1/saved-views":
        return views.list(
          req(`${ORIGIN}/api/v1/saved-views?screen=inventory`, "GET", undefined, cookie),
        );
      case "POST /api/v1/saved-views":
        return views.save(
          req(
            `${ORIGIN}/api/v1/saved-views`,
            "POST",
            { screen: "inventory", name: `Góc nhìn ${n}`, view: EMPTY_VIEW },
            cookie,
          ),
        );
      case "PATCH /api/v1/saved-views/[id]":
        return views.edit(
          req(`${ORIGIN}/api/v1/saved-views/${NO_VIEW}`, "PATCH", { name: `Đổi ${n}` }, cookie),
          NO_VIEW,
        );
      case "DELETE /api/v1/saved-views/[id]":
        return views.remove(
          req(`${ORIGIN}/api/v1/saved-views/${NO_VIEW}`, "DELETE", undefined, cookie),
          NO_VIEW,
        );
      // Row 7e: a label that does not exist is changed and retired — allowed answers 404, refused answers 403.
      case "GET /api/v1/company-layer":
        return layer.read(req(`${ORIGIN}/api/v1/company-layer`, "GET", undefined, cookie));
      case "POST /api/v1/company-layer/[part]":
        return layer.add(
          req(
            `${ORIGIN}/api/v1/company-layer/pending-units`,
            "POST",
            { rawCode: `SA5-${n}` },
            cookie,
          ),
          "pending-units",
        );
      case "PATCH /api/v1/company-layer/[part]/[id]":
        return layer.edit(
          req(`${ORIGIN}/api/v1/company-layer/labels/0`, "PATCH", { label: `Lô ${n}` }, cookie),
          "labels",
          "0",
        );
      case "POST /api/v1/company-layer/[part]/[id]/retire":
        return layer.retire(
          req(`${ORIGIN}/api/v1/company-layer/labels/0/retire`, "POST", undefined, cookie),
          "labels",
          "0",
        );
      case "POST /api/v1/company-layer/pending-units/match":
        return layer.match(
          req(`${ORIGIN}/api/v1/company-layer/pending-units/match`, "POST", undefined, cookie),
        );
      // Row NT-G: a project the catalog does not have — allowed answers 422 after the door, and nothing is written.
      case "POST /api/v1/company-layer/pending-units/assign":
        return layer.assign(
          req(
            `${ORIGIN}/api/v1/company-layer/pending-units/assign`,
            "POST",
            { ids: ["00000000-0000-4000-8000-0000000000fe"], subdivisionKey: "khong-co-du-an" },
            cookie,
          ),
        );
      // Row DT-11: a project no company made — allowed answers 404 after the door, and nothing is written.
      case "POST /api/v1/company-layer/pending-projects/[id]/link":
        return layer.link(
          req(
            `${ORIGIN}/api/v1/company-layer/pending-projects/${NO_VIEW}/link`,
            "POST",
            { subdivisionKey: "khong-co-du-an" },
            cookie,
          ),
          NO_VIEW,
        );
      case "DELETE /api/v1/company-layer/pending-projects/[id]/link":
        return layer.unlink(
          req(
            `${ORIGIN}/api/v1/company-layer/pending-projects/${NO_VIEW}/link`,
            "DELETE",
            undefined,
            cookie,
          ),
          NO_VIEW,
        );
      // Row 19: the default schedule, saved as it is — allowed answers 200 and writes nothing.
      case "GET /api/v1/company/fee-schedule":
        return fees.read(req(`${ORIGIN}/api/v1/company/fee-schedule`, "GET", undefined, cookie));
      case "PUT /api/v1/company/fee-schedule":
        return fees.save(
          req(
            `${ORIGIN}/api/v1/company/fee-schedule`,
            "PUT",
            {
              items: [
                { code: "pit", rateBasisPoints: 200, included: true },
                { code: "registration", rateBasisPoints: 50, included: true },
                { code: "brokerage", rateBasisPoints: 100, included: true },
              ],
            },
            cookie,
          ),
        );
      case "PATCH /api/v1/listings/[id]":
        return listings.change(
          req(
            `${ORIGIN}/api/v1/listings/${NO_LISTING}`,
            "PATCH",
            { version: 1, change: { field: "listPrice", listPrice: 2_800_000_000 } },
            cookie,
          ),
          NO_LISTING,
        );
      case "GET /api/v1/listings/[id]/events":
        return history.read(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/events`, "GET", undefined, cookie),
          NO_LISTING,
        );
      case "GET /api/v1/listings/[id]/photos":
        return photos.list(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/photos`, "GET", undefined, cookie),
          NO_LISTING,
        );
      case "POST /api/v1/listings/[id]/photos":
        return photos.add(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/photos`, "POST", {}, cookie),
          NO_LISTING,
        );
      case "PATCH /api/v1/listing-photos/[photoId]":
        return photos.change(
          req(`${ORIGIN}/api/v1/listing-photos/${NO_PHOTO}`, "PATCH", { action: "cover" }, cookie),
          NO_PHOTO,
        );
      case "GET /api/v1/listing-photos/[photoId]/[variant]":
        return photos.bytes(
          req(`${ORIGIN}/api/v1/listing-photos/${NO_PHOTO}/full`, "GET", undefined, cookie),
          NO_PHOTO,
          "full",
        );
      case "POST /api/v1/imports/preview":
        return imports.preview(req(`${ORIGIN}/api/v1/imports/preview`, "POST", {}, cookie));
      case "POST /api/v1/imports/suggest":
        return imports.suggest(req(`${ORIGIN}/api/v1/imports/suggest`, "POST", {}, cookie));
      case "POST /api/v1/imports":
        return imports.open(req(`${ORIGIN}/api/v1/imports`, "POST", {}, cookie));
      case "GET /api/v1/imports/list-agents":
        return imports.agents(
          req(`${ORIGIN}/api/v1/imports/list-agents`, "GET", undefined, cookie),
        );
      case "GET /api/v1/imports":
        return imports.recent(req(`${ORIGIN}/api/v1/imports`, "GET", undefined, cookie));
      case "POST /api/v1/imports/[id]/batches":
        return imports.batch(
          req(`${ORIGIN}/api/v1/imports/${NO_IMPORT}/batches`, "POST", {}, cookie),
          NO_IMPORT,
        );
      case "POST /api/v1/imports/[id]/undo":
        return imports.undo(
          req(`${ORIGIN}/api/v1/imports/${NO_IMPORT}/undo`, "POST", undefined, cookie),
          NO_IMPORT,
        );
      // Row 12: a code nobody has — every role may search, so every role answers 200.
      case "GET /api/v1/catalog/units":
        return units.search(
          req(`${ORIGIN}/api/v1/catalog/units?code=KHONG-CO-${n}`, "GET", undefined, cookie),
        );
      // Row DT-5: a name nobody has — every role may search, so every role answers 200.
      case "GET /api/v1/catalog/projects":
        return projects.search(
          req(`${ORIGIN}/api/v1/catalog/projects?name=khong-co-${n}`, "GET", undefined, cookie),
        );
      // Row 12: a unit the catalog does not have — allowed answers 404 after the door, refused answers 403.
      case "POST /api/v1/listings":
        return adds.add(
          req(`${ORIGIN}/api/v1/listings`, "POST", { unit: { upi: `KHONG-CO-${n}` } }, cookie),
        );
      case "GET /api/v1/listings/[id]/owners":
        return owners.list(req(ownersOf, "GET", undefined, cookie), NO_LISTING);
      case "GET /api/v1/listings/[id]/comparables":
        return comparables.read(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/comparables`, "GET", undefined, cookie),
          NO_LISTING,
        );
      case "GET /api/v1/listings/[id]/floor-prices":
        return floors.read(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/floor-prices`, "GET", undefined, cookie),
          NO_LISTING,
        );
      case "POST /api/v1/listings/[id]/owners":
        return owners.add(req(ownersOf, "POST", {}, cookie), NO_LISTING);
      case "POST /api/v1/listings/[id]/owners/[ownerId]/reveal":
        return owners.reveal(
          req(`${ownersOf}/${NO_OWNER}/reveal`, "POST", undefined, cookie),
          NO_LISTING,
          NO_OWNER,
        );
      case "DELETE /api/v1/listings/[id]/owners/[ownerId]":
        return owners.remove(
          req(`${ownersOf}/${NO_OWNER}`, "DELETE", undefined, cookie),
          NO_LISTING,
          NO_OWNER,
        );
      case "GET /api/v1/contacts":
        return contacts.list(req(contactsAt, "GET", undefined, cookie));
      case "POST /api/v1/contacts/lookup":
        return contacts.lookup(req(`${contactsAt}/lookup`, "POST", {}, cookie));
      case "POST /api/v1/contacts":
        return contacts.create(req(contactsAt, "POST", {}, cookie));
      case "PATCH /api/v1/contacts/[id]":
        return contacts.update(
          req(`${contactsAt}/${NO_CONTACT}`, "PATCH", { version: 1 }, cookie),
          NO_CONTACT,
        );
      case "POST /api/v1/contacts/[id]/reveal":
        return contacts.reveal(
          req(`${contactsAt}/${NO_CONTACT}/reveal`, "POST", undefined, cookie),
          NO_CONTACT,
        );
      case "DELETE /api/v1/contacts/[id]":
        return contacts.remove(
          req(`${contactsAt}/${NO_CONTACT}`, "DELETE", undefined, cookie),
          NO_CONTACT,
        );
      // Row 18b: a contact and a listing nobody has — allowed answers 404 after the door, refused answers 403.
      case "POST /api/v1/contacts/[id]/erase":
        return contacts.erase(
          req(
            `${contactsAt}/${NO_CONTACT}/erase`,
            "POST",
            { version: 1, requestedOn: "2026-12-01" },
            cookie,
          ),
          NO_CONTACT,
        );
      // Row 18f: the same contact nobody has, read-only — allowed answers 404 after the door, refused answers 403.
      case "GET /api/v1/contacts/[id]/erase":
        return contacts.erased(
          req(`${contactsAt}/${NO_CONTACT}/erase`, "GET", undefined, cookie),
          NO_CONTACT,
        );
      case "DELETE /api/v1/listings/[id]":
        return removeListing(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}`, "DELETE", { version: 1 }, cookie),
          NO_LISTING,
        );
      case "POST /api/v1/listings/[id]/claim":
        return claim(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/claim`, "POST", undefined, cookie),
          NO_LISTING,
        );
      case "GET /api/v1/listings/[id]/list-agent":
        return readKeeper(
          req(`${ORIGIN}/api/v1/listings/${NO_LISTING}/list-agent`, "GET", undefined, cookie),
          NO_LISTING,
        );
      case "PATCH /api/v1/listings/[id]/list-agent":
        return changeKeeper(
          req(
            `${ORIGIN}/api/v1/listings/${NO_LISTING}/list-agent`,
            "PATCH",
            { from: null, to: null },
            cookie,
          ),
          NO_LISTING,
        );
      case "POST /api/v1/contacts/[id]/merge":
        return contacts.merge(
          req(`${contactsAt}/${NO_CONTACT}/merge`, "POST", {}, cookie),
          NO_CONTACT,
        );
      case "GET /api/v1/share-links":
        return listShares(req(`${ORIGIN}/api/v1/share-links`, "GET", undefined, cookie));
      case "POST /api/v1/share-links":
        return shares.create(
          req(`${ORIGIN}/api/v1/share-links`, "POST", { listingIds: [] }, cookie),
        );
      case "POST /api/v1/web-vitals":
        return vitals.record(req(`${ORIGIN}/api/v1/web-vitals`, "POST", {}, cookie));
      case "GET /api/v1/messaging/channel":
        return channel.read(req(`${ORIGIN}/api/v1/messaging/channel`, "GET", undefined, cookie));
      case "POST /api/v1/messaging/channel/code":
        return channel.code(req(`${ORIGIN}/api/v1/messaging/channel/code`, "POST", {}, cookie));
      case "POST /api/v1/messaging/channel/code/watch":
        return channel.watch(
          req(
            `${ORIGIN}/api/v1/messaging/channel/code/watch`,
            "POST",
            { attemptId: NO_VIEW },
            cookie,
          ),
        );
      case "POST /api/v1/messaging/channel/disconnect":
        return channel.disconnect(
          req(`${ORIGIN}/api/v1/messaging/channel/disconnect`, "POST", {}, cookie),
        );
      case "GET /api/v1/messaging/inbox":
        return inbox.list(req(`${messagingAt}/inbox`, "GET", undefined, cookie));
      case "GET /api/v1/messaging/inbox/[contactId]":
        return inbox.open(
          req(`${messagingAt}/inbox/${NO_CONTACT}`, "GET", undefined, cookie),
          NO_CONTACT,
        );
      case "POST /api/v1/messaging/conversations/[id]/messages":
        return inbox.send(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "POST /api/v1/messaging/conversations/[id]/notes":
        return inbox.note(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/conversations/[id]":
        return inbox.read(req(`${messagingAt}/x`, "GET", undefined, cookie), NO_VIEW);
      case "PATCH /api/v1/messaging/conversations/[id]":
        return inbox.mark(req(`${messagingAt}/x`, "PATCH", {}, cookie), NO_VIEW);
      // Row ZL-5: 403 is the permission table's word; whoever has no Today, or keeps no such unit, is answered 404.
      case "GET /api/v1/messaging/asks":
        return asks.list(req(`${messagingAt}/asks`, "GET", undefined, cookie));
      case "GET /api/v1/messaging/asks/[listing]":
        return asks.open(req(`${messagingAt}/asks/x`, "GET", undefined, cookie), NO_VIEW);
      case "POST /api/v1/messaging/asks/[listing]":
        return asks.send(req(`${messagingAt}/asks/x`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/next-tasks":
        return asks.tasks(req(`${messagingAt}/next-tasks`, "GET", undefined, cookie));
      case "GET /api/v1/messaging/talks":
        return asks.talks(req(`${messagingAt}/talks?listing=${NO_VIEW}`, "GET", undefined, cookie));
      // Row ZL-7: refused answers 403; allowed answers 404, or 400 for a body that is no form.
      case "GET /api/v1/messaging/photos/[entry]/[size]":
        return sentPhotos.picture(
          req(`${messagingAt}/photos/x/small`, "GET", undefined, cookie),
          NO_VIEW,
          "small",
        );
      case "POST /api/v1/messaging/photos/[entry]/listings":
        return sentPhotos.add(req(`${messagingAt}/photos/x/listings`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/contacts/[id]/photos":
        return sentPhotos.ofContact(
          req(`${messagingAt}/contacts/x/photos`, "GET", undefined, cookie),
          NO_VIEW,
        );
      case "GET /api/v1/messaging/conversations/[id]/cards/[listing]":
        return inbox.card(
          req(`${messagingAt}/conversations/x/cards/x`, "GET", undefined, cookie),
          NO_VIEW,
          NO_LISTING,
          PUBLIC_UNIT_WORDS,
        );
      case "PATCH /api/v1/messaging/conversations/[id]/entries/[entry]":
        return inbox.tag(
          req(`${messagingAt}/x`, "PATCH", { side: "list" }, cookie),
          NO_VIEW,
          NO_VIEW,
        );
      case "POST /api/v1/messaging/conversations/[id]/listings":
        return sendUnits.send(
          req(`${messagingAt}/x`, "POST", {}, cookie),
          NO_VIEW,
          PUBLIC_UNIT_WORDS,
        );
      case "POST /api/v1/messaging/buyers":
        return sendUnits.buyers(req(`${messagingAt}/buyers`, "POST", {}, cookie));
      case "GET /api/v1/messaging/sent":
        return sendUnits.sent(req(`${messagingAt}/sent`, "GET", undefined, cookie));
      case "GET /api/v1/messaging/sent/[entry]":
        return sendUnits.one(req(`${messagingAt}/sent/x`, "GET", undefined, cookie), NO_VIEW);
      case "POST /api/v1/messaging/find":
        return inbox.find(req(`${messagingAt}/find`, "POST", {}, cookie));
      case "GET /api/v1/messaging/tasks/[id]":
        return inbox.task(req(`${messagingAt}/x`, "GET", undefined, cookie), NO_VIEW);
      case "POST /api/v1/messaging/lookups/contact":
        return people.lookContact(req(`${messagingAt}/x`, "POST", {}, cookie));
      case "POST /api/v1/messaging/lookups/number":
        return people.lookNumber(req(`${messagingAt}/x`, "POST", {}, cookie));
      case "GET /api/v1/messaging/lookups/[task]":
        return people.result(req(`${messagingAt}/x`, "GET", undefined, cookie), NO_VIEW);
      case "POST /api/v1/messaging/lookups/[task]":
        return people.tie(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "POST /api/v1/messaging/invitations":
        return people.invite(req(`${messagingAt}/x`, "POST", {}, cookie));
      case "POST /api/v1/messaging/conversations/[id]/assignment":
        return assigning.assign(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/conversations/assignees":
        return assigning.assignees(req(`${messagingAt}/x`, "GET", undefined, cookie));
      case "POST /api/v1/messaging/conversations/[id]/here":
        return assigning.here(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "POST /api/v1/messaging/conversations/[id]/contact":
        return saving.save(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "PATCH /api/v1/messaging/conversations/[id]/contact":
        return saving.correct(req(`${messagingAt}/x`, "PATCH", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/conversations/[id]/unlock":
        return unlocking.card(req(`${messagingAt}/x`, "GET", undefined, cookie), NO_VIEW);
      case "POST /api/v1/messaging/conversations/[id]/unlock":
        return unlocking.confirm(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/relations/[contact]":
        // No id at all: past the role, a contact that is not the caller's own answers 403 too.
        return people.relation(req(`${messagingAt}/x`, "GET", undefined, cookie), "x");
      case "POST /api/v1/messaging/conversations/[id]/reply":
        return replies.open(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "POST /api/v1/messaging/conversations/[id]/reply/dismiss":
        return replies.dismiss(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "POST /api/v1/messaging/conversations/[id]/reply/record":
        return replies.record(req(`${messagingAt}/x`, "POST", {}, cookie), NO_VIEW);
      case "GET /api/v1/messaging/reading":
        return replies.reading(req(`${messagingAt}/reading`, "GET", undefined, cookie));
      case "PUT /api/v1/messaging/reading":
        return replies.setReading(req(`${messagingAt}/reading`, "PUT", {}, cookie));
      default:
        throw new Error(`api-theo-bang: không biết gọi cửa ${door}`);
    }
  };
  return { w, signIn, call, listings };
}

type Seen = "allowed" | "forbidden";

/** Every live API door × every person of A (X like a ListAgent): 403 with one body and no write, or not 403. */
async function checkApiCells(
  table: readonly ActionSpec[],
): Promise<{ matched: number; total: number; failures: string[] }> {
  const { w, signIn, call } = await apiWorld("api");
  const failures: string[] = [];
  let matched = 0;
  let total = 0;
  let n = 0;
  const cookies = new Map<Person, string>();
  for (const who of ["LA", "BA", "TL", "CA", "X"] as const)
    cookies.set(who, await signIn(who, w.A));
  const people = () => count(w.db.owner, "select count(*) as n from company_members");
  const users = () => count(w.db.owner, "select count(*) as n from identity.users");
  const seen = async (who: Person, door: string): Promise<Seen> => {
    const [m0, u0] = [await people(), await users()];
    const res = await call(door, cookies.get(who)!, (n += 1));
    if (res.status !== 403) return "allowed";
    const body = await res.text();
    if (body !== '{"error":"forbidden"}')
      failures.push(`api-theo-bang: thân lời khác ở ${door} cho ${who}: ${body}`);
    if ((await people()) !== m0 || (await users()) !== u0)
      failures.push(`api-theo-bang: ${door} bị từ chối mà vẫn ghi`);
    return "forbidden";
  };
  for (const a of liveRows(table)) {
    for (const door of a.doors.api) {
      for (const who of ["LA", "BA", "TL", "CA"] as const) {
        total += 1;
        const want: Seen = doorScope(table, door, ROLE_OF[who], "api") ? "allowed" : "forbidden";
        if ((await seen(who, door)) === want) matched += 1;
        else failures.push(`api-theo-bang: ${a.name} × ${ROLE_OF[who]}`);
      }
      const la: Seen = doorScope(table, door, "ListAgent", "api") ? "allowed" : "forbidden";
      if ((await seen("X", door)) !== la) failures.push(`api-theo-bang: X × ${a.name}`);
    }
  }
  // Y signs in to B: the list shows B's people only.
  const listB = await call("GET /api/v1/members", await signIn("Y", w.B), 0);
  const ids = ((await listB.json()) as { members: { userId: string }[] }).members
    .map((m) => m.userId)
    .sort();
  if (JSON.stringify(ids) !== JSON.stringify([w.id.X, w.id.Y].sort()))
    failures.push("api-theo-bang: người sàn B thấy người ngoài B");
  return { matched, total, failures };
}

describe("api-theo-bang", () => {
  it("every live API door × every role answers as its cell, with one 403 body and no write", async () => {
    const r = await checkApiCells(ACTIONS);
    console.log(`api-theo-bang: ${r.matched}/${r.total} ô khớp`);
    expect(r.failures).toEqual([]);
    expect(r.total).toBe(API_CELLS);
    expect(r.matched).toBe(API_CELLS);
  });

  it("break pha-thu-doi-o: one cell changed in a copy of the table names it", async () => {
    const changed = ACTIONS.map((a) =>
      a.name === "inviteMember" ? { ...a, scope: { ...a.scope, TeamLead: "company" as const } } : a,
    );
    expect((await checkApiCells(changed)).failures).toEqual([
      "api-theo-bang: inviteMember × TeamLead",
    ]);
  });

  // Row NT-E: the break turns over the four cells of the column guess alone; the other doors of importListings keep
  // theirs, so a red here can only come from POST /api/v1/imports/suggest. X works as a ListAgent of A.
  it("break pha-thu-cua-suggest: each of the four cells of the column guess, turned over, is named", async () => {
    const door = "POST /api/v1/imports/suggest";
    const turned = ACTIONS.flatMap((a) =>
      a.name === "importListings"
        ? [
            { ...a, doors: { ...a.doors, api: a.doors.api.filter((d) => d !== door) } },
            {
              ...a,
              scope: { BuyerAgent: "company" as const, CompanyAdmin: "company" as const },
              doors: { ...a.doors, api: [door] },
            },
          ]
        : [a],
    );
    const r = await checkApiCells(turned);
    expect(r.total).toBe(API_CELLS);
    expect(r.failures).toEqual([
      "api-theo-bang: importListings × ListAgent",
      "api-theo-bang: importListings × BuyerAgent",
      "api-theo-bang: importListings × TeamLead",
      "api-theo-bang: importListings × CompanyAdmin",
      "api-theo-bang: X × importListings",
    ]);
  });
});

// ---- api-doi-can (row 9f): «Gắn sang căn khác» through the API follows the cells of updateListing, and a person of
// another company cannot move the unit of A's listing.

async function relinkWorld(suffix: string) {
  const api = await apiWorld(suffix);
  const { w } = api;
  const cat = sampleCatalog();
  for (const s of catalogLoadStatements(cat)) await w.db.owner.query(s.text, s.values);
  const units = cat.units.map((u) => u.upi);
  let next = 0;
  const listingOn = async (company: string) => {
    const id = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
      [id, company],
    );
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, company, units[next++]],
    );
    return id;
  };
  const upiOf = async (id: string) =>
    (
      await w.db.owner.query<{ upi: string }>(
        "select upi from listing_units where listing_id = $1",
        [id],
      )
    ).rows[0]!.upi;
  const relink = async (cookie: string, id: string) => {
    const to = units[next++]!;
    const res = await api.listings.change(
      req(
        `${ORIGIN}/api/v1/listings/${id}`,
        "PATCH",
        { version: 1, change: { field: "unit", upi: to } },
        cookie,
      ),
      id,
    );
    return { res, to };
  };
  return { ...api, listingOn, upiOf, relink };
}

async function checkRelink(table: readonly ActionSpec[]): Promise<string[]> {
  const r = await relinkWorld("doi_can");
  const failures: string[] = [];
  for (const who of ["LA", "BA", "TL", "CA"] as const) {
    const id = await r.listingOn(r.w.A);
    const before = await r.upiOf(id);
    const { res, to } = await r.relink(await r.signIn(who, r.w.A), id);
    const after = await r.upiOf(id);
    const allowed =
      doorScope(table, "table listing_units update (upi)", ROLE_OF[who], "db") !== null;
    const moved = res.status >= 200 && res.status < 300 && after === to;
    const refused =
      res.status === 403 && (await res.text()) === '{"error":"forbidden"}' && after === before;
    if (allowed ? !moved : !refused)
      failures.push(`api-doi-can: updateListing × ${ROLE_OF[who]} (trả ${res.status})`);
  }
  return failures;
}

describe("api-doi-can", () => {
  it("«Gắn sang căn khác» moves the unit for the three working roles and refuses the company admin", async () => {
    expect(await checkRelink(ACTIONS)).toEqual([]);
  });

  it("break pha-thu-doi-can-api: a copy of the table giving the company admin updateListing names it", async () => {
    const copy = ACTIONS.map((a) =>
      a.name === "updateListing"
        ? { ...a, scope: { ...a.scope, CompanyAdmin: "company" as const } }
        : a,
    );
    expect((await checkRelink(copy)).map((f) => f.split(" (")[0])).toEqual([
      "api-doi-can: updateListing × CompanyAdmin",
    ]);
  });

  it("cot-san-khac: Y moves a unit of B through the API, and gets 404 on a listing of A that stays put", async () => {
    const r = await relinkWorld("doi_can_san_khac");
    await r.w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2",
      [r.w.B, r.w.id.Y],
    );
    const cookie = await r.signIn("Y", r.w.B);
    const ofB = await r.listingOn(r.w.B);
    const own = await r.relink(cookie, ofB);
    expect(own.res.status).toBe(200);
    expect(await r.upiOf(ofB)).toBe(own.to);
    const ofA = await r.listingOn(r.w.A);
    const before = await r.upiOf(ofA);
    const other = await r.relink(cookie, ofA);
    expect(other.res.status).toBe(404);
    expect(await r.upiOf(ofA)).toBe(before);
  });
});
