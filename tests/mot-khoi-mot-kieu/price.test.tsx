// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E1: the phone's price sheet asks «Bỏ thay đổi?» before it drops a typed
// price, on all three ways out, and closes at once when there is nothing to lose.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import type { WriteOutcome } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingChange } from "@/modules/listings/save-door";
import { DetailsEditProvider, type DetailsEditApi } from "@/modules/listings/ui";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { useQuickEdit } from "@/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  // A phone: the quick edit is offered below 768 px only.
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const LABELS = cellEditLabels((concept, transaction) => label(concept, { transaction }));

const props = (status: ListingStandardStatus = "Active") =>
  ({
    view: {},
    data: { unit: { unitNumber: "1101" }, listings: [] },
    listing: {
      id: "l-1",
      standardStatus: status,
      listPrice: 3_200_000_000,
      transaction: "sale",
    },
    isNewest: true,
    open: true,
  }) as unknown as RecordPartProps;

/** The grid's write as the record borrows it. A held write waits for `answer`; else it answers `outcome` at once. */
function door(outcome: WriteOutcome = "saved", held = false) {
  const writes: ListingChange[] = [];
  const pending: ((o: WriteOutcome) => void)[] = [];
  const sending: ListingChange[] = [];
  const kept = { listPrice: 3_200_000_000 };
  let before = { ...kept };
  let turn: Promise<unknown> | undefined;
  const api = {
    write: vi.fn(async (_id: string, change: ListingChange) => {
      writes.push(change);
      if (!held) return outcome;
      sending.push(change);
      // As the grid's door: the writes of one listing go one after the other.
      const ahead = turn;
      const mine = (async () => {
        await ahead;
        before = { ...kept };
        return new Promise<WriteOutcome>((ok) => pending.push(ok));
      })();
      turn = mine;
      const out = await mine;
      sending.splice(sending.indexOf(change), 1);
      if (out === "saved" && change.field === "listPrice") kept.listPrice = change.listPrice;
      return out;
    }),
    /** As the grid: the listing with what is on its way over it, nothing when nothing is. */
    onWay: () => {
      const last = sending.filter((c) => c.field === "listPrice").at(-1);
      return last ? ({ ...kept, listPrice: last.listPrice } as Listing) : undefined;
    },
    before: () => before as Listing,
    saved: () => undefined,
    changed: vi.fn(),
    tick: 0,
    editLabels: LABELS,
  } as DetailsEditApi;
  const answer = (o: WriteOutcome) =>
    act(async () => pending.splice(0).forEach((resolve) => resolve(o)));
  return { api, writes, answer };
}

function Record({ p }: { p: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(p);
  return (
    <div>
      {quick.status(<span>STATUS</span>)}
      {quick.price(<span>PRICE</span>)}
      {quick.layer}
    </div>
  );
}
const tree = (
  api: DetailsEditApi,
  status?: ListingStandardStatus,
  id = "l-1",
  listPrice = 3_200_000_000,
) => (
  <SessionRoles roles={["ListAgent"]}>
    <DetailsEditProvider api={api}>
      <Record p={{ ...props(status), listing: { ...props(status).listing, id, listPrice } }} />
    </DetailsEditProvider>
  </SessionRoles>
);

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const input = () => slot("quick-edit-price-input") as HTMLInputElement;
const sheetOpen = () => slot("quick-edit-price") !== null || slot("quick-edit-locked") !== null;
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const click = async (el: Element | null) => {
  expect(el, "the element to press").not.toBeNull();
  await act(async () => {
    fireEvent.click(el!);
  });
};
const press = (key: string) =>
  act(async () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key });
  });
const type = (text: string) =>
  act(async () => {
    input().focus();
    fireEvent.change(input(), { target: { value: text } });
  });
const openSheet = () => click(slot("quick-edit-price-tap"));
const save = () => click(slot("quick-edit-save"));
const stay = () => click(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
const drop = () => click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));

const WAYS = {
  Thôi: () => click(slot("quick-edit-cancel")),
  Esc: () => press("Escape"),
  "bấm ra ngoài": () =>
    act(async () => {
      const backdrop = slot("sheet-overlay")!;
      fireEvent.pointerDown(backdrop);
      fireEvent.mouseDown(backdrop);
      fireEvent.click(backdrop);
    }),
} as const;
type Way = keyof typeof WAYS;
const WAY_NAMES = Object.keys(WAYS) as Way[];

