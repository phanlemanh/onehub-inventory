// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the Contacts screen: the draft of a new contact and the edit of one
// ask on × as before, in their own words, and ask when something else opens over them. The unit's places are in
// page.test.tsx, the rules of the panel alone in frame.test.tsx.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ComponentProps } from "react";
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
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import {
  sampleContactsDoor,
  type ContactWrite,
  type ContactsDoor,
} from "@/modules/contacts/ui/contacts-door";
import { ContactsGrid, type ContactsWords } from "@/modules/contacts/ui/contacts-grid";
import { SessionRoles } from "@/modules/identity/ui";

import * as P from "../support/inventory-page";
import { clockAhead, secondPress } from "../support/second-press";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), dismiss: vi.fn() }),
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
/** What each save of a contact sent, in order. */
let bodies: unknown[] = [];
let writes: string[];
let ids: string[];
/** The first number of the second contact: nobody else may take it. */
let takenPhone: string;
/** The server itself: what a colleague saves through it, this screen does not hear of. */
let server: ContactsDoor;

type Refusal = Extract<ContactWrite, { kind: "refused" }>["why"];
/** While on, a save (or a reveal of the numbers) waits: the case gives its answer with `answer`. */
let slow = false;
let slowNumbers = false;
let waiting: ((refusal?: ContactWrite) => Promise<void>)[] = [];
const later = <T,>(go: () => Promise<T>) =>
  new Promise<T>((ok) =>
    waiting.push(async (refusal) => ok(refusal ? (refusal as T) : await go())),
  );
/** Answers what waits, in the order it was sent: as the server would, or with a refusal. */
const answer = async (refusal?: ContactWrite) => {
  expect(waiting.length, "something is on its way").toBeGreaterThan(0);
  const now = waiting;
  waiting = [];
  await act(async () => {
    for (const give of now) await give(refusal);
  });
  await P.settle();
  await P.frame();
};

