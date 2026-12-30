// @vitest-environment jsdom
// Record ngan-goi-hoi-truoc-khi-bo (row NQ-A), E1, E2, E3, E6: the call result panel asks «Bỏ thay đổi?» before it
// drops typed input on every way out, its keys are quiet under that question, «Lưu» says what is missing instead of
// standing grey, and the contact record writes «Ngày tạo» as its grid does. Groups by name: leave, keys, save, date.
// Row hom-nay-dung-khung-chung: every result is saved as one call, «Không nghe máy» too, so that one is a pick like the others.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { RecordPanel } from "@/components/candidate/record-panel";
import { notifyResult } from "@/components/templates/notify";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "@/modules/contacts";
import { SampleContactsScreen, type ContactsWords } from "@/modules/contacts/ui";
import type { ListingSaveDoor, SaveOutcome, SaveRequest } from "@/modules/listings";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { CallResultPanel, type CallOutcome } from "@/modules/listings/ui/record-parts/call-result";
import { vnDay } from "@/modules/listings/today-queue";

import { savedOneCall } from "./support/one-call";
import { tallGridViewport } from "./virtual-viewport";

let query = new URLSearchParams();
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/contacts",
  useSearchParams: () => query,
}));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.mocked(notifyResult).mockClear();
  query = new URLSearchParams();
  window.history.replaceState(null, "", "/");
});

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const UNIT = "[Toà] · A-01";
const LISTING: Listing = {
  id: "l-001",
  companyId: "co-a",
  buildingName: "[Toà]",
  unitNumber: "A-01",
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  listAgentKey: "agent-a",
  version: 4,
};
const SAVED: SaveOutcome = { kind: "saved", listing: LISTING };

function open(answer: () => Promise<SaveOutcome> = async () => SAVED) {
  const saves: SaveRequest[] = [];
  const door: ListingSaveDoor = {
    save: (request) => {
      saves.push(request);
      return answer();
    },
  };
  const onClose = vi.fn();
  const onDone = vi.fn<(o: CallOutcome, still: boolean) => void>();
  render(
    <CallResultPanel
      listing={LISTING}
      unitName={UNIT}
      words={w}
      door={door}
      open
      onClose={onClose}
      onDone={onDone}
    />,
  );
  return { saves, onClose, onDone };
}

/** A button of the panel itself, also while the question above it hides the panel from the accessibility tree. */
const inPanel = (name: RegExp | string): HTMLButtonElement => {
  const found = [
    ...document.querySelectorAll<HTMLButtonElement>('[data-slot="sheet-content"] button'),
  ].find((b) =>
    typeof name === "string" ? b.textContent?.trim() === name : name.test(b.textContent ?? ""),
  );
  if (!found) throw new Error(`no button ${String(name)} in the panel`);
  return found;
};
const CHOICE = {
  lower: () => inPanel(new RegExp(`^${C.choice.lower}`)),
  keep: () => inPanel(new RegExp(`^${C.choice.keep}`)),
  deal: () => inPanel(new RegExp(`^${C.choice.deal}`)),
  "no-answer": () => inPanel(new RegExp(`^${C.choice["no-answer"]}`)),
};
const path = (n: 1 | 2 | 3) => inPanel(new RegExp(`^${n}\\. `));
const save = () => inPanel(C.save);
const price = () => screen.getByLabelText(C.newPrice) as HTMLInputElement;
const closePrice = () => screen.getByLabelText(w("ClosePrice")) as HTMLInputElement;
const closeDate = () => screen.getByLabelText(w("CloseDate")) as HTMLInputElement;
const type = (input: HTMLInputElement, value: string) => {
  act(() => input.focus());
  fireEvent.change(input, { target: { value } });
};
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const press = (key: string) =>
  act(async () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key });
  });
const click = (el: HTMLElement) =>
  act(async () => {
    fireEvent.click(el);
  });