describe("price · every way out of the sheet", () => {
  for (const way of WAY_NAMES) {
    it(`${way} · a typed price: asks in the frame's words, stays, then drops with no write`, async () => {
      const { api, writes } = door();
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await WAYS[way]();
      const asked = asks();
      expect(asked, `typed price lost on ${way} without asking`).not.toBeNull();
      expect(asked!.textContent).toContain(FRAME_COPY.discard.why);
      expect(sheetOpen(), "the sheet stays open under the question").toBe(true);

      await stay();
      await frame();
      expect(asks()).toBeNull();
      expect(input().value, "«Ở lại» keeps the typed words").toBe("3,3 tỷ");
      expect(document.activeElement, "«Ở lại» gives the focus back to the price").toBe(input());

      await WAYS[way]();
      await press("Escape");
      expect(asks(), "Esc on the question stays").toBeNull();
      expect(input().value, "Esc on the question keeps the typed words").toBe("3,3 tỷ");

      await WAYS[way]();
      await drop();
      expect(sheetOpen(), "«Bỏ thay đổi» closes the sheet").toBe(false);
      expect(writes, "leaving writes nothing").toEqual([]);

      await openSheet();
      expect(input().value, "opened again, the sheet shows the stored price").toBe("3.200.000.000");
    });

    const AT_ONCE: [string, () => Promise<void>, number, ReturnType<typeof door>?][] = [
      ["chưa gõ", async () => {}, 0],
      [
        "gõ rồi trả về",
        async () => {
          const was = input().value;
          await type("3,3 tỷ");
          await type(was);
        },
        0,
      ],
      [
        "đang lưu",
        async () => {
          await type("3,3 tỷ");
          await save();
        },
        1,
        door("saved", true),
      ],
      [
        "bị từ chối vì quyền",
        async () => {
          await type("3,3 tỷ");
          await save();
          expect(slot("quick-edit-error")?.textContent).toBe(FRAME_COPY.refusedAction);
        },
        1,
        door("refused"),
      ],
    ];
    for (const [name, before, wrote, given] of AT_ONCE)
      it(`${way} · ${name}: closes at once`, async () => {
        const { api, writes } = given ?? door();
        render(tree(api));
        await openSheet();
        await before();
        await WAYS[way]();
        expect(asks(), "asked though nothing was typed").toBeNull();
        expect(sheetOpen(), "the sheet closes at once").toBe(false);
        expect(writes, "leaving writes nothing more").toHaveLength(wrote);
      });
  }
});

