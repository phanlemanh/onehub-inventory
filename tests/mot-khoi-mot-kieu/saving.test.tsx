// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 in the short boxes of Settings, Inventory and Contacts: once a box is
// sent it takes nothing more, so nothing is typed that its answer throws away and nothing is chosen that was not sent.
// A save that fails gives the box back with its words. The owner asked for these on 2026-12-26 («Sửa luôn»).
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HandoverDialog, UndoHandoverDialog } from "@/app/(app)/settings/handover/handover-dialog";
import type { HandoverLabels, Recipient } from "@/app/(app)/settings/handover/handover-screen";
import {
  InviteDialog,
  LockDialog,
  RemoveDialog,
  RolesDialog,
} from "@/app/(app)/settings/members/member-dialogs";
import type { MembersLabels } from "@/app/(app)/settings/members/members-screen";
import type { GridRow } from "@/components/candidate/data-region";
import type { WriteOutcome } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import {
  CONFLICT_COPY,
  LAYER_COPY,
  LINK_COPY,
  optionsTaken,
} from "@/modules/company-config/ui/copy";
import { useAssignPick } from "@/modules/company-config/ui/assign-project";
import { FeePart } from "@/modules/company-config/ui/fee-part";
import {
  AliasDialog,
  FieldDialog,
  LabelDialog,
  RenameDialog,
} from "@/modules/company-config/ui/layer-dialogs";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { PendingProjectsPart } from "@/modules/company-config/ui/link-project";
import { EraseDialog } from "@/modules/contacts/ui/erase-dialog";
import type { ContactRow } from "@/modules/contacts";
import type { ContactErased } from "@/modules/contacts/ui/contacts-door";
import { SessionRoles } from "@/modules/identity/ui";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { StatusNeedsDialog } from "@/modules/listings/ui/listing-cell-edit";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import {
  ChangeKeeperDialog,
  openChangeKeeper,
  type ChangeOutcome,
} from "@/modules/listings/ui/record-parts/keeper-change";
import { MoveToOtherUnitDialog, openMove } from "@/modules/listings/ui/record-parts/draft-move";
import { SavedViewMenu } from "@/modules/listings/ui/saved-view-menu";
import { savedViewCopy } from "@/modules/listings/ui/saved-view-copy";
import type { SaveOutcome } from "@/modules/listings/ui/saved-view-api";
import { ViewNameDialog } from "@/modules/listings/ui/view-name-dialog";

import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
  usePathname: () => "/settings",
  useSearchParams: () => new URLSearchParams(),
}));
const told = vi.hoisted(() => [] as string[]);
/** What the roles dialog says in the screen banner: kept apart, so no other dialog may move its words there unseen. */
const bannered = vi.hoisted(() => [] as string[]);
vi.mock("@/components/templates/notify", () => ({
  notify: (_: string, { message, detail = "" }: { message: string; detail?: string }) =>
    bannered.push(`${message}. ${detail}`),
  notifyResult: ({ message }: { message: string }) => told.push(message),
  dismissStaying: () => {},
}));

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

const LAYER: CompanyLayer = {
  labels: [{ id: "l1", concept: "Building", label: "Khối cũ" }],
  fields: [
    { code: "huong", name: "Hướng cũ", kind: "single_select", options: ["Hồ"], position: 1 },
  ],
  aliases: [],
  pendingUnits: [],
  templates: [
    { id: "t1", name: "Mẫu cũ", signature: ["a"] },
    { id: "t2", name: "Mẫu hai", signature: ["b"] },
  ] as never,
  pendingProjects: [],
};

const UNIT = {
  kind: "unit",
  unitKey: "k-1260",
  upi: "u-1260",
  unitNumber: "1260",
  buildingName: "S1.05",
  subdivisionName: "[MAU] Sông Xanh",
  propertySubType: "Condominium",
};

