// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2: the owner part inside the app's real record panel asks «Bỏ thay đổi?»
// before it drops an owner being added or edited. The cells inside the whole unit record (its own edit beside this
// part, another listing of the unit, a call, a draft opened over it) are in page.test.tsx, on the inventory page itself.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { OWNER_COPY as C, type OwnerWords } from "@/modules/contacts/ui/owner-copy";
import { OwnerDoorProvider, type OwnerDoor } from "@/modules/contacts/ui/owner-door";
import { useOwnerPart } from "@/modules/contacts/ui/owner-part";
import type { OwnerRow } from "@/modules/contacts/owners";
import { SessionRoles } from "@/modules/identity/ui";

import { clockAhead, secondPress } from "../support/second-press";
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
/**
 * «…» of one owner, then an item of the menu that very button opened. A menu that has closed stays on the page until the
 * next animation frame, so on a fast machine the menu of the owner before is still there, with the same words in it.
 */
async function more(name: string, item: string) {
  const line = screen.getByText(name).closest("li")!;
  const button = within(line).getByRole("button", { name: C.moreOn(name) });
  await press(button);
  const menu = screen
    .getAllByRole("menu")
    .find((el) => el.getAttribute("aria-labelledby") === button.id);
  expect(menu, `the menu of ${name}`).toBeTruthy();
  await press(within(menu!).getByRole("menuitem", { name: item }));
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

describe("owner · a number is typed words too", () => {
  for (const job of JOB_NAMES)
    for (const way of ["Thôi", "×"] as const)
      it(`${job} · ${way}: only the number typed asks, «Ở lại» keeps it`, async () => {
        await open(fakeDoor().door);
        await JOBS[job].start();
        await type(phoneOf(job), "0900 000 015");
        await WAYS[way]!.go(job);
        expect(asks(), "a typed number was lost without asking").not.toBeNull();
        await stay();
        expect(phoneOf(job).value).toBe("0900 000 015");
      });
});

describe("owner · a refusal by rights holds until the next save", () => {
  for (const job of JOB_NAMES)
    it(`${job}: refused, typed on, the next save fails for another reason: × asks`, async () => {
      const answers = (["forbidden", "fault"] as const).map((why) => ({
        kind: "refused" as const,
        why,
      }));
      const next = async () => answers.shift()!;
      await open(fakeDoor({ add: next, edit: next }).door);
      await JOBS[job].start();
      await type(nameOf(job), "[Tên] lần một");
      await type(phoneOf(job), "0900 000 014");
      await press(JOBS[job].save());
      await screen.findByText(C.refused("forbidden", WORDS.unit));
      await type(nameOf(job), TYPED);
      await press(JOBS[job].save());
      await screen.findByText(C.refused("fault", WORDS.unit));
      await WAYS["×"]!.go(job);
      expect(asks(), "typed owner lost: an earlier refusal still stood").not.toBeNull();
      await stay();
      expect(nameOf(job).value).toBe(TYPED);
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

  it("«Thôi» of the edit, the other way round, keeps the owner being added with every word", async () => {
    await open(fakeDoor().door);
    await JOBS["sửa"].start();
    await type(nameOf("sửa"), "[Tên] đang sửa");
    await JOBS["ghi mới"].start();
    await type(nameOf("ghi mới"), TYPED);
    await WAYS.Thôi!.go("sửa");
    await drop();
    expect(box("owner-edit")).toBeNull();
    expect(box("owner-form"), "typed owner lost on «Thôi» of the edit beside it").not.toBeNull();
    expect(nameOf("ghi mới").value, "the owner being added keeps its words").toBe(TYPED);
    await WAYS["×"]!.go("ghi mới");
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

/** Answers that come when the test says so, in the order of the calls. */
function held<T>() {
  const calls: ((value: T) => void)[] = [];
  return {
    ask: () => new Promise<T>((ok) => calls.push(ok)),
    answer: async (n: number, value: T) => {
      await act(async () => calls[n]!(value));
      await settle();
      await frame();
    },
  };
}
type Of<K extends "add" | "edit" | "contactPhones"> = Awaited<
  ReturnType<NonNullable<OwnerDoor[K]>>
>;
const ANSWERS = {
  saved: {
    add: { kind: "saved", owner: owner("03"), linkedExisting: false } as Of<"add">,
    edit: { kind: "saved", fullName: "[Tên] Chủ 01", version: 4 } as Of<"edit">,
  },
  refused: {
    add: { kind: "refused", why: "forbidden" } as Of<"add">,
    edit: { kind: "refused", why: "forbidden" } as Of<"edit">,
  },
  conflict: {
    edit: { kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp", version: 5 } as Of<"edit">,
  },
};
const NUMBERS: Of<"contactPhones"> = { kind: "shown", phones: ["0900000012"] };
const send = async (job: Job) => {
  await type(nameOf(job), "[Tên] đã gửi");
  await type(phoneOf(job), "0900 000 014");
  await press(JOBS[job].save());
};
/** The words typed since are all there, nothing was said in their box, and leaving still asks. */
async function untouched(job: Job, lost: string) {
  expect(box(JOBS[job].slot), lost).not.toBeNull();
  expect(nameOf(job).value, lost).toBe(TYPED);
  expect(within(box(JOBS[job].slot)!).queryByRole("alert"), "another box's answer").toBeNull();
  await WAYS["×"]!.go(job);
  expect(asks(), "typed owner lost on × without asking").not.toBeNull();
}

describe("owner · an answer that comes late touches only the box that sent it", () => {
  for (const how of ["saved", "refused", "conflict"] as const)
    it(`an edit answered «${how}» after another owner's edit began leaves that one alone`, async () => {
      const edit = held<Of<"edit">>();
      await open(fakeDoor({ edit: edit.ask }).door);
      await JOBS["sửa"].start();
      await send("sửa");
      await more(SECOND.fullName, WORDS.edit!);
      await type(nameOf("sửa"), TYPED);
      vi.mocked(toast).mockClear();
      await edit.answer(0, ANSWERS[how].edit);
      expect(box("owner-edit")?.getAttribute("data-owner")).toBe(SECOND.id);
      expect(vi.mocked(toast), "the answer is still told").toHaveBeenCalled();
      if (how === "conflict")
        expect(vi.mocked(toast).mock.calls.at(-1)![0]).toBe(
          `${FIRST.fullName}: ${CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp")} ${CONTACTS_COPY.conflict.unsaved}`,
        );
      await untouched("sửa", "typed owner lost when an earlier save was answered");
    });

  /** The first owner's edit sent, left by «Thôi» and begun again before the answer. */
  async function again(over: Partial<OwnerDoor> = {}) {
    const edit = held<Of<"edit">>();
    const versions: number[] = [];
    const inputs: unknown[] = [];
    await open(
      fakeDoor({
        ...over,
        edit: (_id, version, input) => {
          versions.push(version);
          inputs.push(input);
          return edit.ask();
        },
      }).door,
    );
    await JOBS["sửa"].start();
    await send("sửa");
    await JOBS["sửa"].start();
    vi.mocked(toast).mockClear();
    return { edit, versions, inputs };
  }
  /** The first owner as a read brings it then, over the version sent from here (3) or not. */
  const listing = (first: Partial<OwnerRow>) => {
    let next: Partial<OwnerRow> = {};
    let reads = 0;
    return {
      list: async () => (reads++, { owners: [{ ...FIRST, ...next }, SECOND], mine: true }),
      bring: () => (next = first),
      reads: () => reads,
    };
  };
  it("saved, then owners read before the save come in: the edit still starts from what was sent", async () => {
    const at = listing({});
    const { edit, versions, inputs } = await again({ list: at.list });
    await press(JOBS["sửa"].cancel());
    await edit.answer(0, ANSWERS.saved.edit);
    await JOBS["sửa"].start();
    expect(nameOf("sửa").value, "an older read brought the old name back").toBe("[Tên] đã gửi");
    await type(phoneOf("sửa"), "0900 000 015");
    await press(JOBS["sửa"].save());
    expect(versions, "refused as someone else's change").toEqual([3, 4]);
    expect(inputs[1]).toMatchObject({ fullName: "[Tên] đã gửi" });
  });
  it("saved, then changed again by someone else: the edit starts from their name", async () => {
    const at = listing({ fullName: "[Tên] Người khác", contactVersion: 5 });
    const { edit, versions } = await again({ list: at.list });
    await press(JOBS["sửa"].cancel());
    at.bring();
    await edit.answer(0, ANSWERS.saved.edit);
    await more("[Tên] Người khác", WORDS.edit!);
    expect(nameOf("sửa").value, "stuck on the name sent from here").toBe("[Tên] Người khác");
    await type(nameOf("sửa"), TYPED);
    await press(JOBS["sửa"].save());
    expect(versions).toEqual([3, 5]);
  });
  it("no answer though the save landed: the owners are read again, and show what is kept", async () => {
    const at = listing({ fullName: "[Tên] đã gửi", contactVersion: 4 });
    const { edit } = await again({ list: at.list });
    at.bring();
    await edit.answer(0, { kind: "refused", why: "fault" } as Of<"edit">);
    expect(at.reads(), "nobody asked what was kept").toBe(2);
    expect(screen.getAllByText("[Tên] đã gửi").length).toBeGreaterThan(0);
  });
  it("the same owner's edit begun again while it saves: starts from what was sent, and is sent over it", async () => {
    const { edit, versions } = await again();
    expect(nameOf("sửa").value, "the edit shows a name that is being replaced").toBe(
      "[Tên] đã gửi",
    );
    expect(phoneOf("sửa").value).toBe("0900 000 014");
    await type(phoneOf("sửa"), "0900 000 015");
    await edit.answer(0, ANSWERS.saved.edit);
    expect(nameOf("sửa").value).toBe("[Tên] đã gửi");
    await press(JOBS["sửa"].save());
    expect(versions, "refused as someone else's change").toEqual([3, 4]);
  });
  it("the same owner's edit begun again and sent before the answer: it waits its turn", async () => {
    const { edit, versions, inputs } = await again();
    await type(phoneOf("sửa"), "0900 000 015");
    await press(JOBS["sửa"].save());
    expect(versions, "two saves of one person at once").toEqual([3]);
    await edit.answer(0, ANSWERS.saved.edit);
    expect(versions).toEqual([3, 4]);
    expect(inputs[1], "the old name was written back over the new one").toEqual({
      fullName: "[Tên] đã gửi",
      phones: ["0900 000 015"],
    });
    await edit.answer(1, { ...ANSWERS.saved.edit, version: 5 } as Of<"edit">);
    expect(box("owner-edit")).toBeNull();
  });
  it("two edits of one owner, the first saved and the next refused: the third starts from the first", async () => {
    const { edit, versions } = await again();
    await type(phoneOf("sửa"), "0900 000 015");
    await press(JOBS["sửa"].save());
    await press(JOBS["sửa"].cancel());
    if (asks()) await WAYS["×"]!.go("sửa");
    await JOBS["sửa"].start();
    expect(phoneOf("sửa").value).toBe("0900 000 015");
    await edit.answer(0, ANSWERS.saved.edit);
    await edit.answer(1, ANSWERS.refused.edit);
    expect(nameOf("sửa").value, "a name that was saved is shown as if it was not").toBe(
      "[Tên] đã gửi",
    );
    expect(phoneOf("sửa").value, "a number that was never saved stands in the edit").toBe(
      "0900 000 014",
    );
    await type(phoneOf("sửa"), "0900 000 016");
    await press(JOBS["sửa"].save());
    expect(versions, "refused as someone else's change").toEqual([3, 4, 4]);
  });
  it("the same owner's edit begun again and sent, the first saved and this one refused: «Lưu» again is no one else's change", async () => {
    const at = listing({ fullName: "[Tên] đã gửi", contactVersion: 4 });
    const { edit, versions } = await again({ list: at.list });
    await type(phoneOf("sửa"), "0900 000 015");
    await press(JOBS["sửa"].save());
    at.bring();
    await edit.answer(0, ANSWERS.saved.edit);
    await edit.answer(1, { kind: "refused", why: "number-taken" } as Of<"edit">);
    await type(phoneOf("sửa"), "0900 000 016");
    await press(JOBS["sửa"].save());
    expect(versions, "refused as someone else's change").toEqual([3, 4, 4]);
  });
  it("the same owner's edit begun again and sent, and both saves are refused: every word sent stays", async () => {
    const { edit } = await again();
    await type(phoneOf("sửa"), "0900 000 015");
    await press(JOBS["sửa"].save());
    await edit.answer(0, ANSWERS.refused.edit);
    await edit.answer(1, ANSWERS.refused.edit);
    expect(nameOf("sửa").value, "a word lost when the save it was in failed").toBe("[Tên] đã gửi");
    expect(phoneOf("sửa").value).toBe("0900 000 015");
  });
  it("the same owner's edit begun again, one letter typed and taken back: leaving asks nothing", async () => {
    const { edit, versions } = await again();
    await type(nameOf("sửa"), "[Tên] đã gửix");
    await type(nameOf("sửa"), "[Tên] đã gửi");
    await edit.answer(0, ANSWERS.saved.edit);
    await WAYS["×"]!.go("sửa");
    expect(asks()).toBeNull();
    expect(versions).toHaveLength(1);
  });
  for (const how of ["refused", "conflict"] as const)
    it(`the same owner's edit begun again, then «${how}»: what is untouched goes back to what is kept, the rest stays`, async () => {
      const { edit } = await again();
      await type(phoneOf("sửa"), "0900 000 015");
      await edit.answer(0, ANSWERS[how].edit);
      expect(nameOf("sửa").value, "a name that was never saved stands in the edit").toBe(
        FIRST.fullName,
      );
      expect(phoneOf("sửa").value, "typing lost when an earlier save failed").toBe("0900 000 015");
      expect(vi.mocked(toast)).toHaveBeenCalledTimes(1);
      await WAYS["×"]!.go("sửa");
      expect(asks(), "typed owner lost on × without asking").not.toBeNull();
    });

  it("an edit refused by rights, left while the owners are read again, leaves the next edit alone", async () => {
    const owners = { owners: [FIRST, SECOND], mine: true };
    const again = held<typeof owners>();
    let reads = 0;
    const list = async () => (reads++ === 0 ? owners : again.ask());
    await open(fakeDoor({ list, edit: async () => ANSWERS.refused.edit }).door);
    await JOBS["sửa"].start();
    await send("sửa");
    await more(SECOND.fullName, WORDS.edit!);
    await drop();
    await type(nameOf("sửa"), TYPED);
    vi.mocked(toast).mockClear();
    await again.answer(0, owners);
    expect(box("owner-edit")?.getAttribute("data-owner")).toBe(SECOND.id);
    await untouched("sửa", "typed owner lost when an earlier refusal was read again");
    expect(vi.mocked(toast), "the answer is still told").toHaveBeenCalled();
  });

  for (const how of ["saved", "refused"] as const)
    it(`an owner added, answered «${how}» after a new one was begun, leaves the new one alone`, async () => {
      const add = held<Of<"add">>();
      await open(fakeDoor({ add: add.ask }).door);
      await JOBS["ghi mới"].start();
      await send("ghi mới");
      await more(FIRST.fullName, WORDS.edit!);
      await JOBS["ghi mới"].start();
      await type(nameOf("ghi mới"), TYPED);
      vi.mocked(toast).mockClear();
      await add.answer(0, ANSWERS[how].add);
      expect(
        box("owner-form"),
        "typed owner lost when an earlier save was answered",
      ).not.toBeNull();
      expect(document.activeElement, "the person keeps typing").toBe(nameOf("ghi mới"));
      expect(vi.mocked(toast), "the answer is still told").toHaveBeenCalled();
      await untouched("ghi mới", "typed owner lost when an earlier save was answered");
    });

  for (const job of JOB_NAMES)
    it(`${job}: left, then the session ended: says to sign in again, not that the server failed`, async () => {
      const [add, edit] = [held<Of<"add">>(), held<Of<"edit">>()];
      await open(fakeDoor({ add: add.ask, edit: edit.ask }).door);
      await JOBS[job].start();
      await send(job);
      await more((job === "sửa" ? SECOND : FIRST).fullName, WORDS.edit!);
      vi.mocked(toast).mockClear();
      const ended = { kind: "refused", why: "expired" } as const;
      if (job === "sửa") await edit.answer(0, ended);
      else await add.answer(0, ended);
      expect(vi.mocked(toast).mock.calls.map((c) => c[0])).toEqual([
        FRAME_COPY.sessionExpired.title,
      ]);
    });

  it("leaving asks about the edit typed now while an earlier edit is still being saved", async () => {
    await open(fakeDoor({ edit: held<Of<"edit">>().ask }).door);
    await JOBS["sửa"].start();
    await send("sửa");
    await more(SECOND.fullName, WORDS.edit!);
    await type(nameOf("sửa"), TYPED);
    await untouched("sửa", "typed owner lost while an earlier edit was being saved");
  });

  it("numbers that come after «Ghi chủ nhà» was typed in open the edit beside it", async () => {
    const phones = held<Of<"contactPhones">>();
    await open(fakeDoor({ contactPhones: phones.ask }).door);
    await JOBS["sửa"].start();
    await JOBS["ghi mới"].start();
    await type(nameOf("ghi mới"), TYPED);
    await phones.answer(0, NUMBERS);
    expect(box("owner-edit")?.getAttribute("data-owner")).toBe(FIRST.id);
    expect(nameOf("sửa").value).toBe(FIRST.fullName);
    expect(box("owner-form"), "typed owner lost when the numbers came").not.toBeNull();
    expect(document.activeElement, "the person keeps typing").toBe(nameOf("ghi mới"));
    await untouched("ghi mới", "typed owner lost when the numbers came");
  });

  it("numbers of the first «Sửa» that come after the second one's open nothing", async () => {
    const phones = held<Of<"contactPhones">>();
    const asked: string[] = [];
    const contactPhones = (id: string) => {
      asked.push(id);
      return phones.ask();
    };
    await open(fakeDoor({ contactPhones }).door);
    await more(FIRST.fullName, WORDS.edit!);
    await more(SECOND.fullName, WORDS.edit!);
    expect(asked).toEqual([FIRST.contactId, SECOND.contactId]);
    await phones.answer(1, NUMBERS);
    await type(nameOf("sửa"), TYPED);
    await phones.answer(0, NUMBERS);
    expect(box("owner-edit")?.getAttribute("data-owner")).toBe(SECOND.id);
    await untouched("sửa", "typed owner lost when the numbers of an earlier «Sửa» came");
  });

  for (const job of JOB_NAMES)
    it(`${job}: no word can be typed into a box being saved, nor into the closed one`, async () => {
      const [add, edit] = [held<Of<"add">>(), held<Of<"edit">>()];
      await open(fakeDoor({ add: add.ask, edit: edit.ask }).door);
      await JOBS[job].start();
      expect(nameOf(job).readOnly).toBe(false);
      await send(job);
      for (const field of [nameOf(job), phoneOf(job)])
        expect(field.readOnly, "typed after «Lưu», lost when it was answered").toBe(true);
      const role = () => box(JOBS[job].slot)!.querySelector('[role="combobox"]');
      expect(role() !== null, "a new owner's role is chosen here").toBe(job === "ghi mới");
      if (role())
        expect(role()!.getAttribute("aria-readonly"), "changed after «Lưu», not sent").toBe("true");
      if (job === "sửa") await edit.answer(0, ANSWERS.refused.edit);
      else await add.answer(0, ANSWERS.refused.add);
      expect(nameOf(job).readOnly, "a refused save gives the box back").toBe(false);
      if (role()) expect(role()!.getAttribute("aria-readonly")).not.toBe("true");
      expect(nameOf(job).value).toBe("[Tên] đã gửi");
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

describe("owner · the right to see the owners is lost while words are typed", () => {
  const RIGHTS = C.refused("forbidden", WORDS.unit);
  /** The part once every read of the owners is refused too; `took` is what the server still showed before. */
  async function lost(over: Partial<OwnerDoor> = {}) {
    let allowed = true;
    const list = async () =>
      allowed ? { owners: [FIRST, SECOND], mine: true } : ("forbidden" as const);
    await open(fakeDoor({ list, edit: refusedReveal, reveal: refusedReveal, ...over }).door);
    return () => (allowed = false);
  }
  /** Every word the part draws, those standing in its boxes too. */
  const drawn = () => {
    const part = screen.queryByTestId("part");
    const boxes = [...(part?.querySelectorAll("input") ?? [])].map((i) => i.value);
    return [part?.textContent ?? "", ...boxes].join(" | ");
  };

  it("sửa, the name typed: the name stays to be read, what the server showed leaves the screen", async () => {
    const lose = await lost();
    await JOBS["sửa"].start();
    const number = phoneOf("sửa").value;
    expect(number).not.toBe("");
    await type(nameOf("sửa"), TYPED);
    lose();
    await press(JOBS["sửa"].save());
    expect(box("owner-edit"), "typed owner lost with the right to see it").not.toBeNull();
    expect(nameOf("sửa").value).toBe(TYPED);
    expect(nameOf("sửa").readOnly, "what is typed now can never be saved").toBe(true);
    expect(drawn(), "nothing says why").toContain(RIGHTS);
    for (const theirs of [FIRST.fullName, SECOND.fullName, number])
      expect(drawn(), "read from the server, and the right is gone").not.toContain(theirs);
    expect(JOBS["sửa"].save(), "a save that is always refused").toBeNull();
    await press(JOBS["sửa"].cancel());
    expect(asks()).toBeNull();
    expect(shows("b")).toBe(false);
  });

  it("sửa, a number typed: the number stays, the name leaves the screen", async () => {
    const lose = await lost();
    await JOBS["sửa"].start();
    await type(phoneOf("sửa"), "0900 000 019");
    lose();
    await press(JOBS["sửa"].save());
    expect(drawn()).toContain("0900 000 019");
    expect(drawn()).not.toContain(FIRST.fullName);
  });

  it("sửa, nothing typed: the box closes with the part, and the refusal is told", async () => {
    const lose = await lost();
    await JOBS["sửa"].start();
    lose();
    vi.mocked(toast).mockClear();
    await press(JOBS["sửa"].save());
    expect(shows("b")).toBe(false);
    expect(vi.mocked(toast).mock.calls.map((c) => c[0])).toEqual([RIGHTS]);
  });

  it("ghi mới, the right found lost by another command: the words stay to be read", async () => {
    const lose = await lost();
    await JOBS["ghi mới"].start();
    await type(nameOf("ghi mới"), TYPED);
    await type(phoneOf("ghi mới"), "0900 000 019");
    lose();
    await more(FIRST.fullName, WORDS.reveal);
    expect(box("owner-form"), "typed owner lost with the right to see the others").not.toBeNull();
    expect(nameOf("ghi mới").value).toBe(TYPED);
    expect(phoneOf("ghi mới").value).toBe("0900 000 019");
    expect(nameOf("ghi mới").readOnly).toBe(true);
    expect(drawn()).toContain(RIGHTS);
    expect(drawn()).not.toContain(FIRST.fullName);
    expect(JOBS["ghi mới"].save()).toBeNull();
    await press(JOBS["ghi mới"].cancel());
    expect(shows("b")).toBe(false);
  });
});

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

it("the second press of a double click never takes «Dùng bản mới»", async () => {
  const pass = clockAhead();
  try {
    const { door } = fakeDoor({
      edit: async () => ({
        kind: "refused",
        why: "conflict",
        by: "[Tên] Đồng nghiệp",
        version: 5,
      }),
    });
    await open(door);
    await JOBS["sửa"].start();
    await type(nameOf("sửa"), TYPED);
    await press(JOBS["sửa"].save());
    const button = () => screen.queryByRole("button", { name: CONTACTS_COPY.conflict.useTheirs });
    await secondPress(button());
    expect(box("owner-edit"), "typing lost to a double click").not.toBeNull();
    expect(nameOf("sửa").value).toBe(TYPED);
    await pass(OWN_PRESS_MS);
    await secondPress(button());
    expect(box("owner-edit")).toBeNull();
  } finally {
    vi.mocked(performance.now).mockRestore();
  }
});
