// @vitest-environment jsdom
// Record cham-hai-lan-khong-doi-gia, AC-6: a price near the one before, and a call that says nothing of the price, are saved by
// the one press they always took; the box a step of the status opens on a phone gives the keys back (AC-7), a lease included, which
// the sample company has none of; and every place of the code that asks about a price again is listed here, with where the double
// press was measured or why it need not be. The presses themselves are in tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { PRICE_SWING_ASK } from "@/modules/listings";
import type { ListingChange, SaveRequest } from "@/modules/listings/save-door";
import { DetailsEditProvider, type DetailsEditApi } from "@/modules/listings/ui";
import { CELL_EDIT_COPY, cellEditLabels, exactNumber } from "@/modules/listings/ui/cell-edit-copy";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { DEAL_PATHS } from "@/modules/listings/ui/record-parts/call-rules";
import { useQuickEdit } from "@/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";

import { pressesKeepTime } from "./event-clock";

pressesKeepTime();

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const ROOT = process.cwd();
const SPEC = "tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts";

// ---- Every place that asks

/** The rule's own file, where it is defined and not asked. */
const HOME = "src/modules/listings/edit-rules.ts";
/** Where the double press of each place is measured (`by`), or why nothing is. Measured again on 27/12/2026. */
const PLACES: Readonly<Record<string, { by: string } | { why: string }>> = {
  "src/modules/listings/ui/record-parts/quick-edit.tsx": { by: SPEC },
  "src/modules/listings/ui/record-parts/call-result.tsx": { by: SPEC },
  "src/modules/listings/ui/record-parts/call-mode.tsx": {
    by: "tests/e2e/nut-luu-dung-cho.spec.ts",
  },
  "src/modules/listings/ui/listing-record-edit.tsx": {
    by: "tests/e2e/gia-chua-ro-don-vi.spec.ts",
  },
  "src/modules/listings/ui/listing-cell-edit.tsx": {
    why: "the cell of the grid, 1024 and 1440 (a phone has none): two presses or two Enters wrote no price, 0 of 12",
  },
  "src/modules/listings/paste-rules.ts": {
    why: "a paste: the box that shows every value first asks, and nothing is written before it",
  },
  "src/modules/messaging/reply/judge.ts": {
    why: "no press writes such a price from here: the server refuses one, and the answer opens the call mode, or the sheet on a phone; both ask, and both are in this list",
  },
  "src/app/(app)/proto/can-cu-tra-gia/call-proto-14b.tsx": {
    why: "a trial screen, no user opens it",
  },
  "src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx": { why: "a trial screen, no user opens it" },
};

function sources(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}
const asking = () =>
  sources("src").filter(
    (path) => path !== HOME && /\bpriceAsksAgain\b/.test(readFileSync(join(ROOT, path), "utf8")),
  );

describe("places · every one that asks about a price again", () => {
  it("is in the list, and the list names no other", () => {
    const found = asking();
    expect(found.length, "không đọc được chỗ hỏi lại giá nào").toBeGreaterThan(0);
    const missing = found.filter((path) => !(path in PLACES));
    expect(missing, `chỗ hỏi lại giá chưa kê: ${missing.join(", ")}`).toEqual([]);
    const gone = Object.keys(PLACES).filter((path) => !found.includes(path));
    expect(gone, `kê mà mã không còn hỏi: ${gone.join(", ")}`).toEqual([]);
  });

  it("names a measure that is there", () => {
    const files = Object.values(PLACES).flatMap((place) => ("by" in place ? [place.by] : []));
    expect(files.filter((file) => !existsSync(join(ROOT, file)))).toEqual([]);
  });
});

// ---- One press, one save

