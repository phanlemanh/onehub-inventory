// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), with AC-2 of row ZL-4: the answer of a save was lost, so the list is read again, and
// the number in it is another one. The person the network named belongs to the number before it: their name leaves the screen
// with it. The block of the network is the real one; our own server is slow to say who the new number is.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { toast } from "sonner";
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
import type { OwnerRow } from "@/modules/contacts/owners";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { sampleContactsDoor, type ContactsDoor } from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { OWNER_COPY, type OwnerWords } from "@/modules/contacts/ui/owner-copy";
import { OwnerDoorProvider, type OwnerDoor } from "@/modules/contacts/ui/owner-door";
import { useOwnerPart } from "@/modules/contacts/ui/owner-part";
import { SessionRoles } from "@/modules/identity/ui";
import { InboxDrafts, ZaloPeople } from "@/modules/messaging/ui";
import { doors, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";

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

const word = (code: string) => LABELS[code as ConceptCode].pref;
const LOOK = `Tìm trên ${LABELS.LeadSourceSocialZalo.pref}`;
/** Whom the network named behind the number before. */
const NAMED = "[Tên] Z";
const shown = () => document.body.textContent;

beforeEach(() => P.pageBrowser());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

/** The page with the network's block at this contact. */
function onZalo(id: string, children: ReactNode) {
  const answers: Answers = {
    "POST /lookups/contact": { taskId: "t1" },
    "GET /lookups/t1": { state: "found", relation: "none", name: NAMED, conversationId: "talk-x" },
    [`GET /relations/${id}`]: { offer: OFFER, relation: view() },
  };
  doors(answers);
  render(
    <InboxDrafts owner="me c">
      <ZaloPeople people={{ offer: OFFER, relations: { [id]: view() } }}>{children}</ZaloPeople>
    </InboxDrafts>,
  );
  return {
    /** Looks the owner up, beside their number or from their «…»; from then on our own server does not answer. */
    look: async (more?: Element) => {
      if (more) await P.press(more);
      await P.press(screen.getByRole(more ? "menuitem" : "button", { name: LOOK }));
      await waitFor(() => expect(shown()).toContain(NAMED));
      answers[`GET /relations/${id}`] = new Promise<object>(() => {});
    },
  };
}
const nameGone = () =>
  expect(shown(), "the person of the old number stands under the new one").not.toContain(NAMED);

/** «Thôi» of the edit, and «Bỏ thay đổi» once it takes a press. */
async function leave() {
  await P.press(document.querySelector('[data-slot="record-edit-cancel"]'));
  await act(() => new Promise((ok) => setTimeout(ok, OWN_PRESS_MS + 50)));
  await P.press(P.questions()[0]?.querySelector('[data-slot="record-leave-drop"]'));
  await P.settle();
  await P.frame();
}

describe("the answer of a save was lost and the number is another one", () => {
  for (const landed of [true, false])
    it(`the owner of a unit: ${landed ? "the name of the old number goes at once" : "nothing was saved, so the name stays"}`, async () => {
      const WORDS: OwnerWords = {
        title: word("OwnersOfListing"),
        add: word("AddListingOwner"),
        reveal: word("RevealOwnerPhone"),
        remove: word("RemoveListingOwner"),
        name: word("OwnerName"),
        phone: word("OwnerPhone"),
        seller: word("Seller"),
        landlord: word("Landlord"),
        erased: word("ErasedOnRequest"),
        edit: word("Edit"),
        unit: word("Unit"),
      };
      let kept: OwnerRow = {
        id: "o1",
        contactId: "c1",
        fullName: "[Tên] 1",
        contactType: "Seller",
        phoneTail: "012",
        contactVersion: 1,
        inCharge: true,
      };
      const door = {
        list: async () => ({ mine: true, owners: [kept] }),
        contactPhones: async () => ({ kind: "shown", phones: ["0900000012"] }),
        reveal: async () => ({ kind: "shown", phones: ["0900000012"] }),
        edit: async () => {
          if (landed) kept = { ...kept, phoneTail: "014", contactVersion: 2 };
          return { kind: "refused", why: "fault" };
        },
      } as unknown as OwnerDoor;
      const Part = () => {
        const part = useOwnerPart({ listingId: "unit" });
        return (
          <section>
            {part?.head}
            {part?.body}
          </section>
        );
      };
      const { look } = onZalo(
        "c1",
        <SessionRoles roles={["ListAgent"]}>
          <OwnerDoorProvider live={false} door={door} words={WORDS}>
            <Part />
          </OwnerDoorProvider>
        </SessionRoles>,
      );
      await screen.findByText("[Tên] 1");
      const OLD = "0900 000 012";
      const lines = () => document.querySelector('[data-slot="owner-lines"]')!.textContent;
      const more = () => screen.getByRole("button", { name: OWNER_COPY.moreOn("[Tên] 1") });
      await look(more());
      await P.press(more());
      await P.press(screen.getByRole("menuitem", { name: WORDS.reveal }));
      expect(lines()).toContain(OLD);
      await P.press(more());
      await P.press(screen.getByRole("menuitem", { name: WORDS.edit }));
      const box = document.querySelector<HTMLElement>('[data-slot="owner-edit"]')!;
      const phone = [...box.querySelectorAll("input")].find((i) => /0900/.test(i.value))!;
      await P.typeIn(phone, "0900 000 014");
      // Row NQ-F: «Lưu» of the edit stands at the part's head.
      await P.press(screen.getByRole("button", { name: OWNER_COPY.save }));
      await P.settle();
      if (!landed) {
        expect(lines(), "nothing changed: the number shown stays").toContain(OLD);
        return expect(shown(), "the same number: still them").toContain(NAMED);
      }
      expect
        .soft(lines(), "the number that was replaced is on screen as theirs")
        .not.toContain(OLD);
      expect(lines(), "the list was not read again").toContain("014");
      nameGone();
    });
});

const cellBox = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input');
const enter = async () => {
  await act(async () => void fireEvent.keyDown(cellBox()!, { key: "Enter" }));
  await P.settle();
};

describe("a contact whose number is another one by now", () => {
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
    types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, word(t)])) as Record<
      ContactType,
      string
    >,
    leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, word(`LeadSource${s}`)])) as Record<
      LeadSource,
      string
    >,
  };
  const NEW = "0900 000 099";
  /** The first contact with a number, in its record; `update` stands in for the page's own. */
  async function open(over: (server: ContactsDoor) => Partial<ContactsDoor>) {
    const seed = sampleContactRows({
      data: buildSampleContacts({
        companyId: "company-a",
        listingIds: Array.from({ length: 28 }, (_, i) => `listing-${i + 1}`),
      }),
      unitOf: (id) => id,
      scope: "company",
      seesOwnerPhones: true,
    });
    const { id } = seed.rows.find((r) => r.canReveal && r.phoneTail)!;
    const server = sampleContactsDoor(seed, () => "new-1");
    const door: ContactsDoor = {
      ...server,
      // As the page's own door: how the people stand comes beside the list, already for the new number.
      refresh: async () => ({
        ok: true,
        due: null,
        beside: { offer: OFFER, relations: { [id]: view() } },
      }),
      ...over(server),
    };
    window.history.replaceState(null, "", "/contacts");
    const { look } = onZalo(
      id,
      <SessionRoles roles={["TeamLead"]}>
        <ContactsGrid door={door} words={WORDS} state="ready" title="Vùng" pageTitle="Trang" />
      </SessionRoles>,
    );
    await P.settle();
    await P.press(document.querySelector(`[data-record-open="${id}"]`));
    const body = () => P.slot("contact-record")!;
    const field = (name: string) =>
      body().querySelector<HTMLInputElement>(`[data-edit-field="${name}"]`)!;
    const row = () => server.rows().find((r) => r.id === id)!;
    return {
      ...{ id, look, body, field, row },
      edit: () => P.press(body().querySelector('[data-action="updateContact"]')),
      save: async () => {
        await P.press(document.querySelector('[data-slot="record-edit-save"]'));
        await P.settle();
      },
      /** Their name typed in its cell. The open record stays. */
      typeInCell: async (name: string) => {
        const cell = document.querySelector(
          `tr[data-row-id="${id}"] td[data-col-id="Contact.fullName"]`,
        )!;
        await act(async () => {
          for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
            fireEvent[on](cell);
          await new Promise((ok) => setTimeout(ok, 5));
        });
        await act(async () => void fireEvent.doubleClick(cell));
        await P.typeIn(cellBox()!, name);
      },
      /** What a colleague calls them meanwhile. */
      theirName: async (name: string) => {
        expect((await server.rename(id, row().version, name)).kind).toBe("saved");
      },
      /** What a colleague does meanwhile, on another screen. */
      renumber: async () => {
        const now = row();
        const got = await server.update(id, now.version, {
          fullName: now.fullName,
          contactTypes: [...now.contactTypes],
          phones: [NEW],
        } as never);
        expect(got.kind).toBe("saved");
      },
    };
  }

  it("changed by a colleague, and the list read again after a lost answer: the name of the old number goes at once", async () => {
    const c = await open(() => ({ rename: async () => ({ kind: "refused", why: "fault" }) }));
    await c.look();
    await c.renumber();
    await c.typeInCell("[Tên] sửa");
    await enter();
    expect(shown(), "the list was not read again").toContain("099");
    expect(c.body(), "the record was closed").not.toBeNull();
    nameGone();
  });

  it("saved here without an answer: the record no longer shows the old number, and the next edit does not write it back", async () => {
    let lost = true;
    const c = await open((server) => ({
      update: async (...a) => {
        const got = await server.update(...a);
        if (!lost) return got;
        lost = false;
        return { kind: "refused", why: "fault" };
      },
    }));
    await c.edit();
    const before = c.field("phone-0").value;
    await P.typeIn(c.field("phone-0"), NEW);
    await c.save();
    expect(c.row().phoneTail, "the save did not land").toBe("099");
    await leave();
    expect(c.body().dataset.recordMode).toBe("read");
    const drawn = c.body().textContent;
    await c.edit();
    await P.typeIn(c.field("email"), "moi@example.com");
    await c.save();
    expect.soft(drawn, "the number that was replaced is on screen as theirs").not.toContain(before);
    expect(P.slot("contact-conflict"), "told that it changed").toBeNull();
    expect(c.row().phoneTail, "the old number was written over the new one, unsaid").toBe("099");
  });

  it("changed by a colleague, and the list read again under an open form: its save is told of the change", async () => {
    const c = await open(() => ({ rename: async () => ({ kind: "refused", why: "fault" }) }));
    await c.edit();
    await c.renumber();
    await c.typeInCell("[Tên] sửa");
    await enter();
    await P.typeIn(c.field("email"), "moi@example.com");
    await c.save();
    expect(P.slot("contact-conflict"), "saved over the colleague's change").not.toBeNull();
    expect(c.row().phoneTail).toBe("099");
  });

  it("a list read before a save comes in after it: nobody of the old number is named again", async () => {
    let bring = () => {};
    let kept: ReturnType<ContactsDoor["rows"]> | null = null;
    const c = await open((server) => ({
      rename: async () => ({ kind: "refused", why: "fault" }),
      // As the page's own door: a list that comes in takes the place of the rows, whatever was saved since it was read.
      refresh: async () => {
        const read = server.rows().map((r) => ({ ...r }));
        await new Promise<void>((ok) => (bring = ok));
        kept = read;
        return { ok: true, due: null, beside: { offer: OFFER, relations: { [c.id]: view() } } };
      },
      rows: () => kept ?? server.rows(),
    }));
    await c.look();
    await c.typeInCell("[Tên] sửa");
    await enter();
    await act(async () => void fireEvent.keyDown(cellBox()!, { key: "Escape" }));
    await c.edit();
    await P.typeIn(c.field("phone-0"), NEW);
    await c.save();
    expect(c.body().textContent, "the save is not on screen").toContain("099");
    nameGone();
    await act(async () => bring());
    await P.settle();
    nameGone();
  });

  it("changed by a colleague, their version taken: the next edit does not write the old number back", async () => {
    const c = await open(() => ({}));
    await c.edit();
    const before = c.field("phone-0").value;
    await c.renumber();
    await P.typeIn(c.field("email"), "moi@example.com");
    await c.save();
    expect(P.slot("contact-conflict")).not.toBeNull();
    await act(() => new Promise((ok) => setTimeout(ok, OWN_PRESS_MS + 50)));
    await P.press(
      [...P.slot("contact-conflict")!.querySelectorAll("button")].find(
        (b) => b.textContent === CONTACTS_COPY.conflict.useTheirs,
      ),
    );
    await P.settle();
    const drawn = c.body().textContent;
    await c.edit();
    await P.typeIn(c.field("email"), "hai@example.com");
    await c.save();
    expect.soft(drawn, "the number that was replaced is on screen as theirs").not.toContain(before);
    expect(c.row().phoneTail, "a colleague's number was written over, unsaid").toBe("099");
  });

  describe("a name typed in the cell, and the contact saved meanwhile", () => {
    const MINE = "[Tên] của tôi";
    const THEIRS = "[Tên] của họ";
    /** The email saved from the record is on its way as the name is typed; `come` brings its answer. */
    async function typing(lost: boolean) {
      let answer = () => {};
      let next = async () => {};
      const c = await open((server) => ({
        update: async (...a) => {
          await new Promise<void>((ok) => (answer = ok));
          const got = lost
            ? ({ kind: "refused", why: "fault" } as const)
            : await server.update(...a);
          await next();
          return got;
        },
      }));
      await c.edit();
      await P.typeIn(c.field("email"), "moi@example.com");
      await P.press(document.querySelector('[data-slot="record-edit-save"]'));
      await c.typeInCell(MINE);
      vi.mocked(toast).mockClear();
      return {
        ...c,
        /** Our answer comes; `then` happens on the server after our save and before we hear of it. */
        come: async (then = next) => {
          next = then;
          await act(async () => answer());
          await P.settle();
          expect(cellBox()?.value, "the words typed went").toBe(MINE);
        },
      };
    }
    const told = () => vi.mocked(toast).mock.calls.map(([line]) => String(line));
    const CHANGED = CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp 02");

    it("by a colleague: told who changed it, and nothing is written", async () => {
      const c = await typing(true);
      await c.theirName(THEIRS);
      await c.come();
      await enter();
      expect(c.row().fullName, "a colleague's name was written over, unsaid").toBe(THEIRS);
      expect(told()).toContain(CHANGED);
    });

    it("by the same person, from the record: the name is saved over it, and nobody is said to have changed it", async () => {
      const c = await typing(false);
      await c.come();
      await enter();
      expect(c.row()).toMatchObject({ fullName: MINE, email: "moi@example.com" });
      expect(told()).not.toContain(CHANGED);
    });

    it("by the same person and then by a colleague: told who changed it, and nothing is written", async () => {
      const c = await typing(false);
      await c.come(() => c.theirName(THEIRS));
      await enter();
      expect(c.row(), "a colleague's name was written over, unsaid").toMatchObject({
        fullName: THEIRS,
        email: "moi@example.com",
      });
      expect(told()).toContain(CHANGED);
    });
  });
});
