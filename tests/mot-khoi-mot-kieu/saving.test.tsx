// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 in the short boxes of Settings, Inventory and Contacts: once a box is
// sent it takes nothing more, so nothing is typed that its answer throws away and nothing is chosen that was not sent.
// A save that fails gives the box back with its words. The owner asked for these on 2026-12-26 («Sửa luôn»).
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HandoverDialog } from "@/app/(app)/settings/handover/handover-dialog";
import type { HandoverLabels, Recipient } from "@/app/(app)/settings/handover/handover-screen";
import { InviteDialog, RolesDialog } from "@/app/(app)/settings/members/member-dialogs";
import type { Member, MembersLabels } from "@/app/(app)/settings/members/members-screen";
import type { GridRow } from "@/components/candidate/data-region";
import type { WriteOutcome } from "@/components/candidate/use-change";
import { LABELS } from "@/generated/labels";
import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import { LAYER_COPY, LINK_COPY } from "@/modules/company-config/ui/copy";
import { useAssignPick } from "@/modules/company-config/ui/assign-project";
import { FeePart } from "@/modules/company-config/ui/fee-part";
import {
  AliasDialog,
  FieldDialog,
  LabelDialog,
  RenameDialog,
} from "@/modules/company-config/ui/layer-dialogs";
import { PendingProjectsPart } from "@/modules/company-config/ui/link-project";
import { EraseDialog } from "@/modules/contacts/ui/erase-dialog";
import type { ContactRow } from "@/modules/contacts";
import type { ContactErased } from "@/modules/contacts/ui/contacts-door";
import { SessionRoles } from "@/modules/identity/ui";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { StatusNeedsDialog } from "@/modules/listings/ui/listing-cell-edit";
import { savedViewCopy } from "@/modules/listings/ui/saved-view-copy";
import type { SaveOutcome } from "@/modules/listings/ui/saved-view-api";
import { ViewNameDialog } from "@/modules/listings/ui/view-name-dialog";

import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

/** The answers still to come, oldest first; what was asked is kept to read. */
let asked: { url: string; body: string }[];
let gives: ((value: never) => void)[];
const hold = <T,>(url = "", body = "") => {
  asked.push({ url, body });
  return new Promise<T>((ok) => gives.push(ok as never));
};
const give = async (value: unknown) => {
  const next = gives.shift();
  expect(next, "a save is on its way").toBeTruthy();
  await act(async () => next!(value as never));
  await P.settle();
  await P.frame();
};

const PROJECTS: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "vnre-1", name: "[MAU] Sông Xanh" },
  { source: "catalog", subdivisionKey: "vnre-2", name: "[MAU] Đồi Gió" },
];
const FEE = {
  code: "k1",
  kind: "Own",
  name: "Phí hồ sơ",
  rateBasisPoints: 30,
  included: true,
  defaults: null,
  source: { kind: "added", by: "[Tên]", at: "2026-11-14T03:00:00.000Z" },
};
const law = (code: string, name: string, rate: number) => ({
  ...FEE,
  code,
  kind: "Law",
  name,
  rateBasisPoints: rate,
  source: { kind: "default" },
});
const FEES = {
  versions: [],
  items: [
    law("pit", label("PersonalIncomeTax"), 200),
    law("registration", label("RegistrationFee"), 50),
    FEE,
  ],
};
const PENDING = [
  { id: "own-1", name: "[MAU] Khu Hoa Nắng", units: 5, sameNameInCatalog: false },
  { id: "own-2", name: "[MAU] Khu Mới", units: 2, sameNameInCatalog: false },
];

