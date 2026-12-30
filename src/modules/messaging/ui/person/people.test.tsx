// @vitest-environment jsdom
// Row ZL-4: the block of an owner where people meet it, in the real table, record and owner part, over a stand-in server.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { LABELS, type ConceptCode } from "@/generated/labels";
import {
  buildSampleContacts,
  CONTACT_TYPES,
  LEAD_SOURCES,
  sampleContactRows,
  type ContactType,
  type LeadSource,
  type OwnerEdit,
  type OwnerRow,
} from "@/modules/contacts";
import {
  ContactsGrid,
  OWNER_COPY,
  OwnerDoorProvider,
  sampleContactsDoor,
  useOwnerPart,
  type ContactsDoor,
  type ContactsWords,
  type OwnerDoor,
  type OwnerWords,
} from "@/modules/contacts/ui";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../../tests/virtual-viewport";
import type { RelationView, ZaloPeople as Read } from "../../relation";
import { InboxDrafts } from "../inbox/drafts";
import { PERSON_COPY } from "./copy";
import { doors, GREETING, invited, NEVER, NOW, OFFER, view, type Answers } from "./fixture";
import { ZaloPeople } from "./people";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/contacts",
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
  })) as unknown as typeof window.matchMedia;
});

const label = (code: ConceptCode) => LABELS[code].pref;
const ELSEWHERE = "Người này đang gắn với một liên hệ khác của sàn.";
const MERGE_ASK = `${ELSEWHERE} Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`;
const MERGE_SELF = `${ELSEWHERE} Gọi hỏi lại; đúng là một người thì gộp hai liên hệ.`;
const { look: LOOK, invite: INVITE, send: SEND, cancel: CANCEL } = PERSON_COPY;
const NOT_FRIEND = "Chưa kết bạn";
let answers: Answers;
let door: ReturnType<typeof doors>;
const pass = (ms = 20) => act(() => vi.advanceTimersByTimeAsync(ms));
beforeEach(() => {
  role = "ListAgent";
  vi.useFakeTimers({ now: new Date(NOW) });
  window.history.replaceState(null, "", "/contacts");
  answers = {
    "POST /lookups/contact": { taskId: "t1" },
    "POST /lookups/number": { taskId: "t1" },
    "GET /lookups/t1": {
      state: "found",
      relation: "none",
      name: "[Tên] Z",
      conversationId: "talk-x",
    },
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
/** Who looks at the page: a team lead has every owner of the brokerage (row ZL-3). */
let role: Role;
const page = (people: Read | null, inside: ReactNode) =>
  render(
    <SessionRoles roles={[role]}>
      <InboxDrafts owner="me">
        <ZaloPeople people={people}>{inside}</ZaloPeople>
      </InboxDrafts>
    </SessionRoles>,
  );
const press = async (name: string, within_: HTMLElement = document.body) => {
  fireEvent.click(within(within_).getByRole("button", { name }));
  await pass();
};
const box = () => screen.queryByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" });
const write = (value: string) => fireEvent.change(box()!, { target: { value } });
const menuOf = async (row: Element) => {
  fireEvent.click(row.querySelector('[aria-haspopup="menu"]')!);
  await pass();
  return screen.getAllByRole("menuitem").map((i) => i.textContent);
};

describe("the contacts", () => {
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
    types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<
      ContactType,
      string
    >,
    leadSources: Object.fromEntries(
      LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}` as ConceptCode)]),
    ) as Record<LeadSource, string>,
  };
  const sample = sampleContactRows({
    data: buildSampleContacts({
      companyId: "company-a",
      listingIds: Array.from({ length: 40 }, (_, i) => `listing-${i}`),
    }),
    unitOf: (id) => id,
    scope: "own",
    seesOwnerPhones: false,
  });
  const [a, b, stranger] = sample.rows.filter((r) => r.mine && r.canReveal) as [
    (typeof sample.rows)[number],
    (typeof sample.rows)[number],
    (typeof sample.rows)[number],
  ];
  const show = async (relations: Record<string, RelationView> | null, offer: object = {}) => {
    page(
      { offer: { ...OFFER, ...offer }, relations },
      <ContactsGrid
        door={sampleContactsDoor(sample, () => "new")}
        words={WORDS}
        state="ready"
        title={WORDS.contact}
        pageTitle={WORDS.contact}
      />,
    );
    await pass();
  };
  const openLink = (id: string) =>
    document.querySelector<HTMLElement>(`a[data-record-open="${id}"], [data-record-open="${id}"]`)!;
  const row = (id: string) => openLink(id).closest("tr, [role=row]")!;
  const open = async (id: string) => {
    fireEvent.click(openLink(id));
    await pass(500);
  };
  const record = () => document.querySelector<HTMLElement>('[data-slot="contact-record"]')!;
  const cell = (id: string) => {
    const at = [...document.querySelectorAll("th, [role=columnheader]")].findIndex((h) =>
      h.textContent?.includes(label("LeadSourceSocialZalo")),
    );
    return at < 0 ? null : row(id).children[at]!.textContent;
  };

  it("the column: a word for whom one may look up, a dash for anybody else", async () => {
    await show({ [a.id]: invited(), [b.id]: NEVER });
    expect([cell(a.id), cell(b.id), cell(stranger.id)]).toEqual(["Đã mời", "Chưa tìm", "—"]);
    await open(b.id);
    expect(door.calls, "looked up without a press").toEqual([]);
  });

  it("opened, searched, sorted and left alone for ten minutes: nobody is looked up or invited", async () => {
    await show({ [a.id]: invited(), [b.id]: NEVER });
    const names = () =>
      [...document.querySelectorAll("[data-record-open]")].map((e) => e.textContent);
    const opened = names();
    fireEvent.click(screen.getByRole("button", { name: WORDS.fullName }));
    await pass();
    fireEvent.click(screen.getByRole("menuitem", { name: "Giảm dần" }));
    await pass(500);
    expect(names(), "the rows were not sorted").not.toEqual(opened);
    const filter = screen.getByRole("textbox", { name: `Lọc cột ${WORDS.fullName}` });
    fireEvent.change(filter, { target: { value: label("Buyer") } });
    fireEvent.keyDown(filter, { key: "Enter" });
    await pass(1_000);
    expect(names().length, "the rows were not filtered").toBeLessThan(opened.length);
    expect(names().length).toBeGreaterThan(0);
    await pass(10 * 60_000);
    expect(door.calls.filter((c) => c.method !== "GET")).toEqual([]);
  });

  it("the relations could not be read: the cells say so, and no word of it in a record", async () => {
    await show(null);
    expect(cell(a.id), "a column that could not be read looks empty").toBe("Chưa đọc được");
    expect(await menuOf(row(a.id))).not.toContain(LOOK);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await open(a.id);
    expect(record().textContent).not.toMatch(
      new RegExp(`${label("LeadSourceSocialZalo")}|kết bạn`, "i"),
    );
  });

  it("not connected: no column", async () => {
    page(
      null,
      <ContactsGrid
        door={sampleContactsDoor(sample, () => "new")}
        words={WORDS}
        state="ready"
        title={WORDS.contact}
        pageTitle={WORDS.contact}
      />,
    );
    await pass();
    expect(cell(a.id)).toBeNull();
  });

  it("not an owner of a unit one keeps: a locked line in the record, nothing in «…»", async () => {
    await show({ [a.id]: NEVER });
    expect(await menuOf(row(stranger.id))).not.toContain(LOOK);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await open(stranger.id);
    expect(record().textContent).toContain(PERSON_COPY.notOwner);
    expect(within(record()).queryByRole("button", { name: LOOK })).toBeNull();
  });

  // Row ZL-3 (AC-7): a team lead merges contacts themselves, and keeps no unit.
  it.each<[Role, string, string]>([
    ["ListAgent", MERGE_ASK, MERGE_SELF],
    ["TeamLead", MERGE_SELF, MERGE_ASK],
  ])(
    "the person belongs to another contact: a %s reads what they can do",
    async (who, says, not) => {
      role = who;
      await show({ [a.id]: { ...NEVER, known: "attached" } });
      await open(a.id);
      expect(record().textContent).toContain(says);
      expect(record().textContent).not.toContain(not);
    },
  );

  it("a team lead looks up an owner of a colleague's unit; of somebody who only buys, no word", async () => {
    role = "TeamLead";
    await show({ [stranger.id]: NEVER });
    expect(await menuOf(row(stranger.id))).toContain(LOOK);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await open(stranger.id);
    await press(LOOK, record());
    await pass(1_500);
    expect(door.to("POST /lookups/contact")).toHaveLength(1);
    expect(within(record()).getByRole("button", { name: INVITE })).toBeTruthy();
    cleanup();
    await show({ [stranger.id]: NEVER });
    await open(b.id);
    expect(record().textContent).not.toContain(PERSON_COPY.notOwner);
    expect(within(record()).queryByRole("button", { name: LOOK })).toBeNull();
  });

  it("the session is over: one locked line, the column still reads", async () => {
    await show({ [a.id]: view() }, { state: "expired" });
    expect(cell(a.id)).toBe("Chưa kết bạn");
    await open(a.id);
    expect(record().textContent!.split(PERSON_COPY.expired(undefined))).toHaveLength(2);
  });

  it("the day's lookups are spent: the row's «…» says so in place of the look, and in the record the block does", async () => {
    await show({ [a.id]: NEVER }, { lookRoom: false });
    const items = await menuOf(row(a.id));
    expect(items.slice(0, 2), "no reason in the row's «…»").toEqual([
      WORDS.edit,
      PERSON_COPY.lookFull,
    ]);
    expect(items).not.toContain(LOOK);
    fireEvent.click(screen.getByRole("menuitem", { name: PERSON_COPY.lookFull }));
    await pass(500);
    expect(record(), "the line opened something").toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    // Who may not look them up is not told that there are none left.
    expect(await menuOf(row(stranger.id))).not.toContain(PERSON_COPY.lookFull);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await open(a.id);
    expect(record().textContent!.split(PERSON_COPY.lookFull)).toHaveLength(2);
    expect(within(record()).queryByRole("button", { name: LOOK })).toBeNull();
    expect(door.calls).toEqual([]);
  });

  it("the session is over: the row's «…» names who can scan the code, in place of the look", async () => {
    await show({ [a.id]: NEVER }, { state: "expired", admins: ["[Tên] Q"], lookRoom: false });
    expect((await menuOf(row(a.id))).slice(0, 2)).toEqual([
      WORDS.edit,
      PERSON_COPY.expired(["[Tên] Q"]),
    ]);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await open(a.id);
    expect(within(record()).queryByRole("button", { name: LOOK })).toBeNull();
    expect(door.calls).toEqual([]);
  });

  it("from the row's «…»: looks, opens the record, and the column follows", async () => {
    answers[`GET /relations/${a.id}`] = { offer: OFFER, relation: view() };
    await show({ [a.id]: NEVER });
    expect((await menuOf(row(a.id))).slice(0, 2)).toEqual([WORDS.edit, LOOK]);
    fireEvent.click(screen.getByRole("menuitem", { name: LOOK }));
    await pass(500);
    expect(record().textContent).toContain("[Tên] Z");
    expect(cell(a.id)).toBe("Chưa kết bạn");
    expect(door.to("POST /lookups/contact").map((c) => c.body?.contactId)).toEqual([a.id]);
  });

  it("filtered to «Chưa tìm», each looked up and invited: the record stays though its row leaves, and «Sau» skips nobody", async () => {
    const three = [a, b, stranger];
    for (const [index, who] of three.entries()) {
      const conversationId = `talk-${index}`;
      const sent = () =>
        door.to("POST /invitations").some((c) => c.body?.conversationId === conversationId);
      answers[`GET /relations/${who.id}`] = () => ({
        offer: OFFER,
        relation: sent() ? invited({}, { conversationId }) : view({ conversationId }),
      });
    }
    answers["GET /lookups/t1"] = () => {
      const last = door.to("POST /lookups/contact").at(-1)!.body!.contactId;
      const conversationId = `talk-${three.findIndex((who) => who.id === last)}`;
      return { state: "found", relation: "none", name: "[Tên] Z", conversationId };
    };
    await show(Object.fromEntries(three.map((who) => [who.id, NEVER])));
    const head = [...document.querySelectorAll<HTMLElement>("th, [role=columnheader]")].find((h) =>
      h.textContent?.includes(label("LeadSourceSocialZalo")),
    )!;
    fireEvent.click(head.querySelector('[data-slot="popover-trigger"]')!);
    await pass(500);
    const list = document.querySelector<HTMLElement>('[data-slot="popover-content"]')!;
    // A value of the grid's filter is a button that stays pressed: what the browser tests press too.
    const value = within(list).getByRole("button", { name: /^Chưa tìm( ?\d+)?$/ });
    fireEvent.click(value);
    await pass();
    expect(value.getAttribute("aria-pressed")).toBe("true");
    fireEvent.keyDown(value, { key: "Escape" });
    await pass(500);
    const listed = () =>
      three
        .filter((who) => openLink(who.id))
        .sort((x, y) =>
          openLink(x.id).compareDocumentPosition(openLink(y.id)) & Node.DOCUMENT_POSITION_FOLLOWING
            ? -1
            : 1,
        );
    const order = listed();
    expect(order).toHaveLength(3);
    expect(document.querySelectorAll("[data-record-open]")).toHaveLength(3);

    await open(order[0]!.id);
    for (const [index, who] of order.entries()) {
      expect(record().textContent).toContain(who.fullName);
      await press(LOOK, record());
      await pass(500);
      expect(listed(), "the row left as soon as somebody was found").toEqual(
        order.slice(index + 1),
      );
      await press(INVITE, record());
      await press(SEND, record());
      await pass(500);
      expect(record().textContent, "the record closed with its row").toContain(who.fullName);
      if (index < 2) fireEvent.click(document.querySelector('[aria-label="Sau"]')!);
      await pass(500);
    }
    expect(door.to("POST /lookups/contact").map((c) => c.body?.contactId)).toEqual(
      order.map((who) => who.id),
    );
    expect(door.to("POST /invitations").map((c) => c.body?.conversationId)).toEqual(
      order.map((who) => `talk-${three.indexOf(who)}`),
    );
  });

  it("another number written in the record: who the old one belonged to goes with it, and nobody is looked up", async () => {
    answers[`GET /relations/${a.id}`] = { offer: OFFER, relation: view() };
    await show({ [a.id]: NEVER });
    await open(a.id);
    await press(LOOK, record());
    await pass(500);
    expect(record().textContent).toContain("[Tên] Z");
    answers[`GET /relations/${a.id}`] = { offer: OFFER, relation: NEVER };
    door.calls.length = 0;
    await press(WORDS.edit, record());
    await pass(500);
    const field = record().querySelector<HTMLInputElement>('[data-field="Contact.phones"] input')!;
    fireEvent.change(field, { target: { value: "0900 000 099" } });
    await press(WORDS.save);
    await pass(500);
    expect(record().textContent, "the old number's person").not.toContain("[Tên] Z");
    expect(
      within(record()).queryByRole("button", { name: INVITE }),
      "the old number's person can still be invited",
    ).toBeNull();
    expect(cell(a.id)).toBe("Chưa tìm");
    expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual([`GET /relations/${a.id}`]);
  });

  it("the greeting in the record: Escape is the box's, and going to another contact asks nothing", async () => {
    await show({ [a.id]: view(), [b.id]: view({ conversationId: "talk-b" }) });
    await open(a.id);
    await press(INVITE, record());
    expect(within(record()).queryByRole("button", { name: LOOK })).toBeNull();
    fireEvent.keyDown(box()!, { key: "Escape" });
    await pass();
    expect(box()).toBeNull();
    expect(record()).not.toBeNull();
    // The record's own question, asked from inside it.
    await press(INVITE, record());
    write("Lời cho A");
    await press(CANCEL, record());
    await press(FRAME_COPY.discard.stay);
    await pass(500);
    expect(box()!.value).toBe("Lời cho A");
    await open(b.id);
    expect(screen.queryByRole("button", { name: FRAME_COPY.discard.discard })).toBeNull();
    expect(box()).toBeNull();
    await press(INVITE, record());
    expect(box()!.value).toBe(GREETING);
    await open(a.id);
    expect(box()!.value).toBe("Lời cho A");
    answers[`GET /relations/${a.id}`] = { offer: OFFER, relation: invited() };
    await press(SEND, record());
    expect(door.to("POST /invitations").map((c) => c.body)).toMatchObject([
      { conversationId: "talk-x", greeting: "Lời cho A" },
    ]);
    expect(cell(a.id)).toBe("Đã mời");
  });

  it("the list is read again after an erase somebody else had done, and a number in it had changed: its person goes too", async () => {
    const seed = structuredClone(sample);
    const stand = sampleContactsDoor(seed, () => "new");
    const door_: ContactsDoor = {
      ...stand,
      rows: () =>
        stand
          .rows()
          .map((r) =>
            changed && r.id === a.id ? { ...r, version: r.version + 1, phoneTail: "099" } : r,
          ),
      erase: async () => ({ kind: "refused", why: "erased" }),
      refresh: async () => {
        changed = true;
        return { ok: true, due: null, beside: { offer: OFFER, relations: { [a.id]: view() } } };
      },
    };
    let changed = false;
    answers[`GET /relations/${a.id}`] = { offer: OFFER, relation: view() };
    const ERASE = label("EraseContactPersonalData");
    render(
      <SessionRoles roles={["ListAgent", "TeamLead"]}>
        <InboxDrafts owner="me">
          <ZaloPeople people={{ offer: OFFER, relations: { [a.id]: NEVER } }}>
            <ContactsGrid
              door={door_}
              words={{ ...WORDS, erase: ERASE, requestedOn: label("EraseRequestedOn") }}
              state="ready"
              title={WORDS.contact}
              pageTitle={WORDS.contact}
            />
          </ZaloPeople>
        </InboxDrafts>
      </SessionRoles>,
    );
    await pass();
    await open(a.id);
    await press(LOOK, record());
    await pass(500);
    expect(record().textContent).toContain("[Tên] Z");
    door.calls.length = 0;
    await menuOf(row(b.id));
    fireEvent.click(screen.getByRole("menuitem", { name: ERASE }));
    await pass(500);
    fireEvent.click(screen.getAllByRole("button", { name: ERASE }).at(-1)!);
    await pass(1_000);
    expect(changed, "the list was read again").toBe(true);
    expect(record().textContent).toContain("099");
    expect(record().textContent, "the old number's person").not.toContain("[Tên] Z");
    expect(door.calls, "asked one by one").toEqual([]);
  });
});

describe("the owner part", () => {
  const WORDS: OwnerWords = {
    title: label("OwnersOfListing"),
    add: label("AddListingOwner"),
    reveal: label("RevealOwnerPhone"),
    remove: label("RemoveListingOwner"),
    name: label("OwnerName"),
    phone: label("OwnerPhone"),
    seller: label("Seller"),
    landlord: label("Landlord"),
    erased: label("ErasedOnRequest"),
    edit: label("Edit"),
    unit: label("Unit"),
  };
  const owner = (n: string): OwnerRow => ({
    id: `o-${n}`,
    contactId: n,
    fullName: `[Tên] ${n}`,
    contactType: "Seller",
    phoneTail: "001",
  });
  function Part() {
    const part = useOwnerPart({ listingId: "unit" });
    return (
      <section>
        {part?.head}
        {part?.body}
      </section>
    );
  }
  /** The viewer keeps the unit. */
  let mine = true;
  beforeEach(() => void (mine = true));
  const show = async (
    relations: Record<string, RelationView>,
    owners: OwnerRow[],
    offer: object = {},
  ) => {
    const lines = [...owners];
    const of = {
      list: async () => ({ mine, owners: [...lines] }),
      add: async () => {
        lines.push(owner("new"));
        return { kind: "saved", owner: owner("new"), linkedExisting: false };
      },
      contactPhones: async () => ({ kind: "shown", phones: ["0900000001"] }),
      edit: async (contactId: string, version: number, edit: OwnerEdit) => {
        const at = lines.findIndex((o) => o.contactId === contactId);
        const phoneTail = edit.phones[0]!.slice(-3);
        lines[at] = { ...lines[at]!, contactVersion: version + 1, phoneTail };
        return { kind: "saved", fullName: edit.fullName, version: version + 1 };
      },
    } as unknown as OwnerDoor;
    page(
      { offer: { ...OFFER, ...offer }, relations },
      <OwnerDoorProvider live={false} door={of} words={WORDS}>
        <Part />
      </OwnerDoorProvider>,
    );
    await pass();
  };
  const type = async (phone: string) => {
    await press(WORDS.add);
    fireEvent.change(screen.getByRole("textbox", { name: WORDS.name }), {
      target: { value: "[Tên] new" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: WORDS.phone }), {
      target: { value: phone },
    });
  };
  const line = () => screen.getAllByRole("listitem").at(-1)!;

  it("a team lead has the owners of a colleague's unit, one written since the page was read too", async () => {
    role = "TeamLead";
    mine = false;
    answers["GET /relations/n"] = { offer: OFFER, relation: view() };
    await show({}, [owner("n")]);
    expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /relations/n"]);
    expect(within(line()).getByRole("button", { name: INVITE })).toBeTruthy();
  });

  it.each<[Role, string]>([
    ["ListAgent", MERGE_ASK],
    ["TeamLead", MERGE_SELF],
  ])(
    "the number being typed is somebody's of another contact: a %s reads what they can do",
    async (who, says) => {
      role = who;
      answers["GET /lookups/t1"] = {
        state: "found",
        relation: "none",
        name: "[Tên] Z",
        attached: true,
      };
      await show({}, []);
      await type("0900 000 001");
      await press(LOOK);
      await pass(1_500);
      expect(document.body.textContent).toContain(says);
    },
  );

  it("found while typing, saved, then invited: one lookup, and the box stays open for nobody else", async () => {
    answers["POST /lookups/t1"] = { linked: "linked" };
    answers["GET /relations/new"] = { offer: OFFER, relation: view() };
    await show({}, []);
    await type("0900 000 001");
    await pass(5_000);
    expect(door.calls, "looked up without a press").toEqual([]);
    await press(LOOK);
    expect(screen.getByText(PERSON_COPY.saveFirst)).toBeDefined();
    await press(OWNER_COPY.save);
    await pass(500);
    expect(line().textContent).toContain("[Tên] Z");
    expect(door.to("POST /lookups/t1").map((c) => c.body)).toEqual([{ contactId: "new" }]);
    expect(door.to("POST /lookups/number")).toHaveLength(1);
    await press(INVITE, line());
    await press(SEND, line());
    expect(door.to("POST /invitations").map((c) => c.body?.conversationId)).toEqual(["talk-x"]);
  });

  it("found while typing, and once saved it is somebody unknown who wrote before: to call, no card", async () => {
    answers["POST /lookups/t1"] = { linked: "attached" };
    answers["GET /relations/new"] = { offer: OFFER, relation: view() };
    await show({}, []);
    await type("0900 000 001");
    await press(LOOK);
    await pass(1_500);
    answers["GET /lookups/t1"] = { state: "ended", why: "held" };
    await press(OWNER_COPY.save);
    await pass(1_500);
    expect(line().textContent).toContain("Gọi để kiểm.");
    expect(line().textContent).not.toContain("[Tên] Z");
  });

  it("saved while looking: the owner's line goes on looking", async () => {
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    answers["POST /lookups/t1"] = { linked: "missed" };
    answers["GET /relations/new"] = {
      offer: OFFER,
      relation: { ...NEVER, known: "not-found" },
    };
    await show({}, []);
    await type("0900000001");
    await press(LOOK);
    await press(OWNER_COPY.save);
    expect(line().textContent).toContain(PERSON_COPY.looking);
    answer({ state: "ended", why: "not-found" });
    await pass(500);
    expect(line().textContent).toContain("chặn tìm bằng số");
    expect(door.to("POST /lookups/contact")).toHaveLength(0);
  });

  it("an owner written since the page was read: our own server is asked once, the network never", async () => {
    let answer = (_: object) => {};
    answers["GET /relations/x"] = () => new Promise<object>((done) => (answer = done));
    await show({}, [owner("x")]);
    // Their own owner: never told that they keep no unit of this person.
    expect(line().textContent).not.toContain(PERSON_COPY.notOwner);
    answer({ offer: OFFER, relation: view() });
    await pass(5_000);
    expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /relations/x"]);
    expect(line().textContent).toContain(INVITE);
  });

  it.each([
    ["another number", "0900 000 099"],
    // The page holds the last three digits alone: here it cannot see for itself that the number is another.
    ["another number that ends in the same three", "0000 000 001"],
  ])(
    "%s written for an owner: who the old one belonged to goes with it, and nobody is looked up",
    async (_what, number) => {
      const x = { ...owner("x"), contactVersion: 1, inCharge: true };
      answers["GET /relations/x"] = { offer: OFFER, relation: view() };
      await show({ x: NEVER }, [x]);
      await menuOf(line());
      fireEvent.click(screen.getByRole("menuitem", { name: LOOK }));
      await pass(500);
      expect(line().textContent).toContain("[Tên] Z");
      await press(INVITE, line());
      write("Lời cho người cũ");
      answers["GET /relations/x"] = { offer: OFFER, relation: NEVER };
      door.calls.length = 0;
      expect(await menuOf(line())).toContain(WORDS.edit);
      fireEvent.click(screen.getByRole("menuitem", { name: WORDS.edit }));
      await pass(500);
      fireEvent.change(screen.getByDisplayValue("0900 000 001"), { target: { value: number } });
      await press(OWNER_COPY.save);
      await pass(500);
      expect(line().textContent, "the old number's person").not.toContain("[Tên] Z");
      expect(box(), "a greeting to the old number").toBeNull();
      expect(within(line()).queryByRole("button", { name: INVITE })).toBeNull();
      expect(door.calls.map((c) => `${c.method} ${c.path}`)).toEqual(["GET /relations/x"]);
    },
  );

  // AC-2: what is known of the old number's person never stands under the new number, however the change came to be seen.
  describe("the number was changed while the record was closed", () => {
    const X = { ...owner("x"), contactVersion: 1, inCharge: true };
    const renumbered = { ...X, contactVersion: 2, phoneTail: "099" };
    let now: OwnerRow;
    let edited: () => object;
    function Record() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Button onClick={() => setOpen(!open)}>record</Button>
          {open ? <Part /> : null}
        </>
      );
    }
    const open = async (first: OwnerRow) => {
      now = first;
      // Our own server, as it is: what it knows of the old number is not of the new one.
      answers["GET /relations/x"] = () => ({
        offer: OFFER,
        relation: now === renumbered ? NEVER : view(),
      });
      const of = {
        list: async () => ({ mine: true, owners: [now] }),
        contactPhones: async () => ({ kind: "shown", phones: ["0900000001"] }),
        edit: async () => edited(),
      } as unknown as OwnerDoor;
      page(
        { offer: OFFER, relations: { x: view() } },
        <OwnerDoorProvider live={false} door={of} words={WORDS}>
          <Record />
        </OwnerDoorProvider>,
      );
      await pass();
    };
    const nobody = () => {
      expect(line().textContent).toContain("099");
      expect(line().textContent, "the old number's person").not.toContain(NOT_FRIEND);
      expect(within(line()).queryByRole("button", { name: INVITE }), "invites them").toBeNull();
      expect(door.to("POST /lookups/contact"), "looked up without a press").toHaveLength(0);
    };

    it("by this person, and the answer of the save was lost", async () => {
      edited = () => {
        now = renumbered;
        return { kind: "refused", why: "offline" };
      };
      await open(X);
      await menuOf(line());
      fireEvent.click(screen.getByRole("menuitem", { name: WORDS.edit }));
      await pass(500);
      fireEvent.change(screen.getByDisplayValue("0900 000 001"), {
        target: { value: "0900 000 099" },
      });
      await press(OWNER_COPY.save);
      await press("record");
      await press("record");
      await pass(500);
      nobody();
    });

    it("by somebody else", async () => {
      await open(X);
      expect(line().textContent).toContain(NOT_FRIEND);
      await press("record");
      now = renumbered;
      await press("record");
      await pass(500);
      nobody();
    });

    it("by somebody else, before the record was ever opened on this page", async () => {
      await open(renumbered);
      await pass(500);
      nobody();
    });

    it("not said for a moment either, while our own server is asked", async () => {
      let answer = (_: object) => {};
      now = renumbered;
      const held = open(renumbered);
      answers["GET /relations/x"] = () => new Promise<object>((done) => (answer = done));
      await held;
      nobody();
      // The lines below stay where they are while it is asked; nothing is said there, to anybody.
      const room = line().querySelector('[data-slot="zalo-result"] > [aria-hidden]');
      expect(room?.className).toContain("h-11");
      expect(room?.textContent).toBe("");
      answer({ offer: OFFER, relation: NEVER });
      await pass(500);
      nobody();
    });

    it("and nobody answers: the line says nothing of anybody", async () => {
      const held = open(renumbered);
      answers["GET /relations/x"] = 500;
      await held;
      await pass(500);
      nobody();
      expect(line().querySelector('[data-slot="zalo-result"]')!.className).toBe("hidden");
      expect(await menuOf(line()), "they can still be looked up").toContain(LOOK);
    });

    it("the same number: what is known stands again, after one word of our own server", async () => {
      await open(X);
      await press("record");
      await press("record");
      expect(line().textContent).toContain(NOT_FRIEND);
      expect(door.to("GET /relations/x")).toHaveLength(1);
    });
  });

  it("nothing known of an owner: no room is taken under the line", async () => {
    await show({ x: NEVER }, [owner("x")]);
    expect(line().querySelector('[data-slot="zalo-result"]')!.className).toBe("hidden");
  });

  // AC-2 and AC-6: the same line in place of the look, at each of the places it stands on a unit. The table and the
  // record of the contacts have their own cases above.
  describe.each([
    ["the day's lookups are spent", { lookRoom: false }, PERSON_COPY.lookFull],
    [
      "the session is over",
      { state: "expired", admins: ["[Tên] Q"] },
      PERSON_COPY.expired(["[Tên] Q"]),
    ],
  ])("%s", (_, offer, why) => {
    it("the «…» of every owner says so, the second one too, and the unit says it once under the lines", async () => {
      await show({ x: NEVER, y: NEVER }, [owner("x"), owner("y")], offer);
      const part = screen.getAllByRole("listitem")[0]!.closest("section")!;
      expect(part.textContent!.split(why)).toHaveLength(2);
      for (const one of screen.getAllByRole("listitem")) {
        const items = await menuOf(one);
        expect(items).toContain(why);
        expect(items).not.toContain(LOOK);
        fireEvent.keyDown(document.activeElement!, { key: "Escape" });
        await pass(500);
      }
      expect(door.calls).toEqual([]);
    });

    it("under the number being typed: the line, no button, and the owner can still be saved", async () => {
      await show({}, [], offer);
      await type("0900000001");
      const typed = document.querySelector<HTMLElement>('[data-slot="zalo-typed"]')!;
      expect(typed.textContent).toBe(why);
      expect(typed.querySelector("svg"), "no lock").not.toBeNull();
      expect(within(typed).queryByRole("button")).toBeNull();
      expect(door.calls).toEqual([]);
      await press(OWNER_COPY.save);
      await pass(500);
      expect(line().textContent).toContain("[Tên] new");
    });
  });
});
