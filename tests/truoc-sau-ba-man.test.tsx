// @vitest-environment jsdom
// Row ZL-4 (so-co-zalo-va-ket-ban), AC-12: the cases of «Trước» and «Sau» that are not about the column «Zalo», on the
// three real tables — Contacts, Inventory and Sent, each with its own columns, filters and record — so that none of them
// goes another way than the table they share (truoc-sau.test.tsx holds every case there, and one case of each screen runs
// in the browser). The case of a new grouping runs where a table can be grouped: Inventory alone.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), dismiss: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/x",
  useSearchParams: () => new URLSearchParams(),
}));

import { GRID_COPY } from "@/components/candidate/grid-copy";
import { recordOpenSelector } from "@/components/candidate/record-panel";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { CONTACT_TYPES, LEAD_SOURCES, type ContactType, type LeadSource } from "@/modules/contacts";
import type { ContactRow } from "@/modules/contacts/contacts";
import type { ContactsDoor } from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { SessionRoles } from "@/modules/identity/ui";
import { SentGrid, sentRows } from "@/modules/sharing/ui";

import { desktopBrowser, gridOf, type GridProps } from "./support/bang-hang-du-cot";

vi.setConfig({ testTimeout: 20_000 });
beforeAll(desktopBrowser);
afterEach(cleanup);

const label = (code: string) => LABELS[code as ConceptCode].pref;
const IDS = ["a", "b", "c", "d", "e"] as const;
type Id = (typeof IDS)[number];
type Marks = Partial<Record<Id, "da" | "chua">>;
const nameOf = (id: Id, marks: Marks) => `${marks[id] ?? "chua"} ${id}`;
/** Newest first, as each list is read. */
const dayOf = (n: number) => `2026-12-${String(20 - n).padStart(2, "0")}T03:00:00Z`;

type Table = {
  /** The column that says «chua» or «da», and another one that can be filtered, with its rules for all rows and for c. */
  name: string;
  other: string;
  all: string;
  onlyC: string;
  groupedBy?: string;
  /** A column filtered by picking a value in a list, and the value of «chua» there. Sent has none: words, numbers, days. */
  pick?: { column: string; value: string };
  idOf: (id: Id) => string;
  /** Draws the table; the answer is how the list is read again with other marks. */
  draw: (marks: Marks) => (next: Marks) => Promise<void>;
};

const inventory = (marks: Marks) =>
  gridOf(
    IDS.map((id, n) => ({
      code: id,
      own: {
        unitNumber: nameOf(id, marks),
        listPrice: (n + 1) * 1_000_000_000,
        standardStatus: marks[id] === "da" ? "Pending" : "Active",
      },
    })),
    // As in a real company: the page read again brings the rows. Nothing is saved here, so the door answers nothing.
    { live: true, door: (() => new Promise(() => {})) as unknown as GridProps["door"] },
  );
const SENT = {
  "ShareLink.recipientName": label("RecipientName"),
  "ShareLink.listingCount": label("ListingCount"),
  "ShareLink.sentAt": label("SentAt"),
  "ShareLink.openCount": label("OpenCount"),
  "ShareLink.interestCount": label("InterestCount"),
  "ShareLink.lastOpenedAt": label("LastOpenedAt"),
};
const sent = (marks: Marks) => (
  <SentGrid
    title={label("ShareLink")}
    headers={SENT}
    state="ready"
    emptyWhy="x"
    unitsByLink={{}}
    unitsHeading={label("Unit")}
    rows={sentRows(
      IDS.map((id, n) => ({
        ...{ id, companyId: "c", senderKey: "s", token: id, sentAt: dayOf(n) },
        ...{ recipientName: nameOf(id, marks), listingCount: 1, openCount: n + 1 },
        interestCount: 0,
      })) as unknown as Parameters<typeof sentRows>[0],
    )}
  />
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
};
const OTHER_SOURCE = LEAD_SOURCES.find((s) => s !== "Referral")!;
const contactRow = (id: Id, n: number, marks: Marks): ContactRow => ({
  ...{ id, fullName: nameOf(id, marks), contactTypes: ["Seller"], phoneTail: "001", phoneCount: 1 },
  ...{ ownerOf: [`S1.${id}`], createdBy: "[Tên] A", ownerMember: "[Tên] A", mine: true },
  ...{ createdAt: dayOf(n), version: 1, canEdit: true, canReveal: true },
  leadSource: marks[id] === "da" ? OTHER_SOURCE : "Referral",
  ...{ ownerMemberId: "m", email: "", notes: "" },
});

