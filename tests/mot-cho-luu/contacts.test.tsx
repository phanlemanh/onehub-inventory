// @vitest-environment jsdom
// Record mot-cho-luu-lien-he-va-chu-nha (row NQ-F), E2 on the Contacts screen itself: a new contact has one button at its
// foot, as a new unit has; Ctrl or Cmd+Enter saves it, and an edit, from any field; a number that dials looks like one.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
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
import {
  sampleContactsDoor,
  type ContactWrite,
  type ContactsDoor,
} from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { PersonSlotsProvider, type PersonSlots } from "@/modules/contacts/ui/person-slots";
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
const SAVE = WORDS.save;
/** Every save sent, with the name it carried. */
let sent: [what: string, name: string | undefined][] = [];
/** What a save answers instead of the server, while set. */
let instead: (() => Promise<ContactWrite>) | null = null;
const never = () => new Promise<never>(() => {});

/** Something of another module under the numbers of an edit, as the Zalo lookup. */
const SLOTS: PersonSlots = {
  actionsOf: () => [],
  beside: () => null,
  under: () => null,
  underEdit: () => <textarea aria-label="lời chào" />,
  underDraft: () => null,
  onSaved: () => {},
  onList: () => {},
  onDrawn: () => {},
};
let ids: string[] = [];
async function open(slots: PersonSlots | null = null) {
  sent = [];
  instead = null;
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
    add: (input) => (sent.push(["add", input.fullName]), instead ? instead() : inner.add(input)),
    update: (id, version, input) => (
      sent.push(["update", input.fullName]),
      instead ? instead() : inner.update(id, version, input)
    ),
  };
  window.history.replaceState(null, "", "/contacts");
  render(
    <SessionRoles roles={["TeamLead"]}>
      <PersonSlotsProvider slots={slots}>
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
/** The buttons of the record's foot, wherever the panel puts it. */
const foot = () =>
  [...P.slot("record-edit-foot")!.querySelectorAll("button")].map((b) => b.textContent);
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
async function key(name: string, how: KeyboardEventInit & { keyCode?: number } = {}) {
  await act(async () => void fireEvent.keyDown(document.activeElement!, { key: name, ...how }));
  await P.settle();
  await P.frame();
}
const up = () => act(async () => void fireEvent.keyUp(document.body, { key: "Enter" }));
const WAYS = {
  "×": () => P.closeRecord(),
  Esc: async () => {
    field("tên").focus();
    await key("Escape");
  },
  Lùi: () => P.backTo("/contacts"),
};

describe("a new contact has one button at its foot", () => {
  it("«Lưu liên hệ» across the whole foot, large as the one of a new unit", async () => {
    await open();
    await FORMS.nháp.start();
    expect(foot(), "the draft's foot has another button").toEqual([SAVE]);
    const save = P.slot("record-edit-save")!;
    expect(save.className).toContain("w-full");
    // The height of `size="lg"`, the size of a new unit's button (DraftSaveFoot).
    expect(save.className.split(" ")).toContain("h-9");
  });
  it("an edit keeps «Thôi» beside it", async () => {
    await open();
    await FORMS.sửa.start();
    expect(foot()).toEqual([FRAME_COPY.confirm.cancel, SAVE]);
  });
  for (const [way, go] of Object.entries(WAYS)) {
    it(`${way}, nothing typed: closes at once`, async () => {
      await open();
      await FORMS.nháp.start();
      await go();
      expect(P.questions()).toEqual([]);
      expect(P.draftShown()).toBe(false);
    });
    it(`${way}, typed: asks in the draft's words, «Ở lại» keeps them`, async () => {
      await open();
      await FORMS.nháp.start();
      await P.typeIn(field("tên"), TYPED);
      await go();
      expect(P.questions(), `typed contact lost on ${way}`).toHaveLength(1);
      expect(P.questions()[0]!.textContent).toContain(WORDS.discardDraftQuestion);
      await P.stay();
      expect(field("tên").value).toBe(TYPED);
      expect(sent).toEqual([]);
    });
  }
  it("offline: «Thử lại» is there, every word stays, and it sends them again", async () => {
    await open();
    await FORMS.nháp.start();
    await fill();
    instead = async () => ({ kind: "refused", why: "offline" });
    await P.press(P.slot("record-edit-save"));
    expect(foot()).toEqual([FRAME_COPY.retry, SAVE]);
    expect(field("tên").value).toBe(TYPED);
    instead = null;
    await P.press(P.slot("record-edit-offline")!.querySelector("button"));
    expect(sent).toEqual([
      ["add", TYPED],
      ["add", TYPED],
    ]);
    expect(P.draftShown()).toBe(false);
  });
});

describe("Ctrl or Cmd+Enter saves from any field", () => {
  for (const [form, { start, what }] of Object.entries(FORMS)) {
    for (const name of ["tên", "phone-0", "email", "leadSource", "notes"])
      for (const [how, init] of Object.entries({
        "Ctrl+Enter": { ctrlKey: true },
        "Cmd+Enter": { metaKey: true },
      }))
        it(`${form} · ô ${name} · ${how}: once`, async () => {
          await open();
          await start();
          await fill();
          field(name).focus();
          expect(document.activeElement).toBe(field(name));
          await key("Enter", init);
          await key("Enter", { ...init, repeat: true });
          expect(sent).toEqual([[what, TYPED]]);
        });

    it(`${form}: Enter alone, a held key, a word being composed save nothing`, async () => {
      await open();
      await start();
      await fill();
      for (const name of ["tên", "notes"]) {
        field(name).focus();
        await key("Enter");
        await key("Enter", { ctrlKey: true, repeat: true });
        await key("Enter", { ctrlKey: true, isComposing: true });
        await key("Enter", { ctrlKey: true, keyCode: 229 });
      }
      expect(sent).toEqual([]);
      expect(field("tên").value).toBe(TYPED);
    });

    it(`${form}: being saved, the key sends nothing more`, async () => {
      await open();
      await start();
      await fill();
      instead = never;
      await key("Enter", { ctrlKey: true });
      await up();
      await key("Enter", { ctrlKey: true });
      expect(sent).toHaveLength(1);
    });

    it(`${form}: under the question the key saves nothing`, async () => {
      await open();
      await start();
      await fill();
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
      await act(async () => P.questions()[0]!.querySelector("button")!.focus());
      await key("Enter", { ctrlKey: true });
      expect(sent, "saved under the question").toEqual([]);
    });

    it(`${form}: in an open list the key is the list's`, async () => {
      await open();
      await start();
      await fill();
      await P.press(field("leadSource"));
      await act(async () => document.querySelector<HTMLElement>('[role="option"]')!.focus());
      await key("Enter", { ctrlKey: true });
      expect(sent, "saved under an open list").toEqual([]);
    });

    it(`${form}: what is missing is said under its field`, async () => {
      await open();
      await start();
      await P.typeIn(field("tên"), "");
      await key("Enter", { ctrlKey: true });
      expect(sent).toEqual([]);
      expect(field("tên").getAttribute("aria-invalid")).toBe("true");
    });
  }

  it("in a box another module placed in the edit, the key is that box's", async () => {
    await open(SLOTS);
    await FORMS.sửa.start();
    await fill();
    body()!.querySelector<HTMLElement>('[aria-label="lời chào"]')!.focus();
    await key("Enter", { ctrlKey: true });
    expect(sent).toEqual([]);
  });
});

describe("a number that dials", () => {
  it("reads as the owner's number in the unit record does; a masked one stays plain", async () => {
    await open();
    await openRow(0);
    const masked = P.slot("contact-phone-masked")!;
    expect(masked.closest("a")).toBeNull();
    expect(masked.className).not.toContain("text-primary");
    await P.press(P.slot("contact-reveal"));
    const link = P.slot("contact-phone") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe(`tel:${link.textContent!.replace(/\D/g, "")}`);
    // The very classes of the owner part's link (owner-part.tsx, OwnerLine).
    const OWNERS = ["text-primary", "tabular-nums", "underline", "underline-offset-4"];
    expect([...link.classList].sort(), "a number that dials reads as plain text").toEqual(
      OWNERS.sort(),
    );
  });
});
