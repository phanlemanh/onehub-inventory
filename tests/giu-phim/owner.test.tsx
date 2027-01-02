// @vitest-environment jsdom
// Record giu-phim-chi-tinh-mot-lan: in the owner part a key that is held down is one press. The button it pressed goes away
// and the focus stands on the next one; the repeats of that key must not press it. `hold` does what a browser does: every
// keydown of Enter that nothing stops presses the button that has the focus by then.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion } from "@/components/candidate/data-region";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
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
const pressed = (el: Element | null) =>
  el instanceof HTMLButtonElement || el?.getAttribute("role") === "menuitem";
/** Enter goes down once and stays down for `times` keydowns, on whatever has the focus each time. */
async function hold(times = 6) {
  for (let i = 0; i < times; i += 1) {
    let goes = true;
    await act(async () => {
      goes = fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat: i > 0 });
    });
    const now = document.activeElement;
    if (goes && pressed(now)) await act(async () => void fireEvent.click(now!));
    await settle();
    await frame();
  }
}
const letGo = () =>
  act(async () => void fireEvent.keyUp(document.activeElement!, { key: "Enter" }));

const head = () => screen.getByTestId("head");
const inHead = (name: string) => within(head()).queryByRole("button", { name });
const box = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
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
    back: () => screen.getByRole("button", { name: WORDS.add }),
  },
  sửa: {
    slot: "owner-edit",
    what: "edit" as const,
    // The second owner: a fix that always goes back to the first «…» is not right.
    start: () => chooseEdit(SECOND),
    back: () => moreOf(SECOND),
  },
};
type Job = keyof typeof JOBS;
const JOB_NAMES = Object.keys(JOBS) as Job[];
const field = (job: Job, label: string) =>
  within(box(JOBS[job].slot)!).getByLabelText<HTMLInputElement>(label);
const TYPED = "[Tên] vừa gõ";
const fill = async (job: Job) => {
  await type(field(job, WORDS.phone), "0900 000 014");
  await type(field(job, WORDS.name), TYPED);
};

/** What a held key may have done by itself since the part was opened. */
const revealed: string[] = [];
beforeEach(() => void (revealed.length = 0));
async function part(slots?: PersonSlots) {
  const { door, sent } = fakeDoor({
    reveal: async (_listing, id) => {
      revealed.push(id);
      return NUMBERS;
    },
  });
  await open(door, ["TeamLead"], slots);
  return sent;
}
const quiet = () => ({
  boxes: [box("owner-form"), box("owner-edit")].filter(Boolean).length,
  menus: screen.queryAllByRole("menu").length,
  revealed: revealed.length,
});
const NOTHING = { boxes: 0, menus: 0, revealed: 0 };

/** A question does not take the press that asked it (own-press.ts): wait as a person reading it does. */
const read = () => act(() => new Promise<void>((ok) => setTimeout(ok, OWN_PRESS_MS + 50)));

/** The three buttons that close a box, and what stands before each is pressed. */
const CLOSERS: Record<string, { saves: number; ready: (job: Job) => Promise<HTMLElement> }> = {
  "«Thôi»": { saves: 0, ready: async () => inHead(C.cancel)! },
  "«Lưu»": {
    saves: 1,
    ready: async (job) => {
      await fill(job);
      return inHead(C.save)!;
    },
  },
  "«Bỏ thay đổi»": {
    saves: 0,
    ready: async (job) => {
      await fill(job);
      await press(inHead(C.cancel));
      await read();
      return screen.getByRole("button", { name: FRAME_COPY.discard.discard });
    },
  },
};

describe("Enter held on a button that closes the owner's box is one press", () => {
  for (const job of JOB_NAMES)
    for (const [name, { saves, ready }] of Object.entries(CLOSERS))
      it(`${job} · ${name}: the box closes once, nothing opens and no number is shown by itself`, async () => {
        const sent = await part();
        await JOBS[job].start();
        (await ready(job)).focus();
        await hold();
        expect(sent, "saves").toHaveLength(saves);
        expect(quiet(), "a held Enter pressed the next button").toEqual(NOTHING);
        expect(document.activeElement).toBe(JOBS[job].back());
        // Let go, the next press is a new one.
        await letGo();
        await hold(1);
        expect(quiet(), "a new press does nothing").toEqual({
          ...NOTHING,
          ...(job === "sửa" ? { menus: 1 } : { boxes: 1 }),
        });
      });
});