/** The list is read again after a rerender with other rows: Inventory and Sent get theirs from the page. */
const fromPage = (table: (marks: Marks) => React.ReactElement) => (marks: Marks) => {
  const { rerender } = render(table(marks));
  return async (next: Marks) => act(async () => rerender(table(next)));
};
/** Contacts keeps its list itself and reads it again after a command: here the open contact is renamed in its cell. */
function contacts(first: Marks) {
  let marks = first;
  let next = first;
  const rows = () => IDS.map((id, n) => contactRow(id, n, marks));
  const door = {
    rows,
    rename: async (id: string) => {
      marks = next;
      return { kind: "saved", row: rows().find((r) => r.id === id)! };
    },
    lookup: async () => ({ kind: "none" }),
  } as unknown as ContactsDoor;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ContactsGrid
        {...{ door, words: WORDS, state: "ready", title: WORDS.contact, pageTitle: WORDS.contact }}
      />
    </SessionRoles>,
  );
  return async (wanted: Marks) => {
    next = wanted;
    const id = IDS.find((one) => (marks[one] ?? "chua") !== (wanted[one] ?? "chua"))!;
    const cell = document
      .querySelector(recordOpenSelector(id))!
      .closest("tr")!
      .querySelector('td[data-col-id="Contact.fullName"]')!;
    fireEvent.mouseDown(cell, { button: 0 });
    fireEvent.mouseUp(cell, { button: 0 });
    await waitFor(() => expect(cell.hasAttribute("data-cell-focused")).toBe(true));
    fireEvent.doubleClick(cell);
    const box = await screen.findByRole("textbox", { name: WORDS.fullName });
    fireEvent.change(box, { target: { value: nameOf(id, wanted) } });
    await act(async () => {
      fireEvent.keyDown(box, { key: "Enter" });
    });
    await waitFor(() => expect(screen.queryByRole("textbox", { name: WORDS.fullName })).toBeNull());
  };
}

const TABLES: Record<string, Table> = {
  Contacts: {
    ...{ name: WORDS.fullName, other: WORDS.ownerOf, all: "S1", onlyC: "S1.c" },
    pick: { column: WORDS.leadSource, value: WORDS.leadSources.Referral },
    idOf: (id) => id,
    draw: contacts,
  },
  Inventory: {
    ...{ name: label("Unit"), other: label("ListPrice"), all: ">0", onlyC: "3" },
    groupedBy: label("Building"),
    pick: { column: label("StandardStatus"), value: label("StatusActive") },
    idOf: (id) => `id-${id}`,
    draw: fromPage(inventory),
  },
  Sent: {
    ...{ name: SENT["ShareLink.recipientName"], other: SENT["ShareLink.openCount"] },
    ...{ all: ">0", onlyC: "3" },
    idOf: (id) => id,
    draw: fromPage(sent),
  },
};

const shown = () =>
  [...document.querySelectorAll("table [data-record-open]")].map((e) =>
    e.getAttribute("data-record-open"),
  );
const panel = () => document.querySelector<HTMLElement>('[data-slot="record-panel"]');
const step = (name: "Trước" | "Sau") =>
  panel()!.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
function filter(header: string, text: string) {
  const box = screen.getByLabelText(GRID_COPY.sheet.filterLabel(header));
  fireEvent.change(box, { target: { value: text } });
}
function openMenu(trigger: Element) {
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
}
async function sort(header: string, way = /Tăng dần/) {
  const head = [...document.querySelectorAll("thead th")].find((th) =>
    [...th.querySelectorAll("button")].some((b) => b.textContent?.trim() === header),
  )!;
  openMenu([...head.querySelectorAll("button")].find((b) => b.textContent?.trim() === header)!);
  fireEvent.click(
    await screen
      .findByRole("menuitemradio", { name: way })
      .catch(() => screen.findByRole("menuitem", { name: way })),
  );
}

/** Another filter, by one press on a value of a list where the table has one, as the column «Zalo» is filtered. */
async function pickChua({ t }: At) {
  if (!t.pick) return filter(t.name, "chua");
  const head = [...document.querySelectorAll("thead th")].find((th) =>
    [...th.querySelectorAll("button")].some((b) => b.textContent?.trim() === t.pick!.column),
  )!;
  openMenu(head.querySelector('[data-filter-mode="values"] button')!);
  const value = (await screen.findAllByRole("button")).find(
    (b) =>
      b.closest('[data-slot="popover-content"]') &&
      b.textContent!.replace(/\d+$/, "").trim() === t.pick!.value,
  );
  fireEvent.click(value!);
}