beforeEach(() => {
  P.pageBrowser();
  asked = [];
  gives = [];
  told.length = 0;
  bannered.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") !== "GET") return hold<Response>(url, String(init?.body ?? ""));
      if (url.includes("/catalog/projects"))
        return Response.json(
          searchProjectNames(new URL(url, "http://x").searchParams.get("name") ?? "", PROJECTS),
        );
      if (url.includes("/catalog/units")) {
        const code = new URL(url, "http://x").searchParams.get("code");
        const units = code === "S1.05-1260" ? [UNIT] : [];
        return Response.json({
          code,
          projects: [],
          buildings: [],
          units,
          near: [],
          more: false,
          keepers: {},
        });
      }
      if (url.includes("fee-schedule")) return Response.json(FEES);
      if (url.includes("/members")) return Response.json([]);
      return Response.json({ ...LAYER, pendingProjects: PENDING });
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
const field = (end: string) => box()?.querySelector<HTMLInputElement>(`[id$="-${end}"]`) ?? null;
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
const CELL = cellEditLabels((c) => LABELS[c].pref);
const VIEW_LABELS = {
  view: label("SavedView"),
  add: label("AddSavedView"),
  save: label("SaveView"),
  saveChanges: label("SaveViewChanges"),
  saveAsNew: label("SaveAsNewView"),
  rename: label("RenameView"),
  remove: label("RemoveView"),
  unit: label("Unit"),
  inventory: label("Inventory"),
};
const VIEW = savedViewCopy(VIEW_LABELS);
const CONTACT = {
  id: "c1",
  version: 1,
  fullName: "[Tên] C",
  phoneTail: "001",
  phoneCount: 1,
} as ContactRow;

function Assign() {
  const pick = useAssignPick({
    on: true,
    rowIds: ["p1", "p2"],
    unitWord: "căn",
    done: (m) => told.push(m),
  })!;
  return (
    <>
      <button onClick={() => pick.toggle("p1")}>tick</button>
      <button onClick={() => pick.toggle("p2")}>tick two</button>
      <output>{["p1", "p2"].filter(pick.ticked).join()}</output>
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

const cancel = async () => {
  await P.press(within(box()!).getByRole("button", { name: FRAME_COPY.confirm.cancel }));
  await waitFor(() => expect(box(), "the box left").toBeNull());
};
const ok = (body: unknown = { id: "x" }) => Response.json(body);
/** Opens an item of the «…» of the row or view named. */
async function more(name: string, item: string) {
  const at = screen.getAllByRole("button", { name: new RegExp(name) });
  await P.press(
    at.find((b) => b.getAttribute("aria-haspopup") === "menu"),
    `«…» of ${name}`,
  );
  await P.press(await screen.findByRole("menuitem", { name: item }));
}
const layerScreen = (part: "labels" | "fields" | "templates") => () => {
  render(
    <SessionRoles roles={["CompanyAdmin"]}>
      <CompanyLayerScreen part={part} concepts={["Building"]} />
    </SessionRoles>,
  );
  return P.settle();
};

/** A box that can be left while it saves and opened again: what is typed the second time, and what each answer says. */
interface Again {
  name: string;
  draw: () => void | Promise<void>;
  open: () => Promise<void>;
  field: string;
  first: () => Promise<void>;
  second: string;
  ok?: () => unknown;
  /** What the person hears once it was saved, and once it was not. */
  done?: RegExp;
  failed: RegExp;
}
const AGAIN: Again[] = [
  {
    name: "invite",
    draw: () => void render(<InviteDialog labels={MEMBERS} onInvited={(n) => told.push(n)} />),
    open: () => P.press(button(MEMBERS.invite)),
    field: "name",
    first: async () => {
      await P.typeIn(field("email"), "a@example.test");
      await P.typeIn(field("name"), "[Tên] Một");
      await P.press(screen.getByRole("checkbox", { name: MEMBERS.roles.ListAgent }));
    },
    second: "[Tên] Hai",
    done: /Một/,
    failed: /Một.*Thử lại sau/,
  },
  {
    name: "a label added",
    draw: layerScreen("labels"),
    open: () => P.press(button(label("AddCompanyLabel"))),
    field: "words",
    first: async () => {
      await choose("concept", label("Building"));
      await P.typeIn(field("words"), "Khối một");
    },
    second: "Khối hai",
    done: /Khối một/,
    failed: /Khối một.*Thử lại sau/,
  },
  {
    name: "a label edited, then another box opened",
    draw: layerScreen("labels"),
    open: () =>
      asked.length
        ? P.press(button(label("AddCompanyLabel")))
        : more(label("Building"), label("Edit")),
    field: "words",
    first: () => P.typeIn(field("words"), "Khối một"),
    second: "Khối hai",
    done: /Khối một/,
    failed: /Khối một.*Thử lại sau/,
  },
  {
    name: "a template renamed, then another one",
    draw: layerScreen("templates"),
    open: () => more(asked.length ? "Mẫu hai" : "Mẫu cũ", label("RenameTemplate")),
    field: "words",
    first: () => P.typeIn(field("words"), "Mẫu một"),
    second: "Mẫu hai mới",
    done: /Mẫu một/,
    failed: /Mẫu một.*Thử lại sau/,
  },
  {
    name: "a view saved",
    draw: () => void render(<NewView />),
    open: () => P.press(button("mở")),
    field: "name",
    first: () => P.typeIn(field("name"), "Góc một"),
    second: "Góc hai",
    ok: () => ({ ok: true }),
    failed: /Góc một.*Thử lại sau/,
  },
  {
    name: "a company project linked, then another one",
    draw: () => {
      render(
        <SessionRoles roles={["ListAgent"]}>
          <PendingProjectsPart />
        </SessionRoles>,
      );
      return P.settle();
    },
    open: () => {
      const rows = screen.getAllByRole("button", { name: new RegExp(`^${LINK_COPY.link.open}`) });
      return P.press(rows[asked.length ? 1 : 0]);
    },
    field: "project",
    first: () => project("[MAU] Sông Xanh"),
    second: "[MAU] Đồi",
    ok: () => ok({ moved: 5, heldBack: 0 }),
    done: /Sông Xanh/,
    failed: /Khu Hoa Nắng.*Thử lại sau/,
  },
  {
    name: "units given a project",
    draw: () =>
      void render(
        <SessionRoles roles={["ListAgent"]}>
          <Assign />
        </SessionRoles>,
      ),
    open: async () => {
      if (!asked.length) await P.press(button("tick"));
      await P.press(button(LAYER_COPY.assign));
    },
    field: "project",
    first: () => project("[MAU] Sông Xanh"),
    second: "[MAU] Đồi",
    ok: () => ok({ matched: 1, waiting: 0 }),
    done: /1/,
    failed: /Chưa gán được/,
  },
  {
    name: "a listing moved to another unit",
    draw: () =>
      void render(
        <DetailsEditProvider
          api={
            {
              write: () => hold<WriteOutcome>("move"),
              refusal: () => null,
              changed: vi.fn(),
            } as unknown as DetailsEditApi
          }
        >
          <MoveToOtherUnitDialog />
        </DetailsEditProvider>,
      ),
    open: async () => {
      await act(async () => openMove({ listingId: "L-1", unitNumber: "S1.01-0101" }));
      await P.settle();
    },
    field: "unit-code",
    first: async () => {
      await P.typeIn(document.getElementById("move-unit-code"), "S1.05-1260");
      // The only unit of that code is chosen by itself.
      await waitFor(
        () => expect(document.querySelector('[data-slot="draft-place-text"]')).toBeTruthy(),
        { timeout: 3000 },
      );
    },
    second: "S1.05-13",
    ok: () => "saved",
    done: /căn 1260/,
    failed: /căn 1260/,
  },
];
function NewView() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>mở</button>
      <ViewNameDialog
        open={open}
        onOpenChange={setOpen}
        title="x"
        description="x"
        taken={[]}
        send={() => hold<SaveOutcome>()}
        onDone={vi.fn()}
        copy={VIEW}
      />
    </>
  );
}

describe("left while it saves and opened again: the answer touches only the box that sent it", () => {
  for (const at of AGAIN)
    for (const how of ["saved", "failed"] as const)
      it(`${at.name}: ${how}`, async () => {
        await at.draw();
        await at.open();
        await at.first();
        await submit();
        expect(asked).toHaveLength(1);
        await cancel();
        await at.open();
        const typed = () =>
          (field(at.field) ?? document.getElementById("move-unit-code")) as HTMLInputElement | null;
        expect(typed()!.readOnly || typed()!.disabled, "a new box waits for the old answer").toBe(
          false,
        );
        await P.typeIn(typed(), at.second);
        const unread = at.name.includes("listing") ? "fault" : down();
        await give(
          how === "saved"
            ? (at.ok ?? ok)()
            : at.name === "a view saved"
              ? { ok: false, error: "failed" }
              : unread,
        );
        expect(typed()?.value, "typed in the box open now").toBe(at.second);
        expect(document.querySelector('[role="alert"]'), "the failure of another box").toBeNull();
        const want = how === "saved" ? at.done : at.failed;
        if (want) expect(told.join("\n")).toMatch(want);
        for (const line of told)
          expect(line).not.toMatch(/phần bạn đã gõ vẫn còn|«Thử lại»|Đóng hộp/);
      });
});

describe("a box that renames, opened again while its save is on the way", () => {
  /** Every one starts from what was sent; its second save waits for the first and sends nothing old. */
  const NAMES: {
    name: string;
    draw: () => void | Promise<void>;
    open: () => Promise<void>;
    field: string;
    ok: () => unknown;
  }[] = [
    {
      name: "a view",
      draw: () =>
        void render(
          <SessionRoles roles={["ListAgent"]}>
            <SavedViewMenu id="v1" name="Tên cũ" taken={[]} labels={VIEW_LABELS} />
          </SessionRoles>,
        ),
      open: () => more("Tên cũ", label("RenameView")),
      field: "name",
      ok: () => ok({ view: { id: "v1", name: "Tên mới" } }),
    },
    {
      name: "a template",
      draw: layerScreen("templates"),
      open: () => more("Mẫu cũ", label("RenameTemplate")),
      field: "words",
      ok,
    },
    {
      name: "a label",
      draw: layerScreen("labels"),
      open: () => more(label("Building"), label("Edit")),
      field: "words",
      ok,
    },
    {
      name: "a field",
      draw: layerScreen("fields"),
      open: () => more("Hướng cũ", label("Edit")),
      field: "name",
      ok,
    },
  ];
  for (const at of NAMES) {
    const start = async () => {
      await at.draw();
      await at.open();
      const old = field(at.field)!.value;
      await P.typeIn(field(at.field), "Tên mới");
      await submit();
      await cancel();
      await at.open();
      return old;
    };
    it(`${at.name}: starts from what was sent, and the second save goes after the first`, async () => {
      await start();
      expect(field(at.field)!.value, "the old name stood over the one just sent").toBe("Tên mới");
      await P.typeIn(field(at.field), "Tên mới hơn");
      await submit();
      expect(asked, "two saves of one name at once").toHaveLength(1);
      await give(at.ok());
      expect(asked).toHaveLength(2);
      expect(JSON.parse(asked[1]!.body)).toMatchObject(
        at.name === "a label" ? { label: "Tên mới hơn" } : { name: "Tên mới hơn" },
      );
      await give(at.ok());
      await waitFor(() => expect(box()).toBeNull());
    });
    it(`${at.name}: not saved, the box that nobody typed in goes back to the name that is kept`, async () => {
      const old = await start();
      await give(down());
      expect(field(at.field)?.value).toBe(old);
    });
  }
});

describe("the options of a field, changed again while their save is on the way", () => {
  const lines = (...of: string[]) => of.join("\n");
  const bodyOf = (n: number) => JSON.parse(asked[n]!.body) as unknown;
  /** «Hồ, Phố» is sent over «Hồ», the dialog left and opened again. */
  const start = async () => {
    await layerScreen("fields")();
    await more("Hướng cũ", label("Edit"));
    await P.typeIn(field("options"), lines("Hồ", "Phố"));
    await submit();
    expect(bodyOf(0)).toEqual({ options: ["Hồ", "Phố"], seenOptions: ["Hồ"] });
    await cancel();
    await more("Hướng cũ", label("Edit"));
    expect(field("options")!.value).toBe(lines("Hồ", "Phố"));
  };
  it("the first saved: the second was made from it, and is no one else's change", async () => {
    await start();
    await P.typeIn(field("options"), lines("Hồ", "Phố", "Biển"));
    await submit();
    await give(ok());
    expect(bodyOf(1)).toEqual({ options: ["Hồ", "Phố", "Biển"], seenOptions: ["Hồ", "Phố"] });
  });
  it("the first not saved: the second goes over the options that are kept", async () => {
    await start();
    await P.typeIn(field("options"), lines("Hồ", "Phố", "Biển"));
    await submit();
    await give(down());
    expect(bodyOf(1)).toEqual({ options: ["Hồ", "Phố", "Biển"], seenOptions: ["Hồ"] });
  });
  it("only the name typed, the first not saved: the options on the screen go with it", async () => {
    await start();
    await P.typeIn(field("name"), "Tên mới");
    await submit();
    await give(down());
    expect(bodyOf(1)).toEqual({
      name: "Tên mới",
      options: ["Hồ", "Phố"],
      seenOptions: ["Hồ"],
    });
  });
  it("only the name typed, the first saved: the options are not sent again", async () => {
    await start();
    await P.typeIn(field("name"), "Tên mới");
    await submit();
    await give(ok());
    expect(bodyOf(1)).toEqual({ name: "Tên mới" });
  });
  it("left, then refused as someone else's change: told so, and the fields are read again", async () => {
    await layerScreen("fields")();
    await more("Hướng cũ", label("Edit"));
    await P.typeIn(field("options"), lines("Hồ", "Phố"));
    await submit();
    await cancel();
    const reads = () => vi.mocked(fetch).mock.calls.filter(([, init]) => !init?.body).length;
    const before = reads();
    told.length = 0;
    await give(
      Response.json(
        { error: "options-changed", field: { name: "Hướng cũ", options: ["Biển"] } },
        { status: 409 },
      ),
    );
    expect(told).toEqual([optionsTaken("Hướng cũ")]);
    expect(reads(), "the screen still shows the options that are gone").toBeGreaterThan(before);
  });
});

describe("a name saved once, changed back by someone else, then sent again", () => {
  /** «Mới» saved and read, then «Hướng cũ» put back by a colleague and read. */
  const start = async () => {
    const names = ["Hướng cũ", "Mới", "Hướng cũ"];
    const before = fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init?: RequestInit) =>
        (init?.method ?? "GET") === "GET" && url.endsWith("company-layer")
          ? Promise.resolve(
              Response.json({
                ...LAYER,
                fields: [
                  { ...LAYER.fields[0]!, name: names.length > 1 ? names.shift() : names[0] },
                ],
              }),
            )
          : before(url, init),
      ),
    );
    await layerScreen("fields")();
    await more("Hướng cũ", label("Edit"));
    await P.typeIn(field("name"), "Mới");
    await submit();
    await give(ok());
    // Another row of the layer saved: the list is read again, with what the colleague did.
    await more("Mới", label("Edit"));
    await P.typeIn(field("options"), "Hồ\nPhố");
    await submit();
    await give(ok());
    asked.length = 0;
  };
  const sendName = async () => {
    await more("Hướng cũ", label("Edit"));
    await P.typeIn(field("name"), "Mới");
    await submit();
    expect(JSON.parse(asked[0]!.body)).toEqual({ name: "Mới" });
    await cancel();
    await more("Hướng cũ", label("Edit"));
    expect(field("name")!.value).toBe("Mới");
  };
  for (const typed of [false, true])
    it(`that send failed, the name ${typed ? "typed again" : "left as it shows"}: it is sent, not called saved`, async () => {
      await start();
      await sendName();
      if (typed) {
        await P.typeIn(field("name"), "Mới n");
        await P.typeIn(field("name"), "Mới");
      }
      await P.typeIn(field("options"), "Hồ\nPhố\nBiển");
      await submit();
      await give(down());
      expect(JSON.parse(asked[1]!.body), "told saved, and never sent").toMatchObject({
        name: "Mới",
      });
    });
  it("that send saved: the name is not sent again", async () => {
    await start();
    await sendName();
    await P.typeIn(field("options"), "Hồ\nPhố\nBiển");
    await submit();
    await give(ok());
    expect(JSON.parse(asked[1]!.body)).not.toHaveProperty("name");
  });
});

