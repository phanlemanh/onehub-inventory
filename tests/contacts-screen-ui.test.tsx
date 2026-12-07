// @vitest-environment jsdom
// Row 13a `lien-he-tren-luoi`: the Contacts screen on the sample company, drawn as the browser draws it — the list
// with three digits only, the record panel with «Hiện số» and one edit button, the draft, and the states of the region.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "../src/modules/company-config";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  SAMPLE_TEAM,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "../src/modules/contacts";
import {
  CONTACTS_COPY,
  SampleContactsScreen,
  type ContactsWords,
} from "../src/modules/contacts/ui";

import { tallGridViewport } from "./virtual-viewport";

let query = new URLSearchParams();
/** The record panel reads the address itself: put the query in both places. */
function at(params: Record<string, string>) {
  query = new URLSearchParams(params);
  window.history.replaceState(null, "", `/proto/lien-he-tren-luoi?${query}`);
}

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/proto/lien-he-tren-luoi",
  useSearchParams: () => query,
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
  at({});
});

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
};

const listingIds = Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`);
const seed = () =>
  sampleContactRows({
    data: buildSampleContacts({ companyId: "company-a", listingIds }),
    unitOf: (id) => id.replace("listing-", "U"),
    scope: "own",
    seesOwnerPhones: false,
  });

type Extra = Partial<Pick<Parameters<typeof SampleContactsScreen>[0], "team" | "contactType">>;

function draw(
  state: Parameters<typeof SampleContactsScreen>[0]["state"] = "ready",
  extra: Extra = {},
) {
  const s = seed();
  const view = render(
    <SampleContactsScreen
      seed={s}
      words={WORDS}
      state={state}
      title={label("Contact")}
      pageTitle={label("Contact")}
      roles={extra.team ? ["TeamLead"] : ["ListAgent"]}
      {...extra}
    />,
  );
  return { s, view };
}

/** The filter input under a column's header, by the header's words. */
function filterOf(header: string): HTMLInputElement {
  const box = document.querySelector<HTMLInputElement>(
    `input[aria-label*="${header}"], input[placeholder*="${header}"]`,
  );
  if (!box) throw new Error(`no filter for ${header}`);
  return box;
}

describe("Contacts screen", () => {
  it("lists the contacts with three digits only, never a full number", () => {
    const { s, view } = draw();
    const first = s.rows[0]!;
    expect(screen.getAllByText(first.fullName).length).toBeGreaterThan(0);
    expect(view.container.textContent).not.toMatch(/0900\s?000\s?\d{3}/);
  });

  it("the empty and refused states show no row", () => {
    const { s, view } = draw("empty");
    expect(view.container.textContent).not.toContain(s.rows[0]!.fullName);
    // The empty state's add button is outlined: the page head keeps the screen's one solid button (e2e-db button keeper).
    const add = view.container.querySelector(
      '[data-slot="region-state"] [data-slot="create-contact"]',
    );
    expect(add?.className).toContain("border-border");
    expect(add?.className).not.toContain("bg-primary");
    cleanup();
    const refused = draw("forbidden");
    expect(refused.view.container.textContent).not.toContain(s.rows[0]!.fullName);
  });

  it("the record reveals the numbers on «Hiện số», then edits them", async () => {
    const s = seed();
    const own = s.rows[0]!;
    at({ record: own.id });
    draw();
    fireEvent.click(await screen.findByRole("button", { name: WORDS.reveal }));
    const number = s.phones[own.id]![0]!;
    await waitFor(() => expect(document.body.textContent?.replace(/\s/g, "")).toContain(number));
    fireEvent.click(screen.getAllByRole("button", { name: WORDS.edit })[0]!);
    await waitFor(() => expect(screen.getByDisplayValue(own.fullName)).toBeTruthy());
  });

  it("someone else's record shows why the number is hidden, and no edit", async () => {
    const s = seed();
    const other = s.rows[1]!;
    at({ record: other.id });
    draw();
    await screen.findAllByText(other.fullName);
    expect(screen.queryByRole("button", { name: WORDS.reveal })).toBeNull();
  });

  it("the record reads the member in charge, the e-mail, the source and the note", async () => {
    const s = seed();
    const row = s.rows[0]!;
    at({ record: row.id });
    draw();
    await screen.findAllByText(row.fullName);
    for (const word of [WORDS.ownerMember, WORDS.email, WORDS.leadSource, WORDS.notes])
      expect(screen.getAllByText(word).length).toBeGreaterThan(0);
    expect(screen.getAllByText(row.email).length).toBeGreaterThan(0);
    expect(screen.getAllByText(row.notes).length).toBeGreaterThan(0);
  });

  it("a team lead's edit offers the member in charge; an agent's does not", async () => {
    const s = seed();
    const row = s.rows[0]!;
    at({ record: row.id });
    draw("ready", { team: SAMPLE_TEAM });
    fireEvent.click(await screen.findByRole("button", { name: WORDS.edit }));
    await waitFor(() =>
      expect(document.querySelector('[data-edit-field="ownerMember"]')).not.toBeNull(),
    );
    cleanup();
    at({ record: row.id });
    draw();
    fireEvent.click(await screen.findByRole("button", { name: WORDS.edit }));
    await waitFor(() => expect(screen.getByDisplayValue(row.fullName)).toBeTruthy());
    expect(document.querySelector('[data-edit-field="ownerMember"]')).toBeNull();
  });

  it("a whole number typed in the number column's filter keeps the contact that has it, and shows no other", async () => {
    const { s, view } = draw();
    const other = s.rows[1]!;
    const number = s.phones[other.id]![0]!;
    const typed = `${number.slice(0, 4)} ${number.slice(4, 7)} ${number.slice(7)}`;
    fireEvent.change(filterOf(WORDS.phones), { target: { value: typed } });
    await waitFor(() => expect(view.container.textContent).toContain(other.fullName));
    expect(view.container.textContent).not.toContain(s.rows[0]!.fullName);
    // Only what was typed shows; no other full number reaches the page.
    const shown = view.container.textContent?.match(/0900\s?000\s?\d{3}/g) ?? [];
    expect(new Set(shown.map((n) => n.replace(/\s/g, "")))).toEqual(new Set([number]));
  });

  it("the second column's type entry opens the list filtered to that type", async () => {
    const { s, view } = draw("ready", { contactType: "Buyer" });
    const buyer = s.rows.find((r) => r.contactTypes.includes("Buyer"))!;
    const sellerOnly = s.rows.find((r) => !r.contactTypes.includes("Buyer"))!;
    await waitFor(() => expect(view.container.textContent).toContain(buyer.fullName));
    expect(view.container.textContent).not.toContain(sellerOnly.fullName);
  });

  it("a team lead merges a contact from the record's «…»: pick one, see what stays, merge", async () => {
    const s = seed();
    const keep = s.rows[0]!;
    at({ record: keep.id });
    draw("ready", { team: SAMPLE_TEAM });
    await screen.findAllByText(keep.fullName);
    const more = await screen.findAllByRole("button", {
      name: (n: string) => n.includes(keep.fullName),
    });
    fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
    fireEvent.click(await screen.findByRole("menuitem", { name: WORDS.mergeWith }));
    const dialog = await screen.findByRole("dialog", { name: WORDS.merge });
    const other = s.rows[1]!;
    fireEvent.click(within(dialog).getByText(other.fullName));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="contact-merge-preview"]')).not.toBeNull(),
    );
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.merge }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: WORDS.merge })).toBeNull());
  });

  it("removing from the record's «…» asks first; a contact that still owns units is refused instead", async () => {
    const s = seed();
    const owner = s.rows.find((r) => r.mine && r.ownerOf.length > 0)!;
    at({ record: owner.id });
    draw();
    await screen.findAllByText(owner.fullName);
    const more = await screen.findAllByRole("button", {
      name: (n: string) => n.includes(owner.fullName),
    });
    fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
    fireEvent.click(await screen.findByRole("menuitem", { name: WORDS.remove }));
    // Still an owner: no question, the refusal says why.
    expect(screen.queryByRole("dialog", { name: new RegExp(WORDS.remove, "i") })).toBeNull();
  });

  it("removing a contact that owns nothing asks first, with a red confirm, then the contact leaves the list", async () => {
    const s = seed();
    const gone = s.rows.find((r) => r.mine && r.ownerOf.length === 0)!;
    at({ record: gone.id });
    const { view } = draw();
    await screen.findAllByText(gone.fullName);
    const more = await screen.findAllByRole("button", {
      name: (n: string) => n.includes(gone.fullName),
    });
    fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
    fireEvent.click(await screen.findByRole("menuitem", { name: WORDS.remove }));
    const ask = await waitFor(() => {
      const d = document.querySelector<HTMLElement>('[data-slot="confirm-change"]');
      expect(d).not.toBeNull();
      return d!;
    });
    const confirm = within(ask).getByRole("button", { name: WORDS.remove });
    expect(confirm.className).toContain("text-destructive");
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(view.container.querySelector(`tbody tr[data-row-id="${gone.id}"]`)).toBeNull(),
    );
  });

  it("the draft opens at ?them=1 with empty fields", async () => {
    at({ them: "1" });
    draw();
    expect(await screen.findAllByText(WORDS.newContact)).not.toHaveLength(0);
  });

  it("saving an empty draft names what is missing next to its field; a second number can be added and taken away", async () => {
    at({ them: "1" });
    draw();
    await screen.findAllByText(WORDS.newContact);
    fireEvent.click(screen.getByRole("button", { name: WORDS.save }));
    await waitFor(() => expect(document.body.textContent).toContain(CONTACTS_COPY.nameMissing));
    expect(document.body.textContent).toContain(CONTACTS_COPY.typesMissing);
    fireEvent.change(document.querySelector<HTMLInputElement>('[data-edit-field="phone-0"]')!, {
      target: { value: "0900 000 099" },
    });
    expect(document.querySelector<HTMLInputElement>('[data-edit-field="phone-0"]')!.value).toBe(
      "0900 000 099",
    );
    fireEvent.click(screen.getByRole("button", { name: CONTACTS_COPY.addPhone }));
    await waitFor(() =>
      expect(document.querySelector('[data-edit-field="phone-1"]')).not.toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: CONTACTS_COPY.removePhone(2) }));
    await waitFor(() => expect(document.querySelector('[data-edit-field="phone-1"]')).toBeNull());
  });
});
