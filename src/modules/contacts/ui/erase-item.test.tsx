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
import { FRAME_COPY } from "@/components/templates/frame-copy";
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
import { firstStep, unfinishedAfter } from "./erase-steps";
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
      lookup: async () => ({ kind: "removed", rows: [removed], more: false }),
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

  // S4-r8 t6: the number typed to see whether anyone else still holds it. A lookup that failed is not «no one».
  it.each([
    ["offline", CONTACTS_COPY.lookupFailed.offline],
    ["expired", CONTACTS_COPY.lookupFailed.expired],
    ["fault", CONTACTS_COPY.lookupFailed.failed],
  ] as const)(
    "còn liên hệ cùng số: a whole number the server could not look up (%s) says so beside the grid until «Thử lại» finds the removed contact",
    async (why, words) => {
      const { first, door } = sample("company");
      const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01", version: 7 };
      const asked: string[] = [];
      draw("TeamLead", {
        ...door,
        lookup: async (digits) => {
          asked.push(digits);
          return asked.length === 1
            ? { kind: "refused", why }
            : { kind: "removed", rows: [removed], more: false };
        },
      });
      const filter = (await screen.findByRole("textbox", {
        name: `Lọc cột ${WORDS.phones}`,
      })) as HTMLInputElement;
      await act(async () => {
        fireEvent.change(filter, { target: { value: "0900 000 099" } });
      });
      const line = await screen.findByRole("alert");
      expect(line.textContent).toContain(words);
      expect(screen.queryAllByText(removed.fullName, { exact: false })).toEqual([]);
      await act(async () => {
        fireEvent.click(within(line).getByRole("button", { name: FRAME_COPY.retry }));
      });
      expect(asked, "the same number is asked again").toEqual(["0900000099", "0900000099"]);
      expect(await itemsOf(removed.fullName)).toEqual([WORDS.erase]);
      expect(screen.queryByRole("alert")).toBeNull();
    },
  );

  it("còn liên hệ cùng số: the line of a failed lookup leaves with the number it was about", async () => {
    const { door } = sample("company");
    draw("TeamLead", { ...door, lookup: async () => ({ kind: "refused", why: "fault" }) });
    // Found again each time: the grid draws its heads anew when no row is left.
    const type = async (value: string) => {
      const filter = await screen.findByRole("textbox", { name: `Lọc cột ${WORDS.phones}` });
      await act(async () => {
        fireEvent.change(filter, { target: { value } });
      });
    };
    await type("0900 000 099");
    await screen.findByRole("alert");
    await type("");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  // S4-r6 t3: two team leads erase the same person. The later one is told it was done, and the person's name leaves
  // their screen at once, from the faded row of a removed contact as from the grid. Row 18e: that erase may have been
  // one's own whose answer was lost, so who it marked is read from the server and said, and drawn (was: «its numbers
  // were not looked up», a count of the person's numbers).
  it("a removed contact someone else erased meanwhile leaves the screen with the dialog, and one line says why and who is due", async () => {
    const { first, door } = sample("company");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01", version: 7 };
    const marked = {
      ...first,
      id: "removed-2",
      fullName: "[Tên] Chủ đã gỡ 02",
      eraseDueOn: "2026-12-12",
    };
    let lookups = 0;
    draw("TeamLead", {
      ...door,
      // Asked again once the person is gone (S4-r11 t5), the server names nobody.
      lookup: async () =>
        lookups++ === 0 ? { kind: "removed", rows: [removed], more: false } : { kind: "none" },
      erase: async () => ({ kind: "refused", why: "erased" }),
      refresh: async () => ({
        ok: true,
        due: { rows: [marked], more: false, since: "2026-12-12" },
      }),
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
    // S4-r9 t5: and what that erase left was told to someone else, so the line never sounds done.
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.already(WORDS.erase!)} ${CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-12" })}`,
      ]),
    );
    expect(document.body.textContent).not.toContain(removed.fullName);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(await itemsOf(marked.fullName)).toEqual([WORDS.erase]);
  });

  // S4-r7 t13: the team lead, over the same door, is the control: the door is asked and its answer does draw the row.
  it.each([
    ["TeamLead", true],
    ["ListAgent", false],
  ] as const)("%s: a removed row a door answered shows — %s", async (role, shows) => {
    const { first, door } = sample("own");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01" };
    const answered = vi.fn();
    const lookup = async () => {
      setTimeout(answered, 0);
      return { kind: "removed" as const, rows: [removed], more: false };
    };
    draw(role, { ...door, lookup });
    const filter = (await screen.findByRole("textbox", {
      name: `Lọc cột ${WORDS.phones}`,
    })) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(filter, { target: { value: "0900 000 099" } });
    });
    // The answer is out and the screen had a turn to draw it.
    await waitFor(() => expect(answered).toHaveBeenCalledTimes(1));
    await act(async () => {});
    expect(screen.queryAllByText(removed.fullName, { exact: false }).length > 0).toBe(shows);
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
        // Control of the scan below: the whole number is on the screen, as the screen writes it.
        await screen.findByDisplayValue("0900 000 011");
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
    expect(document.body.innerHTML).not.toMatch(/0900 ?000 ?011/);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    // One line says what happened, without the name; the other contact stays. Heard by an erase, it may be one's own
    // whose answer was lost (S4-r9 t5): row 18e reads who is due from the server instead of guessing (was: «the number
    // was not looked up»), and the server here names nobody, so nothing more is said.
    const already = CONTACTS_COPY.erase.already(WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([already]));
    if (name === "erase")
      expect(sent.at(-1), "the server is asked who is due").toBe("GET /api/v1/contacts");
    expect(document.body.textContent).toContain(KEPT);
    expect(sent.filter((w) => at.test(w))).toHaveLength(1);
  });
});

