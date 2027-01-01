// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the cells of a grid: a save answered once another cell or dialog is
// open closes, marks and takes nothing there; what became of it is said by name. The contact's name, a cell of the
// company's own layer, and the dialog of a status that needs more. The keyboard of one ordinary edit stays as it was.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toast } from "sonner";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type CellEditSession, type GridRow } from "@/components/candidate/data-region";
import { Input } from "@/components/ui/input";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import { useLayerCellEdit } from "@/modules/company-config/ui/layer-cell-edit";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactRow,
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
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("../../src/modules/listings/server", async () => ({
  // The doors of the inbox are built from it when the App Shell loads them.
  ReplyCallBody: (await import("zod")).z.unknown(),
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
  // Nobody to look up on the network: the page opens without that part (row ZL-4).
  sessionDoor: async () => "forbidden",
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
/** A press outside the editor, which leaves it as a click elsewhere in the page does. */
const pressAway = () =>
  act(async () => {
    for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
      fireEvent[on](document.body);
    await new Promise((ok) => setTimeout(ok, 20));
  });
/** The ways out of an editor that save what is typed in it. */
const LEAVES = { Enter: () => press("Enter"), "a press away": pressAway } as const;
const LEAVE_NAMES = Object.keys(LEAVES) as (keyof typeof LEAVES)[];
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
  let versions: number[];
  let ids: string[];
  let names: string[];
  let held: ReturnType<typeof holding<ContactWrite | null>>;
  /** Changes what the server's list holds, as a read that comes in then brings it. Null: the door's own rows. */
  let listed: ((rows: ContactRow[]) => ContactRow[]) | null;
  let reads: number;

  async function open() {
    renames = [];
    versions = [];
    listed = null;
    reads = 0;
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
      rows: () => (listed ? listed(inner.rows()) : inner.rows()),
      refresh: async () => (reads++, { ok: true, due: null }),
      rename: async (...a) => {
        renames.push([a[0], a[2]]);
        versions.push(a[1]);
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

  /** The name is sent, the cell left by Esc, and opened again before the answer: it shows the name on its way. */
  const again = async () => {
    await open();
    await openCell(ids[0]!, NAME);
    await P.typeIn(box(), "[Tên] Một mới");
    await press("Enter");
    await press("Escape");
    await P.frame();
    await openCell(ids[0]!, NAME);
    expect(box().value, "the cell shows a name that is being replaced").toBe("[Tên] Một mới");
  };
  for (const leave of LEAVE_NAMES)
    it(`opened again before the answer, nothing typed, left by ${leave}: the new name stays`, async () => {
      await again();
      await held.give(null);
      expect.soft(box().value, "the cell shows the name it has now").toBe("[Tên] Một mới");
      await LEAVES[leave]();
      expect(renames, "the old name was written back over the new one").toEqual([
        [ids[0], "[Tên] Một mới"],
      ]);
      expect(editor()).toBeNull();
    });
  it("opened again before the answer, and the old name typed on purpose: it is written", async () => {
    await again();
    await P.typeIn(box(), "[Tên] khác");
    await P.typeIn(box(), names[0]!);
    await held.give(null);
    expect(box().value).toBe(names[0]);
    await press("Enter");
    expect(renames[1], "a name typed on purpose is a change").toEqual([ids[0], names[0]]);
    await held.give(null);
    expect(versions, "sent with the version of before: refused as someone else's").toEqual([
      versions[0],
      versions[0]! + 1,
    ]);
    expect(told().at(-1)).toContain(names[0]);
    expect(cellOf(ids[0]!, NAME).textContent).toContain(names[0]);
  });
  for (const leave of LEAVE_NAMES)
    for (const when of ["before", "after"] as const)
      it(`opened again, one letter typed and taken back, left by ${leave} ${when} the answer: the new name stays`, async () => {
        await again();
        const shown = box().value;
        await P.typeIn(box(), `${shown}x`);
        await P.typeIn(box(), shown);
        if (when === "after") await held.give(null);
        await LEAVES[leave]();
        if (when === "before") await held.give(null);
        expect(renames, "the old name was written back over the new one").toEqual([
          [ids[0], "[Tên] Một mới"],
        ]);
        expect(editor()).toBeNull();
        expect(cellOf(ids[0]!, NAME).textContent).toContain("[Tên] Một mới");
      });
  it("the old name typed on purpose and sent before the answer: it waits its turn, and is saved", async () => {
    await again();
    await P.typeIn(box(), names[0]!);
    await press("Enter");
    expect(renames, "two saves of one name at once").toHaveLength(1);
    expect(box().readOnly).toBe(true);
    await held.give(null);
    expect(renames[1]).toEqual([ids[0], names[0]]);
    expect(versions[1], "refused as someone else's change").toBe(versions[0]! + 1);
    await held.give(null);
    expect(editor()).toBeNull();
    expect(cellOf(ids[0]!, NAME).textContent).toContain(names[0]);
  });
  for (const first of ["saved", "failed"] as const)
    it(`a second name after the first one ${first}: «Hoàn tác» puts back the name that was kept`, async () => {
      await again();
      await P.typeIn(box(), "[Tên] Một nữa");
      await press("Enter");
      await held.give(first === "saved" ? null : no("fault"));
      expect(versions[1]).toBe(versions[0]! + (first === "saved" ? 1 : 0));
      await held.give(null);
      const undo = vi.mocked(toast).mock.calls.at(-1)![1] as unknown as {
        action: { onClick: () => void };
      };
      await act(async () => undo.action.onClick());
      expect(renames[2]).toEqual([ids[0], first === "saved" ? "[Tên] Một mới" : names[0]]);
    });
  for (const end of ENDS.slice(1)) {
    it(`${how(end)} with the cell open again, untouched: back to the name that is kept, and said`, async () => {
      await again();
      await held.give(end);
      expect(box().value, "a name that was never saved stands in the cell").toBe(names[0]);
      expect(P.slot("contact-name-error")).toBeNull();
      expect(told()).toHaveLength(1);
      expect(told()[0]).toContain(names[0]);
      await press("Enter");
      expect(renames).toHaveLength(1);
    });
    it(`${how(end)} with the cell open again, typed in: the words stay and are saved next`, async () => {
      await again();
      await P.typeIn(box(), "[Tên] Một nữa");
      await held.give(end);
      expect(box().value, "typing lost when an earlier save failed").toBe("[Tên] Một nữa");
      expect(document.activeElement).toBe(box());
      expect(told()).toHaveLength(1);
      await press("Enter");
      expect(renames[1]).toEqual([ids[0], "[Tên] Một nữa"]);
      expect(versions[1]).toBe(versions[0]);
      await held.give(null);
      expect(cellOf(ids[0]!, NAME).textContent).toContain("[Tên] Một nữa");
    });
  }

  const with0 = (change: Partial<ContactRow>) => (rows: ContactRow[]) =>
    rows.map((r) => (r.id === ids[0] ? { ...r, ...change } : r));
  for (const leave of LEAVE_NAMES)
    it(`saved, then a list read before the save comes in: the new name stays in the cell, left by ${leave}`, async () => {
      await again();
      await press("Escape");
      listed = with0({ fullName: names[0]!, version: versions[0]! });
      await held.give(null);
      await openCell(ids[0]!, NAME);
      expect(box().value, "an older list brought the old name back into the cell").toBe(
        "[Tên] Một mới",
      );
      await LEAVES[leave]();
      expect(renames).toHaveLength(1);
    });
  it("saved, then changed again by someone else: the cell shows their name, not the one sent from here", async () => {
    await again();
    await press("Escape");
    listed = with0({ fullName: "[Tên] Người khác", version: versions[0]! + 2 });
    await held.give(null);
    await openCell(ids[0]!, NAME);
    expect(box().value, "stuck on the name sent from here").toBe("[Tên] Người khác");
    await P.typeIn(box(), "[Tên] Một nữa");
    await press("Enter");
    expect(versions[1]).toBe(versions[0]! + 2);
  });
  for (const leave of LEAVE_NAMES)
    it(`no answer though the save landed: the list is read again, and nothing goes back over it, left by ${leave}`, async () => {
      await again();
      listed = with0({ fullName: "[Tên] Một mới", version: versions[0]! + 1 });
      await held.give(no("fault"));
      expect(reads, "nobody asked what was kept").toBe(1);
      expect(box().value).toBe("[Tên] Một mới");
      await LEAVES[leave]();
      expect(renames).toHaveLength(1);
      expect(cellOf(ids[0]!, NAME).textContent).toContain("[Tên] Một mới");
    });
  for (const end of ENDS.slice(1))
    it(`${how(end)} with the cell open again, untouched, left by a press away: nothing is sent`, async () => {
      await again();
      await held.give(end);
      await pressAway();
      expect(renames, "a name that was not saved was sent again unasked").toHaveLength(1);
      expect(editor()).toBeNull();
    });

  it("asked for again while it is open: the same editor stays, and its save closes it", async () => {
    await open();
    await openCell(ids[0]!, NAME);
    await P.typeIn(box(), "[Tên] Một mới");
    await press("Enter");
    await act(async () => void fireEvent.doubleClick(cellOf(ids[0]!, NAME)));
    expect(box().value).toBe("[Tên] Một mới");
    await held.give(null);
    expect(editor(), "the save no longer closes the cell it was sent from").toBeNull();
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

  for (const why of ["fault", "offline"] as const)
    it(`the box is locked for as long as the name takes to save; ${why}: open at once with its words; saved: open the next time`, async () => {
      await open();
      await openCell(ids[0]!, NAME);
      await P.typeIn(box(), "[Tên] Một mới");
      expect(box().readOnly).toBe(false);
      const locked = async () => {
        await press("Enter");
        for (let wait = 0; wait < 5; wait++) {
          await P.frame();
          expect(box().readOnly, "typed while it saves, lost when it is answered").toBe(true);
          expect(document.activeElement, "the cursor left the box").toBe(box());
        }
      };
      await locked();
      await held.give(no(why));
      expect(box().readOnly, "still locked after the save failed").toBe(false);
      expect(box().value).toBe("[Tên] Một mới");
      expect(document.activeElement).toBe(box());
      await locked();
      expect(renames).toHaveLength(2);
      await held.give(null);
      expect(editor()).toBeNull();
      await openCell(ids[0]!, NAME);
      expect(box().readOnly, "locked by a save that is over").toBe(false);
      await P.typeIn(box(), "[Tên] Một nữa");
      expect(box().value).toBe("[Tên] Một nữa");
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
  const done = vi.fn();
  /** `readAgain`: a saved name comes back with the layer, as on the page, which reads it again once told. */
  function Layer({ readAgain }: { readAgain?: string }) {
    const [layer, setLayer] = useState(LAYER);
    const rows = layer.fields.map((f) => ({ id: f.code, [FIELD]: f.name }));
    const cellEdit = useLayerCellEdit("fields", layer, (message) => {
      done(message);
      if (readAgain)
        setLayer({
          ...LAYER,
          fields: LAYER.fields.map((f, i) => (i === 0 ? { ...f, name: readAgain } : f)),
        });
    });
    return (
      <SessionRoles roles={["CompanyAdmin"]}>
        <DataRegion
          title="Vùng"
          columns={COLUMNS}
          rows={rows}
          status="ready"
          {...(cellEdit ? { cellEdit } : {})}
        />
      </SessionRoles>
    );
  }
  async function sending(readAgain?: string) {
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
    render(<Layer {...(readAgain ? { readAgain } : {})} />);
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
  const again = async () => {
    const all = await sending("Hướng mới");
    await press("Escape");
    await P.frame();
    await openCell("huong", FIELD);
    expect(box().value, "the cell shows words that are being replaced").toBe("Hướng mới");
    return all;
  };
  for (const leave of LEAVE_NAMES)
    for (const when of ["before", "after"] as const)
      it(`opened again, one letter typed and taken back, left by ${leave} ${when} the answer: the new words stay`, async () => {
        const { held, sent } = await again();
        const shown = box().value;
        await P.typeIn(box(), `${shown}x`);
        await P.typeIn(box(), shown);
        if (when === "after") await held.give(Response.json({ id: "huong" }));
        await LEAVES[leave]();
        if (when === "before") await held.give(Response.json({ id: "huong" }));
        expect(sent, "the old words were written back over the new ones").toHaveLength(1);
        expect(editor()).toBeNull();
      });
  it("saved, and the page not read again yet: the cell still shows the new words", async () => {
    const { held, sent } = await sending();
    await press("Escape");
    await held.give(Response.json({ id: "huong" }));
    await openCell("huong", FIELD);
    expect(box().value).toBe("Hướng mới");
    await P.typeIn(box(), "Hướng nhìn");
    await press("Enter");
    expect(sent[1], "words typed on purpose are a change").toContain("Hướng nhìn");
  });
  it("the old words typed on purpose and sent before the answer: they wait their turn, and are saved", async () => {
    const { held, sent } = await again();
    await P.typeIn(box(), "Hướng nhìn");
    await press("Enter");
    expect(sent, "two saves of one cell at once: the last to arrive wins").toHaveLength(1);
    await held.give(Response.json({ id: "huong" }));
    expect(sent[1]).toContain("Hướng nhìn");
    await held.give(Response.json({ id: "huong" }));
    expect(editor()).toBeNull();
  });
  for (const [how, answer] of [
    ...ANSWERS.slice(1),
    ["offline", () => null as unknown as Response] as const,
  ])
    for (const typed of [null, "Hướng nữa"])
      it(`${how} with the cell open again, ${typed ? "typed in: the words stay" : "untouched: back to the words that are kept"}`, async () => {
        const { held, sent } = await again();
        if (typed) await P.typeIn(box(), typed);
        await held.give(answer());
        expect(box().value).toBe(typed ?? "Hướng nhìn");
        expect(document.activeElement).toBe(box());
        expect(told()).toHaveLength(1);
        expect(told()[0]).toContain("Hướng nhìn");
        await (typed ? press("Enter") : pressAway());
        expect(sent).toHaveLength(typed ? 2 : 1);
        if (typed) expect(sent[1]).toContain(typed);
      });
  for (const leave of LEAVE_NAMES)
    it(`opened again before the answer, nothing typed, left by ${leave}: the new words stay`, async () => {
      const { held, sent } = await again();
      await held.give(Response.json({ id: "huong" }));
      expect.soft(box().value, "the cell shows the words it has now").toBe("Hướng mới");
      await LEAVES[leave]();
      expect(sent, "the old words were written back over the new ones").toHaveLength(1);
      expect(editor()).toBeNull();
    });
  it("opened again before the answer, and the old words typed on purpose: they are written", async () => {
    const { held, sent } = await again();
    await P.typeIn(box(), "khác");
    await P.typeIn(box(), "Hướng nhìn");
    await held.give(Response.json({ id: "huong" }));
    await press("Enter");
    expect(sent[1]).toContain("Hướng nhìn");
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

describe("cells · a spelling's value, picked from a list", () => {
  const FIELD = "CompanyValueAlias.value";
  const LAYER: CompanyLayer = {
    labels: [],
    fields: [],
    aliases: [
      { id: "a1", field: "Listing.standardStatus", raw: "tam dung", value: "Hold" },
      { id: "a2", field: "Listing.standardStatus", raw: "dang ban", value: "Active" },
    ],
    pendingUnits: [],
    templates: [],
    pendingProjects: [],
  };
  const COLUMNS = [typedColumn({ field: FIELD, header: "Giá trị" })];
  const option = (value: string) =>
    editor()?.querySelector<HTMLElement>(`[data-alias-option="${value}"]`) ?? null;
  function Layer() {
    const cellEdit = useLayerCellEdit("aliases", LAYER, () => {});
    return (
      <SessionRoles roles={["CompanyAdmin"]}>
        <DataRegion
          title="Vùng"
          columns={COLUMNS}
          rows={LAYER.aliases.map((a) => ({ id: a.id, [FIELD]: a.value }))}
          status="ready"
          {...(cellEdit ? { cellEdit } : {})}
        />
      </SessionRoles>
    );
  }
  for (const [how, answer] of [
    ["refused", () => Response.json({}, { status: 403 })],
    ["failed", () => Response.json({}, { status: 500 })],
    ["offline", () => null as unknown as Response],
  ] as [string, () => Response][])
    for (const next of [false, true])
      it(`picked, then left by a press ${next ? "that opens the next one" : "away"}, ${how}: it says so by the spelling`, async () => {
        const held = holding<Response>();
        const asked = vi.fn(() => held.ask());
        vi.stubGlobal("fetch", asked);
        render(<Layer />);
        await P.settle();
        await openCell("a1", FIELD);
        await P.press(option("Active"), "the value Active");
        if (next) await openCell("a2", FIELD);
        else {
          await pressAway();
          expect(editor(), "a press away leaves the list open").toBeNull();
        }
        expect(asked, "a press away chose a value").toHaveBeenCalledTimes(1);
        await held.give(answer());
        expect(told(), "nobody hears that the value was not saved").toHaveLength(1);
        expect(told()[0]).toContain("tam dung");
        if (next) {
          expect(option("Hold"), "the list open now was closed").not.toBeNull();
          expect(P.slot("cell-edit-line"), "the refusal of another spelling").toBeNull();
        }
      });
});

describe("cells · the company's own layer, on its page", () => {
  const FIELD = "CustomField.name";
  /** The page over a server that keeps the names: `cut` lets a save land and loses its answer; reads wait when held. */
  async function page() {
    const kept: Record<string, string> = { huong: "Hướng nhìn", ghi_chu: "Ghi chú" };
    const layer = () => ({
      labels: [],
      fields: Object.entries(kept).map(([code, name], i) => ({
        code,
        name,
        kind: "text",
        options: [],
        position: i + 1,
      })),
      aliases: [],
      pendingUnits: [],
      templates: [],
      pendingProjects: [],
    });
    const sent: string[] = [];
    const [saves, reads] = [holding<"ok" | "cut" | "no">(), holding<Response>()];
    const s = { kept, layer, sent, saves, reads, holdReads: false, readings: 0 };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (!init?.method) {
          s.readings++;
          return s.holdReads ? reads.ask() : Response.json(layer());
        }
        const { name } = JSON.parse(String(init.body)) as { name: string };
        const id = url.split("/").at(-1)!;
        sent.push(`${id}: ${name}`);
        const how = await saves.ask();
        if (how === "no") return Response.json({}, { status: 403 });
        kept[id] = name;
        if (how === "cut") throw new TypeError("Failed to fetch");
        return Response.json({ id });
      }),
    );
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <CompanyLayerScreen part="fields" concepts={["Unit"]} />
      </SessionRoles>,
    );
    await P.settle();
    await P.frame();
    const write = async (id: string, name: string) => {
      await openCell(id, FIELD);
      await P.typeIn(box(), name);
      await press("Enter");
    };
    return { ...s, s, write };
  }
  for (const leave of LEAVE_NAMES)
    it(`saved, the page still being read again: the new words stay in the cell, left by ${leave}`, async () => {
      const { s, sent, saves, write } = await page();
      await write("huong", "Hướng mới");
      s.holdReads = true;
      await saves.give("ok");
      await openCell("huong", FIELD);
      expect(box().value, "the cell shows words that were replaced").toBe("Hướng mới");
      await LEAVES[leave]();
      expect(sent).toEqual(["huong: Hướng mới"]);
    });
  for (const leave of LEAVE_NAMES)
    it(`saved, opened again, then the page comes in under the open cell: nothing goes back over the new words, left by ${leave}`, async () => {
      const { s, layer, sent, saves, reads, write } = await page();
      await write("huong", "Hướng mới");
      s.holdReads = true;
      await saves.give("ok");
      await openCell("huong", FIELD);
      await reads.give(Response.json(layer()));
      await LEAVES[leave]();
      expect(sent, "the old words were written back over the new ones").toEqual([
        "huong: Hướng mới",
      ]);
    });
  it("two saves in a row, the first saved and the next refused, the page not read again: the first stands", async () => {
    const { s, sent, saves, write } = await page();
    await write("huong", "Hướng một");
    await press("Escape");
    await write("huong", "Hướng hai");
    s.holdReads = true;
    await saves.give("ok");
    await press("Escape");
    await saves.give("no");
    await openCell("huong", FIELD);
    expect(box().value, "a name that was saved is shown as if it was not").toBe("Hướng một");
    await P.typeIn(box(), "Hướng nhìn");
    await press("Enter");
    expect(sent, "the name of before, typed on purpose, was not sent").toHaveLength(3);
  });
  it("a page read before the save comes in after it: the cell never goes back to the old words", async () => {
    const { s, layer, sent, saves, reads, write } = await page();
    await write("ghi_chu", "Ghi chú mới");
    s.holdReads = true;
    await saves.give("ok");
    const before = layer();
    await write("huong", "Hướng mới");
    await saves.give("ok");
    // The read of the first save answers only now, with the words of before the second.
    await reads.give(Response.json(before));
    await openCell("huong", FIELD);
    expect(box().value, "an older read brought the old words back").toBe("Hướng mới");
    await press("Enter");
    expect(sent).toHaveLength(2);
  });
  it("saved, then changed again by someone else: the cell shows their words once the page is read", async () => {
    const { s, kept, layer, saves, reads, write } = await page();
    await write("huong", "Hướng mới");
    s.holdReads = true;
    await saves.give("ok");
    kept["huong"] = "Hướng người khác";
    await reads.give(Response.json(layer()));
    await openCell("huong", FIELD);
    expect(box().value, "stuck on the words sent from here").toBe("Hướng người khác");
  });
  for (const leave of LEAVE_NAMES)
    it(`the line cut though the save landed: the page is read again, nothing goes back over it, left by ${leave}`, async () => {
      const { s, sent, saves, write } = await page();
      await write("huong", "Hướng mới");
      await press("Escape");
      await saves.give("cut");
      expect(s.readings, "nobody asked what was kept").toBe(2);
      expect(cellOf("huong", FIELD).textContent).toContain("Hướng mới");
      await openCell("huong", FIELD);
      expect(box().value).toBe("Hướng mới");
      await LEAVES[leave]();
      expect(sent).toHaveLength(1);
    });
  it("the line cut, and the page cannot be read either: the rows and the words typed stay", async () => {
    const { s, saves, reads, write } = await page();
    await write("huong", "Hướng mới");
    s.holdReads = true;
    await saves.give("cut");
    await reads.give(new Response("", { status: 500 }));
    expect(box().value, "typing lost when the page could not be read").toBe("Hướng mới");
    expect(cellOf("ghi_chu", FIELD).textContent).toContain("Ghi chú");
  });
});

describe("cells · the price of the inventory, opened again before its save is answered", () => {
  // The row shows the new price at once and the editor opens on it. Enter with nothing typed sends again only an edit
  // that failed (signed with row bang-hang-du-cot, `khac-o-mo-gui-lai`); a saved one is not written a second time.
  for (const leave of LEAVE_NAMES)
    it(`nothing typed, left by ${leave}: written once, the new price stays`, async () => {
      let give = () => {};
      P.doors.change = (id) =>
        new Promise((ok) => {
          give = () => {
            const l = P.DATA.current.find((x) => x.id === id)!;
            ok(Response.json({ listing: { ...l, listPrice: 5_000_000_000, version: 99 } }));
          };
        });
      await P.openPage(Page as never, "");
      await openCell(P.HERE, "Listing.listPrice");
      await P.typeIn(box(), "5 tỷ");
      await press("Enter");
      await openCell(P.HERE, "Listing.listPrice");
      expect(box().value).toBe("5.000.000.000");
      await act(async () => give());
      await P.settle();
      await LEAVES[leave]();
      expect(P.calls.writes).toHaveLength(1);
      expect(cellOf(P.HERE, "Listing.listPrice").textContent).toContain("5 tỷ");
    });
});

describe("cells · one editor to the next in the same row", () => {
  const A = "Contact.fullName";
  const B = "CustomField.name";
  function Own({ session }: { session: CellEditSession }) {
    const [text, setText] = useState(String(session.row[session.field]));
    return <Input autoFocus value={text} onChange={(e) => setText(e.target.value)} />;
  }
  it("the next cell starts from its own value, never from the words of the one before", async () => {
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <DataRegion
          title="Vùng"
          columns={[
            typedColumn({ field: A, header: "Một" }),
            typedColumn({ field: B, header: "Hai" }),
          ]}
          rows={[{ id: "r", [A]: "chữ một", [B]: "chữ hai" } as GridRow]}
          status="ready"
          cellEdit={{
            action: "editCompanyLayer",
            fields: [A, B],
            label: () => "sửa",
            render: (session) => <Own session={session} />,
          }}
        />
      </SessionRoles>,
    );
    await P.settle();
    await openCell("r", A);
    await P.typeIn(box(), "gõ dở");
    // Straight from one to the other: no press outside comes first, so the editor before is not closed.
    const next = cellOf("r", B);
    await act(async () => {
      fireEvent.mouseDown(next);
      fireEvent.mouseUp(next);
    });
    await act(async () => void fireEvent.doubleClick(next));
    expect(box().value, "the words of one cell stood in the next of its row").toBe("chữ hai");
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