describe("the note of a refused save, answered while the next save is on its way", () => {
  const lines = (...of: string[]) => of.join("\n");
  const THEIRS = { name: "Hướng cũ", options: ["Hồ", "Biển"] };
  const taken = () => Response.json({ error: "options-changed", field: THEIRS }, { status: 409 });
  /** Presses one of the two as a person does who has read the note: a moment after it opened. */
  const choose = async (name: string) => {
    const clock = vi.spyOn(performance, "now").mockReturnValue(performance.now() + 5000);
    await P.press(button(name));
    clock.mockRestore();
  };
  /** Mine refused once, then sent again with the note still open; the answer is still to come. */
  const again = async () => {
    await layerScreen("fields")();
    await more("Hướng cũ", label("Edit"));
    await P.typeIn(field("options"), lines("Hồ", "Phố"));
    await submit();
    await give(taken());
    await submit();
    expect(asked).toHaveLength(2);
  };
  it("«Dùng bản mới»: the words refused do not come back over theirs", async () => {
    await again();
    await choose(CONFLICT_COPY.useTheirs);
    await give(taken());
    expect(field("options")!.value, "the late answer put the old words back").toBe(
      lines(...THEIRS.options),
    );
    await submit();
    expect(JSON.parse(asked[2]!.body), "their option was taken out unasked").not.toHaveProperty(
      "options",
    );
  });
  it("«Giữ bản của tôi»: mine stays, and goes over theirs", async () => {
    await again();
    await choose(CONFLICT_COPY.keepMine);
    await give(taken());
    expect(field("options")!.value).toBe(lines("Hồ", "Phố"));
    await submit();
    expect(JSON.parse(asked[2]!.body)).toEqual({
      options: ["Hồ", "Phố"],
      seenOptions: THEIRS.options,
    });
  });
});

