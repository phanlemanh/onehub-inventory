// @vitest-environment jsdom
// Record mot-cho-luu-lien-he-va-chu-nha (row NQ-F), E1: the owner part inside the app's real record panel keeps «Thôi» and
// «Lưu» at its head for both jobs, does one job at a time, and answers Enter and Esc. `outer` stands where the unit's own
// edit listens: a key the owner part takes must not reach it.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { OWNER_COPY as C, type OwnerWords } from "@/modules/contacts/ui/owner-copy";
import { OwnerDoorProvider, type OwnerDoor } from "@/modules/contacts/ui/owner-door";
import { useOwnerPart } from "@/modules/contacts/ui/owner-part";
import { PersonSlotsProvider, type PersonSlots } from "@/modules/contacts/ui/person-slots";
import type { OwnerRow } from "@/modules/contacts/owners";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../virtual-viewport";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
});
beforeEach(() => {
  outer.length = 0;
  window.history.replaceState(null, "", "/inventory?record=b");
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const word = (code: ConceptCode) => LABELS[code].pref;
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
const owner = (n: string): OwnerRow => ({
  id: `owner-${n}`,
  contactId: `contact-${n}`,
  fullName: `[Tên] Chủ ${n}`,
  contactType: "Seller",
  phoneTail: `0${n}`,
  contactVersion: 3,
  inCharge: true,
});
const [FIRST, SECOND] = [owner("01"), owner("02")];
const NUMBERS = { kind: "shown" as const, phones: ["0900000012"] };

/** Every save sent, with the version it goes over. */
interface Sent {
  what: "add" | "edit";
  name: string;
  version?: number;
}
function fakeDoor(over: Partial<OwnerDoor> = {}) {
  const sent: Sent[] = [];
  const door: OwnerDoor = {
    list: async () => ({ owners: [FIRST, SECOND], mine: true }),
    reveal: async () => NUMBERS,
    remove: async () => ({ kind: "removed" }),
    contactPhones: async () => NUMBERS,
    ...over,
    add: (listing, input) => {
      sent.push({ what: "add", name: input.fullName });
      return (
        over.add?.(listing, input) ??
        Promise.resolve({ kind: "saved", owner: owner("03"), linkedExisting: false })
      );
    },
    edit: (id, version, input) => {
      sent.push({ what: "edit", name: input.fullName, version });
      return (
        over.edit?.(id, version, input) ??
        Promise.resolve({ kind: "saved", fullName: input.fullName, version: version + 1 })
      );
    },
  };
  return { door, sent };
}

/** The keys that reached what stands around the owner part. */
const outer: string[] = [];
function Part({ id }: { id: string }) {
  const part = useOwnerPart({ listingId: id });
  return (
    <div onKeyDown={(e) => outer.push(e.key)}>
      <input aria-label="ô của căn" />
      {part ? (
        <section data-testid="part">
          <div data-testid="head">{part.head}</div>
          <div>{part.body}</div>
        </section>
      ) : null}
    </div>
  );
}
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];
const settle = () => act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));

/** Something of another module under the number being typed, as the Zalo invitation: a box of its own and a button. */
const SLOTS: PersonSlots = {
  actionsOf: () => [],
  beside: () => null,
  under: () => null,
  underDraft: () => (
    <div>
      <textarea aria-label="lời chào" />
      <button type="button">nút của lời chào</button>
    </div>
  ),
  onSaved: () => {},
  onList: () => {},
  onDrawn: () => {},
};
async function open(door: OwnerDoor, roles: Role[] = ["TeamLead"], slots?: PersonSlots) {
  render(
    <SessionRoles roles={roles}>
      <PersonSlotsProvider slots={slots ?? null}>
        <OwnerDoorProvider live={false} door={door} words={WORDS}>
          <DataRegion
            title="Vùng"
            columns={COLUMNS}
            rows={["a", "b", "c"].map((id) => ({ id, "Listing.unitNumber": id }))}
            status="ready"
            record={{
              render: (row) => ({ title: row.id, body: <Part key={row.id} id={row.id} /> }),
            }}
          />
        </OwnerDoorProvider>
      </PersonSlotsProvider>
    </SessionRoles>,
  );
  await settle();
  await screen.findByText(FIRST.fullName);
}

