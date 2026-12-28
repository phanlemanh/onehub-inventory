// Row hop-hoi-mot-cach-tra-loi: every way into a box that hands its words back when the save it was left on failed. The
// sweeps read this one table, so a box added here is swept by all of them. Each box is drawn by its own screen, over a
// stand-in for the server that holds every write until the case answers it; the notices are the real ones.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { expect, vi } from "vitest";

import { HandoverScreen } from "@/app/(app)/settings/handover/handover-screen";
import { MembersScreen, type MembersLabels } from "@/app/(app)/settings/members/members-screen";
import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { dropWaysBack } from "@/components/candidate/way-back";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { NoticeRegions } from "@/components/templates/notice-regions";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import { LAYER_COPY, LINK_COPY, type GridPart } from "@/modules/company-config/ui/copy";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { PendingProjectsPart } from "@/modules/company-config/ui/link-project";
import { buildSampleContacts, sampleContactRows } from "@/modules/contacts";
import {
  sampleContactsDoor,
  type ContactsDoor,
  type ContactErased,
  type ContactWrite,
} from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { ScreenBanner } from "@/components/templates/screen-banner";
import { SessionRoles } from "@/modules/identity/ui";
import type { SavedView } from "@/modules/listings/saved-view";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import { KEEPER_COPY } from "@/modules/listings/ui/record-parts/keeper-copy";
import { PlaceChangeProvider } from "@/components/templates/app-shell/place-change";
import Page from "@/app/(app)/inventory/page";

import * as P from "../support/inventory-page";
import { asAtFirst, inventory } from "./inventory-server";

// The inventory page reads the words its proxy held back (row BL-1); no request is there in a test.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

// ---- The server --------------------------------------------------------------------------------------------------

/** What an answer to a write is: a status with a body, or the line cut. */
export type Answer = { status: number; body?: unknown } | "cut";
export const DOWN: Answer = { status: 500, body: {} };
const PROJECTS: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "vnre-1", name: "[MAU] Sông Xanh" },
  { source: "catalog", subdivisionKey: "vnre-2", name: "[MAU] Đồi Gió" },
];
const layerAtFirst = (): CompanyLayer => ({
  labels: [{ id: "l1", concept: "Building", label: "Khối cũ" }],
  fields: [
    { code: "huong", name: "Hướng cũ", kind: "single_select", options: ["Hồ"], position: 1 },
  ],
  aliases: [{ id: "a1", field: "huong", raw: "H", value: "Hồ" }],
  pendingUnits: ["p1", "p2"].map((id) => ({
    id,
    rawCode: `A-${id}`,
    unitKey: null,
    matchedAt: null,
    subdivisionKey: null,
    pendingSubdivisionId: null,
    subdivisionName: null,
  })),
  templates: [{ id: "t1", name: "Mẫu cũ", signature: ["a"], columns: [] }],
  pendingProjects: [{ id: "own-1", name: "[MAU] Khu Mới", units: 5, sameNameInCatalog: false }],
});
const PEOPLE = [
  { userId: "b1", name: "[Tên] A", listAgent: true },
  { userId: "b2", name: "[Tên] B", listAgent: true },
];
const LOCKED = { userId: "x", name: "[Tên] X", listings: 3, contacts: 4, last: null };
const MEMBERS = [
  {
    userId: "m1",
    name: "[Tên] M",
    email: "m@example.test",
    roles: ["ListAgent"] as Role[],
    invitedByName: null,
    invitedAt: null,
    locked: false,
  },
  {
    userId: "m2",
    name: "[Tên] N",
    email: "n@example.test",
    roles: ["ListAgent"] as Role[],
    invitedByName: null,
    invitedAt: null,
    locked: false,
  },
];

const OLD_VIEW: SavedView = {
  id: "v1",
  screen: "inventory",
  name: "Góc cũ",
  view: { filters: {}, sort: [], grouped: false, hidden: [] },
};
/** A unit of the catalog with no listing: where a listing can be moved to. */
const FREE = {
  kind: "unit",
  unitKey: "k-1260",
  upi: "upi-1260",
  unitNumber: "S1.05-1260",
  buildingName: "S1.05",
  subdivisionName: "[MAU] Khu A",
  propertySubType: "Condominium",
} satisfies FoundUnit;