describe("a handover left while it is sent", () => {
  const start = async () => {
    const box = PLACES.find((p) => p.name.startsWith("handover"))!;
    await box.draw();
    await box.fill();
    await submit();
    await cancel();
  };
  it("not done: said by the member's name, and the box opened next is free and clean", async () => {
    await start();
    await give(down());
    expect(told.join("\n")).toMatch(/\[Tên\].*Thử lại sau/);
    await P.press(button(/./));
    expect(open()).not.toHaveLength(0);
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });
  it("opened again before the answer: nothing can be chosen that the answer would drop", async () => {
    await start();
    await P.press(button(/./));
    expect(open(), "taken while the same rows are being handed over").toEqual([]);
    await give(down());
    expect(open()).not.toHaveLength(0);
  });
});

describe("ticked units left while they are given a project", () => {
  it("the ticks put on meanwhile stay, those that were sent go", async () => {
    render(
      <SessionRoles roles={["ListAgent"]}>
        <Assign />
      </SessionRoles>,
    );
    const ticked = () => document.querySelector("output")!.textContent;
    await P.press(button("tick"));
    await P.press(button(LAYER_COPY.assign));
    await project("[MAU] Sông Xanh");
    await submit();
    await cancel();
    await P.press(button("tick two"));
    expect(ticked()).toBe("p1,p2");
    await give(ok({ matched: 1, waiting: 0 }));
    expect(ticked()).toBe("p2");
  });
});

