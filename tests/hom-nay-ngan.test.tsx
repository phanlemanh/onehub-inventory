// @vitest-environment jsdom
// Row 14 (hom-nay), E3 and the panel half of E4 – E6, E9: the call result panel shows four choices picked by mouse or by
// H G B K, Esc closes it without a write, «Hạ giá» reads the price like the grid cell, «Đã cọc / bán» asks once more for
// three ways, and a refused save keeps what the person chose and typed. Row hom-nay-dung-khung-chung: each result, «Không nghe
// máy» too, is saved as one call of the unit, and the listing changes as it did.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { notifyResult } from "@/components/templates/notify";
import type { ListingSaveDoor, SaveOutcome, SaveRequest } from "@/modules/listings";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CallResultPanel, type CallOutcome } from "@/modules/listings/ui/record-parts/call-result";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { sheetCall } from "@/modules/listings/ui/record-parts/call-mode-rules";
import { vnDay } from "@/modules/listings/today-queue";

import { leavesAs, savedOneCall } from "./support/one-call";

vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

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

function fakeDoor(outcome: SaveOutcome = { kind: "saved", listing: LISTING }) {
  const saves: SaveRequest[] = [];
  const door: ListingSaveDoor = {
    save: async (r) => {
      saves.push(r);
      return outcome;
    },
  };
  return { door, saves };
}

function open(door: ListingSaveDoor) {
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
  return { onClose, onDone };
}

const panel = () => screen.getByRole("dialog");
const press = (key: string) => fireEvent.keyDown(panel(), { key });
const choice = (c: keyof typeof CALL_COPY.choice) =>
  screen.getByRole("button", { name: new RegExp(CALL_COPY.choice[c].replace("/", "\\/")) });

afterEach(() => {
  cleanup();
  vi.mocked(notifyResult).mockClear();
});