export const server = {
  /** The writes sent, in order: where to, and what. */
  sent: [] as { at: string; body: string }[],
  layer: layerAtFirst(),
  handovers: [LOCKED],
  members: MEMBERS,
  /** The two contacts of the merge, while the server still has them. */
  contacts: true,
  /** What a read of any list answers; anything but 200 fails it. */
  reads: 200,
};
let waiting: ((answer: unknown) => void)[] = [];
const hold = <T,>(at: string, body: string) => {
  server.sent.push({ at, body });
  return new Promise<T>((ok, cut) =>
    waiting.push((answer) =>
      answer === "cut" ? cut(new TypeError("Failed to fetch")) : ok(answer as T),
    ),
  );
};
/** Answers the oldest write that waits. */
export async function give(answer: unknown) {
  const next = waiting.shift();
  expect(next, "a save is on its way").toBeTruthy();
  const { status, body } = (typeof answer === "object" ? answer : {}) as {
    status?: number;
    body?: unknown;
  };
  await act(async () =>
    next!(status === undefined ? answer : Response.json(body ?? {}, { status })),
  );
  await P.settle();
  await P.frame();
  await P.settle();
}

export function begin() {
  P.pageBrowser();
  Object.assign(server, {
    sent: [],
    layer: layerAtFirst(),
    handovers: [LOCKED],
    members: MEMBERS,
    contacts: true,
    reads: 200,
  });
  Object.assign(inventory, asAtFirst());
  waiting = [];
  P.doors.units = [FREE];
  window.history.replaceState(null, "", "/settings");
  const page = fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init?: RequestInit) => {
      const at = new URL(input, "http://x");
      if ((init?.method ?? "GET") !== "GET")
        return hold<Response>(`${init!.method} ${at.pathname}`, String(init?.body ?? ""));
      if (server.reads !== 200) return Response.json({}, { status: server.reads });
      if (at.pathname.endsWith("/catalog/projects"))
        return Response.json(searchProjectNames(at.searchParams.get("name") ?? "", PROJECTS));
      if (at.pathname.endsWith("/handovers"))
        return Response.json({ rows: server.handovers, recipients: PEOPLE });
      if (at.pathname.endsWith("/members")) return Response.json({ members: server.members });
      if (at.pathname.endsWith("/saved-views")) return Response.json({ views: inventory.views });
      if (at.pathname.endsWith("/imports/list-agents"))
        return Response.json(PEOPLE.map(({ userId, name }) => ({ userId, name })));
      if (/\/listings\/[^/]+\/(list-agent|events)$/.test(at.pathname))
        return inventory.listing
          ? Response.json({ keeper: inventory.keeper, events: [] })
          : Response.json({ error: "not-found" }, { status: 404 });
      if (/\/(listings|catalog)\//.test(at.pathname)) return page(input, init);
      return Response.json(server.layer);
    }),
  );
}
export async function end() {
  act(() => {
    dropWaysBack();
    toast.dismiss();
  });
  cleanup();
  vi.unstubAllGlobals();
}

// ---- What is on the page -------------------------------------------------------------------------------------------

/** The box open now: neither the record behind it nor the question asked over it. */
export const box = () =>
  document.querySelector<HTMLElement>(
    '[role="dialog"]:not([data-closed], [aria-modal="false"], [data-slot="views-list"])',
  );
export const asking = () => P.questions().length > 0;
/** What the box holds: every field by its value, every tick, and the row chosen of a list. */
export const holds = () => {
  const of = box();
  if (!of) return null;
  const fields = [
    ...of.querySelectorAll<HTMLElement>(
      'input:not([type="checkbox"], [cmdk-input], [aria-hidden="true"]), textarea, [role="combobox"]:not(input)',
    ),
  ].map((el) => (el as HTMLInputElement).value || el.textContent.replace("▼", ""));
  const ticks = [...of.querySelectorAll('[role="checkbox"]')].map((el) =>
    el.getAttribute("aria-checked"),
  );
  const chosen = [...of.querySelectorAll('[cmdk-item][data-checked="true"]')].map(
    (el) => el.textContent,
  );
  return [...fields, ...ticks, ...chosen];
};
/** The sentences of the box that say why it was not saved. */
export const why = () =>
  [...(box()?.querySelectorAll('[role="alert"]') ?? [])].map((el) => el.textContent).join(" ");