describe("price · what closes the sheet by itself", () => {
  it("«Lưu» of a new price writes once and closes without asking", async () => {
    const { api, writes } = door();
    render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await save();
    expect(writes).toEqual([{ field: "listPrice", listPrice: 3_300_000_000 }]);
    expect(asks()).toBeNull();
    expect(sheetOpen()).toBe(false);
  });

  it("the same price in other words: «Lưu» closes at once, with no write", async () => {
    const { api, writes } = door();
    render(tree(api));
    await openSheet();
    await type("3,2 tỷ");
    await save();
    expect(asks(), "asked though nothing was typed").toBeNull();
    expect(sheetOpen()).toBe(false);
    expect(writes).toEqual([]);
  });

  it("the unit sold elsewhere while the price was typed: the locked sheet closes at once", async () => {
    const { api, writes } = door();
    const { rerender } = render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    rerender(tree(api, "Closed"));
    expect(slot("quick-edit-locked"), "the sheet locks").not.toBeNull();
    await WAYS.Thôi();
    expect(asks(), "asked though nothing was typed").toBeNull();
    expect(sheetOpen()).toBe(false);
    expect(writes).toEqual([]);
  });

  it("a save that did not go through keeps the price, and leaving still asks", async () => {
    const { api, writes } = door("offline");
    render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await save();
    expect(slot("quick-edit-error"), "the sheet says why").not.toBeNull();
    await WAYS.Thôi();
    expect(asks(), "typed price lost on Thôi without asking").not.toBeNull();
    expect(writes).toHaveLength(1);
  });

  for (const way of WAY_NAMES)
    it(`${way} · refused by rights, typed on, the next save fails for another reason: asks`, async () => {
      const { api } = door();
      vi.mocked(api.write).mockResolvedValueOnce("refused").mockResolvedValueOnce("fault");
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      expect(slot("quick-edit-error")?.textContent).toBe(FRAME_COPY.refusedAction);
      await type("3,4 tỷ");
      await save();
      expect(slot("quick-edit-error")?.textContent).not.toBe(FRAME_COPY.refusedAction);
      await WAYS[way]();
      expect(asks(), "typed price lost: an earlier refusal still stood").not.toBeNull();
      await stay();
      expect(input().value).toBe("3,4 tỷ");
    });

  it("another listing comes under the sheet while it asks: the question goes with the price it was about", async () => {
    const { api } = door();
    const view = render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await WAYS.Thôi();
    expect(asks()).not.toBeNull();
    await act(async () => view.rerender(tree(api, "Active", "l-2")));
    await frame();
    expect(asks(), "a question about another listing's price").toBeNull();
  });

  it("a save answered after the sheet was left closes nothing opened since", async () => {
    const { api, writes, answer } = door("saved", true);
    render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await save();
    await WAYS.Thôi();
    expect(sheetOpen()).toBe(false);
    await openSheet();
    await type("3,4 tỷ");
    await answer("saved");
    expect(sheetOpen(), "a late answer closed the sheet typed in since").toBe(true);
    expect(input().value).toBe("3,4 tỷ");
    expect(writes).toHaveLength(1);
  });

  /** The price sent from a sheet that was left, and the sheet opened again before the answer: that price in it. */
  const again = async (
    typed?: string[] | ((shown: string) => string[]),
    out: WriteOutcome = "saved",
  ) => {
    const { api, writes, answer } = door("saved", true);
    const view = render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await save();
    await WAYS.Thôi();
    await openSheet();
    expect(input().value, "the sheet shows a price that is being replaced").toBe("3.300.000.000");
    const words = typeof typed === "function" ? typed(input().value) : (typed ?? []);
    for (const text of words) await type(text);
    await answer(out);
    // The record is read again and brings the new price in under the open sheet.
    await act(async () =>
      view.rerender(tree(api, "Active", "l-1", out === "saved" ? 3_300_000_000 : 3_200_000_000)),
    );
    return writes;
  };
  for (const [how, leave] of [
    ["Lưu", save],
    ["Enter", () => press("Enter")],
    ["Thôi", WAYS.Thôi],
  ] as const)
    it(`opened again before the answer, nothing typed, then ${how}: the new price stays`, async () => {
      const writes = await again();
      expect.soft(input().value, "the sheet shows the price it has now").toBe("3.300.000.000");
      await leave();
      expect(writes, "the old price was written back over the new one").toHaveLength(1);
      expect(asks(), "asked about words nobody typed").toBeNull();
      expect(sheetOpen()).toBe(false);
    });
  for (const [how, leave] of [
    ["Lưu", save],
    ["Enter", () => press("Enter")],
    ["Thôi", WAYS.Thôi],
  ] as const) {
    it(`opened again, one digit typed and taken back, then ${how}: the new price stays`, async () => {
      const writes = await again((shown) => [`${shown}1`, shown]);
      await leave();
      expect(writes, "the old price was written back over the new one").toHaveLength(1);
      expect(asks()).toBeNull();
      expect(sheetOpen()).toBe(false);
    });
    for (const why of ["offline", "refused", "conflict", "fault"] as const)
      it(`opened again, then ${why}, nothing typed, then ${how}: the price that is kept is shown, and stays`, async () => {
        const writes = await again([], why);
        expect(input().value, "a price that was never saved stands in the sheet").toBe(
          "3.200.000.000",
        );
        await leave();
        expect(writes).toHaveLength(1);
        expect(asks()).toBeNull();
        expect(sheetOpen()).toBe(false);
      });
  }
  for (const why of ["offline", "refused", "conflict", "fault"] as const)
    it(`opened again and typed in, then ${why}: the words stay, and are sent next`, async () => {
      const writes = await again(["3,4 tỷ"], why);
      expect(input().value, "typing lost when an earlier save failed").toBe("3,4 tỷ");
      await save();
      expect(writes[1]).toEqual({ field: "listPrice", listPrice: 3_400_000_000 });
    });
  for (const first of ["saved", "fault"] as const)
    it(`a second price after the first one, ${first}: «Hoàn tác» puts back the price that was kept`, async () => {
      const { api, writes, answer } = door("saved", true);
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      await WAYS.Thôi!();
      await openSheet();
      await type("3,4 tỷ");
      await save();
      if (first === "fault") await answer("fault");
      else await answer("saved");
      await answer("saved");
      const undo = vi
        .mocked(toast)
        .mock.calls.map((c) => c[1] as unknown as { action?: { onClick: () => void } } | undefined)
        .filter((o) => o?.action)
        .at(-1)!;
      await act(async () => undo.action!.onClick());
      expect(writes.at(-1)).toEqual({
        field: "listPrice",
        listPrice: first === "saved" ? 3_300_000_000 : 3_200_000_000,
      });
    });
  for (const [text, asksAgain] of [
    ["2,6 tỷ", true],
    ["3,9 tỷ", false],
  ] as const)
    it(`opened again before the answer, ${text} typed: judged against the price just sent, ${asksAgain ? "asked about" : "not asked about"}`, async () => {
      const { api, writes, answer } = door("saved", true);
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      await WAYS.Thôi();
      await openSheet();
      await type(text);
      await save();
      const ask = slot("quick-edit-ask");
      if (asksAgain) expect(ask?.textContent, "asks from a price being replaced").toContain("3,3");
      else expect(ask).toBeNull();
      await answer("saved");
      expect(writes).toHaveLength(asksAgain ? 1 : 2);
    });
  it("opened again before the answer, and the old price typed on purpose: asked about, then written", async () => {
    const writes = await again(["3,4 tỷ", "3.200.000.000"]);
    expect(input().value).toBe("3.200.000.000");
    await WAYS.Thôi();
    expect(asks(), "a price typed on purpose was lost").not.toBeNull();
    await stay();
    await save();
    expect(writes[1]).toEqual({ field: "listPrice", listPrice: 3_200_000_000 });
  });

  it("a move answered after its dialog was left closes no dialog opened since", async () => {
    const { api, writes, answer } = door("saved", true);
    render(tree(api));
    const dialog = () => slot("status-dialog");
    const openDialog = async () => {
      await click(slot("quick-edit-status-tap"));
      await click(document.querySelector('[data-status-option="Closed"]'));
      expect(dialog()).not.toBeNull();
    };
    const closePrice = () => dialog()!.querySelector("input")!;
    await openDialog();
    await click(dialog()!.querySelector('button[type="submit"]'));
    expect(writes).toHaveLength(1);
    await press("Escape");
    expect(dialog()).toBeNull();
    await openDialog();
    await act(async () => {
      fireEvent.change(closePrice(), { target: { value: "3,1 tỷ" } });
    });
    await answer("saved");
    expect(dialog(), "typed close price lost when an earlier move was answered").not.toBeNull();
    expect(closePrice().value).toBe("3,1 tỷ");
    expect(writes).toHaveLength(1);
  });

  it("a save that ends while the question is up writes once, and both answers still hold", async () => {
    const { api, writes, answer } = door("saved", true);
    render(tree(api));
    await openSheet();
    await type("3,3 tỷ");
    await save();
    await WAYS.Thôi();
    await openSheet();
    await type("3,4 tỷ");
    await WAYS.Thôi();
    expect(asks()).not.toBeNull();
    await answer("saved");
    expect(asks(), "a late answer took the question away").not.toBeNull();
    await stay();
    expect(input().value).toBe("3,4 tỷ");
    await WAYS.Thôi();
    await drop();
    expect(sheetOpen()).toBe(false);
    expect(writes, "one write in all").toHaveLength(1);
  });
});

