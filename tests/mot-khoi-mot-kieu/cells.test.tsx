// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the cells of a grid: a save answered once another cell or dialog is
// open closes, marks and takes nothing there; what became of it is said by name. The contact's name, a cell of the
// company's own layer, and the dialog of a status that needs more. The keyboard of one ordinary edit stays as it was.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import { useLayerCellEdit } from "@/modules/company-config/ui/layer-cell-edit";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "@/modules/contacts";
import {
  sampleContactsDoor,
  type ContactWrite,
  type ContactsDoor,
} from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { SessionRoles } from "@/modules/identity/ui";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("../../src/modules/listings/server", () => ({
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(() => {
  P.pageBrowser();
  vi.mocked(toast).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const told = () =>
  [vi.mocked(toast), vi.mocked(toast.error)].flatMap((t) =>
    t.mock.calls.map(([message]) => String(message)),
  );
const editor = () => document.querySelector('[data-slot="cell-editor"]');
const box = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
const cellOf = (id: string, field: string) =>
  document.querySelector(`tr[data-row-id="${id}"] td[data-col-id="${field}"]`)!;
/** A double click with the mouse: the first press leaves the editor that is open, as in a browser. */
async function openCell(id: string, field: string) {
  const cell = cellOf(id, field);
  expect(cell, `the cell ${field} of ${id}`).toBeTruthy();
  await act(async () => {
    for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
      fireEvent[on](cell);
    await new Promise((ok) => setTimeout(ok, 5));
  });
  await act(async () => void fireEvent.doubleClick(cell));
  expect(editor(), "the cell's editor").not.toBeNull();
}
const press = (key: string) => act(async () => void fireEvent.keyDown(box(), { key }));
/** The focus as the grid leaves it: on the scroll area that hears its keys. */
const gridHasFocus = () =>
  document.activeElement?.closest('[data-slot="data-region-scroll-content"]') !== null &&
  document.activeElement?.closest('[data-slot="cell-editor"]') === null;

/** Answers held back, given in the order they were asked for. */
function holding<T>() {
  const gives: ((value: T) => void)[] = [];
  return {
    ask: () => new Promise<T>((ok) => gives.push(ok)),
    give: async (value: T) => {
      const next = gives.shift();
      expect(next, "a save is on its way").toBeTruthy();
      await act(async () => next!(value));
      await P.settle();
      await P.frame();
    },
  };
}

const word = (code: string) => LABELS[code as ConceptCode].pref;
const WORDS: ContactsWords = {
  contact: word("Contact"),
  newContact: word("NewContact"),
  draftBadge: word("DraftBadge"),
  discardDraftQuestion: word("DiscardDraftQuestion"),
  discardDraft: word("DiscardDraft"),
  create: word("CreateContact"),
  save: word("SaveContact"),
  edit: word("Edit"),
  remove: word("RemoveContact"),
  merge: word("MergeContacts"),
  mergeWith: word("MergeContactWith"),
  reveal: word("RevealOwnerPhone"),
  fullName: word("ContactFullName"),
  contactTypes: word("ContactTypes"),
  phones: word("ContactPhones"),
  ownerOf: word("OwnerOfUnits"),
  createdBy: word("CreatedByMember"),
  createdAt: word("OriginalEntryTimestamp"),
  ownerMember: word("ContactOwnerMember"),
  email: word("ContactEmail"),
  leadSource: word("LeadSource"),
  notes: word("ContactNotes"),
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, word(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, word(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
};

describe("cells · the name of a contact", () => {
  const NAME = "Contact.fullName";
  let renames: [string, string][];
  let ids: string[];
  let names: string[];
  let held: ReturnType<typeof holding<ContactWrite | null>>;

  async function open() {
    renames = [];
    held = holding();
    const rows = sampleContactRows({
      data: buildSampleContacts({
        companyId: "company-a",
        listingIds: Array.from({ length: 28 }, (_, i) => `listing-${i + 1}`),
      }),
      unitOf: (id) => id,
      scope: "company",
      seesOwnerPhones: true,
    });
    ids = rows.rows.map((r) => r.id);
    names = rows.rows.map((r) => r.fullName);
    const inner = sampleContactsDoor(rows, () => "new-1");
    const door: ContactsDoor = {
      ...inner,
      rename: async (...a) => {
        renames.push([a[0], a[2]]);
        return (await held.ask()) ?? inner.rename(...a);
      },
    };
    render(
      <SessionRoles roles={["TeamLead"]}>
        <ContactsGrid door={door} words={WORDS} state="ready" title="Vùng" pageTitle="Trang" />
      </SessionRoles>,
    );
    await P.settle();
  }
  const no = (why: "forbidden" | "offline" | "fault" | "conflict"): ContactWrite => ({
    kind: "refused",
    why,
    ...(why === "conflict" ? { by: "[Tên] Đồng nghiệp" } : {}),
  });
  const ENDS = [null, no("forbidden"), no("offline"), no("fault"), no("conflict")];
  const how = (end: ContactWrite | null) => (end?.kind === "refused" ? end.why : "saved");

  for (const end of ENDS)
    it(`${how(end)} once the next one's name is open: it starts from its own name and keeps its words`, async () => {
      await open();
      await openCell(ids[0]!, NAME);
      await P.typeIn(box(), "[Tên] Một mới");
      await press("Enter");
      expect(renames).toEqual([[ids[0], "[Tên] Một mới"]]);
      await openCell(ids[2]!, NAME);
      expect(box().value, "the name typed for one person stood in another's cell").toBe(names[2]);
      await P.typeIn(box(), "[Tên] Ba mới");
      await held.give(end);
      expect(box()?.value, "typing lost when an earlier name was answered").toBe("[Tên] Ba mới");
      expect(document.activeElement, "a late answer took the focus").toBe(box());
      expect(P.slot("contact-name-error"), "the error of another person's name").toBeNull();
      expect(told()).toHaveLength(1);
      expect(told()[0], "what became of the first name is said by name").toContain(
        end ? names[0] : "[Tên] Một mới",
      );
      await press("Enter");
      expect(renames[1], "the next name goes to its own person").toEqual([ids[2], "[Tên] Ba mới"]);
    });

  for (const end of ENDS.slice(1))
    it(`${how(end)}, then Enter in the next cell untouched: nobody is renamed`, async () => {
      await open();
      await openCell(ids[0]!, NAME);
      await P.typeIn(box(), "[Tên] Một mới");
      await press("Enter");
      await openCell(ids[2]!, NAME);
      await held.give(end);
      await press("Enter");
      expect(renames, "one person's name went to another").toEqual([[ids[0], "[Tên] Một mới"]]);
      expect(editor()).toBeNull();
    });

  it("a name not understood, then the next cell: it starts from its own name", async () => {
    await open();
    await openCell(ids[0]!, NAME);
    await P.typeIn(box(), "   ");
    await openCell(ids[2]!, NAME);
    expect(box().value).toBe(names[2]);
    expect(P.slot("contact-name-error")).toBeNull();
  });

  it("closed by Esc while it saves, and the save fails: said by name, the focus stays where it is", async () => {
    await open();
    await openCell(ids[0]!, NAME);
    await P.typeIn(box(), "[Tên] Một mới");
    await press("Enter");
    await press("Escape");
    await P.frame();
    expect(editor()).toBeNull();
    const elsewhere = P.slot("create-contact")!;
    elsewhere.focus();
    await held.give(no("fault"));
    expect(told()).toHaveLength(1);
    expect(told()[0]).toContain(names[0]);
    expect(document.activeElement, "a late answer took the focus").toBe(elsewhere);
  });

  it("still open: saved closes and gives the keyboard back to the grid; refused says why in the cell", async () => {
    await open();
    await openCell(ids[0]!, NAME);
    await P.typeIn(box(), "[Tên] Một mới");
    await press("Enter");
    await P.typeIn(box(), "[Tên] gõ thêm");
    expect(box().value, "words taken after the send are lost when it is answered").toBe(
      "[Tên] Một mới",
    );
    await held.give(no("forbidden"));
    expect(P.slot("contact-name-error")!.textContent).toBe(FRAME_COPY.refusedAction);
    expect(told()).toEqual([]);
    await press("Enter");
    await held.give(null);
    expect(editor()).toBeNull();
    expect(gridHasFocus(), "the keyboard goes back to the grid").toBe(true);
  });
});

describe("cells · the company's own layer", () => {
  const LAYER: CompanyLayer = {
    labels: [],
    fields: [
      { code: "huong", name: "Hướng nhìn", kind: "text", options: [], position: 1 },
      { code: "ghi_chu", name: "Ghi chú", kind: "text", options: [], position: 2 },
    ],
    aliases: [],
    pendingUnits: [],
    templates: [],
    pendingProjects: [],
  };
  const FIELD = "CustomField.name";
  const COLUMNS = [typedColumn({ field: FIELD, header: "Tên" })];
  const ROWS: GridRow[] = LAYER.fields.map((f) => ({ id: f.code, [FIELD]: f.name }));
  const done = vi.fn();
  function Layer() {
    const cellEdit = useLayerCellEdit("fields", LAYER, done);
    return (
      <SessionRoles roles={["CompanyAdmin"]}>
        <DataRegion
          title="Vùng"
          columns={COLUMNS}
          rows={ROWS}
          status="ready"
          {...(cellEdit ? { cellEdit } : {})}
        />
      </SessionRoles>
    );
  }
  async function sending() {
    const held = holding<Response>();
    const sent: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init?: RequestInit) => {
        sent.push(`${url} ${String(init?.body)}`);
        return held.ask();
      }),
    );
    done.mockClear();
    render(<Layer />);
    await P.settle();
    await openCell("huong", FIELD);
    await P.typeIn(box(), "Hướng mới");
    await press("Enter");
    expect(sent).toHaveLength(1);
    return { held, sent };
  }
  const ANSWERS: [string, () => Response][] = [
    ["saved", () => Response.json({ id: "huong" })],
    ["refused", () => Response.json({}, { status: 403 })],
    ["failed", () => Response.json({}, { status: 500 })],
  ];
  for (const [how, answer] of ANSWERS)
    it(`${how} once the next cell is open: it starts from its own words and keeps what is typed`, async () => {
      const { held, sent } = await sending();
      await openCell("ghi_chu", FIELD);
      expect(box().value, "the words of one cell stood in another").toBe("Ghi chú");
      expect(box().readOnly, "the next cell waits for the first one's answer").toBe(false);
      await P.typeIn(box(), "Ghi chú mới");
      await held.give(answer());
      expect(box()?.value, "typing lost when an earlier cell was answered").toBe("Ghi chú mới");
      expect(document.activeElement).toBe(box());
      expect(P.slot("cell-edit-line"), "the refusal of another cell").toBeNull();
      if (how === "saved") expect(done).toHaveBeenCalledTimes(1);
      else {
        expect(done).not.toHaveBeenCalled();
        expect(told()).toHaveLength(1);
        expect(told()[0], "said by the name of the cell").toContain("Hướng nhìn");
        expect(told()[0]).not.toMatch(/vẫn còn/);
      }
      await press("Enter");
      expect(sent[1]).toContain("fields/ghi_chu");
      expect(sent[1]).toContain("Ghi chú mới");
    });
  it("still open: saved closes and gives the keyboard back; refused says why under the cell", async () => {
    const { held } = await sending();
    await held.give(Response.json({}, { status: 403 }));
    expect(P.slot("cell-edit-line")!.textContent).toBe(FRAME_COPY.refusedAction);
    expect(told()).toEqual([]);
    await press("Enter");
    await held.give(Response.json({ id: "huong" }));
    expect(editor()).toBeNull();
    expect(gridHasFocus()).toBe(true);
  });
});

describe("cells · a status that needs more", () => {
  const STATUS = "Listing.standardStatus";
  const dialog = () => P.slot("status-dialog");
  const price = () => dialog()!.querySelector<HTMLInputElement>("input")!;
  const ask = async (id: string) => {
    await openCell(id, STATUS);
    await P.press(editor()!.querySelector('[data-status-option="Closed"]'));
    expect(dialog()).not.toBeNull();
  };
  for (const [how, status] of [
    ["saved", 200],
    ["refused", 403],
    ["changed by someone else", 409],
    ["failed", 500],
  ] as const)
    // The same unit cannot be asked again meanwhile: its cell shows the new status already, and that one is final.
    it(`${how} once the dialog of another unit is open: that one stays, with its price`, async () => {
      const answer = P.holdChanges();
      await P.openPage(Page as never, "");
      await ask(P.HERE);
      await P.typeIn(price(), "2,9 tỷ");
      await P.press(dialog()!.querySelector('button[type="submit"]'));
      expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
      await act(async () => void fireEvent.keyDown(price(), { key: "Escape" }));
      await P.frame();
      expect(dialog()).toBeNull();
      await ask(P.AFTER);
      await P.typeIn(price(), "3,1 tỷ");
      await answer(status);
      expect(dialog(), "a late answer closed the dialog of another move").not.toBeNull();
      expect(price().value, "the price typed since was lost").toBe("3,1 tỷ");
      expect(told(), "what became of the first move is said once").toHaveLength(1);
    });
  it("still open: saved closes the dialog", async () => {
    const answer = P.holdChanges();
    await P.openPage(Page as never, "");
    await ask(P.HERE);
    await P.typeIn(price(), "2,9 tỷ");
    await P.press(dialog()!.querySelector('button[type="submit"]'));
    await answer();
    expect(dialog()).toBeNull();
  });
});

describe("cells · the keyboard of one ordinary edit", () => {
  const PRICE = "Listing.listPrice";
  const focused = () => document.querySelector("td[data-cell-focused]");
  const start = async () => {
    P.holdChanges();
    await P.openPage(Page as never, "");
    await openCell(P.HERE, PRICE);
    await P.typeIn(box(), "5 tỷ");
  };
  it("Enter saves, closes and leaves the focus in the grid, on the same cell", async () => {
    await start();
    await press("Enter");
    await P.frame();
    expect(P.calls.writes).toHaveLength(1);
    expect(editor()).toBeNull();
    expect(gridHasFocus()).toBe(true);
    expect(focused()).toBe(cellOf(P.HERE, PRICE));
  });
  it("Tab saves and goes to the next cell of the same row", async () => {
    await start();
    await press("Tab");
    await P.frame();
    expect(P.calls.writes).toHaveLength(1);
    expect(editor()).toBeNull();
    expect(gridHasFocus()).toBe(true);
    expect(focused()?.closest("tr")?.getAttribute("data-row-id")).toBe(P.HERE);
    expect(focused(), "Tab moves on").not.toBe(cellOf(P.HERE, PRICE));
  });
});
