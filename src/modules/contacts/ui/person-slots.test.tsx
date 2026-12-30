// @vitest-environment jsdom
// Row ZL-4: where the contacts and the owner part put what another module lends them. The stand-in below is no module of the
// product: the places have to hold for whatever a page lends. That nothing changes without a provider was compared byte by
// byte when the places were added; the shape that comparison rests on is pinned here.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { valueColumn } from "@/components/candidate/column-kind";
import { Button } from "@/components/ui/button";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import { sampleContactRows } from "../contact-rows";
import { CONTACT_TYPES, LEAD_SOURCES, type ContactType, type LeadSource } from "../contacts";
import type { OwnerRow } from "../owners";
import { buildSampleContacts } from "../sample";

import { ContactsGrid, type ContactsWords } from "./contacts-grid";
import { httpContactsDoor, sampleContactsDoor, type ContactsDoor } from "./contacts-door";
import { OWNER_COPY, type OwnerWords } from "./owner-copy";
import { OwnerDoorProvider, type OwnerDoor } from "./owner-door";
import { useOwnerPart } from "./owner-part";
import { PersonSlotsProvider, type PersonSlots } from "./person-slots";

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
let calls: unknown[][];
/** Who the places said they draw, in order. */
let drawn: Parameters<PersonSlots["onDrawn"]>[];
let slots: PersonSlots;
beforeEach(() => {
  window.history.replaceState(null, "", "/contacts");
  calls = [];
  drawn = [];
  slots = {
    column: {
      column: valueColumn({
        field: "custom.lent",
        header: "lent-column",
        kind: "select",
        valueLabels: { x: "lent-value" },
      }),
      valueOf: () => "x",
    },
    actionsOf: (person) =>
      person.hasPhone
        ? [
            {
              action: "viewContacts",
              label: "lent-action",
              onSelect: () => void calls.push(["action", person]),
            },
          ]
        : [],
    beside: () => <Button>lent-beside</Button>,
    under: (person) => <p data-testid="under">{person.contactId}</p>,
    underDraft: ({ listingId, phone, onIncomplete }) => (
      <Button data-testid="draft" onClick={onIncomplete}>
        {`${listingId} ${phone}`}
      </Button>
    ),
    onSaved: (...a) => void calls.push(["saved", ...a, screen.queryByTestId("draft") !== null]),
    onList: (...a) => void calls.push(["list", ...a]),
    onDrawn: (...a) => void drawn.push(a),
  };
});
afterEach(cleanup);
/** Whether `b` comes after `a` on the page. */
const after = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const menu = async (owner: Element) => {
  fireEvent.click(owner.querySelector('[aria-haspopup="menu"]')!);
  return (await screen.findAllByRole("menuitem")).map((i) => i.textContent);
};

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
  const owner = (n: number, more: Partial<OwnerRow> = {}): OwnerRow => ({
    id: `o${n}`,
    contactId: `c${n}`,
    fullName: `[Tên] ${n}`,
    contactType: "Seller",
    phoneTail: "012",
    contactVersion: 1,
    inCharge: true,
    ...more,
  });
  const door = (owners: OwnerRow[], add?: OwnerDoor["add"], mine = true) =>
    ({
      list: async () => ({ mine, owners: [...owners] }),
      add:
        add ?? (async () => ({ kind: "saved", owner: owners[0], linkedExisting: true }) as const),
      edit: async () => ({ kind: "refused", why: "fault" }),
      contactPhones: async () => ({ kind: "refused", why: "fault" }),
    }) as unknown as OwnerDoor;
  function Part() {
    const part = useOwnerPart({ listingId: "unit" });
    return (
      <section>
        {part?.head}
        {part?.body}
      </section>
    );
  }
  const show = async (
    of: OwnerDoor,
    lent: PersonSlots | null = slots,
    roles: ComponentProps<typeof SessionRoles>["roles"] = ["ListAgent"],
  ) => {
    render(
      <SessionRoles roles={roles}>
        <OwnerDoorProvider live={false} door={of} words={WORDS}>
          <PersonSlotsProvider slots={lent}>
            <Part />
          </PersonSlotsProvider>
        </OwnerDoorProvider>
      </SessionRoles>,
    );
    await screen.findByRole("button", { name: WORDS.add });
    await act(async () => {});
  };
  const lines = () => screen.getAllByRole("listitem");

  it("under each owner's line, but not of an erased one", async () => {
    await show(door([owner(1), owner(2, { erased: true, fullName: "", phoneTail: null })]));
    expect(screen.getAllByTestId("under").map((u) => u.textContent)).toEqual(["c1"]);
    expect(
      after(lines()[0]!.querySelector('[aria-haspopup="menu"]')!, screen.getByTestId("under")),
      "block not under the number",
    ).toBe(true);
    expect(lines()[1]!.className).toContain("flex");
  });

  it("a unit somebody else keeps: the lender is told that it is not the viewer's", async () => {
    await show(door([owner(1)], undefined, false), slots, ["TeamLead", "ListAgent"]);
    await menu(lines()[0]!);
    fireEvent.click(screen.getByRole("menuitem", { name: "lent-action" }));
    expect(calls).toEqual([["action", expect.objectContaining({ contactId: "c1", kept: false })]]);
  });

  it("in «…» right after the edit item, told who is the owner of a unit one keeps", async () => {
    await show(door([owner(1), owner(2)]));
    expect(await menu(lines()[1]!)).toEqual([
      WORDS.reveal,
      WORDS.edit,
      "lent-action",
      WORDS.remove,
    ]);
    fireEvent.click(screen.getByRole("menuitem", { name: "lent-action" }));
    expect(calls).toEqual([
      ["action", { contactId: "c2", name: "[Tên] 2", hasPhone: true, kept: true, later: true }],
    ]);
  });

  it("no number: told so", async () => {
    await show(door([owner(1, { phoneTail: null })]));
    expect(await menu(lines()[0]!)).not.toContain("lent-action");
  });

  it("under the number being typed, after its error and before the next field", async () => {
    await show(door([]));
    fireEvent.click(screen.getByRole("button", { name: WORDS.add }));
    const phone = screen.getByRole("textbox", { name: WORDS.phone });
    fireEvent.change(phone, { target: { value: "0900" } });
    expect(screen.getByTestId("draft").textContent).toBe("unit 0900");
    fireEvent.click(screen.getByTestId("draft"));
    const error = screen.getByText(OWNER_COPY.phoneInvalid(WORDS.phone));
    expect(document.activeElement).toBe(phone);
    expect(after(error, screen.getByTestId("draft"))).toBe(true);
    expect(after(screen.getByTestId("draft"), screen.getByRole("combobox"))).toBe(true);
  });

  const save = () => {
    fireEvent.click(screen.getByRole("button", { name: WORDS.add }));
    fireEvent.change(screen.getByRole("textbox", { name: WORDS.name }), {
      target: { value: "[Tên]" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: WORDS.phone }), {
      target: { value: "0900000012" },
    });
    fireEvent.click(screen.getByRole("button", { name: OWNER_COPY.save }));
  };
  it("told which contact was saved while the box is still open, also one that was there before", async () => {
    await show(door([owner(7)]));
    save();
    await waitFor(() => expect(calls).toEqual([["saved", "unit", "c7", true]]));
    await waitFor(() => expect(screen.queryByTestId("draft")).toBeNull());
  });
  for (const then of ["nothing else", "another owner typed"] as const)
    it(`the box left while it saves, then ${then}: ${then === "nothing else" ? "still told, so what was found of the number is not lost" : "not told, the number typed now is somebody else's"}`, async () => {
      let answer = () => {};
      const waits = new Promise<void>((ok) => (answer = ok));
      const saved = { kind: "saved", owner: owner(7), linkedExisting: false } as const;
      await show(door([owner(1)], async () => (await waits, saved)));
      save();
      // The way out a box has while it saves: the edit of another owner.
      await menu(lines()[0]!);
      await act(async () => fireEvent.click(screen.getByRole("menuitem", { name: WORDS.edit! })));
      expect(screen.queryByTestId("draft")).toBeNull();
      if (then === "another owner typed") {
        fireEvent.click(screen.getByRole("button", { name: WORDS.add }));
        fireEvent.change(screen.getByRole("textbox", { name: WORDS.phone }), {
          target: { value: "0900000013" },
        });
      }
      await act(async () => answer());
      expect(calls).toEqual(then === "nothing else" ? [["saved", "unit", "c7", false]] : []);
      expect(screen.queryByTestId("draft")?.textContent).toBe(
        then === "nothing else" ? undefined : "unit 0900000013",
      );
    });
  it("the record closed while it saves: told nothing, and the record opened again draws the block of that owner", async () => {
    let answer = () => {};
    const waits = new Promise<void>((ok) => (answer = ok));
    const saved = { kind: "saved", owner: owner(7), linkedExisting: false } as const;
    await show(door([], async () => (await waits, saved)));
    save();
    cleanup();
    await act(async () => answer());
    expect(calls, "the number typed in the record opened since is somebody else's").toEqual([]);
    // The block asks our own server how things stand as it is drawn (use-people.ts).
    await show(door([owner(7)]));
    expect(screen.getByTestId("under").textContent).toBe("c7");
  });
  it("told nothing when the save is refused", async () => {
    await show(door([owner(7)], async () => ({ kind: "refused", why: "fault" })));
    save();
    await screen.findByRole("alert");
    expect(calls).toEqual([]);
  });

  it("tells who is drawn: when first read, and again whenever they are read anew, never the number", async () => {
    const lines = [owner(1)];
    await show(door(lines));
    const first = [{ id: "c1", version: 1, number: "012" }];
    expect(drawn).toEqual([[first, false]]);
    save();
    await waitFor(() => expect(drawn).toHaveLength(2));
    expect(JSON.stringify(drawn)).not.toMatch(/\d{4}/);
  });

  it("nothing lent: the line itself is the row, and nothing stands under it", async () => {
    await show(door([owner(1)]), null);
    expect(lines()[0]!.className).toBe("flex min-h-11 items-center gap-2 md:min-h-9");
    expect(lines()[0]!.children).toHaveLength(2);
  });
});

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
  const seed = () =>
    sampleContactRows({
      data: buildSampleContacts({
        companyId: "company-a",
        listingIds: Array.from({ length: 40 }, (_, i) => `listing-${i}`),
      }),
      unitOf: (id) => id,
      scope: "own",
      seesOwnerPhones: false,
    });
  const show = (lent: PersonSlots | null = slots) => {
    const rows = seed();
    const door: ContactsDoor = sampleContactsDoor(rows, () => "new");
    render(
      <SessionRoles roles={["ListAgent"]}>
        <PersonSlotsProvider slots={lent}>
          <ContactsGrid
            door={door}
            words={WORDS}
            state="ready"
            title={WORDS.contact}
            pageTitle={WORDS.contact}
          />
        </PersonSlotsProvider>
      </SessionRoles>,
    );
    return rows.rows.find((r) => r.canReveal && r.mine)!;
  };
  const headers = () =>
    [...document.querySelectorAll("th, [role=columnheader]")].map((h) => h.textContent ?? "");
  const rowOf = (id: string) =>
    document.querySelector(`[data-record-open="${id}"]`)!.closest("tr, [role=row]")!;
  const record = () => document.querySelector('[data-slot="contact-record"]');

  it("tells who is drawn, with what the page read of them together", () => {
    show();
    expect(drawn).toHaveLength(1);
    const [rows, withPage] = drawn[0]!;
    expect(withPage).toBe(true);
    expect(rows.length).toBeGreaterThan(5);
    expect(JSON.stringify(rows.map((r) => r.number))).not.toMatch(/\d{4}/);
  });

  it("the column stands right after the number", () => {
    const row = show();
    const at = headers().findIndex((h) => h.includes(WORDS.phones));
    expect(headers()[at + 1]).toContain("lent-column");
    expect(rowOf(row.id).textContent).toContain("lent-value");
    cleanup();
    show(null);
    expect(headers().join()).not.toContain("lent-column");
  });

  it("the item stands after the edit item, and choosing it opens the record", async () => {
    const row = show();
    const items = await menu(rowOf(row.id));
    expect(items.slice(0, 2)).toEqual([WORDS.edit, "lent-action"]);
    fireEvent.click(screen.getByRole("menuitem", { name: "lent-action" }));
    expect(calls).toEqual([["action", { contactId: row.id, name: row.fullName, hasPhone: true }]]);
    await waitFor(() => expect(record()).not.toBeNull());
    expect(new URLSearchParams(window.location.search).get("record")).toBe(row.id);
  });

  it("in the record: beside «reveal», and right under the number", async () => {
    const row = show();
    fireEvent.click(document.querySelector(`[data-record-open="${row.id}"]`)!);
    await waitFor(() => expect(record()).not.toBeNull());
    const reveal = record()!.querySelector('[data-slot="contact-reveal"]')!;
    expect(reveal.nextElementSibling?.textContent).toBe("lent-beside");
    const phones = record()!.querySelector('[data-field="Contact.phones"]');
    const under = screen.getByTestId("under").parentElement!;
    expect(under.previousElementSibling?.contains(reveal), "block not under the number").toBe(true);
    expect(phones === null || phones.contains(under)).toBe(false);
  });

  it("the list read again brings what the page reads beside it, and says when it brings none", async () => {
    const answer = (body: object) =>
      vi.stubGlobal("fetch", async () => Response.json({ contacts: [], ...body }));
    const door = httpContactsDoor([], (id) => id);
    answer({ beside: { a: 1 } });
    expect(await door.refresh!()).toEqual({ ok: true, due: null, beside: { a: 1 } });
    answer({ beside: null });
    expect(await door.refresh!()).toEqual({ ok: true, due: null, beside: null });
    answer({});
    expect(await door.refresh!()).toStrictEqual({ ok: true, due: null });
    vi.unstubAllGlobals();
  });

  it("while the contact is edited: under its numbers, and nowhere before that", async () => {
    const row = show({
      ...slots,
      underEdit: (person) => <p data-testid="under-edit">{person.contactId}</p>,
    });
    fireEvent.click(document.querySelector(`[data-record-open="${row.id}"]`)!);
    await waitFor(() => expect(record()).not.toBeNull());
    expect(screen.queryByTestId("under-edit")).toBeNull();
    fireEvent.click(within(record() as HTMLElement).getByRole("button", { name: WORDS.edit }));
    const hint = await screen.findByTestId("under-edit");
    expect(hint.textContent).toBe(row.id);
    const field = (name: string) => record()!.querySelector(`[data-edit-field="${name}"]`)!;
    expect(after(field("phone-0"), hint)).toBe(true);
  });
});