const press = async (el: Element | null | undefined) => {
  expect(el, "the element to press").toBeTruthy();
  await act(async () => {
    fireEvent.click(el!);
  });
  await settle();
};
const type = async (el: HTMLElement, text: string) => {
  await act(async () => {
    el.focus();
    fireEvent.change(el, { target: { value: text } });
  });
};
/** A key as a person presses it: on what has the focus; true when nothing stopped what the browser does by itself. */
async function key(name: string, how: KeyboardEventInit & { keyCode?: number } = {}) {
  let goes = true;
  await act(async () => {
    goes = fireEvent.keyDown(document.activeElement!, { key: name, ...how });
  });
  await settle();
  await frame();
  return goes;
}
const up = (name: string) => act(async () => void fireEvent.keyUp(document.body, { key: name }));

const head = () => screen.getByTestId("head");
const headButtons = () => [...head().querySelectorAll("button")].map((b) => b.textContent);
const inHead = (name: string) => within(head()).queryByRole("button", { name });
const box = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const stay = () => press(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
const drop = () => press(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
const recordOpen = () => window.location.search.includes("record=b");
const moreOf = (o: OwnerRow) =>
  within(screen.getByText(o.fullName).closest("li")!).getByRole("button", {
    name: C.moreOn(o.fullName),
  });
async function chooseEdit(o: OwnerRow) {
  const button = moreOf(o);
  await press(button);
  const menu = screen
    .getAllByRole("menu")
    .find((el) => el.getAttribute("aria-labelledby") === button.id);
  await press(within(menu!).getByRole("menuitem", { name: WORDS.edit! }));
  await frame();
}
const startAdd = async () => {
  await press(screen.getByRole("button", { name: WORDS.add }));
  await frame();
};

const JOBS = {
  "ghi mới": {
    slot: "owner-form",
    what: "add" as const,
    start: startAdd,
    action: "addListingOwner",
    back: () => screen.getByRole("button", { name: WORDS.add }),
  },
  sửa: {
    slot: "owner-edit",
    what: "edit" as const,
    start: () => chooseEdit(FIRST),
    action: "updateContact",
    back: () => moreOf(FIRST),
  },
};
type Job = keyof typeof JOBS;
const JOB_NAMES = Object.keys(JOBS) as Job[];
const field = (job: Job, label: string) =>
  within(box(JOBS[job].slot)!).getByLabelText<HTMLInputElement>(label);
/** The focus comes back once the owners are read again and a frame is drawn. */
const focusBack = (job: Job, what = "focus back on the button that opened the box") =>
  waitFor(() => expect(document.activeElement, what).toBe(JOBS[job].back()));
const FIELDS = { Tên: WORDS.name, Số: WORDS.phone };
const TYPED = "[Tên] vừa gõ";
const fill = async (job: Job) => {
  await type(field(job, WORDS.phone), "0900 000 014");
  await type(field(job, WORDS.name), TYPED);
};
const never = () => new Promise<never>(() => {});

describe("one pair of buttons at the head", () => {
  for (const job of JOB_NAMES) {
    it(`${job}: the head has «Thôi» then «Lưu» and nothing else; the box has neither`, async () => {
      await open(fakeDoor().door);
      await JOBS[job].start();
      expect(headButtons(), "two jobs open at once").toEqual([C.cancel, C.save]);
      expect(inHead(C.save)!.dataset.action).toBe(JOBS[job].action);
      const inBox = [...box(JOBS[job].slot)!.querySelectorAll("button")].map((b) => b.textContent);
      expect(inBox, "the two jobs keep their buttons in two places").not.toContain(C.save);
      expect(inBox).not.toContain(C.cancel);
      if (job === "sửa") expect(inBox).toEqual([CONTACTS_COPY.addPhone]);
    });
    it(`${job}: being saved, «Thôi» is off and «Lưu» says so`, async () => {
      await open(fakeDoor({ add: never, edit: never }).door);
      await JOBS[job].start();
      await fill(job);
      await press(inHead(C.save));
      expect(headButtons()).toEqual([C.cancel, C.saving]);
      for (const b of head().querySelectorAll("button")) expect(b.disabled).toBe(true);
    });
  }
});

describe("one job at a time", () => {
  it("a new owner is typed, «Sửa» of another: asks; «Ở lại» keeps the words, «Bỏ thay đổi» leaves only the edit", async () => {
    await open(fakeDoor().door);
    await startAdd();
    await fill("ghi mới");
    await chooseEdit(FIRST);
    expect(asks(), "typed owner lost when an edit began").not.toBeNull();
    await stay();
    expect(field("ghi mới", WORDS.name).value).toBe(TYPED);
    expect(box("owner-edit"), "two jobs open at once").toBeNull();
    await chooseEdit(FIRST);
    await drop();
    await frame();
    expect(box("owner-form"), "two jobs open at once").toBeNull();
    expect(field("sửa", WORDS.name).value).toBe(FIRST.fullName);
  });

  it("a new owner with nothing typed gives way to «Sửa» at once", async () => {
    await open(fakeDoor().door);
    await startAdd();
    await chooseEdit(FIRST);
    expect(asks()).toBeNull();
    expect(box("owner-form"), "two jobs open at once").toBeNull();
    expect(box("owner-edit")).not.toBeNull();
  });

  it("numbers that come after «Ghi chủ nhà» was pressed open nothing: words and focus stay", async () => {
    let answer = (_: typeof NUMBERS) => {};
    const contactPhones = () => new Promise<typeof NUMBERS>((ok) => (answer = ok));
    await open(fakeDoor({ contactPhones }).door);
    await chooseEdit(FIRST);
    await startAdd();
    await type(field("ghi mới", WORDS.name), TYPED);
    await act(async () => answer(NUMBERS));
    await frame();
    expect(box("owner-edit"), "two jobs open at once").toBeNull();
    expect(field("ghi mới", WORDS.name).value).toBe(TYPED);
    expect(document.activeElement, "the person keeps typing").toBe(field("ghi mới", WORDS.name));
  });
});

const SAVES = { Enter: {}, "Ctrl+Enter": { ctrlKey: true }, "Cmd+Enter": { metaKey: true } };
/** Two ways a browser says a key belongs to a word being composed: the second is Safari's. */
const COMPOSING = { isComposing: { isComposing: true }, "mã 229": { keyCode: 229 } };

describe("Enter saves the owner, once, and only the owner", () => {
  for (const job of JOB_NAMES) {
    for (const [name, label] of Object.entries(FIELDS))
      for (const [how, init] of Object.entries(SAVES))
        it(`${job} · ô ${name} · ${how}`, async () => {
          const { door, sent } = fakeDoor();
          await open(door);
          await JOBS[job].start();
          await fill(job);
          field(job, label).focus();
          await key("Enter", init);
          expect(sent.map((s) => [s.what, s.name])).toEqual([[JOBS[job].what, TYPED]]);
          expect(outer, "the unit's edit was saved with the owner").toEqual([]);
          expect(box(JOBS[job].slot), "saved, the box closes").toBeNull();
          await focusBack(job, "focus after a save");
          expect(recordOpen()).toBe(true);
        });

    for (const [how, init] of Object.entries(COMPOSING)) {
      it(`${job} · Enter that ends a word being composed (${how}) saves nothing`, async () => {
        const { door, sent } = fakeDoor();
        await open(door);
        await JOBS[job].start();
        await fill(job);
        const goes = await key("Enter", init);
        expect(sent, "saved while a word was being composed").toEqual([]);
        expect(goes, "the word being composed keeps its key").toBe(true);
        expect(outer).toEqual([]);
      });
      it(`${job} · Esc that ends a word being composed (${how}) leaves nothing; a plain one asks`, async () => {
        await open(fakeDoor().door);
        await JOBS[job].start();
        await fill(job);
        await key("Escape", init);
        expect(asks(), "Esc while composing left the owner's box").toBeNull();
        expect(field(job, WORDS.name).value).toBe(TYPED);
        expect(recordOpen()).toBe(true);
        expect(outer).toEqual([]);
        await key("Escape");
        expect(asks()).not.toBeNull();
      });
    }

    it(`${job} · a held key counts once: it saves once and opens nothing by itself`, async () => {
      const { door, sent } = fakeDoor();
      await open(door);
      await JOBS[job].start();
      await fill(job);
      await key("Enter", { repeat: true });
      expect(sent, "a held key saved again").toEqual([]);
      await key("Enter");
      await focusBack(job);
      expect(await key("Enter", { repeat: true }), "a held Enter pressed the next button").toBe(
        false,
      );
      expect(sent, "a held key saved again").toHaveLength(1);
      await up("Enter");
      expect(await key("Enter", { repeat: true }), "let go, the key is the button's again").toBe(
        true,
      );
    });

    it(`${job} · a held Esc closes the box, never the record after it`, async () => {
      await open(fakeDoor().door);
      await JOBS[job].start();
      await key("Escape");
      expect(box(JOBS[job].slot)).toBeNull();
      await key("Escape", { repeat: true });
      expect(recordOpen(), "the record closed on Esc in an owner's box").toBe(true);
      await up("Escape");
      await key("Escape");
      expect(recordOpen(), "a new Esc closes the record").toBe(false);
    });

    it(`${job} · being saved, neither key does anything, and × still closes`, async () => {
      const { door, sent } = fakeDoor({ add: never, edit: never });
      await open(door);
      await JOBS[job].start();
      await fill(job);
      await key("Enter");
      await up("Enter");
      for (const init of Object.values(SAVES)) await key("Enter", init);
      await key("Escape");
      expect(sent).toHaveLength(1);
      expect(asks()).toBeNull();
      expect(field(job, WORDS.name).value).toBe(TYPED);
      expect(recordOpen(), "the record closed on Esc in an owner's box").toBe(true);
      expect(outer).toEqual([]);
      await press(box("record-panel-close"));
      expect(recordOpen()).toBe(false);
    });

    it(`${job} · what is missing is said under its field, and nothing is sent`, async () => {
      const { door, sent } = fakeDoor();
      await open(door);
      await JOBS[job].start();
      await type(field(job, WORDS.name), "");
      await key("Enter");
      expect(sent).toEqual([]);
      expect(screen.getByText(C.nameMissing)).toBeTruthy();
    });
  }

  it("Enter on «Vai», on «Thêm số» and in what another module placed here saves nothing", async () => {
    const { door, sent } = fakeDoor();
    await open(door, ["TeamLead"], SLOTS);
    await startAdd();
    await fill("ghi mới");
    const others = [
      within(box("owner-form")!).getByRole("combobox"),
      screen.getByLabelText("lời chào"),
      screen.getByText("nút của lời chào"),
    ];
    for (const el of others) {
      el.focus();
      await key("Enter");
      await up("Enter");
    }
    for (const el of others.slice(1)) {
      el.focus();
      await key("Enter", { ctrlKey: true });
      await up("Enter");
    }
    expect(sent).toEqual([]);
    expect(outer, "the unit's edit was saved from the owner part").toEqual([]);
    cleanup();
    window.history.replaceState(null, "", "/inventory?record=b");
    await open(door);
    await chooseEdit(FIRST);
    screen.getByRole("button", { name: CONTACTS_COPY.addPhone }).focus();
    await key("Enter");
    expect(sent).toEqual([]);
  });

  it("in the open list of roles the keys are the list's: Esc closes it alone, Ctrl+Enter saves nothing", async () => {
    const { door, sent } = fakeDoor();
    await open(door);
    await startAdd();
    await fill("ghi mới");
    const inList = async () => {
      await press(within(box("owner-form")!).getByRole("combobox"));
      await act(async () => screen.getByRole("option", { name: WORDS.landlord }).focus());
    };
    await inList();
    await key("Enter", { ctrlKey: true });
    await up("Enter");
    expect(sent, "saved under an open list").toEqual([]);
    expect(outer, "the unit's edit was saved from the list of roles").toEqual([]);
    await inList();
    await key("Escape");
    expect(screen.queryByRole("option"), "the list is closed").toBeNull();
    expect(asks(), "Esc in the list left the owner's box").toBeNull();
    expect(field("ghi mới", WORDS.name).value).toBe(TYPED);
    expect(recordOpen()).toBe(true);
  });

  it("the keys of the unit's own fields still reach the unit", async () => {
    const { door, sent } = fakeDoor();
    await open(door);
    await startAdd();
    screen.getByLabelText("ô của căn").focus();
    await key("Enter", { ctrlKey: true });
    expect(outer).toEqual(["Enter"]);
    expect(sent).toEqual([]);
  });
});

describe("Esc is «Thôi»", () => {
  for (const job of JOB_NAMES)
    for (const [name, label] of Object.entries(FIELDS)) {
      it(`${job} · ô ${name}, typed: asks, «Ở lại» keeps word and focus, «Bỏ thay đổi» closes the box alone`, async () => {
        const { door, sent } = fakeDoor();
        await open(door);
        await JOBS[job].start();
        await fill(job);
        field(job, label).focus();
        await key("Escape");
        await up("Escape");
        expect(asks()).not.toBeNull();
        await stay();
        await frame();
        expect(field(job, WORDS.name).value).toBe(TYPED);
        expect(document.activeElement).toBe(field(job, label));
        await key("Escape");
        await up("Escape");
        await drop();
        await frame();
        await frame();
        expect(box(JOBS[job].slot)).toBeNull();
        expect(recordOpen(), "the record closed on Esc in an owner's box").toBe(true);
        await focusBack(job, "focus after «Thôi»");
        expect(sent).toEqual([]);
      });
      it(`${job} · ô ${name}, nothing typed: closes the box at once`, async () => {
        await open(fakeDoor().door);
        await JOBS[job].start();
        field(job, label).focus();
        await key("Escape");
        expect(asks()).toBeNull();
        expect(box(JOBS[job].slot)).toBeNull();
        expect(recordOpen(), "the record closed on Esc in an owner's box").toBe(true);
        await focusBack(job);
      });
    }

  for (const job of JOB_NAMES)
    it(`${job} · on «Thôi» and «Lưu» at the head, Esc is the box's too`, async () => {
      await open(fakeDoor().door);
      for (const name of [C.cancel, C.save]) {
        await JOBS[job].start();
        inHead(name)!.focus();
        await key("Escape");
        await up("Escape");
        expect(box(JOBS[job].slot), name).toBeNull();
        expect(recordOpen(), "the record closed on Esc in an owner's box").toBe(true);
      }
    });

  it("elsewhere in the record Esc still closes the record", async () => {
    await open(fakeDoor().door);
    await startAdd();
    screen.getByLabelText("ô của căn").focus();
    await key("Escape");
    expect(recordOpen()).toBe(false);
  });
});

describe("after a save that did not go", () => {
  for (const job of JOB_NAMES)
    it(`${job} · refused once: Enter sends again, Esc asks, every word stays`, async () => {
      const refused = async () => ({ kind: "refused" as const, why: "fault" as const });
      const { door, sent } = fakeDoor({ add: refused, edit: refused });
      await open(door);
      await JOBS[job].start();
      await fill(job);
      await key("Enter");
      await up("Enter");
      await screen.findByText(C.refused("fault", WORDS.unit));
      expect(field(job, WORDS.name).value).toBe(TYPED);
      await key("Enter");
      await up("Enter");
      expect(sent).toHaveLength(2);
      await key("Escape");
      expect(asks()).not.toBeNull();
    });

  it("someone else changed the owner: no key writes over them until «Giữ bản của tôi»", async () => {
    const { door, sent } = fakeDoor({
      edit: async () => ({ kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp", version: 5 }),
    });
    await open(door);
    await chooseEdit(FIRST);
    await fill("sửa");
    for (const init of [{}, { ctrlKey: true }]) {
      field("sửa", WORDS.name).focus();
      await key("Enter", init);
      await up("Enter");
    }
    await press(inHead(C.save));
    expect(
      sent.map((s) => s.version),
      "wrote over someone else's change",
    ).toEqual([3, 3, 3]);
    field("sửa", WORDS.name).focus();
    await key("Escape");
    await up("Escape");
    expect(asks()).not.toBeNull();
    await stay();
    expect(field("sửa", WORDS.name).value).toBe(TYPED);
    await press(screen.getByRole("button", { name: CONTACTS_COPY.conflict.keepMine }));
    field("sửa", WORDS.name).focus();
    await key("Enter");
    expect(sent.at(-1)).toEqual({ what: "edit", name: TYPED, version: 5 });
  });

  it("the right to see the owner is lost: «Lưu» goes, «Thôi» stays, Enter sends nothing, Esc closes", async () => {
    let allowed = true;
    const { door, sent } = fakeDoor({
      list: async () => (allowed ? { owners: [FIRST, SECOND], mine: true } : "forbidden"),
      edit: async () => ({ kind: "refused", why: "forbidden" }),
    });
    await open(door);
    await chooseEdit(FIRST);
    await fill("sửa");
    allowed = false;
    await key("Enter");
    await up("Enter");
    expect(headButtons()).toEqual([C.cancel]);
    expect(field("sửa", WORDS.name).value).toBe(TYPED);
    field("sửa", WORDS.name).focus();
    await key("Enter");
    await up("Enter");
    expect(sent).toHaveLength(1);
    await key("Escape");
    expect(box("owner-edit")).toBeNull();
    expect(recordOpen()).toBe(true);
  });
});
