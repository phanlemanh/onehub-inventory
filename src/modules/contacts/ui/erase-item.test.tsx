// @vitest-environment jsdom
// Row 18b (sua-go-xoa-du-lieu, AC-1, AC-4): the erase item on the Contacts screen. The grid runs over the sample door:
// a team lead finds the item last in a contact's «…» and the erased contact leaves the grid with one call of the door;
// a list agent has no such item, and neither has anyone on a page that lends no erase words.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "..";

import type { ContactListItem } from "../contacts";

import { CONTACTS_COPY } from "./contacts-copy";
import { ContactsGrid, type ContactsWords } from "./contacts-grid";
import { httpContactsDoor, sampleContactsDoor, type ContactsDoor } from "./contacts-door";

// The label table itself (ontology/labels.yaml, drawn by make gen); the page reads the same words through label().
const label = (code: string) => LABELS[code as ConceptCode].pref;

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/proto/lien-he-tren-luoi",
  useSearchParams: () => new URLSearchParams(),
}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  toastMock.mockClear();
  toastMock.error.mockClear();
  toastMock.success.mockClear();
  window.history.replaceState(null, "", "/");
});

/** Every message the notices said, whatever their kind. */
const said = () =>
  [...toastMock.mock.calls, ...toastMock.error.mock.calls, ...toastMock.success.mock.calls].map(
    (c) => String(c[0]),
  );

const WORDS: ContactsWords = {
  contact: label("Contact"),
  newContact: label("NewContact"),
  draftBadge: label("DraftBadge"),
  discardDraftQuestion: label("DiscardDraftQuestion"),
  discardDraft: label("DiscardDraft"),
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  contactTypes: label("ContactTypes"),
  phones: label("ContactPhones"),
  ownerOf: label("OwnerOfUnits"),
  createdBy: label("CreatedByMember"),
  createdAt: label("OriginalEntryTimestamp"),
  ownerMember: label("ContactOwnerMember"),
  email: label("ContactEmail"),
  leadSource: label("LeadSource"),
  notes: label("ContactNotes"),
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
};