/** What was said of the save: in a notice, or in the banner above the screen, whose «no network» is not about a save. */
export const notices = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[data-sonner-toast]:not([data-removed="true"]), [data-slot="screen-banner"]',
    ),
  ]
    .map((el) => el.textContent)
    .filter((said) => !said.startsWith(`${FRAME_COPY.offline.title}.`));
export const wayBack = () => screen.queryAllByRole("button", { name: FRAME_COPY.reopen });
export async function reopen() {
  const pressed = wayBack().at(-1);
  await P.press(pressed, "«Mở lại»");
  await waitFor(() => expect(box(), "the box opened again").not.toBeNull());
  await waitFor(() =>
    expect(pressed!.isConnected, "the notice pressed is still there").toBe(false),
  );
  await P.frame();
}
export const submit = () =>
  P.press(box()?.querySelector('[type="submit"]'), "the button that saves");
const gone = () => waitFor(() => expect(box(), "the box left").toBeNull());
/** The four ways out of a box. */
export const WAYS = {
  Thôi: () =>
    P.press(within(box()!).getByRole("button", { name: FRAME_COPY.confirm.cancel }), "«Thôi»"),
  Esc: async () => {
    await act(
      async () => void fireEvent.keyDown(document.activeElement ?? box()!, { key: "Escape" }),
    );
    await P.settle();
  },
  "×": () => P.press(box()!.querySelector('[data-slot="dialog-close"]'), "×"),
  "bấm ngoài": async () => {
    const outside = document.querySelector('[data-slot="dialog-overlay"]')!;
    await act(async () => {
      fireEvent.pointerDown(outside);
      fireEvent.mouseDown(outside);
      fireEvent.click(outside);
    });
    await P.settle();
  },
};
export async function leave(way: keyof typeof WAYS = "Thôi") {
  await WAYS[way]();
  await gone();
  // The list of views the box was opened from closes like any list.
  if (!P.slot("views-list")) return;
  await P.press(P.slot("views-button"), "the list of views, to close it");
  await waitFor(() => expect(P.slot("views-list")).toBeNull());
}

// ---- Fields ----------------------------------------------------------------------------------------------------------