describe("Enter held on the other buttons of the owner part is one press", () => {
  it("«…»: the menu opens and waits for a choice", async () => {
    await part();
    moreOf(FIRST).focus();
    await hold();
    expect(quiet(), "a held Enter chose from the menu").toEqual({ ...NOTHING, menus: 1 });
  });
  it("«Hiện số» in the menu: the numbers of one owner are shown once, and nothing else opens", async () => {
    await part();
    moreOf(FIRST).focus();
    await hold(1);
    await letGo();
    await hold();
    expect(quiet(), "a held Enter went on to the next button").toEqual({ ...NOTHING, revealed: 1 });
  });
  it("«Thêm số»: one more field", async () => {
    await part();
    await JOBS["sửa"].start();
    const fields = () => box("owner-edit")!.querySelectorAll("input").length;
    const before = fields();
    within(box("owner-edit")!).getByRole("button", { name: CONTACTS_COPY.addPhone }).focus();
    await hold();
    expect(fields() - before, "fields added by one press").toBe(1);
  });
  it("«Gỡ chủ nhà» in the menu: the question stands, unanswered", async () => {
    const removed: string[] = [];
    const { door } = fakeDoor({
      remove: async (_listing, id) => {
        removed.push(id);
        return { kind: "removed" };
      },
    });
    await open(door);
    const more = moreOf(FIRST);
    await press(more);
    screen.getByRole("menuitem", { name: WORDS.remove }).focus();
    await hold();
    expect(removed, "a held Enter removed the owner").toEqual([]);
    expect(box("confirm-change"), "the question is gone unread").not.toBeNull();
  });
  for (const job of JOB_NAMES)
    it(`${job} · «Lưu» and the save fails: sent once, the words stay`, async () => {
      const offline = async () => ({ kind: "refused", why: "offline" }) as never;
      const { door, sent } = fakeDoor({ add: offline, edit: offline });
      await open(door);
      await JOBS[job].start();
      await fill(job);
      inHead(C.save)!.focus();
      await hold();
      expect(sent, "a held Enter sent the save again").toHaveLength(1);
      expect(field(job, WORDS.name).value).toBe(TYPED);
    });
  it("«Sửa» in the menu: the edit opens, and no number is shown by itself", async () => {
    await part();
    await press(moreOf(SECOND));
    screen.getByRole("menuitem", { name: WORDS.edit! }).focus();
    await hold();
    expect(quiet()).toEqual({ ...NOTHING, boxes: 1 });
    expect(box("owner-edit")).not.toBeNull();
  });
  it("«Ghi chủ nhà»: one empty box, nothing sent", async () => {
    const sent = await part();
    screen.getByRole("button", { name: WORDS.add }).focus();
    await hold();
    expect(quiet()).toEqual({ ...NOTHING, boxes: 1 });
    expect(sent).toEqual([]);
  });
  for (const job of JOB_NAMES)
    it(`${job} · «Ở lại»: the question goes once, the words stay, nothing is sent`, async () => {
      const sent = await part();
      await JOBS[job].start();
      await fill(job);
      await press(inHead(C.cancel));
      await read();
      screen.getByRole("button", { name: FRAME_COPY.discard.stay }).focus();
      await hold();
      expect(screen.queryAllByRole("alertdialog"), "a held Enter asked again").toHaveLength(0);
      expect(field(job, WORDS.name).value).toBe(TYPED);
      expect(sent, "a held Enter sent the save").toEqual([]);
    });
  for (const [answer, gone] of [
    [FRAME_COPY.confirm.cancel, 0],
    [WORDS.remove, 1],
  ] as const)
    it(`the question before a removal, «${answer}»: answered once, nothing opens after it`, async () => {
      const removed: string[] = [];
      const { door } = fakeDoor({
        reveal: async (_listing, id) => (revealed.push(id), NUMBERS),
        remove: async (_listing, id) => (removed.push(id), { kind: "removed" }),
      });
      await open(door);
      await press(moreOf(FIRST));
      await press(screen.getByRole("menuitem", { name: WORDS.remove }));
      await read();
      within(box("confirm-change")!).getByRole("button", { name: answer }).focus();
      await hold();
      expect(removed, "removals").toHaveLength(gone);
      expect(box("confirm-change"), "a held Enter asked again").toBeNull();
      expect(quiet(), "a held Enter pressed the next button").toEqual(NOTHING);
    });
});

describe("only the repeats of the key that is down are left out", () => {
  const closed = async () => {
    await part();
    await JOBS["sửa"].start();
    inHead(C.cancel)!.focus();
    await hold(3);
    expect(quiet(), "a held Enter pressed the next button").toEqual(NOTHING);
  };
  it("Enter still down: another key and a click do their work", async () => {
    await closed();
    let goes = false;
    await act(async () => {
      goes = fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    });
    expect(goes, "another key was taken").toBe(true);
    await press(moreOf(FIRST));
    expect(quiet().menus, "a click was taken").toBe(1);
  });
  it("the release was never heard (the window was left): a new Enter works at once", async () => {
    await closed();
    await hold(1);
    expect(quiet().menus, "the button stays dead").toBe(1);
  });
  it("Esc held on an untouched box closes the box, never the record", async () => {
    await part();
    await JOBS["sửa"].start();
    for (const repeat of [false, true, true])
      await act(async () => {
        fireEvent.keyDown(document.activeElement!, { key: "Escape", repeat });
        await new Promise((ok) => setTimeout(ok, 20));
      });
    expect(quiet()).toEqual(NOTHING);
    expect(window.location.search, "the record closed").toContain("record=b");
  });
  it("Enter in a text another module placed under an owner still makes its lines", async () => {
    await part({
      actionsOf: () => [],
      beside: () => null,
      under: () => <textarea aria-label="lời chào" />,
      underDraft: () => null,
      onSaved: () => {},
      onList: () => {},
      onDrawn: () => {},
    });
    screen.getAllByLabelText("lời chào")[0]!.focus();
    for (const repeat of [false, true, true])
      expect(
        fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat }),
        "a line was lost",
      ).toBe(true);
  });
});
