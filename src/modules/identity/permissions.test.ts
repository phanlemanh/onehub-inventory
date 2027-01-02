// Permission table, unit level (row 9a): adding up roles (AC-2) and every API route inside the table (AC-5). The cell
// matrix below is written by hand from the design, not computed from the generated table, so a change of the table
// that nobody meant goes red here.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import { ACTIONS, type ActionSpec, type Role } from "../../generated/ontology";

import {
  allowedScope,
  EXEMPT_DOORS,
  LIVE_ACTIONS,
  type ActionName,
  type Scope,
} from "./permissions";
import { ROLES } from "./roles";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

// Written before the code (evals.yaml of bang-quyen-theo-vai): live action → cell of each role.
const CELLS: Record<string, Partial<Record<Role, Scope>>> = {
  readOwnRoles: { ListAgent: "own", BuyerAgent: "own", TeamLead: "own", CompanyAdmin: "own" },
  readCompany: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  listMembers: { CompanyAdmin: "company" },
  inviteMember: { CompanyAdmin: "company" },
  changeMemberRoles: { CompanyAdmin: "company" },
  // Row 18a (khoa-nguoi-ban-giao, Gate 1.5): the company admin locks and unlocks; the team lead hands over and undoes.
  lockMember: { CompanyAdmin: "company" },
  unlockMember: { CompanyAdmin: "company" },
  // Row 18c (go-thanh-vien): the company admin removes a locked person who holds nothing any more.
  removeMember: { CompanyAdmin: "company" },
  handOverMember: { TeamLead: "company" },
  listHandovers: { TeamLead: "company" },
  undoHandover: { TeamLead: "company" },
  // Row 19a: the owner's words at Hỏi-1 and Hỏi-2.
  viewPermissionTable: { CompanyAdmin: "company" },
  viewAdminLog: { CompanyAdmin: "company" },
  readAgreements: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  manageAgreements: { CompanyAdmin: "company" },
  // Row 7d (R-1211-20): the shared catalog and the company's own codes.
  readCatalog: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  readCompanyCodes: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  manageCompanyCodes: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  // Row 2c (K-19): saved views, each person's own, for the three roles that read the listing board.
  listSavedViews: { ListAgent: "own", BuyerAgent: "own", TeamLead: "own" },
  saveView: { ListAgent: "own", BuyerAgent: "own", TeamLead: "own" },
  editView: { ListAgent: "own", BuyerAgent: "own", TeamLead: "own" },
  removeView: { ListAgent: "own", BuyerAgent: "own", TeamLead: "own" },
  // Row 7e (Hỏi-1, owner 2026-11-13): the company layer; every role reads, three roles change it.
  readCompanyLayer: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  addCompanyLayer: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  editCompanyLayer: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  retireCompanyLayer: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  matchPendingUnits: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  // Row NT-G (thap-tang-danh-muc-bang-hang, scope gate 14/12): the same roles as matchPendingUnits.
  assignPendingUnitProject: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  // Row DT-11 (danh-muc-du-an-vnre, scope gate 22/12): the same roles as assignPendingUnitProject.
  linkPendingSubdivision: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  unlinkPendingSubdivision: { ListAgent: "company", TeamLead: "company", CompanyAdmin: "company" },
  // Row 18d (nhan-can-va-doi-nguoi-giu, scope gate 18/12): a list agent takes a unit nobody keeps for themself; the team
  // lead changes who keeps any open unit.
  claimListing: { ListAgent: "own" },
  changeListAgent: { TeamLead: "company" },
  // Row 13 (Hỏi-1, owner 2026-12-05): the owner of a unit, seen, recorded and removed by the agent keeping it and the
  // team lead; the buyer's agent and the company admin never see the owner's number.
  viewOwnerPhone: { ListAgent: "own", TeamLead: "company" },
  addListingOwner: { ListAgent: "own", TeamLead: "company" },
  removeListingOwner: { ListAgent: "own", TeamLead: "company" },
  // Row 19 (thue-phi, owner 2026-11-14): every role reads the fee schedule, only CompanyAdmin sets it.
  readFeeSchedule: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  setFeeSchedule: { CompanyAdmin: "company" },
  // Row ZL-1 (noi-zalo-cua-san, scope gate 22/12): only the company admin sees, connects and disconnects the channel.
  viewMessagingChannel: { CompanyAdmin: "company" },
  connectMessagingChannel: { CompanyAdmin: "company" },
  disconnectMessagingChannel: { CompanyAdmin: "company" },
  // Row ZL-2 (hop-thu-doc-va-tra-loi, scope gate 24/12): the list agent, for the owners of the units they keep. Row ZL-3
  // (hop-thu-giao-va-quyen, scope gate 24/12): the team lead and the company admin on every conversation; only the team lead
  // may also look an owner up.
  // Row ZL-8a (ket-ban-va-nhan-tin-khach, scope gate 25/12): the buyer's agent, for the buyers they look after.
  viewConversations: {
    ListAgent: "own",
    BuyerAgent: "own",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  sendMessage: {
    ListAgent: "own",
    BuyerAgent: "own",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  addInternalNote: {
    ListAgent: "own",
    BuyerAgent: "own",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  changeConversationStatus: {
    ListAgent: "own",
    BuyerAgent: "own",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  findOwnerOnZalo: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  assignConversation: { TeamLead: "company", CompanyAdmin: "company" },
  saveSenderAsContact: { ListAgent: "own", TeamLead: "company" },
  unlockConversation: { TeamLead: "company" },
  // Row ZL-4 (so-co-zalo-va-ket-ban, scope gate 24/12): the same agent, for the same owners.
  sendFriendInvitation: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  // Row ZL-7 (the-can-va-anh-chu-gui, scope gate 24/12): only who keeps a unit, as its list agent, sends its card or puts an
  // owner's photo into it; a team lead and an admin write to the owner without them.
  attachUnitCard: { ListAgent: "own" },
  addPhotoFromConversation: { ListAgent: "own" },
  // Row ZL-8a: a line the machine could not place; the team lead alone.
  setEntrySide: { TeamLead: "company" },
  // Row ZL-6 (tra-loi-thanh-ket-qua-goi, scope gate 25/12): the same agent; the switch is the company admin's.
  readOwnerReply: { ListAgent: "own" },
  recordOwnerReply: { ListAgent: "own" },
  setReplyReading: { CompanyAdmin: "company" },
  // Row ZL-8 (gui-can-qua-zalo-cua-san, scope gate 25/12): whoever looks after the buyer, and the team lead.
  sendListings: { BuyerAgent: "own", TeamLead: "company" },
  listSentListings: { BuyerAgent: "own", TeamLead: "company" },
  // Row 10 (bang-hang-du-lieu-that, owner 2026-11-15): every role reads the inventory, the admin read-only (Hỏi-1 A);
  // three roles change listings company-wide (Hỏi-2 A); Active stays the keeper's or the team lead's.
  viewListings: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
  updateListing: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
  activateListing: { ListAgent: "own", TeamLead: "company" },
  // Row 14a (ghi-cuoc-goi, the owner's option A of 12/12): only the list agent records a call, on the listing they keep.
  recordOwnerCall: { ListAgent: "own" },
  // Row 11 (nhap-excel, owner's scope approval 2026-11-17, Hỏi-1 and Hỏi-7): creating listings goes live through the
  // import, and the four import actions.
  createListing: { ListAgent: "own", TeamLead: "company" },
  importListings: { ListAgent: "own", TeamLead: "company" },
  viewImports: { ListAgent: "company", TeamLead: "company" },
  continueImport: { ListAgent: "own", TeamLead: "company" },
  undoImport: { ListAgent: "own", TeamLead: "company" },
  // Row 15 (anh-va-san-sang-ban, owner's scope gate 2026-12-05, Hỏi-7): the keeper and the team lead add, change and
  // remove the photos and see the Private tab (one action split into three of the same cells, supervisor's ruling 05/12).
  addListingPhoto: { ListAgent: "own", TeamLead: "company" },
  updateListingPhoto: { ListAgent: "own", TeamLead: "company" },
  removeListingPhoto: { ListAgent: "own", TeamLead: "company" },
  viewInternalPhotos: { ListAgent: "own", TeamLead: "company" },
  // Row 13a (lien-he-tren-luoi, owner's scope approval 2026-12-07): five of row 9e's draft rows go live, cells unchanged.
  viewContacts: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
  createContact: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
  updateContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  removeContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  mergeContacts: { TeamLead: "company" },
  // Row 16 (gui-link), Hỏi-1 at the scope gate of 08/12: each sender keeps to their own links; the team lead reads all.
  createShareLink: { BuyerAgent: "own", ListAgent: "own", TeamLead: "own" },
  listShareLinks: { BuyerAgent: "own", ListAgent: "own", TeamLead: "company" },
  // Row 18b (sua-go-xoa-du-lieu, owner's scope approval 2026-12-14): the last two of row 9e's draft rows go live,
  // cells unchanged.
  removeListing: { ListAgent: "own", TeamLead: "company" },
  eraseContactPersonalData: { TeamLead: "company" },
  // Row 20a (cwv-nguoi-dung-that, owner's scope approval 2026-12-17): every role records the speed numbers of its own
  // pages, for the company of the session.
  recordWebVitals: {
    ListAgent: "company",
    BuyerAgent: "company",
    TeamLead: "company",
    CompanyAdmin: "company",
  },
};
// Row 9e (bo-nut-theo-quyen): the seven draft rows the owner chose at the scope gate, written before the table.
const DRAFT_CELLS_9E: Record<string, Partial<Record<Role, Scope>>> = {
  removeListing: { ListAgent: "own", TeamLead: "company" },
  viewContacts: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
  createContact: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
  updateContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  removeContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
  mergeContacts: { TeamLead: "company" },
  eraseContactPersonalData: { TeamLead: "company" },
};
// Written before the code: API doors of live rows, and the exempt API doors.
const API_DOORS = [
  "GET /api/v1/members",
  "GET /api/v1/permissions",
  "GET /api/v1/admin-log",
  "POST /api/v1/members",
  "PUT /api/v1/members/[id]/roles",
  // Row 18a (khoa-nguoi-ban-giao): lock and unlock a member, the handovers and their undo.
  "POST /api/v1/members/[id]/lock",
  "POST /api/v1/members/[id]/unlock",
  // Row 18c (go-thanh-vien): remove a member.
  "POST /api/v1/members/[id]/remove",
  // Row ZL-6 (tra-loi-thanh-ket-qua-goi): what an owner's reply suggests, one press on it, and the switch of the brokerage.
  "POST /api/v1/messaging/conversations/[id]/reply",
  "POST /api/v1/messaging/conversations/[id]/reply/record",
  "POST /api/v1/messaging/conversations/[id]/reply/dismiss",
  "GET /api/v1/messaging/reading",
  "PUT /api/v1/messaging/reading",
  "GET /api/v1/handovers",
  "POST /api/v1/handovers",
  "POST /api/v1/handovers/[id]/undo",
  // Row 2c (K-19): saved views.
  "GET /api/v1/saved-views",
  "POST /api/v1/saved-views",
  "PATCH /api/v1/saved-views/[id]",
  // Row 16 (gui-link): the share link door.
  "GET /api/v1/share-links",
  "POST /api/v1/share-links",
  // Row 7e: the company layer.
  "GET /api/v1/company-layer",
  "POST /api/v1/company-layer/[part]",
  "PATCH /api/v1/company-layer/[part]/[id]",
  "POST /api/v1/company-layer/[part]/[id]/retire",
  "POST /api/v1/company-layer/pending-units/assign", // row NT-G: assignPendingUnitProject
  "POST /api/v1/company-layer/pending-units/match",
  "POST /api/v1/company-layer/pending-projects/[id]/link", // row DT-11: linkPendingSubdivision
  "DELETE /api/v1/company-layer/pending-projects/[id]/link", // row DT-11: unlinkPendingSubdivision
  // Row 19: the fee schedule.
  "GET /api/v1/company/fee-schedule",
  "PUT /api/v1/company/fee-schedule",
  // Row 10: one listing changed by one change.
  "PATCH /api/v1/listings/[id]",
  "DELETE /api/v1/saved-views/[id]",
  // Row 11: the import of a sheet file.
  "GET /api/v1/imports",
  "POST /api/v1/imports",
  "POST /api/v1/imports/preview",
  "GET /api/v1/imports/list-agents",
  "POST /api/v1/imports/[id]/batches",
  "POST /api/v1/imports/[id]/undo",
  "POST /api/v1/imports/suggest",
  // Row 3c: a unit's history, read like the listing.
  "GET /api/v1/listings/[id]/events",
  // Row 12: searching a unit by its code for adding a unit.
  "GET /api/v1/catalog/units",
  // Row DT-5: searching a project by its name, a door of the same reading right.
  "GET /api/v1/catalog/projects",
  "POST /api/v1/listings",
  // Row 13: the owners of a listing.
  "GET /api/v1/listings/[id]/owners",
  "POST /api/v1/listings/[id]/owners",
  "POST /api/v1/listings/[id]/owners/[ownerId]/reveal",
  "DELETE /api/v1/listings/[id]/owners/[ownerId]",
  // Row 14b (can-cu-tra-gia): comparable units, a door of viewListings; the owner's floors, a door of viewOwnerPhone.
  "GET /api/v1/listings/[id]/comparables",
  "GET /api/v1/listings/[id]/floor-prices",
  // Row 15: the photos of a listing.
  "GET /api/v1/listings/[id]/photos",
  "POST /api/v1/listings/[id]/photos",
  "PATCH /api/v1/listing-photos/[photoId]",
  "GET /api/v1/listing-photos/[photoId]/[variant]",
  // Row 13a: the company's contacts.
  "GET /api/v1/contacts",
  "POST /api/v1/contacts",
  "POST /api/v1/contacts/lookup",
  "PATCH /api/v1/contacts/[id]",
  "DELETE /api/v1/contacts/[id]",
  "POST /api/v1/contacts/[id]/reveal",
  "POST /api/v1/contacts/[id]/merge",
  // Row 18b: erasing a person's name and number, and removing a listing created by mistake.
  "POST /api/v1/contacts/[id]/erase",
  // Row 18f: whether a contact was erased, asked read-only behind the erase's own door.
  "GET /api/v1/contacts/[id]/erase",
  "POST /api/v1/web-vitals", // row 20a: recordWebVitals
  "DELETE /api/v1/listings/[id]",
  // Row 18d: taking a unit nobody keeps, and reading and changing who keeps a unit.
  "POST /api/v1/listings/[id]/claim",
  "GET /api/v1/listings/[id]/list-agent",
  "PATCH /api/v1/listings/[id]/list-agent",
  // Row ZL-1: the brokerage's messaging channel.
  "GET /api/v1/messaging/channel",
  "POST /api/v1/messaging/channel/code",
  "POST /api/v1/messaging/channel/code/watch",
  "POST /api/v1/messaging/channel/disconnect",
  // Row ZL-2 (hop-thu-doc-va-tra-loi): the inbox, what is written in it, and a lookup.
  "GET /api/v1/messaging/inbox",
  "GET /api/v1/messaging/inbox/[contactId]",
  "GET /api/v1/messaging/conversations/[id]",
  "PATCH /api/v1/messaging/conversations/[id]",
  "POST /api/v1/messaging/conversations/[id]/messages",
  "POST /api/v1/messaging/conversations/[id]/notes",
  "POST /api/v1/messaging/find",
  "GET /api/v1/messaging/tasks/[id]",
  // Row ZL-4 (so-co-zalo-va-ket-ban): looking an owner or a typed number up, how it ended, tying it to a saved owner, inviting.
  "POST /api/v1/messaging/lookups/contact",
  "POST /api/v1/messaging/lookups/number",
  "GET /api/v1/messaging/lookups/[task]",
  "POST /api/v1/messaging/lookups/[task]",
  "POST /api/v1/messaging/invitations",
  // Row ZL-3 (hop-thu-giao-va-quyen): who looks after a conversation, and who has it open.
  "POST /api/v1/messaging/conversations/[id]/assignment",
  "POST /api/v1/messaging/conversations/[id]/here",
  "GET /api/v1/messaging/conversations/assignees",
  "POST /api/v1/messaging/conversations/[id]/contact",
  "PATCH /api/v1/messaging/conversations/[id]/contact",
  "GET /api/v1/messaging/conversations/[id]/unlock",
  "POST /api/v1/messaging/conversations/[id]/unlock",
  // Row ZL-7: a photo an owner sent, the card of a unit to look at, and a photo into a unit.
  "GET /api/v1/messaging/photos/[entry]/[size]",
  "GET /api/v1/messaging/conversations/[id]/cards/[listing]",
  "POST /api/v1/messaging/photos/[entry]/listings",
  "GET /api/v1/messaging/contacts/[id]/photos",
  "GET /api/v1/messaging/relations/[contact]",
  // Row ZL-5: an owner asked from Today, the inbox's next tasks, and the way there from a record.
  "GET /api/v1/messaging/asks",
  "GET /api/v1/messaging/asks/[listing]",
  "POST /api/v1/messaging/asks/[listing]",
  "GET /api/v1/messaging/next-tasks",
  "GET /api/v1/messaging/talks",
  // Row ZL-8a: the team lead says which side a line is on.
  "PATCH /api/v1/messaging/conversations/[id]/entries/[entry]",
  // Row ZL-8: units sent to a buyer, a buyer saved from the drawer, and what was sent.
  "POST /api/v1/messaging/conversations/[id]/listings",
  "POST /api/v1/messaging/buyers",
  "GET /api/v1/messaging/sent",
  "GET /api/v1/messaging/sent/[entry]",
];
const EXEMPT_API = [
  "POST /api/v1/auth/code",
  "POST /api/v1/auth/session",
  "GET /api/v1/auth/session",
  "DELETE /api/v1/auth/session",
  "PUT /api/v1/auth/session/company",
  "GET /api/v1/health",
  "POST /api/v1/messaging/service", // row ZL-1: a key opens it, no person
];

/** The 15 non-empty sets of the four roles. */
const COMBOS: Role[][] = Array.from({ length: 15 }, (_, i) =>
  ROLES.filter((_, b) => (i + 1) & (1 << b)),
);

type ScopeFn = (roles: readonly Role[], action: ActionName) => Scope | null;

/** Checks `fn` against the hand-written matrix; returns the number of asserts and every mismatch. */
function addUp(fn: ScopeFn): { count: number; failures: string[] } {
  const failures: string[] = [];
  let count = 0;
  for (const [action, cells] of Object.entries(CELLS)) {
    for (const roles of COMBOS) {
      const scopes = roles.map((r) => cells[r]);
      const want: Scope | null = scopes.includes("company")
        ? "company"
        : scopes.includes("own")
          ? "own"
          : null;
      count += 1;
      if (fn(roles, action as ActionName) !== want)
        failures.push(`cong-quyen-15-to-hop: ${roles.join("+")} × ${action}`);
    }
  }
  return { count, failures };
}

/** Narrowest instead of widest: a role without a cell wins. The break of `cong-quyen-15-to-hop`. */
const narrowest: ScopeFn = (roles, action) => {
  const spec = ACTIONS.find((a) => a.name === action);
  const scopes = roles.map((r) => spec?.scope[r] ?? null);
  if (scopes.includes(null)) return null;
  return scopes.includes("own") ? "own" : "company";
};

describe("cong-quyen-15-to-hop", () => {
  it("the generated live rows are the hand-written matrix", () => {
    expect(Object.fromEntries(LIVE_ACTIONS.map((a) => [a.name, a.scope]))).toEqual(CELLS);
  });

  it("every live action × every set of roles gets the widest scope: 80 × 15 = 1200 asserts (row 2c: +4 rows, row 7e: +5, row 19: +2, row 10: +3, row 11: +5, row 13: +3, row 15: +4, row 13a: +5, row 16: +2, row 19a: +2, row 14a: +1, row 18a: +5, row 18b: +2, row NT-G: +1, row 18c: +1, row 18d: +2, row 20a: +1, row DT-11: +2, row ZL-1: +3, row ZL-2: +5, row ZL-4: +1, row ZL-3: +3, row ZL-7: +2, row ZL-8a: +1)", () => {
    const r = addUp(allowedScope);
    expect(r.failures).toEqual([]);
    // Row 14a (ghi-cuoc-goi): recordOwnerCall, 675 → 690 = 46 × 15. Row 18a: four rows, 690 → 750 = 50 × 15, and listHandovers in its S3, 750 → 765 = 51 × 15.
    // Row 18b (sua-go-xoa-du-lieu): removeListing and eraseContactPersonalData, 765 → 795 = 53 × 15. Row NT-G: assignPendingUnitProject, 795 → 810 = 54 × 15.
    // Row 18c (go-thanh-vien): removeMember, 810 → 825 = 55 × 15. Row 18d: claimListing and changeListAgent, 825 → 855;
    // row 20a (cwv-nguoi-dung-that): recordWebVitals, 855 → 870 = 58 × 15. Row DT-11: linkPendingSubdivision and unlinkPendingSubdivision, 870 → 900 = 60 × 15. Row ZL-1
    // (noi-zalo-cua-san): three rows, 900 → 945 = 63 × 15. Row ZL-2: 945 → 1020 = 68 × 15. Row ZL-4: 1020 → 1035 = 69 × 15.
    // Row ZL-3 (hop-thu-giao-va-quyen): assignConversation, saveSenderAsContact and unlockConversation, 1035 → 1080 = 72 × 15.
    // Row ZL-7: attachUnitCard and addPhotoFromConversation, 1080 → 1110 = 74 × 15.
    // Row ZL-8a (ket-ban-va-nhan-tin-khach): setEntrySide, 1110 → 1125 = 75 × 15.
    // Row ZL-6: three rows, 1125 → 1170 = 78 × 15.
    // Row ZL-8 (gui-can-qua-zalo-cua-san): sendListings and listSentListings, 1170 → 1200 = 80 × 15.
    expect(r.count).toBe(1200);
  });

  it("break: taking the narrowest scope names the first set that differs", () => {
    expect(addUp(narrowest).failures).toContain(
      "cong-quyen-15-to-hop: ListAgent+CompanyAdmin × listMembers",
    );
  });
});

describe("dong-nhap-9e", () => {
  it("the seven draft rows of row 9e keep the hand-written cells; planned ones have no doors", () => {
    // Row 13a took five of them live with their doors and the same cells; row 18b took the last two.
    const live13a = [
      "viewContacts",
      "createContact",
      "updateContact",
      "removeContact",
      "mergeContacts",
      "removeListing",
      "eraseContactPersonalData",
    ];
    for (const [name, cells] of Object.entries(DRAFT_CELLS_9E)) {
      const spec = ACTIONS.find((a) => a.name === name);
      expect(spec?.scope, name).toEqual(cells);
      const doors = [...(spec?.doors.api ?? []), ...(spec?.doors.db ?? [])];
      if (live13a.includes(name)) {
        expect(spec?.status, name).toBe("live");
        expect(doors.length, name).toBeGreaterThan(0);
      } else {
        expect(spec?.status, name).toBe("planned");
        expect(doors, name).toEqual([]);
      }
    }
  });

  it("the company admin has no cell in any of them", () => {
    for (const name of Object.keys(DRAFT_CELLS_9E))
      expect(allowedScope(["CompanyAdmin"], name as ActionName), name).toBeNull();
  });
});

/**
 * Decision 0016: the company admin looks after people and settings, not listings, owners or contacts. One cell is the
 * owner's own exception (row 10, Hỏi-1 A, 2026-11-15, decision 0039): the admin reads the inventory, and changes nothing.
 */
const ADMIN_READS = new Set(["viewListings"]);
function adminOnBusiness(table: readonly ActionSpec[]): string[] {
  return table
    .filter((a) => ["Listing", "ListingOwner", "Contact"].includes(a.entity ?? ""))
    .filter((a) => a.scope.CompanyAdmin !== undefined)
    .filter((a) => !(ADMIN_READS.has(a.name) && a.kind === "query"))
    .map((a) => `quan-tri-khong-o-nghiep-vu: ${a.name}`);
}

describe("quan-tri-khong-o-nghiep-vu", () => {
  it("the company admin has no cell on any listing, owner or contact row", () => {
    expect(ACTIONS.filter((a) => a.entity === "Contact").length).toBeGreaterThan(0);
    expect(adminOnBusiness(ACTIONS)).toEqual([]);
  });

  it("break: a copy of the table giving the admin removeListing names that row", () => {
    const table = ACTIONS.map((a) =>
      a.name === "removeListing"
        ? { ...a, scope: { ...a.scope, CompanyAdmin: "company" as const } }
        : a,
    );
    expect(adminOnBusiness(table)).toEqual(["quan-tri-khong-o-nghiep-vu: removeListing"]);
  });
});

describe("khong-vai-khong-quyen", () => {
  it("no role in the company of the session: no action at all", () => {
    for (const a of ACTIONS) expect(allowedScope([], a.name), a.name).toBeNull();
  });

  it("break: one role makes it non-null, so the case can fail", () => {
    expect(allowedScope(["CompanyAdmin"], "listMembers")).toBe("company");
  });
});

// ---- Every API route is inside the table (AC-5)

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

/** `<METHOD> /api/v1/...` for every method every route.ts under `apiDir` exports. */
function routes(apiDir: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === "route.ts") {
        const url = "/api/v1/" + relative(apiDir, dir).split(sep).join("/");
        const text = readFileSync(path, "utf8");
        for (const m of METHODS) {
          if (
            new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b|export\\s+const\\s+${m}\\b`).test(
              text,
            )
          )
            out.push(`${m} ${url}`);
        }
      }
    }
  };
  walk(apiDir);
  return out.sort();
}

function apiCheck(
  found: string[],
  table: readonly ActionSpec[],
  exempt: readonly { door: string }[],
): string[] {
  const declared = new Set([
    ...table.filter((a) => a.status === "live").flatMap((a) => a.doors.api),
    ...exempt.map((e) => e.door).filter((d) => /^[A-Z]+ \/api\//.test(d)),
  ]);
  const failures = found.filter((r) => !declared.has(r)).map((r) => `route-ngoai-bang: ${r}`);
  const real = new Set(found);
  for (const d of declared) if (!real.has(d)) failures.push(`cua-api-khai-ma-khong-co: ${d}`);
  return failures;
}

const API_DIR = join(ROOT, "src", "app", "api", "v1");
const copies: string[] = [];
afterAll(() => {
  for (const dir of copies) rmSync(dir, { recursive: true, force: true });
});

describe("route-ngoai-bang", () => {
  it("every route and method of /api/v1 is a door of a live row or exempt", () => {
    const found = routes(API_DIR);
    expect(found).toEqual([...API_DOORS, ...EXEMPT_API].sort());
    expect(apiCheck(found, ACTIONS, EXEMPT_DOORS)).toEqual([]);
  });

  it("the exempt API doors are the set written before the code, each with a reason", () => {
    const api = EXEMPT_DOORS.filter((e) => /^[A-Z]+ \/api\//.test(e.door));
    expect(api.map((e) => e.door).sort()).toEqual([...EXEMPT_API].sort());
    for (const e of api) expect(e.reason.trim(), e.door).not.toBe("");
  });

  it("break: a new POST route without a row names it", () => {
    const dir = mkdtempSync(join(tmpdir(), "route-"));
    copies.push(dir);
    cpSync(API_DIR, dir, { recursive: true });
    mkdirSync(join(dir, "thu"));
    writeFileSync(
      join(dir, "thu", "route.ts"),
      "export function POST(): Response {\n  return new Response();\n}\n",
    );
    expect(apiCheck(routes(dir), ACTIONS, EXEMPT_DOORS)).toEqual([
      "route-ngoai-bang: POST /api/v1/thu",
    ]);
  });
});

describe("cua-api-khai-ma-khong-co", () => {
  it("break: a door declared in the table but missing in the code names it", () => {
    const table = ACTIONS.map((a) =>
      a.name === "listMembers"
        ? { ...a, doors: { ...a.doors, api: [...a.doors.api, "GET /api/v1/khong-co"] } }
        : a,
    );
    expect(apiCheck(routes(API_DIR), table, EXEMPT_DOORS)).toEqual([
      "cua-api-khai-ma-khong-co: GET /api/v1/khong-co",
    ]);
  });
});
