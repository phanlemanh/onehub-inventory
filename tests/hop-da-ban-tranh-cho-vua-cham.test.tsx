// @vitest-environment jsdom
// Record hop-da-ban-tranh-cho-vua-cham: where the box that closes a deal stands (away-from-press.ts), and who tells it the place
// of the press: the list in a cell of the grid and the sheet on a phone. A lease is measured here (AC-6), the sample company has
// none. jsdom lays nothing out, so the places are given; the real ones are in tests/e2e/hop-da-ban-tranh-cho-vua-cham.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { shiftClearOf, type Rect } from "@/components/candidate/away-from-press";
import type { GridRow } from "@/components/candidate/data-region";
import { FormDialog } from "@/components/candidate/form-dialog";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { DetailsEditProvider, type DetailsEditApi } from "@/modules/listings/ui";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { ListingCellEdit, StatusNeedsDialog } from "@/modules/listings/ui/listing-cell-edit";
import { useQuickEdit } from "@/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const labels = cellEditLabels((concept, tx) => label(concept, { transaction: tx }));
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

// ---- The place itself, for every window and every press

const BOX = { width: 328, height: 262 };
/** The two buttons in the box, one above the other as on a phone. */
const SUBMIT = { left: 16, top: 170, width: 296, height: 32 };
const CANCEL = { left: 16, top: 210, width: 296, height: 32 };
const WIDE = 360;
const FINGER = 24;
const EDGE = 8;

function standing(height: number): { box: Rect; submit: Rect; cancel: Rect } {
  const left = (WIDE - BOX.width) / 2;
  const top = (height - BOX.height) / 2;
  const of = (r: typeof SUBMIT): Rect => ({
    left: left + r.left,
    top: top + r.top,
    right: left + r.left + r.width,
    bottom: top + r.top + r.height,
  });
  return {
    box: { left, top, right: left + BOX.width, bottom: top + BOX.height },
    submit: of(SUBMIT),
    cancel: of(CANCEL),
  };
}
const whole = (height: number) => ({ top: 0, bottom: height });

describe("place · how far the box goes", () => {
  it("clears the press by a finger and stays whole on the window, at every height and every press", () => {
    for (let height = 480; height <= 900; height += 7)
      for (let y = 0; y <= height; y += 3)
        for (const x of [20, 180, 340]) {
          const at = standing(height);
          const by = shiftClearOf({ x, y }, at, whole(height));
          const where = `cao ${height}, chạm ${x} × ${y}, dời ${by}`;
          const above = at.submit.top + by - y;
          const below = y - at.submit.bottom - by;
          expect(
            Math.max(above, below),
            `nút «Đổi trạng thái» còn sát chỗ vừa chạm: ${where}`,
          ).toBeGreaterThanOrEqual(FINGER);
          expect(at.box.top + by, `hộp tràn khỏi màn: ${where}`).toBeGreaterThanOrEqual(EDGE);
          expect(at.box.bottom + by, `hộp tràn khỏi màn: ${where}`).toBeLessThanOrEqual(
            height - EDGE,
          );
        }
  });

  it("stays in the middle when the press is nowhere near the button", () => {
    const at = standing(800);
    expect(shiftClearOf({ x: 180, y: at.submit.top - FINGER }, at, whole(800))).toBe(0);
    expect(shiftClearOf({ x: 180, y: at.submit.bottom + FINGER }, at, whole(800))).toBe(0);
  });

  it("goes down, where the press is over the body of the box, and up only when there is no room below", () => {
    const at = standing(616);
    const y = (at.submit.top + at.submit.bottom) / 2;
    expect(shiftClearOf({ x: 180, y }, at, whole(616)), "bấm lại là đóng mất hộp").toBe(40);
    const low = at.box.bottom + EDGE + 39;
    expect(shiftClearOf({ x: 180, y }, at, { top: 0, bottom: low })).toBe(-40);
  });

  it("comes up whole over a phone's keyboard, and stays in the middle when it cannot be whole", () => {
    const at = standing(800);
    const by = shiftClearOf({ x: 180, y: 780 }, at, { top: 0, bottom: 420 });
    expect(at.box.bottom + by, "hộp tràn khỏi màn").toBe(420 - EDGE);
    expect(shiftClearOf({ x: 180, y: 400 }, at, { top: 0, bottom: 200 })).toBe(0);
  });
});

// ---- Who tells the box where the press was

const HEIGHT = 616;
const PRESS = { clientX: 180, clientY: 363 };

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((media: string) => ({
    ...{ matches: true, media, onchange: null },
    ...{ addEventListener: () => {}, removeEventListener: () => {} },
    ...{ addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false },
  })) as unknown as typeof window.matchMedia;
});

/** The box and its buttons are where `standing` says; everything else takes no room. */
function laidOut(el: HTMLElement): { left: number; top: number; width: number; height: number } {
  if (el.dataset["slot"] === "status-dialog") return { left: 0, top: 0, ...BOX };
  if (el.closest('[data-slot="status-dialog"]') && el instanceof HTMLButtonElement)
    return el.type === "submit" ? SUBMIT : CANCEL;
  return { left: 0, top: 0, width: 0, height: 0 };
}
beforeEach(() => {
  const given = (
    name: "offsetLeft" | "offsetTop" | "offsetWidth" | "offsetHeight",
    of: "left" | "top" | "width" | "height",
  ) =>
    vi.spyOn(HTMLElement.prototype, name, "get").mockImplementation(function (this: HTMLElement) {
      return laidOut(this)[of];
    });
  given("offsetLeft", "left");
  given("offsetTop", "top");
  given("offsetWidth", "width");
  given("offsetHeight", "height");
  vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.closest('[data-slot="status-dialog"]');
  });
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(WIDE);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(HEIGHT);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const press = (el: Element, how: { detail: number }) =>
  act(async () => void fireEvent.click(el, { ...PRESS, ...how }));