const listingIds = Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`);

function sample(scope: "own" | "company") {
  const s = sampleContactRows({
    data: buildSampleContacts({ companyId: "company-a", listingIds }),
    unitOf: (id) => id.replace("listing-", "U"),
    scope,
    seesOwnerPhones: scope === "company",
  });
  let n = 0;
  const inner = sampleContactsDoor(s, () => `new-${++n}`);
  const calls: [string, number, string][] = [];
  const door: ContactsDoor = {
    ...inner,
    erase: async (id, version, requestedOn) => {
      calls.push([id, version, requestedOn]);
      return inner.erase(id, version, requestedOn);
    },
  };
  return { first: s.rows[0]!, door, calls };
}

function draw(role: Role, door: ContactsDoor, words: ContactsWords = WORDS) {
  return render(
    <SessionRoles roles={[role]}>
      <ContactsGrid
        door={door}
        words={words}
        state="ready"
        title={label("Contact")}
        pageTitle={label("Contact")}
      />
    </SessionRoles>,
  );
}

/** Opens the «…» of the contact named `name` and gives the words of its items, in order. */
async function itemsOf(name: string): Promise<string[]> {
  const more = await screen.findAllByRole("button", { name: (n: string) => n.includes(name) });
  await act(async () => {
    fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
  });
  return (await screen.findAllByRole("menuitem")).map((el) => el.textContent ?? "");
}

describe("the erase item of the Contacts screen (row 18b)", () => {
  it("a team lead finds it last; the erased contact leaves the grid after one call", async () => {
    const { first, door, calls } = sample("company");
    draw("TeamLead", door);
    const items = await itemsOf(first.fullName);
    expect(items.at(-1)).toBe(WORDS.erase);
    // Last and red, behind the line, like every removing item.
    expect(screen.getAllByRole("menuitem").at(-1)!.getAttribute("data-variant")).toBe(
      "destructive",
    );
    expect(document.querySelector('[data-action="eraseContactPersonalData"]')).not.toBeNull();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("menuitem").at(-1)!);
    });
    const day = (await screen.findByLabelText(WORDS.requestedOn!)) as HTMLInputElement;
    fireEvent.change(day, { target: { value: "2026-12-01" } });
    fireEvent.click(screen.getByRole("button", { name: WORDS.erase }));
    await waitFor(() => expect(calls).toEqual([[first.id, first.version, "2026-12-01"]]));
    await waitFor(() =>
      expect(screen.queryAllByText(first.fullName, { exact: false })).toEqual([]),
    );
  });

  it("a list agent has no erase item", async () => {
    const { first, door } = sample("own");
    draw("ListAgent", door);
    expect(await itemsOf(first.fullName)).not.toContain(WORDS.erase);
    expect(document.querySelector('[data-action="eraseContactPersonalData"]')).toBeNull();
  });

  it("a page that lends no erase words draws no erase item, even for a team lead", async () => {
    const { first, door } = sample("company");
    const { erase: _erase, requestedOn: _day, ...without } = WORDS;
    draw("TeamLead", door, without);
    expect(await itemsOf(first.fullName)).not.toContain(WORDS.erase);
    expect(document.querySelector('[data-action="eraseContactPersonalData"]')).toBeNull();
  });

  // What is read here is the page's source; that the item is drawn on /contacts is measured in the browser, by «xoá tên
  // và số» of tests/e2e and tests/e2e-db (S4-r6 t14).
  it("the source of the Contacts page's words holds both erase words", () => {
    const root = join(__dirname, "..", "..", "..", "..");
    const text = readFileSync(join(root, "src/app/(app)/contacts/contacts-words.ts"), "utf8");
    const words =
      /export const CONTACTS_WORDS: ContactsWords = \{[\s\S]*?\n\};/.exec(text)?.[0] ?? "";
    expect(words).not.toBe("");
    expect(words).toContain('erase: label("EraseContactPersonalData")');
    expect(words).toContain('requestedOn: label("EraseRequestedOn")');
  });

  // Hỏi-10 (owner, 14/12): a removed contact is reached by its whole number typed in the number column's filter.
  it("a team lead's whole number of a removed contact shows that row with the erase item alone; erasing drops it", async () => {
    const { first, door } = sample("company");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01", version: 7 };
    const erased: [string, number][] = [];
    const withRemoved: ContactsDoor = {
      ...door,
      lookup: async () => ({ kind: "removed", row: removed }),
      erase: async (id, version) => {
        erased.push([id, version]);
        return { kind: "erased" };
      },
    };
    draw("TeamLead", withRemoved);
    const filter = (await screen.findByRole("textbox", {
      name: `Lọc cột ${WORDS.phones}`,
    })) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(filter, { target: { value: "0900 000 099" } });
    });
    expect(await itemsOf(removed.fullName)).toEqual([WORDS.erase]);
    // Hỏi-10: the removed contact's row reads muted, apart from the active ones.
    const removedRow = screen.getAllByText(removed.fullName, { exact: false })[0]!.closest("tr");
    expect(removedRow?.querySelector("[data-row-muted]")).not.toBeNull();
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(1);
    await act(async () => {
      fireEvent.click(screen.getAllByRole("menuitem").at(-1)!);
    });
    fireEvent.click(await screen.findByRole("button", { name: WORDS.erase }));
    await waitFor(() => expect(erased).toEqual([["removed-1", 7]]));
    await waitFor(() =>
      expect(screen.queryAllByText(removed.fullName, { exact: false })).toEqual([]),
    );
  });

  // S4-r6 t3: two team leads erase the same person. The later one is told it was done, and the person's name leaves
  // their screen at once, from the faded row of a removed contact as from the grid.
  it("a removed contact someone else erased meanwhile leaves the screen with the dialog, and one line says why", async () => {
    const { first, door } = sample("company");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01", version: 7 };
    draw("TeamLead", {
      ...door,
      lookup: async () => ({ kind: "removed", row: removed }),
      erase: async () => ({ kind: "refused", why: "erased" }),
    });
    const filter = (await screen.findByRole("textbox", {
      name: `Lọc cột ${WORDS.phones}`,
    })) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(filter, { target: { value: "0900 000 099" } });
    });
    expect(await itemsOf(removed.fullName)).toEqual([WORDS.erase]);
    await act(async () => {
      fireEvent.click(screen.getAllByRole("menuitem").at(-1)!);
    });
    fireEvent.click(await screen.findByRole("button", { name: WORDS.erase }));
    await waitFor(() => expect(said()).toEqual([CONTACTS_COPY.erase.already(WORDS.erase!)]));
    expect(document.body.textContent).not.toContain(removed.fullName);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a list agent's lookup never shows a removed row, even if a door answered one", async () => {
    const { first, door } = sample("own");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01" };
    draw("ListAgent", { ...door, lookup: async () => ({ kind: "removed", row: removed }) });
    const filter = (await screen.findByRole("textbox", {
      name: `Lọc cột ${WORDS.phones}`,
    })) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(filter, { target: { value: "0900 000 099" } });
    });
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryAllByText(removed.fullName, { exact: false })).toEqual([]);
  });
});

// S4-r6 t3, the whole class (0056 L2, L3): a person is erased by someone else while this screen still holds their name
// and number tail. Every command that names them hears 409 erased, whichever it was, and all of that leaves the screen:
// the row, the record, the dialog, the cell being edited. The grid runs over the real door, the server is a stand-in.
describe("đã xoá ở nơi khác: every command on a person someone else erased takes them off the screen", () => {
  const GONE = "[Tên] Người Đã Xoá";
  const KEPT = "[Tên] Người Còn Lại";
  const item = (id: string, fullName: string, phoneTail: string): ContactListItem => ({
    id,
    fullName,
    contactTypes: ["Buyer"],
    phoneTail,
    phoneCount: 1,
    ownerListings: [],
    createdBy: "[Tên] LA",
    createdAt: "2026-12-07T00:00:00.000Z",
    ownerMember: "[Tên] LA",
    ownerMemberId: "m-la",
    email: "",
    leadSource: null,
    notes: "",
    mine: true,
    canReveal: true,
    canEdit: true,
    version: 1,
  });

  /** The server of a person erased meanwhile: 409 erased to `erasedAt`, the list without them, numbers otherwise. */
  function screenWhere(erasedAt: RegExp) {
    const sent: string[] = [];
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url)}`;
      sent.push(what);
      const [status, body] = erasedAt.test(what)
        ? [409, { error: "erased" }]
        : what === "GET /api/v1/contacts"
          ? [200, { contacts: [item("b", KEPT, "022")] }]
          : [200, { phones: ["0900000011"] }];
      return new Response(JSON.stringify(body), { status: status as number });
    }) as unknown as typeof fetch;
    const door = httpContactsDoor([item("a", GONE, "011"), item("b", KEPT, "022")], (id) => id, {
      fetch: fetchStub,
      online: () => true,
    });
    draw("TeamLead", door);
    return sent;
  }
  const press = async (el: Element) => {
    await act(async () => {
      fireEvent.click(el);
    });
  };
  const choose = async (name: string, word: string) => {
    await itemsOf(name);
    await press(screen.getAllByRole("menuitem").find((el) => el.textContent === word)!);
  };
  const inDialog = async (slot: string, word: string) => {
    const box = await waitFor(() => {
      const el = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      expect(el).not.toBeNull();
      return el!;
    });
    const name = word.toLocaleLowerCase("vi");
    await press(
      within(box)
        .getAllByRole("button")
        .find((b) => b.textContent!.toLocaleLowerCase("vi").includes(name))!,
    );
  };

  /** The record's own edit button, which reveals the numbers first. */
  const beginEdit = async () => {
    await press(document.querySelector('[data-record-open="a"]')!);
    await waitFor(() => expect(document.querySelector('[data-slot="record-edit"]')).not.toBeNull());
    await press(document.querySelector('[data-slot="record-edit"]')!);
  };

  const COMMANDS: Record<string, { at: RegExp; run: () => Promise<void> }> = {
    erase: {
      at: /^POST .*\/a\/erase$/,
      run: async () => {
        await choose(GONE, WORDS.erase!);
        await press(await screen.findByRole("button", { name: WORDS.erase }));
      },
    },
    remove: {
      at: /^DELETE .*\/a$/,
      run: async () => {
        await choose(GONE, WORDS.remove);
        await inDialog("confirm-change", WORDS.remove);
      },
    },
    reveal: {
      at: /^POST .*\/a\/reveal$/,
      run: async () => {
        await press(document.querySelector('[data-record-open="a"]')!);
        await press(await screen.findByRole("button", { name: WORDS.reveal }));
      },
    },
    "edit, refused as it opens": {
      at: /^POST .*\/a\/reveal$/,
      run: beginEdit,
    },
    "edit, refused on save": {
      at: /^PATCH .*\/a$/,
      run: async () => {
        await beginEdit();
        await screen.findByDisplayValue(GONE);
        await press(document.querySelector('[data-slot="record-edit-save"]')!);
      },
    },
    "merge, the person kept": {
      at: /^POST .*\/a\/merge$/,
      run: async () => {
        await choose(GONE, WORDS.mergeWith);
        const dialog = await screen.findByRole("dialog", { name: WORDS.merge });
        await press(within(dialog).getByText(KEPT));
        await press(within(dialog).getByRole("button", { name: WORDS.merge }));
      },
    },
    "merge, the person folded in": {
      at: /^POST .*\/b\/merge$/,
      run: async () => {
        await choose(KEPT, WORDS.mergeWith);
        const dialog = await screen.findByRole("dialog", { name: WORDS.merge });
        await press(within(dialog).getByText(GONE));
        await press(within(dialog).getByRole("button", { name: WORDS.merge }));
      },
    },
    "rename in the cell": {
      at: /^PATCH .*\/a$/,
      run: async () => {
        const cell = document
          .querySelector('[data-record-open="a"]')!
          .closest("tr")!
          .querySelector('td[data-col-id="Contact.fullName"]')!;
        await act(async () => {
          fireEvent.mouseDown(cell, { button: 0 });
          fireEvent.mouseUp(cell, { button: 0 });
        });
        await waitFor(() => expect(cell.hasAttribute("data-cell-focused")).toBe(true));
        await act(async () => {
          fireEvent.doubleClick(cell);
        });
        const box = await screen.findByRole("textbox", { name: WORDS.fullName });
        fireEvent.change(box, { target: { value: `${GONE} Mới` } });
        await act(async () => {
          fireEvent.keyDown(box, { key: "Enter" });
        });
      },
    },
  };

  it.each(Object.keys(COMMANDS))("%s", async (name) => {
    const { at, run } = COMMANDS[name]!;
    const sent = screenWhere(at);
    // Control: before the command the person is on the screen, name and last three digits.
    expect(document.body.textContent).toContain(GONE);
    expect(document.body.textContent).toContain("011");
    await run();
    await waitFor(() => expect(sent.filter((w) => at.test(w))).toHaveLength(1));
    await waitFor(() => expect(document.body.textContent).not.toContain(GONE));
    expect(document.body.textContent).not.toContain("011");
    expect(document.body.innerHTML).not.toContain("0900000011");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    // One line says what happened, without the name; the other contact stays.
    expect(said()).toEqual([CONTACTS_COPY.erase.already(WORDS.erase!)]);
    expect(document.body.textContent).toContain(KEPT);
    expect(sent.filter((w) => at.test(w))).toHaveLength(1);
  });
});