const field = (name: string) => box()?.querySelector<HTMLElement>(`[id$="-${name}"]`) ?? null;
const type = (name: string, text: string) => P.typeIn(field(name), text);
/** Chooses in a select of the box, as a person does. */
async function choose(name: string, option: string) {
  await P.press(field(name), `the select ${name}`);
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
  await type("project", name);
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
/** An item of the «…» of the row named. */
async function more(row: string, item: string) {
  const at = screen.getAllByRole("button", { name: (n) => n.includes(row) });
  await P.press(
    at.find((b) => b.getAttribute("aria-haspopup") === "menu"),
    `«…» of ${row}`,
  );
  await P.press(await screen.findByRole("menuitem", { name: item }));
}
const button = (name: string | RegExp) => P.press(screen.getAllByRole("button", { name })[0]);

// ---- The screens -------------------------------------------------------------------------------------------------------

const draw = async (roles: Role[], tree: ReactNode) => {
  render(
    <>
      <SessionRoles roles={roles}>{tree}</SessionRoles>
      <NoticeRegions label="Thông báo" />
    </>,
  );
  await P.settle();
};
const word = (code: string) => LABELS[code as ConceptCode].pref;
const MEMBER_WORDS: MembersLabels = {
  screen: word("Settings"),
  title: word("Member"),
  company: "[Công ty A]",
  invite: word("Invite"),
  sendInvite: word("SendInvite"),
  changeRoles: word("ChangeRoles"),
  companyAdmin: word("CompanyAdmin"),
  roles: {
    ListAgent: word("ListAgent"),
    BuyerAgent: word("BuyerAgent"),
    TeamLead: word("TeamLead"),
    CompanyAdmin: word("CompanyAdmin"),
  },
};
const HANDOVER_WORDS = {
  screen: word("Settings"),
  title: word("HandOverMember"),
  handOver: word("HandOverMember"),
  undo: word("UndoHandover"),
  confirmHandOver: word("ConfirmHandover"),
  confirmUndo: word("ConfirmUndoHandover"),
  locked: word("MemberLocked"),
  listingsTo: word("ListingsReceiver"),
  contactsTo: word("ContactsReceiver"),
  listAgent: word("ListAgent"),
  company: "[Công ty A]",
};
const layer = (part: GridPart) => () =>
  draw(
    ["CompanyAdmin", "ListAgent"],
    <CompanyLayerScreen part={part} concepts={["Building", "Unit"]} />,
  );

/** The words of the Contacts screen the cases read, and the name of the word for every other one. */
const itself = new Proxy({}, { get: (_, key) => String(key) });
const CONTACT_WORDS = new Proxy(
  {
    merge: word("MergeContacts"),
    mergeWith: word("MergeContactWith"),
    types: itself,
    leadSources: itself,
    erase: undefined,
    requestedOn: undefined,
  } as Record<string, unknown>,
  { get: (own, key) => (String(key) in own ? own[String(key)] : String(key)) },
) as unknown as ContactsWords;
const ERASING_WORDS = new Proxy(CONTACT_WORDS, {
  get: (own, key) =>
    key === "erase"
      ? word("EraseContactPersonalData")
      : key === "requestedOn"
        ? word("EraseRequestedOn")
        : own[key as keyof ContactsWords],
});
const NAMES: string[] = [];
/** `erases`: the erase of a person's name and numbers is offered too, and waits for its answer. */
export async function contacts({ erases = false } = {}) {
  const s = sampleContactRows({
    data: buildSampleContacts({
      companyId: "company-a",
      listingIds: Array.from({ length: 28 }, (_, i) => `listing-${i + 1}`),
    }),
    unitOf: (id) => id,
    scope: "company",
    seesOwnerPhones: true,
  });
  NAMES.splice(0, NAMES.length, ...s.rows.map((r) => r.fullName));
  const inner = sampleContactsDoor(s, () => "new-1");
  const door: ContactsDoor = {
    ...inner,
    ...(erases
      ? {
          erase: (id: string) => hold<ContactErased>(`erase ${id}`, ""),
          checkErased: async () => "not-erased" as const,
        }
      : {}),
    merge: async (keep, from) => {
      const answer = await hold<ContactWrite | "saved">(`merge ${keep}`, from);
      return answer === "saved" ? inner.merge(keep, from) : answer;
    },
    has: async (ids) =>
      server.reads !== 200
        ? null
        : server.contacts && ids.every((id) => inner.rows().some((r) => r.id === id)),
  };
  window.history.replaceState(null, "", "/contacts");
  await draw(
    ["TeamLead"],
    <ContactsGrid
      door={door}
      words={erases ? ERASING_WORDS : CONTACT_WORDS}
      state="ready"
      title="Vùng"
      pageTitle="Trang"
    />,
  );
}

/** The Inventory page as the app draws it; what the server holds now is read again when the page asks for it. */
export const inventoryPage =
  (query = `record=${P.HERE}`) =>
  async () => {
    window.history.replaceState(null, "", `/inventory?${query}`);
    const read = async () => {
      const searchParams = Promise.resolve(
        Object.fromEntries(new URLSearchParams(window.location.search)),
      );
      return (
        <>
          <PlaceChangeProvider>
            <SessionRoles roles={["ListAgent", "TeamLead"]}>
              {await Page({ searchParams })}
            </SessionRoles>
          </PlaceChangeProvider>
          <NoticeRegions label="Thông báo" />
        </>
      );
    };
    const view = render(await read());
    inventory.refresh = () => void read().then((tree) => act(async () => view.rerender(tree)));
    await P.settle();
    P.slot("data-region")!.getBoundingClientRect = () =>
      ({ width: 1100, left: 0, right: 1100 }) as DOMRect;
  };
/** An item of the open record's «…». */
const ofRecord = async (item: string) => {
  await P.press(P.slot("record-more")?.querySelector("button"), "«…» of the record");
  await P.press(await screen.findByRole("menuitem", { name: item }));
};
const HERE = P.codeOf(P.HERE);
const VIEW_SAVED = (name: string) => () => {
  const view = { ...OLD_VIEW, id: name === "Góc mới" ? "v9" : "v1", name: "Góc mới" };
  inventory.views = [view];
  return { status: 200, body: { view } };
};

// ---- The table ---------------------------------------------------------------------------------------------------------

export interface Box {
  /** The name of the way in. */
  name: string;
  draw: () => Promise<void>;
  open: () => Promise<void>;
  fill: () => Promise<void>;
  /** The three ways a save fails: the data is not taken, the server fails, the line is cut. */
  fails: { refused: unknown; down: unknown; cut: unknown };
  /** The answers after which the same words can never be saved, with the sentence each is told in. */
  never: Record<string, readonly [answer: unknown, told: string]>;
  /** What it was about, which every notice names; none where today's sentence names nothing. */
  about?: () => string;
  /** Which answers of `never` are told in a sentence of today that names nothing. */
  unnamed?: readonly string[];
  /** The answer that says it was saved, after which the server keeps it. */
  saved: () => unknown;
  /** What the box shows the next time, once it was saved. */
  next: () => (string | null)[];
  /** The record leaves the server; none where the box makes a new one. */
  gone?: () => void;
  /** Leaves without a question, as signed. */
  silent?: true;
}
/** Signed out, and not allowed: the two answers no box can send its words again after. */
const never = (expired: string = LAYER_COPY.failedLater): Box["never"] => ({
  "hết phiên": [{ status: 401, body: {} }, expired],
  "thiếu quyền": [{ status: 403, body: { error: "forbidden" } }, FRAME_COPY.refusedAction],
});
const fails = (code: string): Box["fails"] => ({
  refused: { status: 400, body: { error: code } },
  down: DOWN,
  cut: "cut",
});
const OK = { status: 200, body: { id: "new" } };
const PICK = LAYER_COPY.pick;
const door = (reason: string): ContactWrite => ({ kind: "refused", why: reason }) as ContactWrite;

/** «Đổi vai» of one person, from the «…» of their row. */
export const openRoles = async (name = "[Tên] M") => {
  await P.press(
    screen.getByRole("button", { name: GRID_COPY.rowActions.more(name) }),
    "«…» of the row",
  );
  await P.press(await screen.findByRole("menuitem", { name: MEMBER_WORDS.changeRoles }));
};
export const tickRole = (role: Role) =>
  P.press(within(box()!).getByRole("checkbox", { name: MEMBER_WORDS.roles[role] }));

export const BOXES: Box[] = [
  {
    name: "Đổi vai",
    draw: () =>
      draw(
        ["CompanyAdmin"],
        <>
          <ScreenBanner />
          <MembersScreen labels={MEMBER_WORDS} />
        </>,
      ),
    open: () => openRoles(),
    fill: () => tickRole("BuyerAgent"),
    fails: { refused: { status: 409, body: { error: "last-admin" } }, down: DOWN, cut: "cut" },
    never: {
      "hết phiên": [{ status: 401, body: {} }, FRAME_COPY.sessionExpired.title],
      "thiếu quyền": [{ status: 403, body: { error: "forbidden" } }, FRAME_COPY.refusedAction],
      "vai vừa bị người khác đổi": [
        { status: 409, body: { error: "conflict", roles: ["TeamLead"] } },
        "Chưa đổi được vai của [Tên] M",
      ],
    },
    about: () => "[Tên] M",
    unnamed: ["hết phiên", "thiếu quyền"],
    saved: () => {
      server.members = MEMBERS.map((m) =>
        m.userId === "m1" ? { ...m, roles: ["ListAgent", "BuyerAgent"] } : m,
      );
      return { status: 200, body: {} };
    },
    next: () => ["true", "true", "false", "false"],
    gone: () => void (server.members = MEMBERS.slice(1)),
  },
  {
    name: "Mời thành viên",
    draw: () => draw(["CompanyAdmin"], <MembersScreen labels={MEMBER_WORDS} />),
    open: () => button(MEMBER_WORDS.invite),
    fill: async () => {
      await type("email", "a@example.test");
      await type("name", "[Tên] Mới");
      await P.press(screen.getByRole("checkbox", { name: MEMBER_WORDS.roles.ListAgent }));
    },
    fails: { refused: { status: 409, body: {} }, down: DOWN, cut: "cut" },
    never: never(),
    about: () => "[Tên] Mới",
    saved: () => OK,
    next: () => ["", "", "false", "false", "false", "false"],
  },
  {
    name: "Bàn giao",
    draw: () => draw(["CompanyAdmin", "TeamLead"], <HandoverScreen labels={HANDOVER_WORDS} />),
    open: () => button(new RegExp(HANDOVER_WORDS.handOver)),
    fill: async () => {
      await choose("listings", "[Tên] A");
      await choose("contacts", "[Tên] B");
    },
    fails: fails("recipient-locked"),
    never: {
      ...never(),
      "đã mở khoá": [
        { status: 409, body: { error: "not-locked" } },
        "Người này vừa được mở lại nên không bàn giao được nữa.",
      ],
      "không còn là thành viên": [
        { status: 409, body: { error: "not-member" } },
        "Người này không còn trong danh sách.",
      ],
      "không còn gì để giao": [
        { status: 409, body: { error: "nothing-to-hand-over" } },
        "Người này không còn giữ căn hay khách nào",
      ],
    },
    about: () => "[Tên] X",
    saved: () => ({ status: 200, body: {} }),
    next: () => ["Chọn người", "Chọn người"],
    gone: () => void (server.handovers = []),
  },
  {
    name: "Nhãn riêng: thêm",
    draw: layer("labels"),
    open: () => button(label("AddCompanyLabel")),
    fill: async () => {
      await choose("concept", label("Building"));
      await type("words", "Khối mới");
    },
    fails: fails("label-too-long"),
    never: never(),
    about: () => "Khối mới",
    saved: () => OK,
    next: () => [PICK, ""],
  },
  {
    name: "Nhãn riêng: sửa",
    draw: layer("labels"),
    open: () => more(label("Building"), label("Edit")),
    fill: () => type("words", "Khối mới"),
    fails: fails("label-too-long"),
    never: {
      ...never(),
      "không còn": [{ status: 404, body: { error: "not-found" } }, "Mục này không còn."],
    },
    about: () => "Khối mới",
    saved: () => {
      server.layer.labels[0]!.label = "Khối mới";
      return OK;
    },
    next: () => [label("Building"), "Khối mới"],
    gone: () => void (server.layer.labels = []),
  },
  {
    name: "Trường riêng: thêm",
    draw: layer("fields"),
    open: () => button(label("AddCustomField")),
    fill: async () => {
      await type("name", "Hướng nhìn");
      await choose("kind", LAYER_COPY.kinds.single_select);
      await type("options", "Hồ\nPhố");
    },
    fails: fails("name-taken"),
    never: never(),
    about: () => "Hướng nhìn",
    saved: () => OK,
    next: () => ["", PICK],
  },
  {
    name: "Trường riêng: sửa",
    draw: layer("fields"),
    open: () => more(server.layer.fields[0]!.name, label("Edit")),
    fill: async () => {
      await type("name", "Hướng nhìn");
      await type("options", "Hồ\nPhố");
    },
    fails: fails("name-taken"),
    never: {
      ...never(),
      "không còn": [{ status: 404, body: { error: "not-found" } }, "Mục này không còn."],
    },
    about: () => "Hướng nhìn",
    saved: () => {
      Object.assign(server.layer.fields[0]!, { name: "Hướng nhìn", options: ["Hồ", "Phố"] });
      return OK;
    },
    next: () => ["Hướng nhìn", LAYER_COPY.kinds.single_select, "Hồ\nPhố"],
    gone: () => void (server.layer.fields = []),
  },
  {
    name: "Cách viết khác: thêm",
    draw: layer("aliases"),
    open: () => button(label("AddValueAlias")),
    fill: async () => {
      await choose("field", "Hướng cũ");
      await type("raw", "Ho");
      await choose("value", "Hồ");
    },
    fails: fails("raw-too-long"),
    never: never(),
    about: () => "Ho",
    saved: () => OK,
    next: () => [PICK, "", PICK],
  },
  {
    name: "Cách viết khác: sửa",
    draw: () => {
      server.layer.fields[0]!.options = ["Hồ", "Phố"];
      return layer("aliases")();
    },
    open: () => more("Hướng cũ", label("Edit")),
    fill: () => choose("value", "Phố"),
    fails: fails("value-not-in-set"),
    never: {
      ...never(),
      "không còn": [{ status: 404, body: { error: "not-found" } }, "Mục này không còn."],
    },
    about: () => "H",
    saved: () => {
      server.layer.aliases[0]!.value = "Phố";
      return OK;
    },
    next: () => ["Hướng cũ", "H", "Phố"],
    gone: () => void (server.layer.aliases = []),
  },
  {
    name: "Đổi tên mẫu nhập",
    draw: layer("templates"),
    open: () => more(server.layer.templates[0]!.name, label("RenameTemplate")),
    fill: () => type("words", "Mẫu mới"),
    fails: fails("label-too-long"),
    never: {
      ...never(),
      "không còn": [{ status: 404, body: { error: "not-found" } }, "Mục này không còn."],
    },
    about: () => "Mẫu mới",
    saved: () => {
      server.layer.templates[0]!.name = "Mẫu mới";
      return OK;
    },
    next: () => ["Mẫu mới"],
    gone: () => void (server.layer.templates = []),
  },
  {
    name: "Gán dự án cho nhiều căn",
    draw: layer("pending-units"),
    open: async () => {
      const ticks = document.querySelectorAll<HTMLElement>(
        'tr[data-row-id] [data-slot="row-tick"] [role="checkbox"]',
      );
      for (const el of ticks) if (el.getAttribute("aria-checked") !== "true") await P.press(el);
      await button(LAYER_COPY.assign);
    },
    fill: () => project("[MAU] Sông Xanh"),
    fails: fails("project-unknown"),
    never: never(LAYER_COPY.assignFailed),
    about: () =>
      LAYER_COPY.units((JSON.parse(server.sent[0]!.body) as { ids: string[] }).ids.length, "căn"),
    unnamed: ["hết phiên", "thiếu quyền"],
    saved: () => ({ status: 200, body: { matched: 2, waiting: 0 } }),
    next: () => [""],
    gone: () => void (server.layer.pendingUnits = []),
  },
  {
    name: "Nối dự án",
    draw: () => draw(["CompanyAdmin", "ListAgent"], <PendingProjectsPart />),
    open: () => button(new RegExp(`^${LINK_COPY.link.open}`)),
    fill: () => project("[MAU] Sông Xanh"),
    fails: fails("project-unknown"),
    never: {
      ...never(),
      "đã nối": [
        { status: 409, body: { error: "linked", to: "[MAU] Sông Hồng" } },
        "Dự án này vừa được nối với «[MAU] Sông Hồng».",
      ],
      "không còn": [{ status: 404, body: { error: "not-found" } }, LINK_COPY.gone],
    },
    about: () => "[MAU] Khu Mới",
    saved: () => ({ status: 200, body: { moved: 5, heldBack: 0 } }),
    next: () => [""],
    gone: () => void (server.layer.pendingProjects = []),
  },
  {
    name: "Gộp liên hệ",
    draw: contacts,
    open: async () => {
      const rows = document.querySelectorAll("[data-record-open]");
      if (!P.recordShown()) await P.press(rows[0]);
      await P.press(
        P.slot("record-panel")!.querySelector('button[aria-haspopup="menu"]'),
        "«…» of the record",
      );
      await P.press(await screen.findByRole("menuitem", { name: word("MergeContactWith") }));
    },
    fill: () =>
      P.press(P.slot("contact-merge")!.querySelectorAll("[cmdk-item]")[1], "the duplicate"),
    fails: { refused: door("invalid"), down: door("fault"), cut: door("offline") },
    never: {
      "hết phiên": [door("expired"), FRAME_COPY.sessionExpired.title],
      "thiếu quyền": [door("forbidden"), FRAME_COPY.refusedAction],
      "không còn": [door("not-found"), LAYER_COPY.failedLater],
    },
    about: () => NAMES[0]!,
    saved: () => "saved",
    next: () => [],
    gone: () => void (server.contacts = false),
    silent: true,
  },
];
BOXES.push(
  {
    name: "Góc nhìn: lưu",
    draw: inventoryPage(""),
    open: () => P.press(P.slot("save-view"), "«Lưu góc nhìn»"),
    fill: () => type("name", "Góc mới"),
    fails: fails("name-taken"),
    never: never(),
    about: () => "Góc mới",
    saved: VIEW_SAVED("Góc mới"),
    next: () => [""],
  },
  {
    name: "Góc nhìn: lưu thành góc nhìn mới",
    draw: async () => {
      inventory.views = [OLD_VIEW];
      inventory.open = OLD_VIEW;
      await inventoryPage("view=v1")();
      await sortByUnit();
    },
    open: () => P.press(P.slot("save-view-as-new"), "«Lưu thành góc nhìn mới»"),
    fill: () => type("name", "Góc mới"),
    fails: fails("name-taken"),
    never: never(),
    about: () => "Góc mới",
    saved: VIEW_SAVED("Góc mới"),
    next: () => [""],
  },
  {
    name: "Góc nhìn: đổi tên",
    draw: async () => {
      inventory.views = [OLD_VIEW];
      await inventoryPage("")();
    },
    open: async () => {
      if (!P.slot("views-list")) await P.press(P.slot("views-button"), "the list of views");
      await P.press(
        P.slot("views-item")!.querySelector('button[aria-haspopup="menu"]'),
        "«…» of the view",
      );
      await P.press(await screen.findByRole("menuitem", { name: word("RenameView") }));
    },
    fill: () => type("name", "Góc mới"),
    fails: fails("name-taken"),
    never: {
      ...never(),
      "không còn": [{ status: 404, body: { error: "not-found" } }, LAYER_COPY.failedLater],
    },
    about: () => "Góc mới",
    saved: VIEW_SAVED("Góc cũ"),
    next: () => ["Góc mới"],
    gone: () => void (inventory.views = []),
  },
  {
    name: "Đổi người giữ căn",
    draw: inventoryPage(),
    open: async () => {
      await ofRecord(KEEPER_COPY.changeItem());
      await waitFor(() => expect(field("agent"), "who keeps it is read").not.toBeNull());
    },
    fill: () => choose("agent", "[Tên] A"),
    fails: {
      refused: { status: 409, body: { error: "recipient-locked" } },
      down: DOWN,
      cut: "cut",
    },
    never: {
      ...never(KEEPER_COPY.changeFailed(HERE)),
      "không còn": [{ status: 409, body: { error: "not-found" } }, KEEPER_COPY.gone(HERE)],
      "đã chốt": [{ status: 409, body: { error: "closed" } }, KEEPER_COPY.closed(HERE)],
    },
    about: () => HERE,
    saved: () => {
      inventory.keeper = { userId: "b1", name: "[Tên] A" };
      return { status: 200, body: {} };
    },
    next: () => [`[Tên] A (${KEEPER_COPY.keepingNow()})`],
    gone: () => void (inventory.listing = false),
  },
  {
    name: "Gắn sang căn khác",
    draw: inventoryPage(),
    open: () => ofRecord(DRAFT_COPY.moveToOtherUnit(label("Unit"))),
    fill: async () => {
      await P.typeIn(document.getElementById("move-unit-code"), FREE.unitNumber);
      // The only unit of that code is chosen by itself.
      await waitFor(() => expect(P.slot("draft-place-text", box()!)).toBeTruthy(), {
        timeout: 3000,
      });
    },
    fails: {
      refused: { status: 400, body: { why: { rule: "unit-open", unitNumber: FREE.unitNumber } } },
      down: DOWN,
      cut: "cut",
    },
    never: {
      "hết phiên": [{ status: 401, body: {} }, "phiên đăng nhập đã hết"],
      "thiếu quyền": [{ status: 403, body: { error: "forbidden" } }, FRAME_COPY.refusedAction],
    },
    about: () => FREE.unitNumber,
    unnamed: ["thiếu quyền"],
    saved: () => {
      const l = P.DATA.current.find((x) => x.id === P.HERE)!;
      return { status: 200, body: { listing: { ...l, version: (l.version ?? 1) + 1 } } };
    },
    next: () => [""],
    gone: () => void (inventory.listing = false),
  },
);
/** The grid sorted by its first column, whose header is a plain button. */
export const sortByUnit = () =>
  P.press(
    [...document.querySelectorAll("th button")].find((b) => b.textContent === word("Unit")),
    "the header of the unit",
  );
export const failedLater = MEMBERS_COPY.failedLater;
/** Draws the screen of the box, opens it, fills it in and saves: the save is on its way. */
export async function saving(at: Box) {
  await at.draw();
  await at.open();
  await at.fill();
  const typed = holds();
  await submit();
  expect(server.sent, "one save is on its way").toHaveLength(1);
  return typed;
}