type At = { t: Table; reload: (next: Marks) => Promise<void> };
type Case = {
  what: string;
  marks?: Marks;
  open: Id;
  before?: (at: At) => void | Promise<void>;
  then: (at: At) => void | Promise<void>;
  left: readonly Id[];
  previous: Id | null;
  next: Id | null;
  says: string;
  grouped?: true;
};
const LEFT = "next is off after the row left";
const FILTERED = "steps on after a filter change";
const ORDERED = "steps on after a new order";
const only = ({ t }: At) => filter(t.name, "chua");
/** The open row b leaves by its own change, and one could go on; then the person changes something of the table. */
const goneThen = (change: (at: At) => void | Promise<void>) => async (at: At) => {
  await at.reload({ b: "da" });
  expect(step("Sau").disabled, LEFT).toBe(false);
  await change(at);
};
const OFF = { previous: null, next: null } as const;
const CASES: Case[] = [
  {
    what: "the open row leaves by its own change",
    ...{ open: "b", before: only, then: ({ reload }) => reload({ b: "da" }) },
    ...{ left: ["a", "c", "d", "e"], previous: "a", next: "c", says: LEFT },
  },
  {
    what: "it leaves together with another row",
    ...{ open: "c", before: only, then: ({ reload }) => reload({ c: "da", d: "da" }) },
    ...{ left: ["a", "b", "e"], previous: "b", next: "e", says: LEFT },
  },
  {
    what: "a new filter hides only the open row",
    ...{ marks: { b: "da" }, open: "b", then: pickChua },
    ...{ left: ["a", "c", "d", "e"], ...OFF, says: FILTERED },
  },
  {
    what: "a new filter hides several rows",
    ...{ marks: { b: "da", c: "da", d: "da" }, open: "b", then: pickChua },
    ...{ left: ["a", "e"], ...OFF, says: FILTERED },
  },
  {
    what: "a word typed into the filter of a column hides it",
    ...{ open: "b", before: only, then: ({ t }) => filter(t.other, t.onlyC) },
    ...{ left: ["c"], ...OFF, says: FILTERED },
  },
  {
    what: "it left by itself, then the filters change",
    ...{ open: "b", before: only, then: goneThen(({ t }) => filter(t.other, t.all)) },
    ...{ left: ["a", "c", "d", "e"], ...OFF, says: FILTERED },
  },
  {
    what: "it left by itself, then the order changes",
    ...{ open: "b", before: only, then: goneThen(({ t }) => sort(t.other, /Giảm dần/)) },
    ...{ left: ["e", "d", "c", "a"], ...OFF, says: ORDERED },
  },
  {
    what: "it left by itself, then the grouping changes",
    ...{ grouped: true, open: "b", before: only },
    then: goneThen(async ({ t }) => {
      openMenu(screen.getByRole("button", { name: GRID_COPY.sheet.display }));
      const name = GRID_COPY.sheet.groupBy(t.groupedBy!);
      fireEvent.click(await screen.findByRole("menuitemcheckbox", { name }));
    }),
    ...{ left: ["a", "c", "d", "e"], ...OFF, says: ORDERED },
  },
];

describe.each(Object.entries(TABLES))("%s: «Trước», «Sau»", (_name, t) => {
  it.each(CASES.filter((c) => !c.grouped || t.groupedBy))("$what", async (c) => {
    const at: At = { t, reload: t.draw(c.marks ?? {}) };
    expect(shown(), "not the order the case is written in").toEqual(IDS.map(t.idOf));
    await c.before?.(at);
    fireEvent.click(document.querySelector<HTMLElement>(recordOpenSelector(t.idOf(c.open)))!);
    await waitFor(() => expect(panel()?.getAttribute("data-record-id")).toBe(t.idOf(c.open)));
    await c.then(at);
    await waitFor(() => expect(shown()).toEqual(c.left.map(t.idOf)));
    expect(panel()?.getAttribute("data-record-id"), "the record stays open").toBe(t.idOf(c.open));
    expect({ previous: step("Trước").disabled, next: step("Sau").disabled }, c.says).toEqual({
      previous: c.previous === null,
      next: c.next === null,
    });
    if (c.next === null) return;
    fireEvent.click(step("Sau"));
    await waitFor(() => expect(panel()?.getAttribute("data-record-id")).toBe(t.idOf(c.next!)));
  });
  it("only Inventory can be grouped", async () => {
    t.draw({});
    openMenu(screen.getByRole("button", { name: GRID_COPY.sheet.display }));
    const can = (await screen.findAllByRole("menuitemcheckbox")).some((item) =>
      item.textContent?.startsWith(GRID_COPY.sheet.groupBy("").trim()),
    );
    expect(can).toBe(t.groupedBy !== undefined);
  });
});
