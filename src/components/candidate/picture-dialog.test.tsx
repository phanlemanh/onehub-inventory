// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";

import { PictureDialog } from "./picture-dialog";

afterEach(cleanup);

function show() {
  const onStep = vi.fn();
  function Screen() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Mở</Button>
        <Button id="back">Chỗ trở về</Button>
        <PictureDialog
          open={open}
          onClose={() => setOpen(false)}
          title="Ảnh 1/3"
          onStep={onStep}
          focusAfter={() => document.getElementById("back")}
        >
          <Button>Trong hộp</Button>
          {createPortal(<Button>Mục của menu</Button>, document.body)}
        </PictureDialog>
      </>
    );
  }
  render(<Screen />);
  fireEvent.click(screen.getByRole("button", { name: "Mở" }));
  return onStep;
}

describe("PictureDialog", () => {
  it("is named by its title and walks by the left and right arrows, no other key", () => {
    const onStep = show();
    const inside = screen.getByText("Trong hộp");
    expect(screen.getByRole("dialog", { name: "Ảnh 1/3" }).contains(inside)).toBe(true);
    fireEvent.keyDown(inside, { key: "ArrowRight" });
    fireEvent.keyDown(inside, { key: "ArrowLeft" });
    fireEvent.keyDown(inside, { key: "ArrowDown" });
    expect(onStep.mock.calls).toEqual([[1], [-1]]);
  });

  it("leaves a key pressed in a menu that stands outside the dialog to the menu", () => {
    const onStep = show();
    fireEvent.keyDown(screen.getByText("Mục của menu"), { key: "ArrowRight" });
    expect(onStep).not.toHaveBeenCalled();
  });

  it("closes from its corner and puts the focus where the screen says", async () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement?.id).toBe("back"));
  });
});