const stay = () => click(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
const drop = () => click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
/** Every pressed state of the panel, in order: what a stray key would change. */
const pressed = () =>
  [...document.querySelectorAll('[data-slot="call-result"] button[aria-pressed]')].map(
    (b) => `${b.textContent?.trim()}=${b.getAttribute("aria-pressed")}`,
  );

const WAYS = {
  Thôi: () => click(inPanel(C.cancel)),
  Esc: () => press("Escape"),
  "bấm ra ngoài": () =>
    act(async () => {
      const backdrop = document.querySelector('[data-slot="sheet-overlay"]') as HTMLElement;
      fireEvent.pointerDown(backdrop);
      fireEvent.mouseDown(backdrop);
      fireEvent.click(backdrop);
    }),
} as const;
type Way = keyof typeof WAYS;
const WAY_NAMES = Object.keys(WAYS) as Way[];

const soldHere = async () => {
  await click(CHOICE.deal());
  await click(path(2));
};
/** What was put in before leaving, and whether there is typed input to lose. */
const INPUTS: { name: string; typed: boolean; put: () => Promise<void> }[] = [
  { name: "chưa gì", typed: false, put: async () => {} },
  { name: "chỉ chọn kết quả", typed: false, put: () => click(CHOICE.keep()) },
  {
    name: "giá mới",
    typed: true,
    put: async () => {
      await click(CHOICE.lower());
      type(price(), "2 tỷ 8");
    },
  },
  {
    name: "giá chốt",
    typed: true,
    put: async () => {
      await soldHere();
      type(closePrice(), "2 tỷ 9");
    },
  },
  {
    name: "ngày chốt",
    typed: true,
    put: async () => {
      await soldHere();
      type(closeDate(), "2026-01-05");
    },
  },
  {
    name: "gõ rồi xoá về như cũ",
    typed: false,
    put: async () => {
      await click(CHOICE.lower());
      type(price(), "2 tỷ 8");
      type(price(), "");
    },
  },
];

describe("leave: typed input is asked about before it is dropped (AC-1 – AC-3)", () => {
  const cells = WAY_NAMES.flatMap((way) => INPUTS.map((input) => ({ way, input })));

  it("leave: the matrix has 18 cells, 9 that ask", () => {
    expect(cells).toHaveLength(18);
    expect(cells.filter((c) => c.input.typed)).toHaveLength(9);
  });

  for (const { way, input } of cells)
    it(`leave: ${way} × ${input.name} — ${input.typed ? "asks" : "closes"}`, async () => {
      const { saves, onClose } = open();
      await input.put();
      await WAYS[way]();
      if (input.typed) {
        expect(asks(), `typed input lost on ${way} without asking`).not.toBeNull();
        expect(screen.getByText(FRAME_COPY.discard.why)).toBeTruthy();
        expect(onClose).not.toHaveBeenCalled();
      } else {
        expect(asks(), "asked though nothing was typed").toBeNull();
        expect(onClose).toHaveBeenCalledTimes(1);
      }
      expect(saves).toHaveLength(0);
    });

  for (const way of WAY_NAMES)
    it(`leave: ${way} after the server refused the role closes at once`, async () => {
      const { saves, onClose } = open(async () => ({ kind: "refused" }));
      await INPUTS[2]!.put();
      await click(save());
      expect(await screen.findByText(C.failed("refused", w))).toBeTruthy();
      await WAYS[way]();
      expect(asks(), "asked though the role may not save").toBeNull();
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(saves).toHaveLength(1);
    });

  it("leave: a save that failed for another reason still asks", async () => {
    const { onClose } = open(async () => ({ kind: "offline" }));
    await INPUTS[2]!.put();
    await click(save());
    await WAYS["Thôi"]();
    expect(asks()).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  for (const way of WAY_NAMES)
    it(`leave: ${way} while a save runs closes at once, and the save is still told`, async () => {
      let answer: (o: SaveOutcome) => void = () => {};
      const { saves, onClose } = open(() => new Promise((resolve) => (answer = resolve)));
      await INPUTS[2]!.put();
      await click(save());
      await WAYS[way]();
      expect(asks(), "asked while the typed input is on its way").toBeNull();
      expect(onClose).toHaveBeenCalledTimes(1);
      await act(async () => answer(SAVED));
      const price = { listPrice: 2_800_000_000 };
      savedOneCall(
        LISTING,
        saves,
        { field: "call", outcome: "PriceLowered", ...price },
        { field: "listPrice", ...price },
      );
      expect(notifyResult).toHaveBeenCalledWith({ message: CALL_MODE_COPY.saved(UNIT) });
      // The screen may have opened another unit's panel by now: the late answer must not close that one.
      expect(onClose, "a late save closed the panel a second time").toHaveBeenCalledTimes(1);
    });

  for (const how of ["Ở lại", "Esc"] as const)
    it(`leave: ${how} at the question keeps the choice, the words and the place`, async () => {
      const { saves, onClose } = open();
      await INPUTS[2]!.put();
      const before = pressed();
      await WAYS["Thôi"]();
      expect(asks()).not.toBeNull();
      await (how === "Esc" ? press("Escape") : stay());
      await waitFor(() => expect(asks()).toBeNull());
      expect(onClose).not.toHaveBeenCalled();
      expect(price().value).toBe("2 tỷ 8");
      expect(pressed()).toEqual(before);
      await waitFor(() => expect(document.activeElement).toBe(price()));
      expect(saves).toHaveLength(0);
    });

  it("leave: «Bỏ thay đổi» closes the panel once and saves nothing", async () => {
    const { saves, onClose, onDone } = open();
    await INPUTS[2]!.put();
    await WAYS["Thôi"]();
    await drop();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDone).not.toHaveBeenCalled();
    expect(saves).toHaveLength(0);
  });
});

describe("keys: «Không nghe máy» is a pick too, and the keys are quiet under the question (AC-4, AC-5)", () => {
  const NO_ANSWER = {
    nút: () => click(CHOICE["no-answer"]()),
    // The key works outside a field only: the focus goes to a button first.
    "phím K": async () => {
      act(() => CHOICE.lower().focus());
      await press("k");
    },
  };
  /** Picked, and nothing more: the sheet stays, nothing went and nothing is said. */
  const onlyPicked = ({ saves, onClose, onDone }: ReturnType<typeof open>) => {
    expect(CHOICE["no-answer"]().getAttribute("aria-pressed")).toBe("true");
    expect(asks()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(notifyResult).not.toHaveBeenCalled();
    expect(saves).toHaveLength(0);
  };
  const keptAsOneCall = async ({ saves, onClose, onDone }: ReturnType<typeof open>) => {
    await click(save());
    expect(onDone.mock.calls).toEqual([
      [{ kind: "called", outcome: "NoAnswer", listing: LISTING }, true],
    ]);
    expect(vi.mocked(notifyResult).mock.calls).toEqual([[{ message: CALL_MODE_COPY.saved(UNIT) }]]);
    expect(onClose).toHaveBeenCalledTimes(1);
    savedOneCall(LISTING, saves, { field: "call", outcome: "NoAnswer" }, null);
  };
  for (const [how, go] of Object.entries(NO_ANSWER)) {
    it(`keys: no answer by ${how}, typed — the words stay, leaving still asks, «Lưu» keeps one call`, async () => {
      const panel = open();
      await INPUTS[2]!.put();
      await go();
      onlyPicked(panel);
      await WAYS["Thôi"]();
      expect(
        asks(),
        `typed input lost after Không nghe máy (${how}) without asking`,
      ).not.toBeNull();
      expect(panel.onDone).not.toHaveBeenCalled();
      expect(notifyResult).not.toHaveBeenCalled();
      await stay();
      await waitFor(() => expect(asks()).toBeNull());
      expect(panel.onClose).not.toHaveBeenCalled();
      expect(panel.onDone).not.toHaveBeenCalled();
      // This pick has no field for the price: the focus is back in the sheet, where the keys work.
      const sheet = document.querySelector('[data-slot="sheet-content"]')!;
      await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));
      await click(CHOICE.lower());
      expect(price().value).toBe("2 tỷ 8");
      await go();
      onlyPicked(panel);
      await keptAsOneCall(panel);
    });

    it(`keys: no answer by ${how}, untouched — leaves at once with nothing kept, or keeps one call`, async () => {
      const left = open();
      await go();
      onlyPicked(left);
      await WAYS["Thôi"]();
      expect(asks()).toBeNull();
      expect(left.onClose).toHaveBeenCalledTimes(1);
      expect(left.onDone).not.toHaveBeenCalled();
      expect(left.saves).toHaveLength(0);
      cleanup();
      const kept = open();
      await go();
      onlyPicked(kept);
      await keptAsOneCall(kept);
    });
  }

  /** Each key from a state it would change, with something typed. */
  const typedThenKeep = async () => {
    await INPUTS[2]!.put();
    await click(CHOICE.keep());
  };
  const typedClose = INPUTS[3]!.put;
  const typedCloseThenDeposit = async () => {
    await typedClose();
    await click(path(1));
  };
  const KEYS: [string, () => Promise<void>][] = [
    ["h", typedThenKeep],
    ["g", INPUTS[2]!.put],
    ["b", INPUTS[2]!.put],
    ["1", typedClose],
    ["2", typedCloseThenDeposit],
    ["3", typedClose],
  ];
  it("keys: six keys", () => expect(KEYS).toHaveLength(6));
  for (const [key, put] of KEYS)
    it(`keys: ${key} changes the choice, but not under the question`, async () => {
      open();
      await put();
      await WAYS["Thôi"]();
      expect(asks()).not.toBeNull();
      const before = pressed();
      await press(key);
      expect(pressed(), "a key changed the choice under the question").toEqual(before);
      await stay();
      await waitFor(() => expect(asks()).toBeNull());
      // The control: the same key in the same state, with no question above.
      act(() => inPanel(C.cancel).focus());
      await press(key);
      expect(pressed()).not.toEqual(before);
    });

  it("keys: K under the question does not replace the way out", async () => {
    const { onClose, onDone } = open();
    await INPUTS[2]!.put();
    await WAYS["Thôi"]();
    await press("k");
    await drop();
    expect(onDone, "K replaced the way out under the question").not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("save: «Lưu» says what is missing instead of standing grey (AC-6)", () => {
  const closeNeeded = `Cần ${w("ClosePrice").toLocaleLowerCase("vi")} để ghi.`;
  const CELLS: {
    name: string;
    put: () => Promise<void>;
    says: string;
    focus: () => HTMLElement;
  }[] = [
    {
      name: "chưa chọn kết quả",
      put: async () => {},
      says: "Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.",
      focus: save,
    },
    {
      name: "chưa chọn lối",
      put: () => click(CHOICE.deal()),
      says: "Chọn một trong ba (phím 1–3).",
      focus: save,
    },
    {
      name: "giá mới trống",
      put: () => click(CHOICE.lower()),
      says: `Cần giá mới để ghi «${w("OwnerCallPriceLowered")}».`,
      focus: price,
    },
    {
      name: "giá mới không đọc được",
      put: async () => {
        await click(CHOICE.lower());
        type(price(), "bốn tỷ mấy");
      },
      says: "Chưa hiểu «bốn tỷ mấy» — gõ như 4,65 tỷ hoặc 950 triệu.",
      focus: price,
    },
    { name: "giá chốt trống", put: soldHere, says: closeNeeded, focus: closePrice },
    {
      name: "giá chốt không đọc được",
      put: async () => {
        await soldHere();
        type(closePrice(), "hai tỷ mấy");
      },
      says: closeNeeded,
      focus: closePrice,
    },
    {
      name: "ngày chốt trống",
      put: async () => {
        await soldHere();
        type(closePrice(), "2 tỷ 9");
        type(closeDate(), "");
      },
      says: `Cần ${w("CloseDate").toLocaleLowerCase("vi")} để ghi.`,
      focus: closeDate,
    },
  ];
  it("save: the table has 7 cells", () => expect(CELLS).toHaveLength(7));
  for (const cell of CELLS)
    it(`save: ${cell.name} — says it, sends nothing`, async () => {
      const { saves } = open();
      await cell.put();
      expect(save().disabled, `Lưu is grey: ${cell.name}`).toBe(false);
      act(() => save().focus());
      await click(save());
      expect(screen.getByRole("alert").textContent).toBe(cell.says);
      expect(document.activeElement).toBe(cell.focus());
      expect(saves).toHaveLength(0);
    });

  it("save: the sentence goes when the missing date is filled", async () => {
    open();
    await CELLS[6]!.put();
    await click(save());
    expect(screen.queryByRole("alert")).not.toBeNull();
    type(closeDate(), vnDay(new Date()));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("save: a complete choice is sent once, and the button is off only while it is sent", async () => {
    let answer: (o: SaveOutcome) => void = () => {};
    const { saves, onDone } = open(() => new Promise((resolve) => (answer = resolve)));
    await click(CHOICE.keep());
    await click(save());
    expect(saves).toHaveLength(1);
    expect(inPanel(C.busy).disabled).toBe(true);
    await click(inPanel(C.busy));
    await act(async () => answer(SAVED));
    expect(saves).toHaveLength(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("save: a price more than 20% away is sent once by «Đúng, lưu giá này»", async () => {
    let answer: (o: SaveOutcome) => void = () => {};
    const { saves } = open(() => new Promise((resolve) => (answer = resolve)));
    await click(CHOICE.lower());
    type(price(), "2 tỷ");
    await click(save());
    expect(saves).toHaveLength(0);
    expect(inPanel(C.confirmPrice).disabled).toBe(false);
    await click(inPanel(C.confirmPrice));
    const far = { listPrice: 2_000_000_000 };
    savedOneCall(
      LISTING,
      saves,
      { field: "call", outcome: "PriceLowered", ...far },
      { field: "listPrice", ...far },
    );
    expect(inPanel(C.busy).disabled).toBe(true);
    await act(async () => answer(SAVED));
  });
});

describe("date: the contact record writes «Ngày tạo» as its grid does (AC-8)", () => {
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
      LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)]),
    ) as Record<LeadSource, string>,
  };

  it("date: 18:30 UTC on 7 December reads 08/12/2026 in both places", async () => {
    const seed = sampleContactRows({
      data: buildSampleContacts({
        companyId: "company-a",
        listingIds: Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`),
      }),
      unitOf: (id) => id.replace("listing-", "U"),
      scope: "own",
      seesOwnerPhones: false,
    });
    const row = { ...seed.rows[0]!, createdAt: "2026-12-07T18:30:00.000Z" };
    query = new URLSearchParams({ record: row.id });
    window.history.replaceState(null, "", `/contacts?${query}`);
    render(
      <SampleContactsScreen
        seed={{ ...seed, rows: [row, ...seed.rows.slice(1)] }}
        words={WORDS}
        state="ready"
        title={label("Contact")}
        pageTitle={label("Contact")}
        roles={["ListAgent"]}
      />,
    );
    const field = await waitFor(() => {
      const found = document.querySelector('[data-field="Contact.createdAt"]');
      expect(found).not.toBeNull();
      return found!;
    });
    const written = field.textContent!.replace(WORDS.createdAt, "").trim();
    expect(written).toBe("08/12/2026");
    const cell = document.querySelector(
      `[data-row-id="${row.id}"] td[data-col-id="custom.createdAt"], tr[data-row-id="${row.id}"] [data-col-id="custom.createdAt"]`,
    );
    expect(cell?.textContent?.trim(), "the record and the grid write the day apart").toBe(written);
  });
});

// Found in the real browser (E4): on a phone the record is a dialog of its own, so a sheet opened from its foot is
// nested and drew no backdrop, and a press outside it did nothing.
describe("leave: the sheet opened from the foot of the phone's record", () => {
  it("draws its backdrop, and a press on it asks before typed input is dropped", async () => {
    const wide = window.innerWidth;
    const media = window.matchMedia;
    window.innerWidth = 360;
    window.matchMedia = ((q: string) => ({
      ...media(q),
      matches: q.includes("max-width"),
    })) as typeof window.matchMedia;
    try {
      const onClose = vi.fn();
      const footer = (
        <CallResultPanel
          listing={LISTING}
          unitName={UNIT}
          words={w}
          open
          onClose={onClose}
          onDone={() => {}}
        />
      );
      render(
        <RecordPanel
          ids={["a"]}
          openId="a"
          onNavigate={() => {}}
          render={(id) => ({ title: id, body: null, footer })}
        />,
      );
      await waitFor(() => expect(inPanel(C.save)).toBeTruthy());
      expect(document.querySelector('[data-record-layout="screen"]')).not.toBeNull();
      const backdrop = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-backdrop"]');
      expect(backdrop, "no backdrop takes the press outside").not.toBeNull();
      await act(async () => CHOICE.lower().click());
      type(price(), "4,65 tỷ");
      fireEvent.pointerDown(backdrop!);
      fireEvent.mouseDown(backdrop!);
      fireEvent.click(backdrop!);
      await waitFor(() => expect(asks()).not.toBeNull());
      expect(onClose).not.toHaveBeenCalled();
    } finally {
      window.innerWidth = wide;
      window.matchMedia = media;
    }
  });
});
