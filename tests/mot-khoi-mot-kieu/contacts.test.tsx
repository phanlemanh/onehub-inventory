// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the Contacts screen: the draft of a new contact and the edit of one
// ask on × as before, in their own words, and ask when something else opens over them. The unit's places are in
// page.test.tsx, the rules of the panel alone in frame.test.tsx.
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "@/modules/contacts";
import { sampleContactsDoor, type ContactsDoor } from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { SessionRoles } from "@/modules/identity/ui";

import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/contacts",
  useSearchParams: () => new URLSearchParams(""),
}));

/**
 * The router's link in few words: its own handler first, then the address moves unless that handler stopped it. A press
 * with a modifier is left to the browser, as the router leaves it.
 */
vi.mock("next/link", () => ({
  default: ({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) => (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.history.pushState(null, "", href);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }}
    />
  ),
}));

beforeEach(() => P.pageBrowser());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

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

const TYPED = "[Tên] vừa gõ";
const body = () => P.slot("contact-record");
const nameField = () => body()!.querySelector<HTMLInputElement>("input")!;
const add = () => P.press(P.slot("create-contact"));
let writes: string[];
let ids: string[];
/** The first number of the second contact: nobody else may take it. */
let takenPhone: string;

async function open() {
  writes = [];
  const s = sampleContactRows({
    data: buildSampleContacts({
      companyId: "company-a",
      listingIds: Array.from({ length: 28 }, (_, i) => `listing-${i + 1}`),
    }),
    unitOf: (id) => id,
    scope: "company",
    seesOwnerPhones: true,
  });
  ids = s.rows.map((r) => r.id);
  const inner = sampleContactsDoor(s, () => "new-1");
  const door: ContactsDoor = {
    ...inner,
    add: (...a) => (writes.push("add"), inner.add(...a)),
    update: (...a) => (writes.push("update"), inner.update(...a)),
  };
  const theirs = await inner.reveal(ids[1]!);
  if (theirs.kind !== "shown") throw new Error("the second sample contact shows no number");
  takenPhone = theirs.phones[0]!;
  window.history.replaceState(null, "", "/contacts");
  render(
    <SessionRoles roles={["TeamLead"]}>
      <ContactsGrid door={door} words={WORDS} state="ready" title="Vùng" pageTitle="Trang" />
    </SessionRoles>,
  );
  await P.settle();
}
const openRow = (n: number) => P.press(document.querySelector(`[data-record-open="${ids[n]}"]`));

/** How each place is opened and typed in, whose words ask, and what opens over it on this screen. */
const PLACES = {
  "nháp Liên hệ": {
    open: add,
    asks: WORDS.discardDraftQuestion,
    over: () => openRow(1),
    then: () => P.recordShown() === ids[1],
  },
  "sửa Liên hệ": {
    open: async () => {
      await openRow(0);
      await P.press(body()!.querySelector('[data-action="updateContact"]'));
    },
    asks: FRAME_COPY.discard.title,
    over: add,
    then: () => P.draftShown(),
  },
};
/** The link to the contact who has the number, drawn once «Lưu» found the number taken. */
const other = () => body()!.querySelector(`a[href$="record=${ids[1]}"]`);
/** Opens the place, types a name and the number of the second contact, and presses «Lưu». */
async function saveTakenNumber(p: { open: () => Promise<unknown> }) {
  await open();
  await p.open();
  await P.typeIn(nameField(), TYPED);
  const type = body()!.querySelector('[role="checkbox"]')!;
  if (type.getAttribute("aria-checked") !== "true") await P.press(type);
  await P.typeIn(
    body()!.querySelector<HTMLInputElement>('[data-edit-field="phone-0"]')!,
    takenPhone,
  );
  await P.press(document.querySelector('[data-slot="record-edit-save"]'));
}
const title = () => P.questions()[0]?.querySelector('[data-slot="dialog-title"]')?.textContent;

describe("places · Contacts", () => {
  for (const [place, p] of Object.entries(PLACES)) {
    it(`${place}: × asks as before`, async () => {
      await open();
      await p.open();
      await P.typeIn(nameField(), TYPED);
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
      expect(title()).toBe(p.asks);
      await P.drop();
      expect(P.slot("record-panel")).toBeNull();
      expect(writes).toEqual([]);
    });
    it(`${place}: what opens over it asks in the words of the place`, async () => {
      await open();
      await p.open();
      await P.typeIn(nameField(), TYPED);
      await p.over();
      expect(P.questions(), "typing lost when a contact opened over the record").toHaveLength(1);
      expect(title()).toBe(p.asks);
      await P.stay();
      expect(nameField().value).toBe(TYPED);
      await p.over();
      await P.drop();
      expect(p.then()).toBe(true);
      expect(writes).toEqual([]);
    });
  }

  for (const [place, p] of Object.entries(PLACES))
    it(`${place}: asked, Back, another contact opened: no question comes up over it`, async () => {
      await open();
      await p.open();
      await P.typeIn(nameField(), TYPED);
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
      await P.backTo("/contacts");
      expect(P.questions()).toHaveLength(0);
      await openRow(1);
      expect(P.questions(), "the question about the other place came up here").toHaveLength(0);
      expect(P.recordShown()).toBe(ids[1]);
    });

  for (const [place, p] of Object.entries(PLACES))
    it(`${place}: the way to the contact who has the number asks, and «Bỏ thay đổi» takes it`, async () => {
      await saveTakenNumber(p);
      await P.press(other(), "the link to the contact who has the number");
      expect(
        P.questions(),
        "typing lost on the way to the contact who has the number",
      ).toHaveLength(1);
      expect(title()).toBe(p.asks);
      await P.stay();
      expect(nameField().value).toBe(TYPED);
      await P.press(other());
      await P.drop();
      expect(P.recordShown()).toBe(ids[1]);
      expect(body()!.dataset.recordMode, "the other contact opens to be read").not.toBe("edit");
    });

  for (const [place, p] of Object.entries(PLACES))
    it(`${place}: that link pressed with a modifier is the browser's, unasked`, async () => {
      await saveTakenNumber(p);
      const at = window.location.href;
      // Heard last, after the screen's own handlers; the page of a test cannot open a tab, so the press ends here.
      const stopped: boolean[] = [];
      const hear = (event: MouseEvent) => {
        stopped.push(event.defaultPrevented);
        event.preventDefault();
      };
      window.addEventListener("click", hear);
      try {
        for (const key of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) {
          fireEvent.click(other()!, { [key]: true });
          await P.settle();
          expect(stopped.pop(), `${key}: the browser was stopped from opening the link`).toBe(
            false,
          );
          expect(P.questions(), `${key}: asked although nothing is left`).toHaveLength(0);
          expect(window.location.href).toBe(at);
          expect(nameField().value).toBe(TYPED);
        }
      } finally {
        window.removeEventListener("click", hear);
      }
    });

  it("nháp Liên hệ: the add button pressed again keeps the draft and its words, unasked", async () => {
    await open();
    await add();
    await P.typeIn(nameField(), TYPED);
    await add();
    expect(P.questions()).toHaveLength(0);
    expect(nameField().value).toBe(TYPED);
  });
});