describe("call result panel (row 14)", () => {
  it("ngan-bon-lua-chon", async () => {
    const { door, saves } = fakeDoor();
    const { onClose } = open(door);
    expect(screen.getByText(CALL_COPY.title(UNIT))).toBeTruthy();
    for (const c of ["lower", "keep", "deal", "no-answer"] as const) expect(choice(c)).toBeTruthy();
    press("h");
    expect(choice("lower").getAttribute("aria-pressed")).toBe("true");
    press("g");
    expect(choice("keep").getAttribute("aria-pressed")).toBe("true");
    press("b");
    expect(choice("deal").getAttribute("aria-pressed")).toBe("true");
    press("Escape");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(saves, "ngan-bon-lua-chon: Esc có câu ghi").toHaveLength(0);
  });

  it("khong-nghe-may", async () => {
    const { door, saves } = fakeDoor();
    const { onDone, onClose } = open(door);
    press("k");
    // Picked like the others: nothing goes before «Lưu».
    expect(choice("no-answer").getAttribute("aria-pressed")).toBe("true");
    expect(saves, "khong-nghe-may: ghi ngay khi mới chọn").toHaveLength(0);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() =>
      expect(onDone.mock.calls).toEqual([
        [{ kind: "called", outcome: "NoAnswer", listing: LISTING }, true],
      ]),
    );
    expect(onClose).toHaveBeenCalled();
    savedOneCall(LISTING, saves, { field: "call", outcome: "NoAnswer" }, null);
    expect(notifyResult).toHaveBeenCalledWith({ message: CALL_MODE_COPY.saved(UNIT) });
  });

  it("giu-gia-ghi-xac-nhan", async () => {
    const { door, saves } = fakeDoor();
    const { onDone } = open(door);
    press("g");
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const kept = { field: "call", outcome: "PriceKept" } as const;
    savedOneCall(LISTING, saves, kept, { field: "ownerConfirmed" });
  });

  it("ba-loi-dat-coc", async () => {
    const deposited = { field: "call", outcome: "Deposited" } as const;
    expect(sheetCall("deal", { deal: "deposit" })).toEqual(deposited);
    leavesAs(LISTING, deposited, { field: "standardStatus", standardStatus: "Pending" });
    const close = { closePrice: 2_900_000_000, closeDate: "2026-12-09" };
    const sold = { field: "call", outcome: "SoldHere", ...close } as const;
    expect(sheetCall("deal", { deal: "sold-here", ...close })).toEqual(sold);
    leavesAs(LISTING, sold, { field: "standardStatus", standardStatus: "Closed", ...close });
    expect(sheetCall("deal", { deal: "sold-here", closeDate: "2026-12-09" })).toBeNull();
    const elsewhere = { field: "call", outcome: "SoldElsewhere" } as const;
    const withdrawn = {
      field: "standardStatus",
      standardStatus: "Withdrawn",
      withdrawnReason: "sold_elsewhere",
    } as const;
    expect(sheetCall("deal", { deal: "sold-elsewhere" })).toEqual(elsewhere);
    leavesAs(LISTING, elsewhere, withdrawn);
    expect(sheetCall("deal"), "ba-loi-dat-coc: chưa chọn lối mà đã có cuộc gọi").toBeNull();
    expect(sheetCall("no-answer")).toEqual({ field: "call", outcome: "NoAnswer" });

    const { door, saves } = fakeDoor();
    open(door);
    press("b");
    expect(screen.getByText(CALL_COPY.dealAsk)).toBeTruthy();
    press("3");
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() => expect(saves).toHaveLength(1));
    savedOneCall(LISTING, saves, elsewhere, withdrawn);
  });

  it("san-minh-ban-doi-gia-chot", async () => {
    const today = vnDay(new Date());
    const { door, saves } = fakeDoor();
    open(door);
    press("b");
    press("2");
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    expect(await screen.findByText(CALL_COPY.closePriceNeeded(w))).toBeTruthy();
    expect(saves).toHaveLength(0);
    fireEvent.change(screen.getByLabelText(w("ClosePrice")), { target: { value: "2 tỷ 9" } });
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() => expect(saves).toHaveLength(1));
    const close = { closePrice: 2_900_000_000, closeDate: today };
    expect(close.closeDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    savedOneCall(
      LISTING,
      saves,
      { field: "call", outcome: "SoldHere", ...close },
      { field: "standardStatus", standardStatus: "Closed", ...close },
    );
  });

  it("gia-hieu-la", async () => {
    const { door, saves } = fakeDoor();
    open(door);
    press("h");
    const input = screen.getByLabelText(CALL_COPY.newPrice);
    fireEvent.change(input, { target: { value: "2 tỷ 7" } });
    expect(screen.getByText(CALL_COPY.readAs(2_700_000_000, LISTING.listPrice))).toBeTruthy();
    // Equal to the price on offer: nothing to save, and the panel says so.
    fireEvent.change(input, { target: { value: "3 tỷ" } });
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    expect(await screen.findByText(CALL_COPY.unchanged)).toBeTruthy();
    expect(saves, "gia-hieu-la: giá bằng giá cũ vẫn lưu").toHaveLength(0);
    // More than 20 % away: asks again before saving.
    fireEvent.change(input, { target: { value: "2 tỷ" } });
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    expect(await screen.findByText(CALL_COPY.askAgain(3_000_000_000, 2_000_000_000))).toBeTruthy();
    expect(saves).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: CALL_COPY.confirmPrice }));
    await waitFor(() => expect(saves).toHaveLength(1));
    const price = { listPrice: 2_000_000_000 };
    savedOneCall(
      LISTING,
      saves,
      { field: "call", outcome: "PriceLowered", ...price },
      { field: "listPrice", ...price },
    );
  });

  it("luu-bi-tu-choi-giu-ngan", async () => {
    const cases: [SaveOutcome, "conflict" | "refused" | "offline"][] = [
      [{ kind: "conflict" }, "conflict"],
      [{ kind: "refused" }, "refused"],
      [{ kind: "offline" }, "offline"],
    ];
    for (const [outcome, why] of cases) {
      const { door, saves } = fakeDoor(outcome);
      const { onDone, onClose } = open(door);
      press("h");
      fireEvent.change(screen.getByLabelText(CALL_COPY.newPrice), { target: { value: "2 tỷ 8" } });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
      });
      await waitFor(() => expect(saves).toHaveLength(1));
      // Row mot-lan-luu-mot-dong: with the answer lost the server may have kept it, and saving again keeps one.
      const says =
        why === "offline" ? CALL_COPY.pressAgain(why, CALL_COPY.save) : CALL_COPY.failed(why, w);
      expect(await screen.findByText(says)).toBeTruthy();
      expect(
        choice("lower").getAttribute("aria-pressed"),
        `luu-bi-tu-choi-giu-ngan: ${why} mất lựa chọn`,
      ).toBe("true");
      expect((screen.getByLabelText(CALL_COPY.newPrice) as HTMLInputElement).value).toBe("2 tỷ 8");
      expect(onDone).not.toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
      cleanup();
    }
  });
});
