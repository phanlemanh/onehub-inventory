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
import { cellEditLabels, exactNumber } from "@/modules/listings/ui/cell-edit-copy";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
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
  "src/modules/listings/ui/listing-cell-edit.tsx": {
    why: "the cell of the grid, 1024 and 1440 (a phone has none): two presses or two Enters wrote no price, 0 of 12",
  },
  "src/modules/listings/paste-rules.ts": {
    why: "a paste: the box that shows every value first asks, and nothing is written before it",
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

describe("way out · the box a step of the status opens on a phone", () => {
  it.each([
    ["sale", "Closed"],
    ["lease", "Closed"],
    ["sale", "Withdrawn"],
    ["lease", "Withdrawn"],
  ] as const)("a %s to %s: left, the keys are back on the status", async (transaction, to) => {
    const write = vi.fn(async () => "saved");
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
    const box = await waitFor(() => slot("status-dialog")!);
    expect(box).not.toBeNull();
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
    expect(sent[0]!.change).toMatchObject({ field: "listPrice", listPrice: next });
  });

  it("the call panel saves a price that is kept at once", async () => {
    const sent = openCall();
    await press("g");
    await save();
    await once(sent);
  });

  it.each(["deposit", "sold-elsewhere"] as const)(
    "the call panel saves %s at once",
    async (deal) => {
      const sent = openCall();
      await press("b");
      await click(screen.getByText(CALL_COPY.deal(deal, words)));
      await save();
      await once(sent);
    },
  );

  it("«no answer» of the call panel writes nothing and asks nothing", async () => {
    const sent = openCall();
    await press("k");
    expect(screen.queryByRole("button", { name: CALL_COPY.confirmPrice })).toBeNull();
    expect(sent).toHaveLength(0);
  });

  /** Enter where the keys are, as a browser sends it: a button is pressed as the key goes down, unless that is stopped. */
  const enter = (repeat = false) =>
    act(async () => {
      const on = document.activeElement!;
      const goes = fireEvent.keyDown(on, { key: "Enter", repeat });
      if (goes && on.tagName === "BUTTON") fireEvent.click(on, { detail: 0 });
      if (!repeat) fireEvent.keyUp(on, { key: "Enter" });
    });
  /** The pause counts from the frame that drew the question, and a busy machine draws it late: the frame first, then the time. */
  const readFor = (ms: number) =>
    act(() => new Promise<void>((done) => requestAnimationFrame(() => void setTimeout(done, ms))));
  const dropping = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });

  it.each(["pressed again", "held"] as const)(
    "the far price of the call panel: the Enter that asked, %s, does not leave either",
    async (how) => {
      const sent = openCall();
      await press("h");
      await type(screen.getByRole("textbox", { name: "Giá mới" }), "1 tỷ");
      act(() => screen.getByRole("button", { name: CALL_COPY.save }).focus());
      await enter();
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
