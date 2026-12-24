// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2: the owner part inside the app's real record panel asks «Bỏ thay đổi?»
// before it drops an owner being added or edited. The cells inside the whole unit record (its own edit beside this
// part, another listing of the unit, a call, a draft opened over it) need the panel to remember several parts at once:
// they come with that change, in this same file.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { OWNER_COPY as C, type OwnerWords } from "@/modules/contacts/ui/owner-copy";
import { OwnerDoorProvider, type OwnerDoor } from "@/modules/contacts/ui/owner-door";
import { useOwnerPart } from "@/modules/contacts/ui/owner-part";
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
beforeEach(() => window.history.replaceState(null, "", "/inventory?record=b"));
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
const owner = (n: string, erased = false): OwnerRow => ({
  id: `owner-${n}`,
  contactId: `contact-${n}`,
  fullName: erased ? "" : `[Tên] Chủ ${n}`,
  contactType: "Seller",
  phoneTail: erased ? null : `0${n}`,
  contactVersion: 3,
  inCharge: true,
  ...(erased ? { erased: true } : {}),
});
const [FIRST, SECOND] = [owner("01"), owner("02")];

/** The door of the part, counting what it writes and whose numbers it reveals. `erase` empties a person elsewhere. */
function fakeDoor(over: Partial<OwnerDoor> = {}) {
  const writes: string[] = [];
  const reveals: string[] = [];
  const gone = new Set<string>();
  const door: OwnerDoor = {
    list: async () => ({
      owners: ["01", "02"].map((n) => owner(n, gone.has(n))),
      mine: true,
    }),
    add: async (_listing, input) => {
      writes.push("add");
      return {
        kind: "saved",
        owner: { ...owner("03"), fullName: input.fullName },
        linkedExisting: false,
      };
    },
    reveal: async () => ({ kind: "shown", phones: ["0900000012"] }),
    remove: async () => {
      writes.push("remove");
      return { kind: "removed" };
    },
    contactPhones: async (id) => {
      reveals.push(id);
      return { kind: "shown", phones: ["0900000012"] };
    },
    edit: async (_id, version, input) => {
      writes.push("edit");
      return { kind: "saved", fullName: input.fullName, version: version + 1 };
    },
    ...over,
  };
  return { door, writes, reveals, erase: (n: string) => gone.add(n) };
}