// S4-r7 t7 (0056 L2): a removed contact may keep the number of the person just erased. The screen then never says it is
// done: it opens the next one, and leaves the rest on the grid when the team lead stops. The grid runs over the real
// door; the stand-in server holds contacts with one number. Row 18e: it follows contacts-http.ts — an erase marks those
// of the same number in the server (`marks`), every erase answer and GET /api/v1/contacts name who is due, and the
// lookup answers every removed contact of the number.
describe("còn liên hệ cùng số: the screen goes through every contact with the number before it says done", () => {
  const NUMBER = "0900000011";
  const item = (id: string, over: Partial<ContactListItem> = {}): ContactListItem => ({
    id,
    fullName: `[Tên] ${id}`,
    contactTypes: ["Seller"],
    phoneTail: "011",
    phoneCount: 1,
    ownerListings: [],
    createdBy: "[Tên] LA",
    createdAt: "2026-12-07T00:00:00.000Z",
    ownerMember: "[Tên] LA",
    ownerMemberId: "m-la",
    email: "",
    leadSource: null,
    notes: "",
    mine: false,
    canReveal: true,
    canEdit: true,
    version: 1,
    ...over,
  });
  type Sent = { what: string; body: Record<string, unknown> };
  /** An erase answer: status and body, or a thrown fetch (the answer lost on the way) after the server did it. */
  type Answer = () => [number, unknown] | "lost";

  /**
   * `answers` gives the erase answer of each id. An erase that went through (200, «lost», or 409 erased for someone
   * erased before) marks `marks[id]` with the day it sent; a 200 answer without `left` names who is due, as dueOf does.
   */
  function world(
    active: ContactListItem[],
    removed: ContactListItem[],
    answers: Record<string, Answer>,
    marks: Record<string, string[]> = {},
    /** Row 18f: the question «erased?» after a lost answer is lost too. */
    checkLost = false,
  ) {
    const sent: Sent[] = [];
    const gone = new Set<string>();
    // Row 18f: whom the server erased, so GET …/erase answers as contacts-http.ts does.
    const erased = new Set<string>();
    const due = new Map<string, string>();
    const dueRows = () =>
      removed
        .filter((c) => due.has(c.id) && !gone.has(c.id))
        .map((c) => ({ ...c, eraseDueOn: due.get(c.id)! }));
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      sent.push({ what, body });
      const id = /\/([^/]+)\/erase$/.exec(what)?.[1];
      const rows = dueRows();
      let answer: [number, unknown] = [
        200,
        {
          contacts: active.filter((c) => !gone.has(c.id)),
          ...(rows.length > 0 ? { due: { rows, more: false, since: rows[0]!.eraseDueOn } } : {}),
        },
      ];
      if (id && what.startsWith("GET ")) {
        if (checkLost) throw new TypeError("the connection closed");
        answer = [200, { erased: erased.has(id) }];
      } else if (what === "POST /lookup") {
        const all = removed.filter((c) => !gone.has(c.id));
        answer = [200, all.length > 0 ? { id: null, removed: all } : { id: null }];
      } else if (id) {
        const got = answers[id]!();
        const done = got === "lost" || got[0] === 200;
        if (done || (got[1] as { error?: string }).error === "erased") {
          gone.add(id);
          erased.add(id);
          for (const m of marks[id] ?? [])
            if (!gone.has(m) && !(due.get(m)! <= String(body.requestedOn)))
              due.set(m, String(body.requestedOn));
        }
        if (got === "lost") throw new TypeError("the connection closed");
        const told = got[1] as Record<string, unknown>;
        const left = dueRows();
        answer =
          got[0] === 200 && "version" in told && !("left" in told)
            ? [got[0], { ...told, ...(left.length > 0 ? { left } : {}) }]
            : got;
        // Removed by a colleague meanwhile: off the list.
        if ((told as { gone?: string }).gone) gone.add(id);
      } else if (what.startsWith("DELETE /"))
        answer = answers[what.slice("DELETE /".length)]!() as [number, unknown];
      return new Response(JSON.stringify(answer[1]), { status: answer[0] });
    }) as unknown as typeof fetch;
    draw(
      "TeamLead",
      httpContactsDoor(active, (id) => id, { fetch: fetchStub, online: () => true }),
    );
    return sent;
  }
  // Row 18f: the read-only GET …/erase that asks after a lost answer is not an erase.
  const erases = (sent: Sent[]) =>
    sent.filter((s) => s.what.startsWith("POST ") && s.what.endsWith("/erase"));
  const choose = async (name: string) => {
    expect(await itemsOf(name)).toContain(WORDS.erase);
    await act(async () => {
      fireEvent.click(
        screen.getAllByRole("menuitem").find((el) => el.textContent === WORDS.erase)!,
      );
    });
  };
  /** The dialog that is open now, once it names `name`. */
  const boxOf = (name: string) =>
    waitFor(() => {
      const box = document.querySelector<HTMLElement>('[data-slot="contact-erase"]');
      expect(box?.textContent ?? "").toContain(name);
      return box!;
    });
  const pressIn = async (name: string, word: string) => {
    const box = await boxOf(name);
    await act(async () => {
      fireEvent.click(within(box).getByRole("button", { name: word }));
    });
  };
  const typeNumber = async (found = 1) => {
    const filter = await screen.findByRole("textbox", { name: `Lọc cột ${WORDS.phones}` });
    await act(async () => {
      fireEvent.change(filter, { target: { value: NUMBER } });
    });
    await waitFor(() => expect(document.querySelectorAll("[data-row-muted]").length).toBe(found));
  };
  const DONE = CONTACTS_COPY.erase.done(WORDS.erase!);

  it("an active contact with two removed ones: each is opened in turn with the day kept, and «done» is said once, at the end", async () => {
    const [b, c] = [item("old-1", { version: 4 }), item("old-2", { version: 6 })];
    const sent = world(
      [item("a")],
      [b, c],
      {
        a: () => [200, { version: 2 }],
        "old-1": () => [200, { version: 5 }],
        "old-2": () => [200, { version: 7 }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    expect((await boxOf("[Tên] old-1")).textContent).toContain(CONTACTS_COPY.erase.sameNumber(2));
    expect(said()).toEqual([]);
    await pressIn("[Tên] old-1", WORDS.erase!);
    expect((await boxOf("[Tên] old-2")).textContent).toContain(CONTACTS_COPY.erase.sameNumber(1));
    expect(said()).toEqual([]);
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent)).toEqual([
      { what: "POST /a/erase", body: { version: 1, requestedOn: "2026-12-01" } },
      { what: "POST /old-1/erase", body: { version: 4, requestedOn: "2026-12-01" } },
      { what: "POST /old-2/erase", body: { version: 6, requestedOn: "2026-12-01" } },
    ]);
    expect(document.querySelector('[data-slot="contact-erase"]')).toBeNull();
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(0);
  });

  // Row ZL-4: the one erased is found behind a contact in use, with another number. It is named, never called
  // «đã gỡ mang cùng số», and it keeps its own row with everything a contact in use can do.
  it("a contact in use that the same person is behind: named, kept in its row, and «done» only after it", async () => {
    const day = "2026-12-01";
    const still = item("dang-dung", { version: 3, phoneTail: "022" });
    const gone = new Set<string>();
    const sent: Sent[] = [];
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      sent.push({ what, body });
      const id = /^POST \/([^/]+)\/erase$/.exec(what)?.[1];
      if (id) gone.add(id);
      const left = gone.has("a") && !gone.has("dang-dung");
      const answer =
        what === "POST /lookup"
          ? { id: null, removed: gone.has("a") ? [] : [item("a")] }
          : { version: 9, ...(left ? { left: [{ ...still, eraseDueOn: day, inUse: true }] } : {}) };
      return new Response(JSON.stringify(answer), { status: 200 });
    }) as unknown as typeof fetch;
    draw(
      "TeamLead",
      httpContactsDoor([still], (id) => id, { fetch: fetchStub, online: () => true }),
    );
    await typeNumber();
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), { target: { value: day } });
    await pressIn("[Tên] a", WORDS.erase!);
    const line = "Người này còn ở liên hệ [Tên] dang-dung. Xoá cả liên hệ ấy thì mới hết.";
    const box = await boxOf("[Tên] dang-dung");
    expect(box.textContent).toContain(line);
    expect(box.textContent).not.toContain("đã gỡ");
    await pressIn("[Tên] dang-dung", "Thôi");
    await waitFor(() => expect(said()).toEqual([line]));
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(0);
    // The filter still holds the first number, which this contact does not have.
    const filter = await screen.findByRole("textbox", { name: `Lọc cột ${WORDS.phones}` });
    await act(async () => {
      fireEvent.change(filter, { target: { value: "" } });
    });
    const items = await itemsOf("[Tên] dang-dung");
    expect(items).toEqual(expect.arrayContaining([WORDS.edit, WORDS.erase]));
    await act(async () => {
      fireEvent.click(screen.getAllByRole("menuitem").at(-1)!);
    });
    expect((await boxOf("[Tên] dang-dung")).textContent).toContain(line);
    expect(((await screen.findByLabelText(WORDS.requestedOn!)) as HTMLInputElement).value).toBe(
      day,
    );
    await pressIn("[Tên] dang-dung", WORDS.erase!);
    await waitFor(() => expect(said().filter((l) => l === DONE)).toHaveLength(1));
    expect(erases(sent)).toEqual([
      { what: "POST /a/erase", body: { version: 1, requestedOn: day, phone: NUMBER } },
      { what: "POST /dang-dung/erase", body: { version: 3, requestedOn: day, phone: NUMBER } },
    ]);
  });

  /**
   * Last week D was erased and marked E, in use, and R, removed; the team lead stopped. The page opens again, and Z,
   * somebody else, asks to be erased. The server names everyone due and says who this erase did not mark.
   */
  function earlierRequest(marks: readonly string[] = [], lost = false) {
    const week = "2026-12-10";
    const E = item("e", { version: 3, phoneTail: "022", eraseDueOn: week, inUse: true });
    const R = item("r", { eraseDueOn: week });
    const Q = item("q", { eraseDueOn: "2026-12-17" });
    const N = item("n", { version: 5, phoneTail: "044", eraseDueOn: TODAY, inUse: true });
    const plain = ({ eraseDueOn: _day, inUse: _use, ...row }: typeof E) => row;
    const gone = new Set<string>();
    const sent: Sent[] = [];
    const dueNow = () =>
      [E, R, Q, ...(gone.has("z") && marks.includes("n") ? [N] : [])].filter(
        (r) => !gone.has(r.id),
      );
    const listed = [item("z", { phoneTail: "033" }), plain(E), plain(N)];
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      sent.push({ what, body: init?.body ? JSON.parse(String(init.body)) : {} });
      const id = /^POST \/([^/]+)\/erase$/.exec(what)?.[1];
      if (id) gone.add(id);
      const left = dueNow();
      if (id && lost) return new Response("", { status: 200 });
      const others = left.map((r) => r.id).filter((r) => !(id === "z" && marks.includes(r)));
      const answer = id
        ? { version: 9, left, ...(others.length > 0 ? { others } : {}) }
        : {
            contacts: listed.filter((c) => !gone.has(c.id)),
            due: { rows: left, more: false, since: week },
          };
      return new Response(JSON.stringify(answer), { status: 200 });
    }) as unknown as typeof fetch;
    const door = httpContactsDoor(listed, (id) => id, { fetch: fetchStub, online: () => true });
    render(
      <SessionRoles roles={["TeamLead"]}>
        <ContactsGrid
          door={door}
          words={WORDS}
          state="ready"
          title={label("Contact")}
          pageTitle={label("Contact")}
          due={{
            rows: [E, R, Q].map(({ ownerListings: _o, canEdit: _c, ...r }) => ({
              ...r,
              ownerOf: [],
            })),
            more: false,
            since: week,
          }}
        />
      </SessionRoles>,
    );
    return { sent };
  }
  const TODAY = "2026-12-20";
  const STILL = (id: string) => CONTACTS_COPY.erase.stillAt(`[Tên] ${id}`);
  const sendZ = async () => {
    await choose("[Tên] z");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: TODAY },
    });
    await pressIn("[Tên] z", WORDS.erase!);
  };
  const dayIn = async (name: string) =>
    (within(await boxOf(name)).getByLabelText(WORDS.requestedOn!) as HTMLInputElement).value;

  it("one who waits from another request: no box opens on them, nothing says they are the one just erased", async () => {
    const { sent } = earlierRequest();
    // The page itself says who waits, as after any reload.
    await waitFor(() => expect(said()[0]).toContain(STILL("e")));
    await sendZ();
    await waitFor(() => expect(said().at(-1)).toBe(CONTACTS_COPY.erase.thisOne));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(said().slice(1).join()).not.toContain("Người này còn ở");
    expect(erases(sent)).toHaveLength(1);
    // Each stays where row 18e left it, with its own day.
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2);
    await choose("[Tên] e");
    expect((await boxOf("[Tên] e")).textContent).not.toContain("Người này còn ở");
    expect(await dayIn("[Tên] e")).toBe("2026-12-10");
    await pressIn("[Tên] e", "Thôi");
    await choose("[Tên] r");
    expect(await dayIn("[Tên] r")).toBe("2026-12-10");
    // Q waits from a third request: R's box counts R alone, and Q's does not open after it.
    expect((await boxOf("[Tên] r")).textContent).toContain(CONTACTS_COPY.erase.sameNumber(1));
    await pressIn("[Tên] r", WORDS.erase!);
    await waitFor(() => expect(erases(sent)).toHaveLength(2));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await choose("[Tên] q");
    expect(await dayIn("[Tên] q")).toBe("2026-12-17");
  });

  it("this erase names one in use, others wait from before: only that one opens, with the day just sent", async () => {
    const { sent } = earlierRequest(["n"]);
    await sendZ();
    expect((await boxOf("[Tên] n")).textContent).toContain(STILL("n"));
    expect(await dayIn("[Tên] n")).toBe(TODAY);
    await pressIn("[Tên] n", WORDS.erase!);
    await waitFor(() => expect(erases(sent)).toHaveLength(2));
    await waitFor(() => expect(said().at(-1)).toBe(CONTACTS_COPY.erase.thisOne));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(said().filter((l) => l === DONE)).toEqual([]);
  });

  it("past the server's limit, only others stay unnamed: nothing says more of this request are left", () => {
    const row = (id: string) => ({ ...item(id), ownerOf: [] });
    const step = firstStep(row("z"));
    const left = [row("q")];
    const rest = { requestedOn: TODAY, left, more: true };
    expect(unfinishedAfter(step, { ...rest, others: ["q"] })).toBeNull();
    // All fifty named are of this request: those left out may be too.
    expect(unfinishedAfter(step, rest)).toMatchObject({ left: 1, more: true });
  });

  it("the answer was lost: who is due is read again, and the one in use from before is not called «người này»", async () => {
    earlierRequest([], true);
    await waitFor(() => expect(said()).toHaveLength(1));
    await sendZ();
    await waitFor(() => expect(said().length).toBeGreaterThan(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(said().at(-1)).toContain(CONTACTS_COPY.erase.thisOne);
    expect(said().slice(1).join()).not.toContain("Người này còn ở");
  });

  it("one removed and one in use wait together: the removed is counted, the one in use is named", async () => {
    const words = CONTACTS_COPY.erase.unfinished({
      left: 1,
      inUse: ["[Tên] dang-dung"],
      more: false,
      since: "2026-12-16",
    });
    expect(words).toBe(
      `${CONTACTS_COPY.erase.stillAt("[Tên] dang-dung")} ${CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-16" })}`,
    );
  });

  it("stopping half way says how many stay, and they are on the grid with their erase", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world([item("a")], [b, c], { a: () => [200, { version: 2 }] }, { a: ["old-1", "old-2"] });
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 2, more: false, since: "2026-12-01" }),
      ]),
    );
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2);
    expect(await itemsOf("[Tên] old-2")).toEqual([WORDS.erase]);
  });

  // Row 18e: the lookup names every removed contact of the number (was: the newest alone, the next one after an erase).
  it("removed contacts reached by their number: the typed number goes with the erase, and the other one shows next", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    const sent = world(
      [item("khac", { phoneTail: "022" })],
      [b, c],
      {
        "old-1": () => [200, { version: 2 }],
        "old-2": () => [200, { version: 2 }],
      },
      { "old-1": ["old-2"] },
    );
    await typeNumber(2);
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent).map((s) => s.body.phone)).toEqual([NUMBER, NUMBER]);
  });

  // S4-r4 (CI e2e-db, row 18b's case at 1440): reached by a typed number, the others wait as the lookup drew them, with no
  // day. After the first erase the server names them with the day it marked; stopping there says that day.
  it("reached by their number, stopped after the first erase: the line names the day the erase marked the others with", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world(
      [item("khac", { phoneTail: "022" })],
      [b, c],
      { "old-1": () => [200, { version: 2 }] },
      { "old-1": ["old-2"] },
    );
    await typeNumber(2);
    await choose("[Tên] old-1");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", "Thôi");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-01" }),
      ]),
    );
  });

  // Row 18e: every answer reads who is due anew, so past the server's limit the next ones come with the next answer,
  // without typing (was: «the last one named goes and the screen still does not say done», believed to the end).
  it("a server that stopped at its limit: the next answer names the others, each opens in turn, and «done» comes once, at the end", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    const sent = world(
      [item("a")],
      [b, c],
      {
        a: () => [200, { version: 2, left: [b], more: true }],
        "old-1": () => [200, { version: 2 }],
        "old-2": () => [200, { version: 2 }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    expect((await boxOf("[Tên] old-1")).textContent).toContain(
      CONTACTS_COPY.erase.sameNumber(1, true),
    );
    await pressIn("[Tên] old-1", WORDS.erase!);
    await boxOf("[Tên] old-2");
    expect(said(), "done while someone is due").not.toContain(DONE);
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent).map((s) => s.body.phone)).toEqual([undefined, undefined, undefined]);
  });

  // Row 18e: was «still says so» from what this screen remembered; now the list read again names who is due, beyond
  // the limit of the first answer too, and a colleague's erase of one of them moves on to the next.
  it("a server that stopped at its limit: stopping halfway reads everyone due, and a colleague erasing one moves on to the next", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world(
      [item("a")],
      [b, c],
      {
        a: () => [200, { version: 2, left: [b], more: true }],
        "old-1": () => [409, { error: "erased" }],
        "old-2": () => [200, { version: 2 }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 2, more: false, since: "2026-12-01" }),
      ]),
    );
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(2));
    expect(said()[1]).toBe(CONTACTS_COPY.erase.already(WORDS.erase!));
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(3));
    expect(said()[2]).toBe(DONE);
  });

  // S4-r9 t5 (0056 L2): the erase went through and its answer, which named the others, was lost on the way. Pressed again
  // the server only knows that it was done before. Row 18e: who it marked is read from the server and drawn (was: «the
  // line says its numbers were not looked up»).
  it("an erase whose answer was lost, pressed again: the line names who is due, read from the server, and draws them", async () => {
    let asked = 0;
    const sent = world(
      [item("a", { phoneCount: 2 })],
      [item("old-1")],
      {
        a: () => {
          asked += 1;
          return asked === 1 ? "lost" : [409, { error: "erased" }];
        },
      },
      { a: ["old-1"] },
      // Row 18f: the server cannot be asked either, so the box stays open to press again.
      true,
    );
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    await waitFor(async () =>
      expect((await boxOf("[Tên] a")).textContent).toContain(CONTACTS_COPY.erase.unknown),
    );
    expect(said()).toEqual([]);
    await pressIn("[Tên] a", "Thử lại");
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.already(WORDS.erase!)} ${CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-01" })}`,
      ]),
    );
    expect(erases(sent)).toHaveLength(2);
    expect(await itemsOf("[Tên] old-1")).toEqual([WORDS.erase]);
  });

  // Review after S4-r9: the grid holds no removed contact's numbers. Row 18e: the server compares them, so an answer that
  // could not be read is followed by a read of who is due (was: «the two nobody looked up are said»).
  it("an unread answer about a removed contact with three numbers: who its numbers name is read from the server and said", async () => {
    world(
      [item("a")],
      [item("old-1", { phoneCount: 3 }), item("old-9", { phoneTail: "099" })],
      {
        a: () => [200, { version: 2 }],
        "old-1": () => [200, {}],
      },
      { a: ["old-1"], "old-1": ["old-9"] },
    );
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-01" })}`,
      ]),
    );
    expect(await itemsOf("[Tên] old-9")).toEqual([WORDS.erase]);
  });

  // S4-r10 t4 (0056 L2): the day a request came in is kept for good with the erase, so a day the team lead changed must
  // not fall back to today because the answer was «erased already» and not a success.
  it("the day changed in a box whose person was gone already goes on to the next contact, on the screen and in its request", async () => {
    const [b, c] = [item("old-1"), item("old-2", { version: 6 })];
    const sent = world(
      [item("a")],
      [b, c],
      {
        a: () => [200, { version: 2 }],
        "old-1": () => [409, { error: "erased" }],
        "old-2": () => [200, { version: 7 }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await choose("[Tên] old-1");
    const dayIn = async (name: string) =>
      within(await boxOf(name)).getByLabelText(WORDS.requestedOn!) as HTMLInputElement;
    const first = await dayIn("[Tên] old-1");
    // The control: this box opened with another day, so the next one cannot show the right day by itself.
    expect(first.value).not.toBe("2026-12-01");
    fireEvent.change(first, { target: { value: "2026-12-01" } });
    await pressIn("[Tên] old-1", WORDS.erase!);
    expect((await dayIn("[Tên] old-2")).value).toBe("2026-12-01");
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(erases(sent)).toHaveLength(3));
    expect(erases(sent).slice(1)).toEqual([
      { what: "POST /old-1/erase", body: { version: 1, requestedOn: "2026-12-01" } },
      { what: "POST /old-2/erase", body: { version: 6, requestedOn: "2026-12-01" } },
    ]);
  });

  // Typed, erased by someone else: the screen asks the server who is due rather than asking for numbers to be typed
  // (row 18e; was: a line that told the team lead one number had not been looked up and was being looked up again).
  it("a person with one number, erased by someone else: the line says so and asks nothing to be typed; the server is read again", async () => {
    const sent = world([item("khac", { phoneTail: "022" })], [item("old-1")], {
      "old-1": () => [409, { error: "erased" }],
    });
    await typeNumber();
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(1));
    expect(said()[0]).toBe(CONTACTS_COPY.erase.already(WORDS.erase!));
    expect(said()[0]).not.toMatch(/[Gg]õ /);
    expect(sent.map((s) => s.what)).toContain("GET ");
  });

  // S4-r11 t4 (the ledger row leave-unsaved-asks): the day is typed input, so leaving the box with another one asks.
  it.each(["Thôi", "Esc"] as const)(
    "a day changed and not sent: «%s» asks before it is dropped, staying keeps it, and dropping it sends nothing",
    async (way) => {
      const sent = world([item("a")], [], {});
      await choose("[Tên] a");
      const box = await boxOf("[Tên] a");
      const day = () => within(box).getByLabelText(WORDS.requestedOn!) as HTMLInputElement;
      const leave = () =>
        act(async () => {
          if (way === "Esc") fireEvent.keyDown(day(), { key: "Escape" });
          else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
        });
      const question = () => document.querySelector<HTMLElement>('[data-slot="discard-changes"]');
      const answer = async (word: string) => {
        await waitFor(() => expect(question()).not.toBeNull());
        await act(async () => {
          fireEvent.click(within(question()!).getByRole("button", { name: word }));
        });
      };
      fireEvent.change(day(), { target: { value: "2026-12-01" } });
      await leave();
      await answer(FRAME_COPY.discard.stay);
      await waitFor(() => expect(question()).toBeNull());
      expect(day().value).toBe("2026-12-01");
      await leave();
      await answer(FRAME_COPY.discard.discard);
      await waitFor(() => expect(box.isConnected).toBe(false));
      expect(erases(sent)).toEqual([]);
      expect(said()).toEqual([]);
    },
  );

  // Row 18b's promise, kept by row 18e (S4-r2 of xoa-du-lieu-khong-sot): closing the box reads the server again only
  // when an erase may have gone through unheard. Nothing sent, or an answer that said why nothing was done: no call.
  it.each(["Thôi", "Esc"] as const)(
    "«%s» on a box where nothing was sent, or where the answer said why nothing was done, sends nothing at all",
    async (way) => {
      const sent = world([item("a"), item("b")], [], { b: () => [400, { error: "invalid" }] });
      const close = async (name: string) => {
        const box = await boxOf(name);
        await act(async () => {
          if (way === "Esc") fireEvent.keyDown(box, { key: "Escape" });
          else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
        });
        await waitFor(() => expect(box.isConnected).toBe(false));
      };
      await choose("[Tên] a");
      await close("[Tên] a");
      // Give a read that should not happen the time to start.
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(sent.map((s) => s.what)).toEqual([]);
      await choose("[Tên] b");
      await pressIn("[Tên] b", WORDS.erase!);
      await boxOf(CONTACTS_COPY.erase.failed);
      await close("[Tên] b");
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(sent.map((s) => s.what)).toEqual(["POST /b/erase"]);
      expect(said()).toEqual([]);
    },
  );

  it("what an erase left stays when another number is typed, and comes first", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world([item("a")], [b, c], { a: () => [200, { version: 2 }] }, { a: ["old-2"] });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-2", "Thôi");
    const filter = await screen.findByRole("textbox", { name: `Lọc cột ${WORDS.phones}` });
    await act(async () => {
      fireEvent.change(filter, { target: { value: NUMBER } });
    });
    // The lookup finds «old-1», which no answer named; «old-2» stays beside it.
    await waitFor(() => expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2));
    const drawn = [...document.querySelectorAll("tbody tr")].map((tr) => tr.textContent ?? "");
    expect(drawn.some((t) => t.includes("[Tên] old-1"))).toBe(true);
    expect(drawn.some((t) => t.includes("[Tên] old-2"))).toBe(true);
  });

  // Row 18e: was «the numbers nobody looked up are still said»; now who is due is the server's to say, after the stop
  // and at the end, so «done» comes once, after the last one, and never while someone is due.
  it("stopped and opened again, the line names who is due, and «done» is said once, after the last one", async () => {
    const [b, c] = [item("old-1", { phoneCount: 3 }), item("old-2")];
    world(
      [item("a")],
      [b, c],
      {
        a: () => [200, { version: 2 }],
        "old-1": () => [200, { version: 2 }],
        "old-2": () => [200, { version: 2 }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-01" },
    });
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", "Thôi");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-01" }),
      ]),
    );
    await choose("[Tên] old-2");
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said().at(-1)).toBe(DONE));
    expect(said().filter((l) => l === DONE)).toHaveLength(1);
  });

  // S4-r11 t5: an erase left two contacts to do; a command on someone else, who was gone already, is not about them.
  it("rows an erase left to do stay when another command hears that its own person was gone already", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world(
      [item("a"), item("x")],
      [b, c],
      {
        a: () => [200, { version: 2 }],
        x: () => [409, { error: "erased" }],
      },
      { a: ["old-1", "old-2"] },
    );
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await waitFor(() => expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2));
    // Not the erase box, which answers for itself: «x» is removed, and the screen's own door hears it.
    expect(await itemsOf("[Tên] x")).toContain(WORDS.remove);
    const removeItem = screen
      .getAllByRole("menuitem")
      .find((el) => el.textContent === WORDS.remove)!;
    await act(async () => void fireEvent.click(removeItem));
    const ask = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-slot="confirm-change"]');
      expect(el).not.toBeNull();
      return el!;
    });
    await act(async () => {
      fireEvent.click(within(ask).getByRole("button", { name: WORDS.remove }));
    });
    await waitFor(() => expect(said().at(-1)).toBe(CONTACTS_COPY.erase.already(WORDS.erase!)));
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2);
  });

  // Row 18e: was «at the end the unread numbers are said»; the one heard gone half way had been erased by one's own lost
  // answer, which marked someone else: the next answer names them, and they open in turn.
  it("a lost answer half way: the ones still waiting are opened, and whoever that erase marked comes next", async () => {
    const [b, c] = [item("old-1", { phoneCount: 3 }), item("old-2")];
    world(
      [item("a")],
      [b, c, item("old-9", { phoneTail: "099" })],
      {
        a: () => [200, { version: 2 }],
        "old-1": () => [409, { error: "erased" }],
        "old-2": () => [200, { version: 2 }],
        "old-9": () => [200, { version: 2 }],
      },
      { a: ["old-1", "old-2"], "old-1": ["old-9"] },
    );
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", WORDS.erase!);
    expect(said(), "done while someone is due").not.toContain(DONE);
    await pressIn("[Tên] old-9", WORDS.erase!);
    await waitFor(() => expect(said().at(-1)).toBe(DONE));
  });

  // Row 18e: was «numbers nobody could look up are said, in place of done»; the server compares a removed contact's
  // own numbers, so whoever keeps one of them opens next.
  it("a removed contact's other numbers name whoever keeps them, who opens next, before «done»", async () => {
    world(
      [item("khac", { phoneTail: "022" })],
      [item("old-1", { phoneCount: 3 }), item("old-9", { phoneTail: "099" })],
      {
        "old-1": () => [200, { version: 2 }],
        "old-9": () => [200, { version: 2 }],
      },
      { "old-1": ["old-9"] },
    );
    await typeNumber(2);
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    expect(said(), "done while someone is due").not.toContain(DONE);
    await pressIn("[Tên] old-9", WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([DONE]));
  });

  // S4-r7 t6: removed by a colleague while the dialog was open.
  it("removed meanwhile: the line names who removed it, and pressing again sends the new version", async () => {
    const answers: [number, unknown][] = [
      [409, { error: "conflict", by: "[Tên] LA", latest: { version: 2 }, gone: "removed" }],
      [200, { version: 3 }],
    ];
    const sent = world([item("a")], [], { a: () => answers.shift()! });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    expect((await boxOf("[Tên] a")).textContent).toContain(
      CONTACTS_COPY.erase.gone.removed("[Tên] LA"),
    );
    await pressIn("[Tên] a", "Thử lại");
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent).map((s) => s.body.version)).toEqual([1, 2]);
  });

  // S4-r8, the sweep of t1: a colleague turned the record into another person while the dialog was open.
  it("edited meanwhile: the box names the person the record holds now before the next press erases them", async () => {
    const active = [item("a")];
    const answers: (() => [number, unknown])[] = [
      () => {
        active[0] = item("a", { fullName: "[Tên] Người khác", phoneTail: "022", version: 2 });
        return [409, { error: "conflict", by: "[Tên] LA", latest: { version: 2 } }];
      },
      () => [200, { version: 3 }],
    ];
    const sent = world(active, [], { a: () => answers.shift()!() });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    const box = await boxOf(CONTACTS_COPY.erase.changed("[Tên] LA"));
    expect(box.textContent).toContain("[Tên] Người khác");
    expect(box.textContent).not.toContain("[Tên] a ");
    expect(erases(sent)).toHaveLength(1);
    await pressIn("[Tên] Người khác", "Thử lại");
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent).map((s) => s.body.version)).toEqual([1, 2]);
  });

  // S4-r7 t8.
  it("opening a removed contact's row shows its name and why it is apart, not an empty record", async () => {
    world([item("khac", { phoneTail: "022" })], [item("old-1")], {});
    await typeNumber();
    await act(async () => {
      fireEvent.click(document.querySelector('[data-record-open="old-1"]')!);
    });
    await waitFor(() =>
      expect(document.body.textContent).toContain(CONTACTS_COPY.erase.removedRecord),
    );
    expect(screen.getByRole("heading", { name: "[Tên] old-1" })).not.toBeNull();
  });

  // S4-r3 of xoa-du-lieu-khong-sot (the owner's return at the Evidence Gate): «Thôi» or Esc pressed while the erase is
  // still on its way. Its answer is then lost, but the server did it: who is due is read once the send settles, never
  // before it (a read before the server marked anyone would miss them) and never skipped.
  it.each(["Thôi", "Esc"] as const)(
    "«%s» while the erase is on its way: who is due is read once the send settles",
    async (way) => {
      const R = ["r1", "r2"].map((id) => item(id));
      const sent: string[] = [];
      let done = false;
      let release = () => {};
      const gate = new Promise<void>((r) => (release = r));
      const fetchStub = (async (url: string, init?: RequestInit) => {
        const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
        sent.push(what);
        // Row 18f: asked after the lost answer, the server says what it did.
        if (what === "GET /L/erase") return new Response(JSON.stringify({ erased: done }));
        if (what === "POST /L/erase") {
          await gate;
          done = true;
          throw new TypeError("the connection closed");
        }
        const rows = R.map((r) => ({ ...r, eraseDueOn: "2026-12-16" }));
        return new Response(
          JSON.stringify(
            done
              ? { contacts: [], due: { rows, more: false, since: "2026-12-16" } }
              : { contacts: [item("L")] },
          ),
          { status: 200 },
        );
      }) as unknown as typeof fetch;
      draw(
        "TeamLead",
        httpContactsDoor([item("L")], (id) => id, { fetch: fetchStub, online: () => true }),
      );
      await choose("[Tên] L");
      await pressIn("[Tên] L", WORDS.erase!);
      await waitFor(() => expect(sent).toEqual(["POST /L/erase"]));
      const box = await boxOf("[Tên] L");
      await act(async () => {
        if (way === "Esc") fireEvent.keyDown(box, { key: "Escape" });
        else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
      });
      await waitFor(() => expect(box.isConnected).toBe(false));
      // Give a read that must wait for the send the time to start too early.
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(sent).toEqual(["POST /L/erase"]);
      await act(async () => {
        release();
        await new Promise((r) => setTimeout(r, 20));
      });
      // Row 18f: one read of the list, after the send settled and the server was asked.
      await waitFor(() => expect(sent.filter((w) => w === "GET ").length).toBe(1));
      expect(sent.slice(0, 2)).toEqual(["POST /L/erase", "GET /L/erase"]);
      // Row 18f (design D3): the server said the erase went through, so the line says so before who is left.
      const line = `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 2, more: false, since: "2026-12-16" })}`;
      await waitFor(() => expect(said()).toEqual([line]));
      const muted = [...document.querySelectorAll("tbody tr")].filter((tr) =>
        tr.querySelector("[data-row-muted]"),
      );
      expect(muted.map((tr) => /\[Tên\] r\d/.exec(tr.textContent ?? "")?.[0])).toEqual([
        "[Tên] r1",
        "[Tên] r2",
      ]);
    },
  );

  // S4-r4: the same close, but the erase goes through and nobody is due. The team lead hears «done», never that the
  // contact was not erased and «left the list» (the box closed, so only the grid can say it).
  it.each(["Thôi", "Esc"] as const)(
    "«%s» while an erase that goes through is on its way: the line says done, never «not erased»",
    async (way) => {
      const sent: string[] = [];
      let release = () => {};
      const gate = new Promise<void>((r) => (release = r));
      let done = false;
      const fetchStub = (async (url: string, init?: RequestInit) => {
        const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
        sent.push(what);
        if (what === "POST /L/erase") {
          await gate;
          done = true;
          return new Response(JSON.stringify({ version: 2 }), { status: 200 });
        }
        return new Response(JSON.stringify({ contacts: done ? [] : [item("L")] }), {
          status: 200,
        });
      }) as unknown as typeof fetch;
      draw(
        "TeamLead",
        httpContactsDoor([item("L")], (id) => id, { fetch: fetchStub, online: () => true }),
      );
      await choose("[Tên] L");
      await pressIn("[Tên] L", WORDS.erase!);
      await waitFor(() => expect(sent).toEqual(["POST /L/erase"]));
      const box = await boxOf("[Tên] L");
      await act(async () => {
        if (way === "Esc") fireEvent.keyDown(box, { key: "Escape" });
        else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
      });
      await waitFor(() => expect(box.isConnected).toBe(false));
      await act(async () => {
        release();
        await new Promise((r) => setTimeout(r, 20));
      });
      await waitFor(() => expect(said()).toEqual([DONE]));
      expect(document.body.textContent).not.toContain("[Tên] L ");
    },
  );

  // ---- Row 18e (xoa-du-lieu-khong-sot, E1, E2, E6, E8): who is due is read from the server ----

  /** L erased with its answer lost, then the box closed by `way`: the screen as the team lead sees it after. */
  async function lostThenClosed(way: "Thôi" | "Esc", wrap?: (d: ContactsDoor) => ContactsDoor) {
    const R = ["r1", "r2", "r3", "r4"].map((id) => item(id));
    const sent: string[] = [];
    let done = false;
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      sent.push(what);
      if (what === "POST /L/erase") {
        done = true;
        throw new TypeError("the connection closed");
      }
      // Row 18f: the question «erased?» after the lost answer is lost too, so the box stays open and says so.
      if (what === "GET /L/erase") throw new TypeError("the connection closed");
      const rows = R.map((r) => ({ ...r, eraseDueOn: "2026-12-16" }));
      return new Response(
        JSON.stringify(
          done
            ? { contacts: [], due: { rows, more: false, since: "2026-12-16" } }
            : { contacts: [item("L")] },
        ),
        { status: 200 },
      );
    }) as unknown as typeof fetch;
    const door = httpContactsDoor([item("L")], (id) => id, {
      fetch: fetchStub,
      online: () => true,
    });
    draw("TeamLead", wrap ? wrap(door) : door);
    await choose("[Tên] L");
    fireEvent.change(await screen.findByLabelText(WORDS.requestedOn!), {
      target: { value: "2026-12-16" },
    });
    await pressIn("[Tên] L", WORDS.erase!);
    const box = await boxOf(CONTACTS_COPY.erase.unknown);
    await act(async () => {
      if (way === "Esc") fireEvent.keyDown(box, { key: "Escape" });
      else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
    });
    // The day was typed: leaving asks before it is dropped (S4-r11 t4).
    const question = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-slot="discard-changes"]');
      expect(el).not.toBeNull();
      return el!;
    });
    await act(async () => {
      fireEvent.click(within(question).getByRole("button", { name: FRAME_COPY.discard.discard }));
    });
    await waitFor(() => expect(document.querySelector('[data-slot="contact-erase"]')).toBeNull());
    return { sent };
  }
  async function checkLostAnswer(way: "Thôi" | "Esc", wrap?: (d: ContactsDoor) => ContactsDoor) {
    await lostThenClosed(way, wrap);
    // Row 18f (design D3): nobody could say whether L was erased, so the line says so before who is due.
    const line = `${CONTACTS_COPY.erase.unknown} ${CONTACTS_COPY.erase.unfinished({ left: 4, more: false, since: "2026-12-16" })}`;
    await waitFor(() => expect(said(), "R1 not drawn after Thôi").toEqual([line]));
    expect(line).toContain("4 ");
    expect(line).toContain("16/12");
    const muted = [...document.querySelectorAll("tbody tr")].filter((tr) =>
      tr.querySelector("[data-row-muted]"),
    );
    expect(
      muted.map((tr) => /\[Tên\] r\d/.exec(tr.textContent ?? "")?.[0]),
      "R1 not drawn after Thôi",
    ).toEqual(["[Tên] r1", "[Tên] r2", "[Tên] r3", "[Tên] r4"]);
    // At the top of the grid: no row of the list comes before them.
    const all = [...document.querySelectorAll("tbody tr")];
    expect(all.indexOf(muted[0]!), "dim rows at the top").toBe(0);
    expect(document.body.textContent, "L, erased, is gone").not.toContain("[Tên] L ");
    expect(said(), "done while someone is due").not.toContain(DONE);
  }

  it("câu trả lời bị mất: erase fails, «Thôi» → R1–R4 dim at the top with one line naming 4 and the day; no done", async () => {
    await checkLostAnswer("Thôi");
  });

  it("câu trả lời bị mất: the same with Esc", async () => {
    await checkLostAnswer("Esc");
  });

  /** The grid after a reload: the page read the list with R1…R4 due, from the day `on`. */
  function reloaded(role: Role, on = "2026-12-16") {
    const R = ["r1", "r2", "r3", "r4"].map((id) => item(id, { eraseDueOn: on }));
    const gone = new Set<string>();
    const sent: string[] = [];
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      sent.push(what);
      const id = /\/([^/]+)\/erase$/.exec(what)?.[1];
      if (id) gone.add(id);
      const left = R.filter((r) => !gone.has(r.id));
      const body = id
        ? { version: 2, ...(left.length > 0 ? { left } : {}) }
        : {
            contacts: [item("khac", { phoneTail: "022" })],
            ...(left.length > 0 ? { due: { rows: left, more: false, since: on } } : {}),
          };
      return new Response(JSON.stringify(body), { status: 200 });
    }) as unknown as typeof fetch;
    const door = httpContactsDoor([item("khac", { phoneTail: "022" })], (id) => id, {
      fetch: fetchStub,
      online: () => true,
    });
    const due = {
      rows: R.map(({ ownerListings: _o, canEdit: _c, ...r }) => ({ ...r, ownerOf: [] })),
      more: false,
      since: on,
    };
    render(
      <SessionRoles roles={[role]}>
        <ContactsGrid
          door={door}
          words={WORDS}
          state="ready"
          title={label("Contact")}
          pageTitle={label("Contact")}
          due={due}
        />
      </SessionRoles>,
    );
    return { sent };
  }

  it("xoá hết người được nhắc: the line counts down by one per erase; done once, after the last", async () => {
    reloaded("TeamLead");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 4, more: false, since: "2026-12-16" }),
      ]),
    );
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(4);
    await choose("[Tên] r1");
    for (const [i, id] of ["r1", "r2", "r3", "r4"].entries()) {
      const box = await boxOf(`[Tên] ${id}`);
      expect(box.textContent, `line before ${id}`).toContain(CONTACTS_COPY.erase.sameNumber(4 - i));
      expect(
        said().filter((l) => l === DONE),
        "done while someone is due",
      ).toEqual([]);
      await pressIn(`[Tên] ${id}`, WORDS.erase!);
    }
    await waitFor(() => expect(said().filter((l) => l === DONE)).toHaveLength(1));
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(0);
  });

  it("xoá hết người được nhắc: a due row's dialog opens with its mark's day", async () => {
    const { sent } = reloaded("TeamLead", "2026-12-10");
    await choose("[Tên] r2");
    const day = within(await boxOf("[Tên] r2")).getByLabelText(
      WORDS.requestedOn!,
    ) as HTMLInputElement;
    expect(day.value).toBe("2026-12-10");
    await pressIn("[Tên] r2", WORDS.erase!);
    await boxOf("[Tên] r1");
    expect(sent).toContain("POST /r2/erase");
  });

  it("ai thấy dòng đến hạn: a list agent's grid draws no dim row from a due field", async () => {
    reloaded("ListAgent");
    await screen.findAllByText("[Tên] khac", { exact: false });
    await act(async () => {});
    expect(document.querySelectorAll("[data-row-muted]"), "ListAgent sees due rows").toHaveLength(
      0,
    );
    expect(document.body.textContent, "ListAgent sees due rows").not.toContain("[Tên] r1");
    expect(said(), "ListAgent sees due rows").toEqual([]);
    cleanup();
    // Control: the team lead over the same page draws them.
    reloaded("TeamLead");
    await waitFor(() => expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(4));
  });

  // Step 4 of the plan: each measure above, on a broken copy, goes red with its pinned message.
  describe("bản phá thử", () => {
    const red = async (run: () => Promise<void>, pinned: string) => {
      let message = "";
      try {
        await run();
      } catch (err) {
        message = (err as Error).message;
      }
      console.log(`bản phá thử → ${message.split("\n")[0]}`);
      expect(message, "the broken copy stayed green").toContain(pinned);
    };
    it("a door whose refresh gives back what the screen held → R1 not drawn after Thôi", async () => {
      await red(
        () =>
          checkLostAnswer("Thôi", (d) => ({
            ...d,
            refresh: async () => ({ ok: true, due: null }),
          })),
        "R1 not drawn after Thôi",
      );
    });
  });
});