beforeEach(() => {
  P.pageBrowser();
  asked = [];
  gives = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") !== "GET") return hold<Response>(url, String(init?.body ?? ""));
      if (url.includes("/catalog/projects"))
        return Response.json(
          searchProjectNames(new URL(url, "http://x").searchParams.get("name") ?? "", PROJECTS),
        );
      if (url.includes("fee-schedule")) return Response.json(FEES);
      return Response.json({ pendingProjects: PENDING });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const box = () =>
  document.querySelector<HTMLElement>('[data-part="fee-schedule"]') ??
  document.querySelector<HTMLElement>('[role="dialog"]');
/** Everything a person can still change in the box, by its name. */
const open = () => {
  const taken = (el: Element) =>
    el.closest('[aria-hidden="true"]') !== null ||
    (el as HTMLInputElement).disabled ||
    (el as HTMLInputElement).readOnly ||
    el.getAttribute("aria-readonly") === "true" ||
    el.getAttribute("aria-disabled") === "true";
  const CONTROLS =
    'input, textarea, [role="combobox"], [role="switch"], [role="checkbox"], [role="radio"], [aria-haspopup="menu"], [data-slot="fee-add"]';
  return [...box()!.querySelectorAll(CONTROLS)]
    .filter((el) => !taken(el))
    .map((el) => el.id || el.getAttribute("aria-label") || el.textContent || el.tagName);
};
const words = () =>
  [...box()!.querySelectorAll<HTMLInputElement>("input, textarea, [role=combobox]")].map(
    (el) => el.value || el.textContent,
  );
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const field = (end: string) => box()!.querySelector<HTMLInputElement>(`[id$="-${end}"]`);
/** Chooses in a select of the box, as a person does. */
async function choose(end: string, option: string) {
  await P.press(field(end), `the select ${end}`);
  const el = await screen.findByRole("option", { name: option });
  // The list ignores a press in its first moment open.
  await act(() => new Promise((r) => setTimeout(r, 400)));
  await act(async () => {
    fireEvent.pointerDown(el, { pointerType: "mouse" });
    fireEvent.mouseDown(el);
    fireEvent.pointerUp(el, { pointerType: "mouse" });
    fireEvent.mouseUp(el);
    fireEvent.click(el);
  });
  await P.settle();
}
async function project(name: string) {
  const el = field("project");
  await P.typeIn(el, name);
  const option = await waitFor(
    () => {
      const found = [...document.querySelectorAll('[role="option"]')].find((o) =>
        o.textContent!.startsWith(name),
      );
      expect(found, "the list of projects").toBeTruthy();
      return found!;
    },
    { timeout: 3000 },
  );
  await P.press(option);
}
const submit = () =>
  P.press(box()!.querySelector('[type="submit"], [data-slot="fee-save"]'), "the button that sends");

const HANDOVER: HandoverLabels = {
  screen: label("Settings"),
  title: label("HandOverMember"),
  handOver: label("HandOverMember"),
  undo: label("UndoHandover"),
  confirmHandOver: label("ConfirmHandover"),
  confirmUndo: label("ConfirmUndoHandover"),
  locked: label("MemberLocked"),
  listingsTo: label("ListingsReceiver"),
  contactsTo: label("ContactsReceiver"),
  listAgent: label("ListAgent"),
  company: "[Công ty A]",
};
const PEOPLE: Recipient[] = [
  { userId: "b1", name: "[Tên] A", listAgent: true },
  { userId: "b2", name: "[Tên] B", listAgent: true },
];
const MEMBERS: MembersLabels = {
  screen: label("Settings"),
  title: label("Member"),
  company: "[Công ty A]",
  invite: label("Invite"),
  sendInvite: label("SendInvite"),
  changeRoles: label("ChangeRoles"),
  companyAdmin: label("CompanyAdmin"),
  roles: {
    ListAgent: label("ListAgent"),
    BuyerAgent: label("BuyerAgent"),
    TeamLead: label("TeamLead"),
    CompanyAdmin: label("CompanyAdmin"),
  },
};
const MEMBER: Member = {
  userId: "a1",
  name: "[Tên] A",
  email: "a@example.test",
  roles: ["ListAgent"],
  invitedByName: null,
  invitedAt: null,
  locked: false,
};
const CELL = cellEditLabels((c) => LABELS[c].pref);
const VIEW = savedViewCopy({
  view: label("SavedView"),
  add: label("AddSavedView"),
  save: label("SaveView"),
  saveChanges: label("SaveViewChanges"),
  saveAsNew: label("SaveAsNewView"),
  rename: label("RenameView"),
  remove: label("RemoveView"),
  unit: label("Unit"),
  inventory: label("Inventory"),
});
const CONTACT = {
  id: "c1",
  version: 1,
  fullName: "[Tên] C",
  phoneTail: "001",
  phoneCount: 1,
} as ContactRow;

function Assign() {
  const pick = useAssignPick({ on: true, rowIds: ["p1", "p2"], unitWord: "căn", done: vi.fn() })!;
  return (
    <>
      <button onClick={() => pick.toggle("p1")}>tick</button>
      {pick.strip}
    </>
  );
}
const statusBox = (to: "Closed" | "Withdrawn") => () => {
  const row = {
    id: "l1",
    "Listing.unitNumber": "1101",
    "Listing.listPrice": 2_710_000_000,
    "Listing.standardStatus": "Active",
  } as GridRow;
  render(
    <StatusNeedsDialog
      ask={{ row, to }}
      labels={CELL}
      onClose={vi.fn()}
      onSave={() => hold<WriteOutcome>()}
    />,
  );
};
const down = () => Response.json({}, { status: 500 });

/** One box: how it is opened and filled in, how many things it takes, and an answer that says it was not saved. */
interface Place {
  name: string;
  draw: () => void | Promise<void>;
  fill: () => Promise<void>;
  takes: number;
  failed: () => unknown;
}
const PLACES: Place[] = [
  {
    name: "handover: who receives the units and the contacts",
    draw: async () => {
      const row = { userId: "x", name: "[Tên] X", listings: 3, contacts: 4, last: null };
      render(<HandoverDialog row={row} recipients={PEOPLE} labels={HANDOVER} onDone={vi.fn()} />);
      await P.press(button(/./));
    },
    fill: async () => {
      await choose("listings", "[Tên] A");
      await choose("contacts", "[Tên] B");
    },
    takes: 2,
    failed: down,
  },
  {
    name: "invite: email, name, roles",
    draw: async () => {
      render(<InviteDialog labels={MEMBERS} onInvited={vi.fn()} />);
      await P.press(button(MEMBERS.invite));
    },
    fill: async () => {
      await P.typeIn(field("email"), "a@example.test");
      await P.typeIn(field("name"), "[Tên] Mới");
      await P.press(screen.getByRole("checkbox", { name: MEMBERS.roles.ListAgent }));
    },
    takes: 6,
    failed: down,
  },
  {
    name: "a member's roles",
    draw: async () => {
      render(<RolesDialog member={MEMBER} labels={MEMBERS} onSaved={vi.fn()} />);
      await P.press(button(/./));
    },
    fill: () => P.press(screen.getByRole("checkbox", { name: MEMBERS.roles.TeamLead })),
    takes: 4,
    failed: down,
  },
  {
    name: "fees: name, rate, switch, menu and adding",
    draw: async () => {
      render(
        <SessionRoles roles={["CompanyAdmin"]}>
          <FeePart screenTitle="x" />
        </SessionRoles>,
      );
      await P.settle();
      await P.press(button(label("AddFeeItem")));
    },
    fill: async () => {
      await P.typeIn(P.slot("fee-name"), "Phí mới");
      await P.typeIn(P.slot("fee-rate"), "0,4");
    },
    // Two law items with a switch, two of the company with a rate, a switch and a menu, the new one's name, and adding.
    takes: 10,
    failed: down,
  },
  {
    name: "a label of the company",
    draw: async () => {
      render(<LabelDialog concepts={["Building"]} onDone={vi.fn()} />);
      await P.press(button(/./));
    },
    fill: async () => {
      await choose("concept", label("Building"));
      await P.typeIn(field("words"), "Khối");
    },
    takes: 2,
    failed: down,
  },
  {
    name: "a field of the company",
    draw: async () => {
      render(<FieldDialog onDone={vi.fn()} />);
      await P.press(button(/./));
    },
    fill: async () => {
      await P.typeIn(field("name"), "Hướng nhìn");
      await choose("kind", LAYER_COPY.kinds.single_select);
      await P.typeIn(field("options"), "Hồ");
    },
    takes: 3,
    failed: down,
  },
  {
    name: "a spelling of the company",
    draw: async () => {
      const values = [{ value: "Đông Nam", text: "Đông Nam" }];
      render(
        <AliasDialog
          fields={[{ field: "Unit.directionFaces", name: "Hướng", values }]}
          onDone={vi.fn()}
        />,
      );
      await P.press(button(/./));
    },
    fill: async () => {
      await choose("field", "Hướng");
      await P.typeIn(field("raw"), "ĐN");
      await choose("value", "Đông Nam");
    },
    takes: 3,
    failed: down,
  },
  {
    name: "the name of an import template",
    draw: () =>
      void render(
        <RenameDialog
          editing={{ id: "t1", name: "Mẫu cũ" }}
          open
          setOpen={vi.fn()}
          onDone={vi.fn()}
        />,
      ),
    fill: () => P.typeIn(field("words"), "Mẫu mới"),
    takes: 1,
    failed: down,
  },
  {
    name: "a company project linked to the catalog",
    draw: async () => {
      render(
        <SessionRoles roles={["ListAgent"]}>
          <PendingProjectsPart />
        </SessionRoles>,
      );
      await P.settle();
      await P.press(
        screen.getAllByRole("button", { name: new RegExp(`^${LINK_COPY.link.open}`) })[0],
      );
    },
    fill: () => project("[MAU] Sông Xanh"),
    takes: 1,
    failed: down,
  },
  {
    name: "ticked units given a project",
    draw: async () => {
      render(
        <SessionRoles roles={["ListAgent"]}>
          <Assign />
        </SessionRoles>,
      );
      await P.press(button("tick"));
      await P.press(button(LAYER_COPY.assign));
    },
    fill: () => project("[MAU] Sông Xanh"),
    takes: 1,
    failed: down,
  },
  {
    name: "a contact erased: the day it was asked",
    draw: () =>
      void render(
        <EraseDialog
          words={{ erase: label("EraseContactPersonalData"), requestedOn: "Ngày" } as never}
          row={CONTACT}
          door={{ erase: () => hold<ContactErased>() } as never}
          today="2026-12-26"
          onClose={vi.fn()}
          onErased={vi.fn()}
        />,
      ),
    fill: () => P.typeIn(box()!.querySelector("input"), "2026-12-20"),
    takes: 1,
    failed: () => ({ kind: "refused", why: "offline" }),
  },
  {
    name: "a status that closes: price and day",
    draw: statusBox("Closed"),
    fill: () => P.typeIn(box()!.querySelector("input"), "2,6 tỷ"),
    takes: 2,
    failed: () => "fault",
  },
  {
    name: "a status that withdraws: the reason",
    draw: statusBox("Withdrawn"),
    fill: () => P.press(screen.getAllByRole("radio")[0]),
    takes: 3,
    failed: () => "fault",
  },
  {
    name: "the name of a view",
    draw: () =>
      void render(
        <ViewNameDialog
          open
          onOpenChange={vi.fn()}
          title="x"
          description="x"
          taken={[]}
          send={() => hold<SaveOutcome>()}
          onDone={vi.fn()}
          copy={VIEW}
        />,
      ),
    fill: () => P.typeIn(field("name"), "Góc mới"),
    takes: 1,
    failed: () => ({ ok: false, error: "failed" }),
  },
];

describe("a box that is being saved takes nothing more", () => {
  for (const place of PLACES)
    it(place.name, async () => {
      await place.draw();
      await place.fill();
      const before = open();
      expect(before, "what the box takes").toHaveLength(place.takes);
      const said = words();
      await submit();
      expect(asked, "sent once").toHaveLength(1);
      expect(open(), "changed after it was sent: lost, or not what was saved").toEqual([]);
      for (const radio of screen.queryAllByRole("radio")) await P.press(radio);
      expect(words()).toEqual(said);
      await give(place.failed());
      expect(open(), "a save that failed gives the box back").toEqual(before);
      expect(words(), "with its words").toEqual(said);
      const chosen = screen.queryAllByRole("radio").map((r) => r.getAttribute("aria-checked"));
      if (chosen.length)
        expect(chosen, "the reason that was sent").toEqual(["true", "false", "false"]);
    });
});