describe("price · a save that fails after its sheet was left", () => {
  const told = () =>
    [vi.mocked(toast), vi.mocked(toast.error)].flatMap((t) =>
      t.mock.calls.map(([message]) => String(message)),
    );
  beforeEach(() => {
    vi.mocked(toast).mockClear();
    vi.mocked(toast.error).mockClear();
  });
  for (const why of ["offline", "expired", "conflict", "refused", "fault"] as const) {
    const says = () => {
      expect(told(), `left while saving, ${why}: nobody was told`).toHaveLength(1);
      expect(told()[0]).toMatch(why === "refused" ? FRAME_COPY.refusedAction : /3,3 tỷ/);
      expect(told()[0]).not.toMatch(/còn nguyên|vẫn còn/);
    };
    for (const way of WAY_NAMES)
      it(`${why} · left by ${way}: says the price was not saved`, async () => {
        const { api, answer } = door("saved", true);
        render(tree(api));
        await openSheet();
        await type("3,3 tỷ");
        await save();
        await WAYS[way]();
        expect(sheetOpen()).toBe(false);
        await answer(why);
        says();
        expect(sheetOpen()).toBe(false);
      });
    it(`${why} · the sheet open again for another price: says it, and leaves that sheet alone`, async () => {
      const { api, answer } = door("saved", true);
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      await WAYS.Thôi();
      await openSheet();
      await type("3,4 tỷ");
      await answer(why);
      says();
      expect(slot("quick-edit-error"), "the error of an earlier price").toBeNull();
      expect(input().value).toBe("3,4 tỷ");
    });
    it(`${why} · the whole record left: says it`, async () => {
      const { api, answer } = door("saved", true);
      const view = render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      view.unmount();
      await answer(why);
      says();
    });
    it(`${why} · still open: the sheet says it, and nothing else does`, async () => {
      const { api } = door(why);
      render(tree(api));
      await openSheet();
      await type("3,3 tỷ");
      await save();
      expect(slot("quick-edit-error")).not.toBeNull();
      expect(told()).toEqual([]);
    });
  }
  it("a status picked, its sheet left, then refused: says so", async () => {
    const { api, writes, answer } = door("saved", true);
    render(tree(api));
    await click(slot("quick-edit-status-tap"));
    await click(document.querySelector('[data-status-option="Pending"]'));
    expect(writes).toHaveLength(1);
    await press("Escape");
    await answer("refused");
    expect(told()).toEqual([FRAME_COPY.refusedAction]);
  });
});