async function open() {
  writes = [];
  bodies = [];
  waiting = [];
  slow = slowNumbers = false;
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
  server = inner;
  const door: ContactsDoor = {
    ...inner,
    add: (...a) => (writes.push("add"), slow ? later(() => inner.add(...a)) : inner.add(...a)),
    update: (...a) => (
      writes.push("update"),
      bodies.push(a[2]),
      slow ? later(() => inner.update(...a)) : inner.update(...a)
    ),
    rename: (...a) => (
      writes.push("rename"),
      bodies.push(a[2]),
      slow ? later(() => inner.rename(...a)) : inner.rename(...a)
    ),
    merge: (...a) => (slow ? later(() => inner.merge(...a)) : inner.merge(...a)),
    reveal: (...a) => (slowNumbers ? later(() => inner.reveal(...a)) : inner.reveal(...a)),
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
    begin: () => P.press(body()!.querySelector('[data-action="updateContact"]')),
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

describe("contacts · an answer that comes late touches only what sent it", () => {
  const told = () => vi.mocked(toast).mock.calls.map(([message]) => String(message));
  const saveButton = () => P.slot("record-edit-save") as HTMLButtonElement;
  const edit = async (n: number) => {
    await openRow(n);
    await PLACES["sửa Liên hệ"].begin();
  };
  const leave = async () => {
    await P.closeRecord();
    if (P.questions().length > 0) await P.drop();
  };
  const refused = (why: Refusal): ContactWrite => ({
    kind: "refused",
    why,
    ...(why === "number-taken" ? { taken: { id: ids[1]!, fullName: "[Tên] Khác", index: 0 } } : {}),
    ...(why === "conflict" ? { by: "[Tên] Đồng nghiệp" } : {}),
  });
  const ENDS: [string, Refusal | null][] = [
    ["saved", null],
    ["refused by rights", "forbidden"],
    ["offline", "offline"],
    ["failed", "fault"],
    ["number taken", "number-taken"],
    ["changed by someone else", "conflict"],
  ];
  beforeEach(() => vi.mocked(toast).mockClear());

  /** A new contact sent, its answer still to come. */
  async function adding() {
    await open();
    await add();
    await P.typeIn(nameField(), "[Tên] Mới");
    await P.press(body()!.querySelector('[role="checkbox"]'));
    await P.typeIn(
      body()!.querySelector<HTMLInputElement>('[data-edit-field="phone-0"]')!,
      "0900 000 098",
    );
    slow = true;
    await P.press(saveButton());
    expect(writes).toEqual(["add"]);
    slow = false;
  }
  /** The first contact's edit sent, its answer still to come. */
  async function editing() {
    await open();
    await edit(0);
    await P.typeIn(nameField(), "[Tên] Sửa một");
    slow = true;
    await P.press(saveButton());
    expect(writes).toEqual(["update"]);
    slow = false;
  }
  const SENT = { "a new contact": adding, "an edit": editing };
  const SINCE: Record<string, () => Promise<unknown>> = {
    "another contact edited": () => edit(2),
    "the first contact edited": () => edit(0),
    "a new contact begun": add,
  };

  for (const [what, send] of Object.entries(SENT))
    for (const [since, go] of Object.entries(SINCE))
      for (const [how, why] of ENDS)
        it(`${what} ${how}, answered with ${since} meanwhile: nothing typed is lost`, async () => {
          await send();
          await leave();
          await go();
          expect(saveButton().disabled, "the new form waits for the old answer").toBe(false);
          await P.typeIn(nameField(), TYPED);
          const at = window.location.href;
          await answer(why ? refused(why) : undefined);
          expect(window.location.href, "a late answer moved the screen").toBe(at);
          expect(body()!.dataset.recordMode, "a late answer closed the form").not.toBe("read");
          expect(nameField().value, "typing lost when an earlier save was answered").toBe(TYPED);
          expect(document.activeElement).toBe(nameField());
          for (const slot of ["record-edit-error", "record-edit-offline", "contact-conflict"])
            expect(P.slot(slot), "the error of an earlier save").toBeNull();
          expect(body()!.querySelector('[role="alert"]'), "a field error of another").toBeNull();
          expect(told(), "what became of the first save is said once").toHaveLength(1);
          expect(told()[0]).not.toMatch(/vẫn còn/);
        });

  for (const [what, send] of Object.entries(SENT))
    it(`${what} left, then the session ended: says to sign in again, not that the server failed`, async () => {
      await send();
      await leave();
      await answer(refused("expired"));
      expect(told()).toEqual([FRAME_COPY.sessionExpired.title]);
    });

  it("an edit left by «Thôi» and begun again on the same contact is a new one", async () => {
    await editing();
    await P.press(P.slot("record-edit-cancel"));
    if (P.questions().length > 0) await P.drop();
    await PLACES["sửa Liên hệ"].begin();
    expect(saveButton().disabled).toBe(false);
    await P.typeIn(nameField(), TYPED);
    await answer();
    expect(nameField()?.value, "typing lost when an earlier edit was answered").toBe(TYPED);
    expect(told()).toHaveLength(1);
  });
  const BACK: Record<string, () => Promise<unknown>> = {
    "left by «Thôi»": async () => {
      await P.press(P.slot("record-edit-cancel"));
      if (P.questions().length > 0) await P.drop();
      await PLACES["sửa Liên hệ"].begin();
    },
    "closed by ×": async () => {
      await leave();
      await edit(0);
    },
  };
  describe("the name of a contact, from its cell and from its record", () => {
    const ONE = "[Tên] Sửa một";
    const TWO = "[Tên] Sửa hai";
    const cell = () =>
      document.querySelector(`tr[data-row-id="${ids[0]}"] td[data-col-id="Contact.fullName"]`)!;
    const box = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
    const openCell = async () => {
      await act(async () => {
        for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
          fireEvent[on](cell());
        await new Promise((ok) => setTimeout(ok, 5));
      });
      await act(async () => void fireEvent.doubleClick(cell()));
      expect(box(), "the cell's editor").not.toBeNull();
    };
    const key = async (name: string) => {
      await act(async () => void fireEvent.keyDown(box(), { key: name }));
      await P.settle();
    };
    /** The name sent from its cell, which is then left; the answer is still to come when `wait`. */
    const rename = async (name: string, wait: boolean) => {
      await openCell();
      await P.typeIn(box(), name);
      slow = wait;
      await key("Enter");
      slow = false;
      if (wait) await key("Escape");
      await P.frame();
    };
    const undo = async () => {
      const call = vi.mocked(toast).mock.calls.at(-1)![1] as unknown as {
        action: { onClick: () => void };
      };
      slow = true;
      await act(async () => call.action.onClick());
      slow = false;
    };
    const shown = () => cell().textContent;

    it("sent from the cell, then the record edited: it starts from that name, and does not write the old one back", async () => {
      await open();
      await rename(ONE, true);
      await edit(0);
      expect(nameField().value, "the record shows a name that is being replaced").toBe(ONE);
      await P.typeIn(emailField(), "moi@example.com");
      await P.press(saveButton());
      expect(writes, "two saves of one contact at once").toEqual(["rename"]);
      await answer();
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(bodies[1]).toMatchObject({ fullName: ONE, email: "moi@example.com" });
      expect(shown()).toContain(ONE);
    });

    it("sent from the cell, then the record edited, then not saved: the record shows the name that is kept", async () => {
      await open();
      const was = shown();
      await rename(ONE, true);
      await edit(0);
      await P.typeIn(emailField(), "moi@example.com");
      await answer(refused("fault"));
      expect(was).toContain(nameField().value);
      expect(emailField().value, "typing lost when an earlier save failed").toBe("moi@example.com");
    });

    it("sent from the record, then its cell opened: it starts from that name, and leaving it writes nothing", async () => {
      await editing();
      await leave();
      await openCell();
      expect(box().value, "the cell shows a name that is being replaced").toBe(ONE);
      await answer();
      await key("Enter");
      expect(writes).toEqual(["update"]);
      expect(shown()).toContain(ONE);
    });

    it("sent from the record, then another from its cell: the later one stays", async () => {
      await editing();
      await leave();
      await rename(TWO, false);
      expect(writes, "two saves of one contact at once").toEqual(["update"]);
      await answer();
      expect(writes).toEqual(["update", "rename"]);
      expect(shown(), "refused as someone else's change").toContain(TWO);
    });

    for (const [why, says] of [
      ["offline", FRAME_COPY.saveFailedOffline.title],
      ["conflict", CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp")],
      ["forbidden", FRAME_COPY.refusedAction],
      ["expired", FRAME_COPY.sessionExpired.title],
    ] as const)
      it(`«Hoàn tác» of a name not done, ${why}: says whose name and why`, async () => {
        await open();
        await rename(ONE, false);
        await undo();
        await answer(refused(why));
        expect(told().at(-1), "another reason was given").toBe(`${ONE}: ${says}`);
        expect(shown()).toContain(ONE);
      });

    describe("saved from the record begun before its name was changed in its cell", () => {
      const MAIL = "moi@example.com";
      const begun = async () => {
        await open();
        await edit(0);
        await P.typeIn(emailField(), MAIL);
      };
      /** «Lưu» of the record, as a finger presses it: a cell still open hears the press first. */
      const press = async () => {
        slow = true;
        await act(async () => {
          for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp"] as const)
            fireEvent[on](saveButton());
        });
        await P.press(saveButton());
        slow = false;
      };
      const allAnswered = async () => {
        while (waiting.length > 0) await answer();
      };
      const WAYS: Record<string, () => Promise<unknown>> = {
        "typed in the cell, and «Lưu» pressed straight from it": async () => {
          await begun();
          await openCell();
          await P.typeIn(box(), ONE);
          await press();
        },
        "sent from the cell, «Lưu» pressed before the answer": async () => {
          await begun();
          await rename(ONE, true);
          await press();
        },
      };
      for (const [way, go] of Object.entries(WAYS))
        it(`${way}: both changes are kept`, async () => {
          await go();
          await allAnswered();
          expect(writes).toEqual(["rename", "update"]);
          expect(bodies[1], "the old name was written back").toMatchObject({
            fullName: ONE,
            email: MAIL,
          });
          expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
          expect(shown()).toContain(ONE);
        });
      it("the name was saved before «Lưu» was pressed: asked, as row 13a signed it, and nothing is written over it", async () => {
        await begun();
        await rename(ONE, false);
        await press();
        await allAnswered();
        expect(P.slot("contact-conflict")).not.toBeNull();
        expect(emailField().value).toBe(MAIL);
        expect(shown()).toContain(ONE);
      });
      it("the name taken back by «Hoàn tác», «Lưu» pressed before the answer: the name that came back stays", async () => {
        await open();
        const was = shown();
        await rename(ONE, false);
        await edit(0);
        await P.typeIn(emailField(), MAIL);
        await undo();
        await press();
        await allAnswered();
        expect(writes).toEqual(["rename", "rename", "update"]);
        expect(bodies[2]).toMatchObject({ email: MAIL });
        expect(shown(), "the name taken back was written again").toBe(was);
      });
      it("the record's save fails after the name was saved: «Lưu» again keeps that name", async () => {
        await begun();
        await rename(ONE, true);
        await press();
        slow = true;
        await answer();
        slow = false;
        await answer(refused("offline"));
        expect(emailField().value).toBe(MAIL);
        expect(nameField().value, "the form still shows the old name").toBe(ONE);
        await P.press(saveButton());
        expect(bodies.at(-1), "the old name was written back").toMatchObject({
          fullName: ONE,
          email: MAIL,
        });
        expect(shown()).toContain(ONE);
      });
      const notesField = () => body()!.querySelector<HTMLTextAreaElement>("textarea")!;
      for (const [what, box, word] of [
        ["email", emailField, "khac@example.com"],
        ["note", notesField, "Gọi lại sau"],
      ] as const) {
        it(`left while it waits behind the name, and begun again: the ${what} typed there stays`, async () => {
          await begun();
          await rename(ONE, true);
          await press();
          await P.press(P.slot("record-edit-cancel"));
          if (P.questions().length > 0) await P.drop();
          await PLACES["sửa Liên hệ"].begin();
          await P.typeIn(box(), word);
          slow = true;
          await answer();
          expect(box().value, "typing lost when the earlier save's turn came").toBe(word);
          await answer();
          slow = false;
          expect(box().value, "typing lost when the earlier save was answered").toBe(word);
          expect(nameField().value).toBe(ONE);
        });
        it(`kept open while it waits behind the name: the ${what} is saved as it stood at «Lưu»`, async () => {
          await begun();
          await P.typeIn(box(), word);
          await rename(ONE, true);
          await press();
          expect(box().readOnly, "words typed now would be lost").toBe(true);
          await allAnswered();
          expect(bodies.at(-1)).toMatchObject({
            fullName: ONE,
            [what === "email" ? "email" : "notes"]: word,
          });
        });
      }
      it("the name changed in both, the record left meanwhile: says whose, and that it is not saved", async () => {
        await begun();
        await P.typeIn(nameField(), TWO);
        await rename(ONE, true);
        await press();
        await P.press(P.slot("record-edit-cancel"));
        if (P.questions().length > 0) await P.drop();
        await allAnswered();
        expect(writes).toEqual(["rename"]);
        expect(told().at(-1), "nobody can tell which contact, or that it is lost").toBe(
          `${ONE}: ${CONTACTS_COPY.conflict.why("Bạn")} ${CONTACTS_COPY.conflict.unsaved}`,
        );
      });
      it("a colleague's save came between: nothing goes over it, and the record says who", async () => {
        await begun();
        const numbers = ["0900000099"];
        const row = server.rows().find((r) => r.id === ids[0])!;
        const theirs = await server.update(ids[0]!, row.version, {
          fullName: row.fullName,
          contactTypes: [...row.contactTypes],
          phones: numbers,
          email: row.email,
          leadSource: row.leadSource,
          notes: row.notes,
        } as never);
        expect(theirs).toMatchObject({ kind: "saved" });
        // Refused once for it, the name is typed again over the row as it was read since, and goes through.
        await rename(ONE, true);
        await answer();
        await rename(ONE, true);
        await press();
        await allAnswered();
        const now = await server.reveal(ids[0]!);
        expect(now, "a colleague's number was written over").toMatchObject({ phones: numbers });
        expect(P.slot("contact-conflict")).not.toBeNull();
        expect(P.slot("contact-conflict")!.textContent).not.toContain(
          CONTACTS_COPY.conflict.why("Bạn"),
        );
        expect(emailField().value).toBe(MAIL);
      });
      const both = async () => {
        await begun();
        await P.typeIn(nameField(), TWO);
        await rename(ONE, true);
        await press();
        await allAnswered();
      };
      const choose = (n: number) =>
        P.press(P.slot("contact-conflict")!.querySelectorAll("button")[n]!);
      it("the name changed in both: neither is written over the other unasked", async () => {
        await both();
        expect(writes).toEqual(["rename"]);
        expect(P.slot("contact-conflict"), "one name was chosen without a word").not.toBeNull();
        expect(P.slot("contact-conflict")!.textContent).toContain(
          CONTACTS_COPY.conflict.why("Bạn"),
        );
        expect(nameField().value).toBe(TWO);
        expect(shown()).toContain(ONE);
        await P.press(saveButton());
        expect(shown(), "asked once, then written over it unasked").toContain(ONE);
      });
      it("the name changed in both, then one's own kept: saved with the rest", async () => {
        await both();
        await choose(0);
        await P.press(saveButton());
        expect(bodies.at(-1)).toMatchObject({ fullName: TWO, email: MAIL });
        expect(shown()).toContain(TWO);
      });
      it("the name changed in both, then the other one taken: the cell's stays", async () => {
        await both();
        await choose(1);
        expect(writes).toEqual(["rename"]);
        expect(shown()).toContain(ONE);
        expect(body()!.dataset.recordMode).toBe("read");
      });
      it("the name changed in both: the second press of a double click never takes the other one", async () => {
        const pass = clockAhead();
        try {
          await both();
          const button = () => P.slot("contact-conflict")?.querySelectorAll("button")[1];
          await secondPress(button());
          expect(nameField()?.value, "typing lost to a double click").toBe(TWO);
          // On a phone the 44 px around the button hands its press on: the same press, the same answer.
          await secondPress(button()!.closest('[data-slot="touch-target"]'), "the edge");
          expect(nameField()?.value, "typing lost to a double click on the edge").toBe(TWO);
          await pass(OWN_PRESS_MS);
          await secondPress(button()!.closest('[data-slot="touch-target"]'), "the edge");
          expect(body()!.dataset.recordMode).toBe("read");
          expect(shown()).toContain(ONE);
        } finally {
          vi.mocked(performance.now).mockRestore();
        }
      });
      it("the same name typed in both: nothing is asked", async () => {
        await begun();
        await P.typeIn(nameField(), ONE);
        await rename(ONE, true);
        await press();
        await allAnswered();
        expect(P.slot("contact-conflict")).toBeNull();
        expect(bodies.at(-1)).toMatchObject({ fullName: ONE, email: MAIL });
      });
    });

    it("«Hoàn tác» pressed, then the cell or the record opened: both start from the name that comes back", async () => {
      await open();
      const was = shown();
      await rename(ONE, false);
      expect(shown()).toContain(ONE);
      await undo();
      await openCell();
      expect(was, "the cell starts from the name being taken back").toContain(box().value);
      await key("Escape");
      await edit(0);
      expect(was, "the record starts from the name being taken back").toContain(nameField().value);
      await answer();
      expect(shown()).toBe(was);
      await P.typeIn(emailField(), "moi@example.com");
      await P.press(saveButton());
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(shown()).toBe(was);
    });
  });
  const emailField = () => body()!.querySelector<HTMLInputElement>('input[type="email"]')!;
  const nameShown = () => document.querySelector(`tr[data-row-id="${ids[0]}"]`)!.textContent;
  for (const [way, go] of Object.entries(BACK)) {
    it(`an edit ${way} and begun again while it saves starts from what was sent, and its save is no one else's`, async () => {
      await editing();
      await go();
      expect(nameField().value, "the edit shows a name that is being replaced").toBe(
        "[Tên] Sửa một",
      );
      await P.typeIn(emailField(), "moi@example.com");
      await answer();
      expect(nameField().value).toBe("[Tên] Sửa một");
      await P.press(saveButton());
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(body()!.dataset.recordMode).toBe("read");
      expect(nameShown(), "the old name was written back over the new one").toContain(
        "[Tên] Sửa một",
      );
      expect(body()!.textContent).toContain("moi@example.com");
    });
    it(`an edit ${way}, begun again and sent before the answer: it waits its turn, and is saved`, async () => {
      await editing();
      await go();
      await P.typeIn(emailField(), "moi@example.com");
      await P.press(saveButton());
      expect(writes, "two saves of one contact at once").toEqual(["update"]);
      await answer();
      expect(writes).toEqual(["update", "update"]);
      expect(bodies[1], "the old name was written back over the new one").toMatchObject({
        fullName: "[Tên] Sửa một",
        email: "moi@example.com",
      });
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(body()!.dataset.recordMode).toBe("read");
      expect(body()!.textContent).toContain("moi@example.com");
    });
    it(`two edits ${way}, the first saved and the next not: the third starts from the first`, async () => {
      await editing();
      await go();
      await P.typeIn(emailField(), "moi@example.com");
      await P.press(saveButton());
      await go();
      expect(emailField().value).toBe("moi@example.com");
      slow = true;
      await answer();
      slow = false;
      expect(writes).toEqual(["update", "update"]);
      await answer(refused("fault"));
      expect(emailField().value, "an address that was never saved stands in the edit").not.toBe(
        "moi@example.com",
      );
      expect(nameField().value, "a name that was saved is shown as if it was not").toBe(
        "[Tên] Sửa một",
      );
      await P.typeIn(emailField(), "ba@example.com");
      await P.press(saveButton());
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(nameShown(), "the old name was written back over the new one").toContain(
        "[Tên] Sửa một",
      );
    });
    it(`an edit ${way}, begun again, one letter typed and taken back: nothing asks, nothing is sent`, async () => {
      await editing();
      await go();
      await P.typeIn(nameField(), "[Tên] Sửa mộtx");
      await P.typeIn(nameField(), "[Tên] Sửa một");
      await answer();
      await P.closeRecord();
      expect(P.questions()).toHaveLength(0);
      expect(writes).toEqual(["update"]);
      expect(nameShown()).toContain("[Tên] Sửa một");
    });
    it(`an edit ${way}, begun again and sent, and both saves fail: every word sent the second time stays`, async () => {
      await editing();
      await go();
      await P.typeIn(emailField(), "moi@example.com");
      slow = true;
      await P.press(saveButton());
      await answer(refused("fault"));
      await answer(refused("fault"));
      expect(nameField().value, "a word lost when the save it was in failed").toBe("[Tên] Sửa một");
      expect(emailField().value).toBe("moi@example.com");
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
    });
    it(`an edit ${way}, begun again and sent, the first saved and this one not: «Lưu» again is no one else's change`, async () => {
      await editing();
      await go();
      await P.typeIn(emailField(), "moi@example.com");
      slow = true;
      await P.press(saveButton());
      await answer();
      await answer(refused("fault"));
      slow = false;
      expect(emailField().value).toBe("moi@example.com");
      await P.press(saveButton());
      expect(P.slot("contact-conflict"), "refused as someone else's change").toBeNull();
      expect(body()!.dataset.recordMode).toBe("read");
      expect(body()!.textContent).toContain("moi@example.com");
    });
    for (const why of ["forbidden", "offline", "fault", "conflict"] as const)
      it(`an edit ${way} and begun again, then ${why}: what is untouched goes back to what is kept, the rest stays`, async () => {
        await open();
        const was = nameShown()!;
        await edit(0);
        await P.typeIn(nameField(), "[Tên] Sửa một");
        slow = true;
        await P.press(saveButton());
        slow = false;
        await go();
        await P.typeIn(emailField(), "moi@example.com");
        await answer(refused(why));
        expect(was, "a name that was never saved stands in the edit").toContain(nameField().value);
        expect(emailField().value, "typing lost when an earlier save failed").toBe(
          "moi@example.com",
        );
        expect(told()).toHaveLength(1);
        await P.closeRecord();
        expect(P.questions(), "the words typed are still asked about").toHaveLength(1);
      });
  }
  describe("two contacts merged, the box left while they are", () => {
    const box = () => P.slot("contact-merge");
    const chosen = () => box()?.querySelector('[data-slot="contact-merge-preview"]') ?? null;
    /** The merge of the open record: «…», then the duplicate at `n`. */
    const choose = async (n: number) => {
      const menu = P.slot("record-panel")!.querySelector('button[aria-haspopup="menu"]');
      await P.press(menu, "«…» of the record");
      const items = [...document.querySelectorAll('[role="menuitem"]')];
      await P.press(
        items.find((el) => el.textContent === WORDS.mergeWith),
        "«Gộp với»",
      );
      await P.press(box()!.querySelectorAll('[role="option"], [cmdk-item]')[n], "the duplicate");
      expect(chosen()).not.toBeNull();
    };
    const send = async () => {
      await open();
      await openRow(0);
      slow = true;
      await choose(1);
      await P.press(box()!.querySelector('button[type="submit"]'));
    };
    const quit = async () => {
      fireEvent.keyDown(box()!, { key: "Escape" });
      await P.settle();
      await P.frame();
      expect(box()).toBeNull();
    };
    it("done: the box opened since stays, with the contact chosen in it", async () => {
      await send();
      await quit();
      await choose(3);
      await answer();
      expect(chosen(), "the answer closed the box opened since").not.toBeNull();
    });
    for (const why of ["offline", "fault", "forbidden", "expired"] as const)
      it(`${why}: said by the name of the contact`, async () => {
        await send();
        await quit();
        await answer(refused(why));
        expect(told().join("\n")).toMatch(/^\[?.+: ./);
        expect(told()[0]).not.toMatch(/vẫn còn|bấm «Lưu»/);
      });
    it("not done in the open box: said there, and nowhere else", async () => {
      await send();
      await answer(refused("offline"));
      expect(box()!.textContent).toContain(FRAME_COPY.saveFailedOffline.title);
      expect(told()).toEqual([]);
    });
    it("done in the open box: it closes", async () => {
      await send();
      await answer();
      expect(box()).toBeNull();
    });
  });

  it("a new contact saved after its draft was closed opens nothing", async () => {
    await adding();
    await leave();
    await answer();
    expect(P.recordShown()).toBeNull();
    expect(new URLSearchParams(window.location.search).has("record")).toBe(false);
    expect(told()).toHaveLength(1);
  });
  it("still open: a new contact turns into its record, an edit back to reading", async () => {
    await adding();
    await answer();
    expect(P.recordShown()).toBe("new-1");
    cleanup();
    vi.mocked(toast).mockClear();
    await editing();
    await answer();
    expect(P.recordShown()).toBe(ids[0]);
    expect(body()!.dataset.recordMode).toBe("read");
    expect(told()).toHaveLength(1);
  });
  for (const [what, send] of Object.entries(SENT))
    it(`${what}: what is typed while it saves is not taken, so the answer loses nothing`, async () => {
      await send();
      const was = nameField().value;
      await P.typeIn(nameField(), TYPED);
      expect(nameField().value, "words taken after the send are lost when it is answered").toBe(
        was,
      );
      await answer(refused("fault"));
      await P.typeIn(nameField(), TYPED);
      expect(nameField().value, "after the answer the form takes words again").toBe(TYPED);
    });
  for (const [what, send] of Object.entries(SENT))
    for (const why of ["fault", "offline"] as const)
      it(`${what}: locked for as long as it takes; ${why}: open at once with its words; saved: open the next time`, async () => {
        await send();
        const fields = () => [
          ...body()!.querySelectorAll<HTMLElement>(
            'input[data-edit-field], textarea[data-edit-field], [role="combobox"], [role="checkbox"]',
          ),
        ];
        const takes = () =>
          fields()
            .filter((el) => !(el as HTMLInputElement).readOnly)
            .filter((el) => el.getAttribute("aria-readonly") !== "true")
            .map((el) => el.dataset.editField ?? el.getAttribute("aria-label"));
        const typed = ["fullName", "phone-0", "email", "notes"];
        const names = fields().map((el) => el.dataset.editField);
        for (const name of typed) expect(names).toContain(name);
        nameField().focus();
        const was = nameField().value;
        const locked = async () => {
          for (let wait = 0; wait < 5; wait++) {
            await P.frame();
            expect(takes(), "typed while it saves, lost when it is answered").toEqual([]);
            expect(document.activeElement, "the cursor left the box").toBe(nameField());
          }
        };
        await locked();
        await answer(refused(why));
        expect(takes(), "still locked after the save failed").toHaveLength(names.length);
        expect(nameField().value).toBe(was);
        expect(document.activeElement).toBe(nameField());
        slow = true;
        await P.press(saveButton());
        slow = false;
        expect(writes, "saved again").toHaveLength(2);
        await locked();
        await answer();
        expect(body()!.dataset.recordMode, "the form closes once it is saved").toBe("read");
        await PLACES["sửa Liên hệ"].begin();
        expect(takes().length, "locked by a save that is over").toBeGreaterThanOrEqual(4);
        await P.typeIn(nameField(), TYPED);
        expect(nameField().value).toBe(TYPED);
      });
  it("the edit button pressed twice: numbers that come late reset nothing typed since", async () => {
    await open();
    await openRow(0);
    slowNumbers = true;
    const button = body()!.querySelector('[data-action="updateContact"]');
    await P.press(button);
    await P.press(button);
    const [first, second] = waiting;
    waiting = [];
    await act(async () => second!());
    await P.settle();
    await P.typeIn(nameField(), TYPED);
    await act(async () => first!());
    await P.settle();
    expect(nameField().value, "typing lost when the numbers came a second time").toBe(TYPED);
  });
});
