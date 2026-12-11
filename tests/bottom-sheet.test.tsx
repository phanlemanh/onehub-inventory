// @vitest-environment jsdom
// The shared sheet (row 3d) with the side row 14 adds (G-0912-50): from the bottom by default, from the right on request,
// and either way the same dialog — named by its title, Esc closes it, the focus stays inside while it is open.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BottomSheet, BottomSheetFoot } from "../src/components/candidate/bottom-sheet";

afterEach(cleanup);

function open(side?: "bottom" | "right") {
  const onClose = vi.fn();
  render(
    <>
      <button>ngoài</button>
      <BottomSheet open onClose={onClose} title="Ghi cuộc gọi" {...(side ? { side } : {})}>
        <input aria-label="Giá mới" />
        <BottomSheetFoot>
          <button>Lưu</button>
        </BottomSheetFoot>
      </BottomSheet>
    </>,
  );
  return { onClose, dialog: screen.getByRole("dialog", { name: "Ghi cuộc gọi" }) };
}

describe("BottomSheet side (row 14)", () => {
  it("bottom-mac-dinh: without side the sheet still comes from the bottom", () => {
    const { dialog } = open();
    expect(dialog.getAttribute("data-side")).toBe("bottom");
  });

  for (const side of ["bottom", "right"] as const) {
    it(`ngan-${side}: named by its title, Esc closes it, the focus stays inside`, async () => {
      const { dialog, onClose } = open(side);
      expect(dialog.getAttribute("data-side"), `ngan-${side}: sai cạnh`).toBe(side);
      await waitFor(() =>
        expect(dialog.contains(document.activeElement), `ngan-${side}: tiêu điểm ra ngoài`).toBe(
          true,
        ),
      );
      // The page behind the sheet is out of reach while it is open (the dialog is modal).
      expect(screen.queryByRole("button", { name: "ngoài" })).toBeNull();
      fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape" });
      expect(onClose, `ngan-${side}: Esc không đóng`).toHaveBeenCalled();
    });
  }
});