describe("a handover taken back, left while it is sent", () => {
  const start = async () => {
    const row = {
      userId: "x",
      name: "[Tên] X",
      listings: 3,
      contacts: 4,
      last: { id: "h1", undone: false },
    };
    render(<UndoHandoverDialog row={row as never} labels={HANDOVER} onUndone={vi.fn()} />);
    await P.press(button(/./));
    await submit();
    expect(asked).toHaveLength(1);
  };
  it("not done: said by the member's name, and the box opened next is clean", async () => {
    await start();
    await cancel();
    told.length = 0;
    await give(down());
    expect(told.join("\n")).toMatch(/\[Tên\] X.*Thử lại sau/);
    await P.press(button(/./));
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });
  it("not done in the open box: said there, and nowhere else", async () => {
    await start();
    told.length = 0;
    await give(down());
    expect(told).toEqual([]);
    expect(document.querySelector('[role="alert"]')).not.toBeNull();
  });
});

describe("a member's dialog left while it is sent", () => {
  const X = {
    userId: "x",
    name: "[Tên] X",
    email: "x@example.test",
    roles: ["ListAgent"],
  } as never;
  const words = new Proxy({}, { get: (_, key) => String(key) }) as never;
  const Held = ({ of: Dialog }: { of: typeof RemoveDialog }) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>mở</button>
        <Dialog
          member={X}
          labels={MEMBERS}
          remove={words}
          onRemoved={vi.fn()}
          open={open}
          onOpenChange={setOpen}
        />
      </>
    );
  };
  const DIALOGS = {
    roles: () => <RolesDialog member={X} labels={MEMBERS} onRoles={vi.fn()} onSaved={vi.fn()} />,
    lock: () => <LockDialog member={X} labels={MEMBERS} lock={words} onLocked={vi.fn()} />,
    remove: () => <Held of={RemoveDialog} />,
  };
  const start = async (draw: () => React.ReactElement) => {
    render(draw());
    await P.press(button(/./));
    await submit();
    expect(asked).toHaveLength(1);
    told.length = 0;
  };
  for (const [name, draw] of Object.entries(DIALOGS)) {
    it(`${name}, not done: said by the member's name, and the box opened next is clean`, async () => {
      await start(draw);
      await cancel();
      await give(down());
      expect((name === "roles" ? bannered : told).join("\n")).toMatch(/\[Tên\] X.*Thử lại sau/);
      await P.press(button(/./));
      expect(document.querySelector('[role="alert"]')).toBeNull();
    });
    it(`${name}, not done in the open box: said there, and nowhere else`, async () => {
      await start(draw);
      await give(down());
      expect([...told, ...bannered]).toEqual([]);
      expect(document.querySelector('[role="alert"]')).not.toBeNull();
    });
  }
  it("roles, done: the box opened since stays, holds what was saved, and takes a choice from then on", async () => {
    render(DIALOGS.roles());
    await P.press(button(/./));
    const role = (name: string) => screen.getByRole("checkbox", { name });
    const [lead, buyer] = [MEMBERS.roles.TeamLead, MEMBERS.roles.BuyerAgent];
    await P.press(role(lead));
    await submit();
    await cancel();
    await P.press(button(/./));
    // Held still while the first save is on its way (row of the roles): no choice is taken, so none is lost.
    await P.press(role(buyer));
    expect(role(buyer).getAttribute("aria-checked")).toBe("false");
    await give(ok());
    expect(box(), "the answer closed the box opened since").not.toBeNull();
    expect(role(lead).getAttribute("aria-checked")).toBe("true");
    await P.press(role(buyer));
    expect(role(buyer).getAttribute("aria-checked")).toBe("true");
    await submit();
    expect(JSON.parse(asked[1]!.body), "the next save reads the first as another person's").toEqual(
      {
        seen: ["ListAgent", "TeamLead"],
        roles: ["ListAgent", "BuyerAgent", "TeamLead"],
      },
    );
  });
});

describe("the keeper of a unit changed, the box left while it is", () => {
  const start = async () => {
    render(
      <SessionRoles roles={["TeamLead"]}>
        <ChangeKeeperDialog
          read={async () => ({
            keeper: { userId: "a0", name: "[Tên] Đang giữ" },
            agents: PEOPLE.map(({ userId, name }) => ({ userId, name })),
          })}
          change={() => hold<ChangeOutcome>()}
        />
      </SessionRoles>,
    );
    const open = async (n: number) => {
      await act(async () => openChangeKeeper({ listingId: `l${n}`, unitNumber: `110${n}` }));
      await P.settle();
      await choose("agent", PEOPLE[n - 1]!.name);
    };
    await open(1);
    await submit();
    expect(asked).toHaveLength(1);
    told.length = 0;
    return open;
  };
  it("not done: said by the unit", async () => {
    await start();
    await cancel();
    await give({ kind: "failed" });
    expect(told.join("\n")).toContain("1101");
  });
  it("done: the box of another unit, opened since, stays with the person chosen in it", async () => {
    const open = await start();
    await cancel();
    await open(2);
    await give({ kind: "ok" });
    expect(box()?.textContent, "the answer closed the box opened since").toContain(PEOPLE[1]!.name);
  });
});
