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
          return asked.length === 1 ? { kind: "refused", why } : { kind: "removed", row: removed };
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
  // their screen at once, from the faded row of a removed contact as from the grid.
  it("a removed contact someone else erased meanwhile leaves the screen with the dialog, and one line says why", async () => {
    const { first, door } = sample("company");
    const removed = { ...first, id: "removed-1", fullName: "[Tên] Chủ đã gỡ 01", version: 7 };
    let lookups = 0;
    draw("TeamLead", {
      ...door,
      // Asked again once the person is gone (S4-r11 t5), the server names nobody.
      lookup: async () => (lookups++ === 0 ? { kind: "removed", row: removed } : { kind: "none" }),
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
    // S4-r9 t5: and what that erase left was told to someone else, so the line never sounds done.
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.already(WORDS.erase!)} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: first.phoneCount }, true)}`,
      ]),
    );
    expect(document.body.textContent).not.toContain(removed.fullName);
    expect(screen.queryByRole("dialog")).toBeNull();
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
      return { kind: "removed" as const, row: removed };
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
    // whose answer was lost, so the line also says that the number was not looked up (S4-r9 t5).
    const already = CONTACTS_COPY.erase.already(WORDS.erase!);
    const unread = CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 1 });
    expect(said()).toEqual([name === "erase" ? `${already} ${unread}` : already]);
    expect(document.body.textContent).toContain(KEPT);
    expect(sent.filter((w) => at.test(w))).toHaveLength(1);
  });
});

// S4-r7 t7 (0056 L2): a removed contact may keep the number of the person just erased. The screen then never says it is
// done: it opens the next one, and leaves the rest on the grid when the team lead stops. The grid runs over the real
// door; the stand-in server holds three contacts with one number.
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

  /** `answers` gives the erase answer of each id; the lookup answers the first of `removed` not erased yet. */
  function world(
    active: ContactListItem[],
    removed: ContactListItem[],
    answers: Record<string, () => [number, unknown]>,
  ) {
    const sent: Sent[] = [];
    const gone = new Set<string>();
    const fetchStub = (async (url: string, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
      sent.push({ what, body });
      const id = /\/([^/]+)\/erase$/.exec(what)?.[1];
      let answer: [number, unknown] = [200, { contacts: active.filter((c) => !gone.has(c.id)) }];
      if (what === "POST /lookup") {
        const next = removed.find((c) => !gone.has(c.id));
        answer = [200, next ? { id: null, removed: next } : { id: null }];
      } else if (id) {
        answer = answers[id]!();
        // Erased, or removed by a colleague meanwhile: off the list either way.
        if (answer[0] === 200 || (answer[1] as { gone?: string }).gone) gone.add(id);
      } else if (what.startsWith("DELETE /")) answer = answers[what.slice("DELETE /".length)]!();
      return new Response(JSON.stringify(answer[1]), { status: answer[0] });
    }) as unknown as typeof fetch;
    draw(
      "TeamLead",
      httpContactsDoor(active, (id) => id, { fetch: fetchStub, online: () => true }),
    );
    return sent;
  }
  const erases = (sent: Sent[]) => sent.filter((s) => s.what.endsWith("/erase"));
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
  const typeNumber = async () => {
    const filter = await screen.findByRole("textbox", { name: `Lọc cột ${WORDS.phones}` });
    await act(async () => {
      fireEvent.change(filter, { target: { value: NUMBER } });
    });
    await waitFor(() => expect(document.querySelectorAll("[data-row-muted]").length).toBe(1));
  };
  const DONE = CONTACTS_COPY.erase.done(WORDS.erase!);

  it("an active contact with two removed ones: each is opened in turn with the day kept, and «done» is said once, at the end", async () => {
    const [b, c] = [item("old-1", { version: 4 }), item("old-2", { version: 6 })];
    const sent = world([item("a")], [b, c], {
      a: () => [200, { version: 2, left: [b, c] }],
      "old-1": () => [200, { version: 5, unchecked: 1 }],
      "old-2": () => [200, { version: 7, unchecked: 1 }],
    });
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

  it("stopping half way says how many stay, and they are on the grid with their erase", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world([item("a")], [b, c], { a: () => [200, { version: 2, left: [b, c] }] });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await waitFor(() =>
      expect(said()).toEqual([
        CONTACTS_COPY.erase.unfinished({ left: 2, more: false, unchecked: 0 }),
      ]),
    );
    expect(document.querySelectorAll("[data-row-muted]")).toHaveLength(2);
    expect(await itemsOf("[Tên] old-2")).toEqual([WORDS.erase]);
  });

  it("a removed contact reached by its number: the typed number goes with the erase, and the older one shows next", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    const sent = world([item("khac", { phoneTail: "022" })], [b, c], {
      "old-1": () => [200, { version: 2, left: [c] }],
      "old-2": () => [200, { version: 2 }],
    });
    await typeNumber();
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", WORDS.erase!);
    await waitFor(() => expect(said()).toEqual([DONE]));
    expect(erases(sent).map((s) => s.body.phone)).toEqual([NUMBER, NUMBER]);
  });

  // The supervisor's reading of 16/12: the browser never holds the number of a contact in use, so the erases after the
  // first cannot look again, and a server that stopped at its limit must be believed to the end.
  it("a server that stopped at its limit: the last one named goes and the screen still does not say «done»", async () => {
    const b = item("old-1");
    const sent = world([item("a")], [b], {
      a: () => [200, { version: 2, left: [b], more: true }],
      "old-1": () => [200, { version: 2, unchecked: 1 }],
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(1));
    expect(said()[0]).toContain("Vẫn còn liên hệ đã gỡ mang cùng số.");
    expect(said()).not.toContain(DONE);
    expect(erases(sent).map((s) => s.body.phone)).toEqual([undefined, undefined]);
  });

  it("a server that stopped at its limit: stopping halfway, or a colleague erasing the last one, still says so", async () => {
    const b = item("old-1");
    world([item("a")], [b], {
      a: () => [200, { version: 2, left: [b], more: true, unchecked: 2 }],
      "old-1": () => [409, { error: "erased" }],
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", "Thôi");
    await waitFor(() => expect(said()).toHaveLength(1));
    // Both things left are said: the contacts with the number, and the numbers nobody looked up.
    expect(said()[0]).toContain("Còn hơn 1 liên hệ đã gỡ mang cùng số, chưa xoá.");
    expect(said()[0]).toContain("Còn 2 số của người này chưa tra.");
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(2));
    expect(said()[1]).toContain(CONTACTS_COPY.erase.already(WORDS.erase!));
    expect(said()[1]).toContain("Vẫn còn liên hệ đã gỡ mang cùng số.");
    expect(said()).not.toContain(DONE);
  });

  // S4-r9 t5 (0056 L2): the erase went through and its answer, which named the others, was lost on the way. Pressed again
  // the server only knows that it was done before.
  it("an erase whose answer was lost, pressed again: the line says its numbers were not looked up", async () => {
    let asked = 0;
    const sent = world([item("a", { phoneCount: 2 })], [item("old-1")], {
      a: () => {
        asked += 1;
        if (asked === 1) throw new TypeError("the connection closed");
        return [409, { error: "erased" }];
      },
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await waitFor(async () =>
      expect((await boxOf("[Tên] a")).textContent).toContain(CONTACTS_COPY.erase.failed),
    );
    expect(said()).toEqual([]);
    await pressIn("[Tên] a", "Thử lại");
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.already(WORDS.erase!)} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 2 })}`,
      ]),
    );
    expect(erases(sent)).toHaveLength(2);
  });

  // Review after S4-r9: the grid's rows hold no removed contact, so how many numbers one has is read off the dialog's own.
  it("an unread answer about a removed contact with three numbers: the two nobody looked up are said", async () => {
    world([item("a")], [item("old-1", { phoneCount: 3 })], {
      a: () => [200, { version: 2, left: [item("old-1", { phoneCount: 3 })] }],
      "old-1": () => [200, {}],
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 2 })}`,
      ]),
    );
  });

  // S4-r10 t4 (0056 L2): the day a request came in is kept for good with the erase, so a day the team lead changed must
  // not fall back to today because the answer was «erased already» and not a success.
  it("the day changed in a box whose person was gone already goes on to the next contact, on the screen and in its request", async () => {
    const [b, c] = [item("old-1"), item("old-2", { version: 6 })];
    const sent = world([item("a")], [b, c], {
      a: () => [200, { version: 2, left: [b, c] }],
      "old-1": () => [409, { error: "erased" }],
      "old-2": () => [200, { version: 7 }],
    });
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

  // Typed, erased, the answer lost: the number to look up again is the very one just typed, so the count says «số» and
  // never «số khác», and the screen looks it up by itself (S4-r11 t5).
  it("a person with one number, erased by someone else: the line does not call that number another one", async () => {
    world([item("khac", { phoneTail: "022" })], [item("old-1")], {
      "old-1": () => [409, { error: "erased" }],
    });
    await typeNumber();
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() => expect(said()).toHaveLength(1));
    expect(said()[0]).toContain("Còn 1 số của người này chưa tra. Màn đang tra lại số ở ô lọc");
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

  it("what an erase left stays when another number is typed, and comes first", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world([item("a")], [b, c], { a: () => [200, { version: 2, left: [c] }] });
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

  it("stopped and opened again, the numbers nobody looked up are still said", async () => {
    const [b, c] = [item("old-1", { phoneCount: 3 }), item("old-2")];
    world([item("a")], [b, c], {
      a: () => [200, { version: 2, left: [b, c] }],
      "old-1": () => [200, { version: 2, unchecked: 3 }],
      "old-2": () => [200, { version: 2 }],
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", "Thôi");
    await choose("[Tên] old-2");
    await pressIn("[Tên] old-2", WORDS.erase!);
    // Of the three, one led to «old-1» and was looked up with «a».
    await waitFor(() =>
      expect(said().at(-1)).toBe(
        `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 2 })}`,
      ),
    );
    expect(said()).not.toContain(DONE);
  });

  // S4-r11 t5: an erase left two contacts to do; a command on someone else, who was gone already, is not about them.
  it("rows an erase left to do stay when another command hears that its own person was gone already", async () => {
    const [b, c] = [item("old-1"), item("old-2")];
    world([item("a"), item("x")], [b, c], {
      a: () => [200, { version: 2, left: [b, c] }],
      x: () => [409, { error: "erased" }],
    });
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

  it("a lost answer half way: the ones still waiting are opened, and at the end the unread numbers are said", async () => {
    const [b, c] = [item("old-1", { phoneCount: 3 }), item("old-2")];
    world([item("a")], [b, c], {
      a: () => [200, { version: 2, left: [b, c] }],
      "old-1": () => [409, { error: "erased" }],
      "old-2": () => [200, { version: 2, unchecked: 1 }],
    });
    await choose("[Tên] a");
    await pressIn("[Tên] a", WORDS.erase!);
    await pressIn("[Tên] old-1", WORDS.erase!);
    await pressIn("[Tên] old-2", WORDS.erase!);
    // Of its three numbers one led here and was looked up with «a»; the other two nobody read.
    await waitFor(() =>
      expect(said().at(-1)).toBe(
        `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 2 })}`,
      ),
    );
    expect(said()).not.toContain(DONE);
  });

  it("numbers nobody could look up are said, in place of «done»", async () => {
    const b = item("old-1", { phoneCount: 3 });
    world([item("khac", { phoneTail: "022" })], [b], {
      "old-1": () => [200, { version: 2, unchecked: 2 }],
    });
    await typeNumber();
    await choose("[Tên] old-1");
    await pressIn("[Tên] old-1", WORDS.erase!);
    await waitFor(() =>
      expect(said()).toEqual([
        `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.unfinished({ left: 0, more: false, unchecked: 2 }, true)}`,
      ]),
    );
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
});