function Part({ id }: { id: string }) {
  const part = useOwnerPart({ listingId: id });
  return part ? (
    <section data-testid="part" data-listing={id}>
      <div>{part.head}</div>
      <div>{part.body}</div>
    </section>
  ) : null;
}
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];
const ROWS: GridRow[] = ["a", "b", "c"].map((id) => ({ id, "Listing.unitNumber": id }));
const settle = () => act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
async function open(door: OwnerDoor) {
  render(
    <SessionRoles roles={["TeamLead"]}>
      <OwnerDoorProvider live={false} door={door} words={WORDS}>
        <DataRegion
          title="Vùng"
          columns={COLUMNS}
          rows={ROWS}
          status="ready"
          record={{ render: (row) => ({ title: row.id, body: <Part key={row.id} id={row.id} /> }) }}
        />
      </OwnerDoorProvider>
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
const box = (name: "owner-form" | "owner-edit") =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const stay = () => press(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
const drop = () => press(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));
const type = async (el: HTMLElement, text: string) => {
  await act(async () => {
    el.focus();
    fireEvent.change(el, { target: { value: text } });
  });
};
async function more(name: string, item: string) {
  const line = screen.getByText(name).closest("li")!;
  await press(within(line).getByRole("button", { name: C.moreOn(name) }));
  await press(screen.getAllByRole("menuitem").find((el) => el.textContent === item));
}

/** The two jobs of the part, told apart by the box they type in. */
const JOBS = {
  "ghi mới": {
    slot: "owner-form",
    start: () => press(screen.getByRole("button", { name: WORDS.add })),
    write: "add",
    cancel: () => document.querySelector('[data-action="cancelListingOwner"]'),
    save: () => document.querySelector('[data-action="addListingOwner"]'),
  },
  sửa: {
    slot: "owner-edit",
    start: () => more(FIRST.fullName, WORDS.edit!),
    write: "edit",
    cancel: () => within(box("owner-edit")!).getByRole("button", { name: C.cancel }),
    save: () => document.querySelector('[data-action="updateContact"]'),
  },
} as const;
type Job = keyof typeof JOBS;
const JOB_NAMES = Object.keys(JOBS) as Job[];
const nameOf = (job: Job) =>
  within(box(JOBS[job].slot)!).getByLabelText<HTMLInputElement>(WORDS.name);
const phoneOf = (job: Job) =>
  within(box(JOBS[job].slot)!).getByLabelText<HTMLInputElement>(WORDS.phone);

const shows = (id: string) =>
  document.querySelector(`[data-testid="part"][data-listing="${id}"]`) !== null;
const TYPED = "[Tên] vừa gõ";
/** After «Thôi» of the box that adds, the focus is on the button that opened it; the edit has no such rule. */
const focusBack = () => {
  const add = document.querySelector('[data-action="addListingOwner"]');
  return box("owner-edit") === null && (addedLast ? document.activeElement === add : true);
};
let addedLast = false;
/** Each way out: what the person does, and what stands on the screen once they chose to drop the words. */
const WAYS: Record<string, { go: (job: Job) => Promise<void>; then: () => boolean }> = {
  Thôi: { go: (job) => press(JOBS[job].cancel()), then: () => shows("b") && focusBack() },
  "×": {
    go: () => press(document.querySelector('[data-slot="record-panel-close"]')),
    then: () => !window.location.search.includes("record="),
  },
  Esc: {
    go: async (job) => {
      await act(async () => {
        nameOf(job).focus();
        fireEvent.keyDown(nameOf(job), { key: "Escape" });
      });
      await settle();
    },
    then: () => !window.location.search.includes("record="),
  },
  "bản ghi trước": {
    go: () => press(screen.getByRole("button", { name: GRID_COPY.record.previous })),
    then: () => shows("a"),
  },
  "bản ghi sau": {
    go: () => press(screen.getByRole("button", { name: GRID_COPY.record.next })),
    then: () => shows("c"),
  },
  "chọn dòng khác": {
    go: () => press(document.querySelector('[data-record-open="c"]')),
    then: () => shows("c"),
  },
  "«Sửa» ở chủ nhà khác": {
    go: () => more(SECOND.fullName, WORDS.edit!),
    then: () => box("owner-edit")?.getAttribute("data-owner") === SECOND.id,
  },
};

describe("owner · every way out of the part", () => {
  for (const job of JOB_NAMES)
    for (const [way, { go, then }] of Object.entries(WAYS)) {
      const other = way === "«Sửa» ở chủ nhà khác";
      it(`${job} · ${way}: asks once, stays with every word, then goes where it was going`, async () => {
        const { door, writes, reveals } = fakeDoor();
        await open(door);
        await JOBS[job].start();
        addedLast = job === "ghi mới";
        await type(nameOf(job), TYPED);
        const read = reveals.length;
        await go(job);
        const lost = other
          ? "typed owner lost when another edit began"
          : `typed owner lost on ${way} without asking`;
        const asked = asks();
        expect(asked, lost).not.toBeNull();
        expect(asked!.textContent).toContain(FRAME_COPY.discard.why);
        expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
        expect(reveals.length, "numbers revealed before the leave question").toBe(read);

        await stay();
        await frame();
        expect(asks()).toBeNull();
        expect(nameOf(job).value, "«Ở lại» keeps the typed words").toBe(TYPED);
        expect(document.activeElement, "«Ở lại» gives the focus back").toBe(nameOf(job));
        expect(reveals.length, "«Ở lại» reveals no number").toBe(read);

        await go(job);
        await drop();
        await frame();
        expect(then(), `«Bỏ thay đổi» goes on with ${way}`).toBe(true);
        expect(screen.queryByDisplayValue(TYPED), "the dropped words are gone").toBeNull();
        expect(reveals.length - read, "numbers revealed after the answer").toBe(other ? 1 : 0);
        expect(writes, "leaving writes nothing").toEqual([]);
      });
    }

  const refused = async () => ({ kind: "refused" as const, why: "forbidden" as const });
  const never = () => new Promise<never>(() => {});
  /** Nothing that would be lost, or nothing that can be kept: the panel's × closes at once. */
  const AT_ONCE: [string, (job: Job) => Promise<void>, Partial<OwnerDoor>?][] = [
    ["chưa gõ", async () => {}],
    [
      "gõ rồi trả về",
      async (job) => {
        const was = nameOf(job).value;
        await type(nameOf(job), TYPED);
        await type(nameOf(job), was);
      },
    ],
    [
      "không phải chữ",
      async (job) => {
        if (job === "sửa") {
          await press(screen.getByRole("button", { name: CONTACTS_COPY.addPhone }));
          expect(screen.getByLabelText(`${WORDS.phone} 2`), "a blank row is there").toBeTruthy();
          return;
        }
        await press(within(box("owner-form")!).getByRole("combobox"));
        const option = screen.getByRole("option", { name: WORDS.landlord });
        await act(async () => {
          fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
          fireEvent.mouseDown(option, { button: 0 });
          fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
          fireEvent.mouseUp(option, { button: 0 });
        });
        await press(option);
        expect(within(box("owner-form")!).getByRole("combobox").textContent).toContain(
          WORDS.landlord,
        );
      },
    ],
    [
      "đang lưu",
      async (job) => {
        await type(nameOf(job), TYPED);
        await type(phoneOf(job), "0900 000 014");
        await press(JOBS[job].save());
      },
      { add: never, edit: never },
    ],
    [
      "bị từ chối vì quyền",
      async (job) => {
        await type(nameOf(job), TYPED);
        await type(phoneOf(job), "0900 000 014");
        await press(JOBS[job].save());
        await screen.findByText(C.refused("forbidden", WORDS.unit));
      },
      { add: refused, edit: refused },
    ],
  ];
  for (const job of JOB_NAMES)
    for (const [name, before, over] of AT_ONCE)
      it(`${job} · ${name}: closes at once`, async () => {
        await open(fakeDoor(over).door);
        await JOBS[job].start();
        await before(job);
        await WAYS["×"]!.go(job);
        expect(asks(), "asked though nothing was typed").toBeNull();
        expect(window.location.search, "the record closes at once").not.toContain("record=");
      });
});

describe("owner · the two jobs side by side", () => {
  it("«Ghi chủ nhà» during an edit asks nothing: both boxes stay; «Thôi» of one never drops the other", async () => {
    await open(fakeDoor().door);
    await JOBS["sửa"].start();
    await type(nameOf("sửa"), "[Tên] đang sửa");
    await JOBS["ghi mới"].start();
    expect(asks()).toBeNull();
    expect(nameOf("sửa").value).toBe("[Tên] đang sửa");
    await type(nameOf("ghi mới"), TYPED);
    await WAYS.Thôi!.go("ghi mới");
    await drop();
    expect(box("owner-form")).toBeNull();
    expect(nameOf("sửa").value, "the edit keeps its words").toBe("[Tên] đang sửa");
    await WAYS["×"]!.go("sửa");
    expect(asks(), "typed owner lost on × without asking").not.toBeNull();
  });

  it("a save drops the question: the part closes its box and × goes at once", async () => {
    for (const job of JOB_NAMES) {
      const { door, writes } = fakeDoor();
      await open(door);
      await JOBS[job].start();
      await type(nameOf(job), TYPED);
      await type(phoneOf(job), "0900 000 014");
      await press(JOBS[job].save());
      expect(box(JOBS[job].slot), job).toBeNull();
      expect(writes, job).toEqual([JOBS[job].write]);
      await WAYS["×"]!.go(job);
      expect(asks(), job).toBeNull();
      cleanup();
      window.history.replaceState(null, "", "/inventory?record=b");
    }
  });
});

describe("owner · someone was erased elsewhere", () => {
  for (const [who, n, kept] of [
    ["another person", "02", true],
    ["the person being edited", "01", false],
  ] as const)
    it(`${who}: the edit ${kept ? "keeps its words" : "closes"}`, async () => {
      const fake = fakeDoor({ reveal: refusedReveal });
      await open(fake.door);
      await JOBS["sửa"].start();
      await type(nameOf("sửa"), TYPED);
      fake.erase(n);
      await more(owner(n).fullName, WORDS.reveal);
      await screen.findByText(WORDS.erased);
      if (kept) expect(nameOf("sửa").value, "typed owner lost when another was erased").toBe(TYPED);
      else expect(box("owner-edit")).toBeNull();
      expect(asks()).toBeNull();
    });
});
async function refusedReveal() {
  return { kind: "refused" as const, why: "forbidden" as const };
}

it("«Dùng bản mới» after a conflict closes the edit without asking", async () => {
  const { door } = fakeDoor({
    edit: async () => ({ kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp", version: 5 }),
  });
  await open(door);
  await JOBS["sửa"].start();
  await type(nameOf("sửa"), TYPED);
  await press(JOBS["sửa"].save());
  await press(screen.getByRole("button", { name: CONTACTS_COPY.conflict.useTheirs }));
  expect(asks()).toBeNull();
  expect(box("owner-edit")).toBeNull();
});
