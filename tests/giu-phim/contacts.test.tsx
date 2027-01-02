// @vitest-environment jsdom
// Record giu-phim-chi-tinh-mot-lan: on a contact's record a key that is held down is one press. It was so before the owner
// part was mended, as no button takes the focus after another one; these cases keep it so.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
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
import { PersonSlotsProvider } from "@/modules/contacts/ui/person-slots";
import { SessionRoles } from "@/modules/identity/ui";

import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), dismiss: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/contacts",
  useSearchParams: () => new URLSearchParams(""),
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
const FREE = "0900 000 099";
/** Every save sent, with the name it carried. */
let sent: [what: string, name: string | undefined][] = [];

let ids: string[] = [];
/** Whose numbers were asked for. */
const revealed: string[] = [];
async function open() {
  sent = [];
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
  const inner = sampleContactsDoor(rows, () => "new-1");
  const door: ContactsDoor = {
    ...inner,
    reveal: (id) => (revealed.push(id), inner.reveal(id)),
    add: (input) => (sent.push(["add", input.fullName]), inner.add(input)),
    update: (id, version, input) => (
      sent.push(["update", input.fullName]),
      inner.update(id, version, input)
    ),
  };
  window.history.replaceState(null, "", "/contacts");
  render(
    <SessionRoles roles={["TeamLead"]}>
      <PersonSlotsProvider slots={null}>
        <ContactsGrid door={door} words={WORDS} state="ready" title="Vùng" pageTitle="Trang" />
      </PersonSlotsProvider>
    </SessionRoles>,
  );
  await P.settle();
}

const body = () => P.slot("contact-record");
const field = (name: string) =>
  name === "tên"
    ? body()!.querySelector<HTMLInputElement>("input")!
    : body()!.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-edit-field="${name}"]`)!;
const fill = async () => {
  await P.typeIn(field("tên"), TYPED);
  const type = body()!.querySelector('[role="checkbox"]')!;
  if (type.getAttribute("aria-checked") !== "true") await P.press(type);
  await P.typeIn(field("phone-0"), FREE);
};
const openRow = (n: number) => P.press(document.querySelector(`[data-record-open="${ids[n]}"]`));
const FORMS = {
  nháp: { start: () => P.press(P.slot("create-contact")), what: "add" },
  sửa: {
    start: async () => {
      await openRow(0);
      await P.press(body()!.querySelector('[data-action="updateContact"]'));
    },
    what: "update",
  },
};
/** Enter goes down once and stays down: each keydown nothing stops presses the button that has the focus by then. */
async function hold(el: Element | null | undefined) {
  expect(el, "the button to press").toBeTruthy();
  (el as HTMLElement).focus();
  revealed.length = 0;
  for (let i = 0; i < 6; i += 1) {
    let goes = true;
    await act(async () => {
      goes = fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat: i > 0 });
    });
    const now = document.activeElement;
    if (goes && now instanceof HTMLButtonElement) await act(async () => void fireEvent.click(now));
    await P.settle();
    await P.frame();
  }
}
const now = () => ({
  mode: body()?.dataset.recordMode,
  saves: sent.length,
  revealed: revealed.length,
  questions: P.questions().length,
});
const READ = { mode: "read", saves: 0, revealed: 0, questions: 0 };
const WHY = "a held Enter pressed the next button";

describe("Enter held on a button of a contact's record is one press", () => {
  it("«Thôi»: the edit closes and stays closed", async () => {
    await open();
    await FORMS.sửa.start();
    await hold(P.slot("record-edit-cancel"));
    expect(now(), WHY).toEqual(READ);
  });
  it("«Lưu liên hệ» of an edit: saved once", async () => {
    await open();
    await FORMS.sửa.start();
    await P.typeIn(field("tên"), TYPED);
    await hold(P.slot("record-edit-save"));
    expect(now(), WHY).toEqual({ ...READ, saves: 1 });
  });
  it("«Lưu liên hệ» of a new contact: saved once", async () => {
    await open();
    await FORMS.nháp.start();
    await fill();
    await hold(P.slot("record-edit-save"));
    expect(now(), WHY).toEqual({ ...READ, saves: 1 });
  });
  it("«Bỏ thay đổi»: the edit closes and stays closed", async () => {
    await open();
    await FORMS.sửa.start();
    await P.typeIn(field("tên"), TYPED);
    await P.press(P.slot("record-edit-cancel"));
    await act(() => new Promise<void>((ok) => setTimeout(ok, OWN_PRESS_MS + 50)));
    const drop = [...P.questions()[0]!.querySelectorAll("button")].find(
      (b) => b.textContent === FRAME_COPY.discard.discard,
    );
    await hold(drop);
    expect(now(), WHY).toEqual(READ);
  });
  it("«Sửa»: the edit opens, its numbers asked for once", async () => {
    await open();
    await openRow(0);
    await hold(body()!.querySelector('[data-action="updateContact"]'));
    expect(now(), WHY).toEqual({ ...READ, mode: "edit", revealed: 1 });
  });
  it("«Hiện số»: the numbers asked for once", async () => {
    await open();
    await openRow(0);
    await hold(P.slot("contact-reveal"));
    expect(now(), WHY).toEqual({ ...READ, revealed: 1 });
  });
});