const WAS = 3_000_000_000;
/** At the threshold itself, up and down: the last price that is not asked about. */
const NEAR = [WAS * (1 + PRICE_SWING_ASK), WAS * (1 - PRICE_SWING_ASK)].map(Math.round);

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  // A phone: the price sheet opens there alone.
  window.matchMedia = ((media: string) => ({
    ...{ matches: true, media, onchange: null },
    ...{ addEventListener: () => {}, removeEventListener: () => {} },
    ...{ addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false },
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const words = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const click = (el: Element) => act(async () => void fireEvent.click(el));
const type = (el: Element, value: string) =>
  act(async () => void fireEvent.change(el, { target: { value } }));

/** The pause counts from the frame that drew the question, and a busy machine draws it late: the frame first, then the time. */
const readFor = (ms: number) =>
  act(() => new Promise<void>((done) => requestAnimationFrame(() => void setTimeout(done, ms))));

function Record({ part }: { part: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(part);
  return (
    <>
      {quick.price(<span>PRICE</span>)}
      {quick.layer}
    </>
  );
}

// ---- The box a step opens on a phone

function Status({ part }: { part: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(part);
  return (
    <>
      {quick.status(<span>STATUS</span>)}
      {quick.layer}
    </>
  );
}

async function openBox(
  transaction: "sale" | "lease",
  to: "Closed" | "Withdrawn",
  answer: Promise<string> = Promise.resolve("saved"),
) {
  const write = vi.fn(() => answer);
  const api = {
    ...{ write, saved: () => undefined, changed: () => {}, tick: 0 },
    editLabels: cellEditLabels((concept, tx) => label(concept, { transaction: tx })),
  } as unknown as DetailsEditApi;
  const part = {
    ...{ view: {}, isNewest: true, open: true },
    data: { unit: { unitNumber: "1101" }, listings: [] },
    listing: { id: "one", standardStatus: "Active", listPrice: WAS, transaction },
  } as unknown as RecordPartProps;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <Status part={part} />
      </DetailsEditProvider>
    </SessionRoles>,
  );
  await click(slot("quick-edit-status-tap")!);
  await click(document.querySelector(`[data-status-option="${to}"]`)!);
  await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
  return write;
}

describe("sold · the tap that opened the box, made again", () => {
  /** A finger or a mouse, not a key: such a click counts its presses. */
  const tapSubmit = () =>
    act(async () => {
      const button = screen.getByRole("button", { name: CELL_EDIT_COPY.changeStatus });
      fireEvent.pointerDown(button);
      fireEvent.click(button, { detail: 1 });
    });

  it.each(["sale", "lease"] as const)("a %s is not closed by it", async (transaction) => {
    const write = await openBox(transaction, "Closed");
    await tapSubmit();
    expect(write, "lần chạm vừa mở hộp đã đổi trạng thái").not.toHaveBeenCalled();
    expect(slot("status-dialog"), "lần chạm vừa mở hộp đã đóng hộp").not.toBeNull();
    // Control: made after reading, the same tap closes the deal, once.
    await readFor(OWN_PRESS_MS + 50);
    await tapSubmit();
    await waitFor(() => expect(write, "chạm sau khi đọc không ghi").toHaveBeenCalledTimes(1));
  });

  it("a price typed anew is the person's own: the tap after it goes at once", async () => {
    const write = await openBox("sale", "Closed");
    await type(screen.getByLabelText(new RegExp(`^${label("ClosePrice")}`)), exactNumber(WAS - 1));
    await tapSubmit();
    await waitFor(() => expect(write, "gõ giá rồi chạm mà không ghi").toHaveBeenCalledTimes(1));
  });
});

describe("way out · the box a step of the status opens on a phone", () => {
  it.each([
    ["sale", "Closed"],
    ["lease", "Closed"],
    ["sale", "Withdrawn"],
    ["lease", "Withdrawn"],
  ] as const)("a %s to %s: left, the keys are back on the status", async (transaction, to) => {
    const write = await openBox(transaction, to);
    await click(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    await waitFor(() => expect(slot("status-dialog")).toBeNull());
    await waitFor(() =>
      expect(
        document.activeElement === slot("quick-edit-status-tap"),
        "tiêu điểm không về chỗ vừa mở",
      ).toBe(true),
    );
    expect(write, "rời hộp mà đã đổi trạng thái").not.toHaveBeenCalled();
  });
});

describe("one press · a price that is not far from the one before", () => {
  it.each(NEAR)("the price sheet saves %i at once", async (next) => {
    const writes: ListingChange[] = [];
    const api = {
      write: async (_id: string, change: ListingChange) => {
        writes.push(change);
        return "saved";
      },
      saved: () => undefined,
      changed: () => {},
      tick: 0,
      editLabels: cellEditLabels((concept, transaction) => label(concept, { transaction })),
    } as unknown as DetailsEditApi;
    const part = {
      ...{ view: {}, data: { unit: { unitNumber: "1101" }, listings: [] } },
      listing: { id: "l-001", standardStatus: "Active", listPrice: WAS, transaction: "sale" },
      ...{ isNewest: true, open: true },
    } as unknown as RecordPartProps;
    render(
      <SessionRoles roles={["ListAgent"]}>
        <DetailsEditProvider api={api}>
          <Record part={part} />
        </DetailsEditProvider>
      </SessionRoles>,
    );
    await click(screen.getByRole("button", { name: /^Đổi giá/ }));
    await type(slot("quick-edit-price-input")!, exactNumber(next));
    await click(slot("quick-edit-save")!);
    expect(slot("quick-edit-ask"), "giá không lệch nhiều mà hỏi lại").toBeNull();
    expect(writes, "một lần bấm không phải một lần ghi: Đổi giá").toEqual([
      expect.objectContaining({ field: "listPrice", listPrice: next }),
    ]);
  });

  function openCall() {
    const sent: SaveRequest[] = [];
    const listing = {
      ...{ id: "l-001", companyId: "co-a", buildingName: "[Toà]", unitNumber: "A-01" },
      ...{ standardStatus: "Active" as const, listPrice: WAS, version: 4 },
    };
    render(
      <CallResultPanel
        listing={listing}
        unitName="[Toà] · A-01"
        words={words}
        door={{
          save: async (request) => {
            sent.push(request);
            return { kind: "saved", listing };
          },
        }}
        open
        onClose={() => {}}
        onDone={() => {}}
      />,
    );
    return sent;
  }
  const press = (key: string) =>
    act(async () => void fireEvent.keyDown(screen.getByRole("dialog"), { key }));
  const save = () => click(screen.getByRole("button", { name: CALL_COPY.save }));
  const once = (sent: SaveRequest[]) =>
    waitFor(() =>
      expect(sent, "một lần bấm không phải một lần ghi: Kết quả cuộc gọi").toHaveLength(1),
    );

  it.each(NEAR)("the call panel saves %i at once", async (next) => {
    const sent = openCall();
    await press("h");
    await type(screen.getByRole("textbox", { name: "Giá mới" }), exactNumber(next));
    await save();
    await once(sent);
    expect(sent[0]!.change).toMatchObject({
      field: "call",
      outcome: "PriceLowered",
      listPrice: next,
    });
  });

  it("the call panel saves a price that is kept at once", async () => {
    const sent = openCall();
    await press("g");
    await save();
    await once(sent);
  });

  // Every path of a deal the code has. The one that closes the sale here takes a price of its own, however far: it is not asked about.
  it.each(DEAL_PATHS)("the call panel saves %s at once", async (deal) => {
    const sent = openCall();
    await press("b");
    await click(screen.getByText(CALL_COPY.deal(deal, words)));
    if (deal === "sold-here")
      await type(screen.getByRole("textbox", { name: words("ClosePrice") }), "1 tỷ");
    await save();
    await once(sent);
  });

  it("«no answer» of the call panel writes nothing and asks nothing", async () => {
    const sent = openCall();
    await press("k");
    expect(screen.queryByRole("button", { name: CALL_COPY.confirmPrice })).toBeNull();
    expect(sent).toHaveLength(0);
  });

  /** Enter as a browser sends it: unless the key is stopped, it presses the button that has the focus once the key was heard. */
  const enter = async (repeat = false) => {
    let goes = true;
    await act(async () => {
      goes = fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat });
    });
    const on = document.activeElement!;
    await act(async () => {
      if (goes && on.tagName === "BUTTON") fireEvent.click(on, { detail: 0 });
      if (!repeat) fireEvent.keyUp(on, { key: "Enter" });
    });
  };
  const dropping = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });

  it.each([
    ["button", "pressed again"],
    ["button", "held"],
    ["price", "pressed again"],
    ["price", "held"],
  ] as const)(
    "the far price of the call panel: the Enter that asked from the %s, %s, does not leave either",
    async (from, how) => {
      const sent = openCall();
      await press("h");
      await type(screen.getByRole("textbox", { name: "Giá mới" }), "1 tỷ");
      const start =
        from === "button"
          ? screen.getByRole("button", { name: CALL_COPY.save })
          : screen.getByRole("textbox", { name: "Giá mới" });
      act(() => start.focus());
      await enter();
      expect(dropping(), "phím Enter vừa hỏi đã bấm «Thôi»").toBeNull();
      const leave = screen.getByRole("button", { name: CALL_COPY.cancel });
      expect(document.activeElement, "tiêu điểm không ở «Thôi»: Kết quả cuộc gọi").toBe(leave);
      // Looked at after each: a second one on the question that came up would close it again.
      for (let i = 0; i < 3; i++) {
        await enter(how === "held");
        expect(dropping(), "phím Enter vừa hỏi đã bấm «Thôi»").toBeNull();
      }
      expect(sent, "Enter hai lần đã ghi giá: Kết quả cuộc gọi").toHaveLength(0);
      // Control: a press of its own, made after reading, goes where «Thôi» goes.
      await readFor(OWN_PRESS_MS + 50);
      await enter();
      expect(dropping(), "«Thôi» không nhận phím bấm riêng").not.toBeNull();
      expect(sent).toHaveLength(0);
    },
  );
});

// ---- While it is being saved

describe("saving · the button that answered stays until the write is back", () => {
  const FAR = "1 tỷ";
  /** A write that is on its way until it is told how it went. */
  function onItsWay<T>() {
    let back!: (value: T) => void;
    const answer = new Promise<T>((done) => (back = done));
    return { answer, back: (value: T) => act(async () => back(value)) };
  }
  /** Pressed after reading, the button itself, and not one that came in its place, says it is being saved and is off. */
  async function staysWhile(name: string, button: HTMLElement) {
    await readFor(OWN_PRESS_MS + 50);
    await click(button);
    expect(button.isConnected, `nút vừa trả lời biến mất lúc đang lưu: ${name}`).toBe(true);
    expect(button.textContent, `nút vừa trả lời không nói đang lưu: ${name}`).toBe(CALL_COPY.busy);
    expect((button as HTMLButtonElement).disabled, `nút còn bấm được lúc đang lưu: ${name}`).toBe(
      true,
    );
  }

  it("the call panel, and a save that failed leaves the price and «Lưu»", async () => {
    const { answer, back } = onItsWay<{ kind: "fault" }>();
    const listing = {
      ...{ id: "l-009", companyId: "co-a", buildingName: "[Toà]", unitNumber: "A-09" },
      ...{ standardStatus: "Active" as const, listPrice: WAS, version: 4 },
    };
    render(
      <CallResultPanel
        {...{ listing, words, open: true, unitName: "[Toà] · A-09" }}
        door={{ save: () => answer }}
        onClose={() => {}}
        onDone={() => {}}
      />,
    );
    await act(async () => void fireEvent.keyDown(screen.getByRole("dialog"), { key: "h" }));
    await type(screen.getByRole("textbox", { name: "Giá mới" }), FAR);
    await click(screen.getByRole("button", { name: CALL_COPY.save }));
    await staysWhile(
      "Kết quả cuộc gọi",
      screen.getByRole("button", { name: CALL_COPY.confirmPrice }),
    );
    await back({ kind: "fault" });
    await waitFor(() => screen.getByRole("button", { name: CALL_COPY.save }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Giá mới" }).value).toBe(FAR);
  });

  it("the price sheet, and a save that failed leaves the price and «Lưu»", async () => {
    const { answer, back } = onItsWay<string>();
    const api = {
      ...{ write: () => answer, saved: () => undefined, changed: () => {}, tick: 0 },
      // The page takes the price for the listing's as soon as it is sent: the question must not be read again from it.
      onWay: () => ({ listPrice: 1_000_000_000 }),
      editLabels: cellEditLabels((concept, transaction) => label(concept, { transaction })),
    };
    const part = {
      ...{ view: {}, data: { unit: { unitNumber: "1101" }, listings: [] } },
      listing: { id: "l-001", standardStatus: "Active", listPrice: WAS, transaction: "sale" },
      ...{ isNewest: true, open: true },
    } as unknown as RecordPartProps;
    const page = (sent: boolean) => (
      <SessionRoles roles={["ListAgent"]}>
        <DetailsEditProvider
          api={{ ...api, ...(sent ? {} : { onWay: undefined }) } as unknown as DetailsEditApi}
        >
          <Record part={part} />
        </DetailsEditProvider>
      </SessionRoles>
    );
    const { rerender } = render(page(false));
    await click(screen.getByRole("button", { name: /^Đổi giá/ }));
    await type(slot("quick-edit-price-input")!, FAR);
    await click(slot("quick-edit-save")!);
    const asked = slot("quick-edit-ask")!.textContent;
    await staysWhile("Đổi giá", slot("quick-edit-ask-confirm")!);
    rerender(page(true));
    expect(slot("quick-edit-ask")!.textContent, "câu hỏi đổi lời lúc đang lưu: Đổi giá").toBe(
      asked!.replace(CELL_EDIT_COPY.changePrice, CALL_COPY.busy),
    );
    await back("fault");
    await waitFor(() => expect(slot("quick-edit-save")).not.toBeNull());
    expect((slot("quick-edit-price-input") as HTMLInputElement).value).toBe(FAR);
  });

  it("the box of a sale", async () => {
    const { answer, back } = onItsWay<string>();
    await openBox("sale", "Closed", answer);
    await staysWhile(
      "Đổi trạng thái",
      screen.getByRole("button", { name: CELL_EDIT_COPY.changeStatus }),
    );
    await back("saved");
    await waitFor(() => expect(slot("status-dialog")).toBeNull());
  });
});