const shift = () => slot("status-dialog")!.style.getPropertyValue("--clear-of-press");
const step = () => document.querySelector('[data-status-option="Closed"]')!;
const DEALS = ["sale", "lease"] as const;
const NAME = { sale: "Đã bán", lease: "Đã cho thuê" } as const;

function Phone({ part }: { part: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(part);
  return (
    <>
      {quick.status(<span>STATUS</span>)}
      {quick.layer}
    </>
  );
}
async function onPhone(transaction: "sale" | "lease"): Promise<void> {
  const api = {
    ...{ write: vi.fn(), saved: () => undefined, changed: () => {}, tick: 0 },
    editLabels: labels,
  } as unknown as DetailsEditApi;
  const part = {
    ...{ view: {}, isNewest: true, open: true },
    data: { unit: { unitNumber: "1101" }, listings: [] },
    listing: { id: "one", standardStatus: "Active", listPrice: 3_000_000_000, transaction },
  } as unknown as RecordPartProps;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <Phone part={part} />
      </DetailsEditProvider>
    </SessionRoles>,
  );
  await press(slot("quick-edit-status-tap")!, { detail: 1 });
}

const row = (transaction: "sale" | "lease"): GridRow => ({
  id: "one",
  transaction,
  "Listing.unitNumber": "1101",
  "Listing.listPrice": 3_000_000_000,
  "Listing.standardStatus": "Active",
});
/** The list of the cell; the box is drawn from what it asks, as the grid does. */
function onGrid(transaction: "sale" | "lease"): void {
  const ask = vi.fn((asked: Parameters<Parameters<typeof ListingCellEdit>[0]["onAsk"]>[0]) => {
    cleanup();
    render(<StatusNeedsDialog labels={labels} ask={asked} onClose={vi.fn()} onSave={vi.fn()} />);
  });
  render(
    <ListingCellEdit
      labels={labels}
      session={{
        row: row(transaction),
        field: "Listing.standardStatus",
        initialText: undefined,
        close: vi.fn(),
      }}
      onSave={vi.fn()}
      onAsk={ask}
    />,
  );
}

describe.each([
  ["the sheet on a phone", onPhone],
  ["the list in a cell of the grid", async (deal: "sale" | "lease") => onGrid(deal)],
])("told · by %s", (_, open) => {
  it.each(DEALS)("a %s: a press moves the box, a key leaves it in the middle", async (deal) => {
    await open(deal);
    await press(step(), { detail: 1 });
    await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
    expect(screen.getByRole("dialog").textContent).toContain(NAME[deal]);
    expect(shift(), "hộp không nhận chỗ vừa chạm").toBe("40px");
    cleanup();

    await open(deal);
    await press(step(), { detail: 0 });
    await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
    expect(shift(), "mở bằng phím mà hộp dời chỗ").toBe("");
  });
});

describe("told · by nobody", () => {
  it("a box that says nothing of a press, and the one that withdraws a listing, stand as they always did", async () => {
    render(
      <FormDialog
        box="answer"
        open
        onOpenChange={vi.fn()}
        slot="status-dialog"
        title="HỘP KHÁC"
        description="Một câu."
        busy={false}
        submitLabel="Lưu"
        busyLabel="Đang lưu"
        onSubmit={vi.fn()}
      >
        <input aria-label="ô" />
      </FormDialog>,
    );
    await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
    const MOVED = "hộp không khai mà đổi chỗ đứng";
    expect(slot("status-dialog")!.className, MOVED).not.toContain("clear-of-press");
    expect(shift(), MOVED).toBe("");
    cleanup();

    await onPhone("sale");
    await press(document.querySelector('[data-status-option="Withdrawn"]')!, { detail: 1 });
    await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
    expect(shift(), MOVED).toBe("");
  });
});

describe("seen · what a phone's keyboard leaves", () => {
  it("a phone's keyboard brings the box up whole; two fingers that enlarge the page do not move it", async () => {
    const view = Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, height: HEIGHT });
    vi.stubGlobal("visualViewport", view);
    const seen = (now: Partial<typeof view>, by = "resize") =>
      act(async () => {
        Object.assign(view, now);
        view.dispatchEvent(new Event(by));
      });
    await onPhone("sale");
    await press(step(), { detail: 1 });
    await waitFor(() => expect(slot("status-dialog")).not.toBeNull());
    expect(shift(), "hộp không nhận chỗ vừa chạm").toBe("40px");
    const { box } = standing(HEIGHT);
    await seen({ height: 360 });
    expect(shift(), "bàn phím che mất hộp").toBe(`${360 - EDGE - box.bottom}px`);
    // Safari shows the field being typed in by moving what is seen, without a resize.
    await seen({ offsetTop: 120 }, "scroll");
    // 128 to 472 is seen: too little below for a finger, so above the press.
    expect(shift(), "vùng nhìn thấy trôi mà hộp đứng lại").toBe("-40px");
    await seen({ height: HEIGHT, offsetTop: 0 });
    expect(shift(), "bàn phím đóng mà hộp không về chỗ cũ").toBe("40px");
    await seen({ height: 360, scale: 2 });
    expect(shift(), "phóng to trang mà hộp dời chỗ").toBe("40px");
  });
});
