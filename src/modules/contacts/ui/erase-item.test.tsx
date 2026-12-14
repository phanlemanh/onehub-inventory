// @vitest-environment jsdom
// Row 18b (sua-go-xoa-du-lieu, AC-1, AC-4): the erase item on the Contacts screen. The grid runs over the sample door:
// a team lead finds the item last in a contact's «…» and the erased contact leaves the grid with one call of the door;
// a list agent has no such item, and neither has anyone on a page that lends no erase words.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

import { ContactsGrid, type ContactsWords } from "./contacts-grid";
import { sampleContactsDoor, type ContactsDoor } from "./contacts-door";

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
afterEach(() => cleanup());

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

  it("the Contacts page lends both words, so the item is drawn on /contacts and its clickable build", () => {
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
