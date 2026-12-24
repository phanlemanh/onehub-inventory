// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CodeDialog, type CodeDialogProps } from "./code-dialog";

const PIXEL = "iVBORw0KGgo=";
afterEach(cleanup);

function open(props: Partial<CodeDialogProps> = {}) {
  const onClose = vi.fn();
  const all: CodeDialogProps = {
    open: true,
    onClose,
    title: "Quét mã",
    steps: "Mở ứng dụng rồi quét.",
    imageAlt: "Mã để quét",
    picture: "waiting",
    line: "Đang lấy mã",
    ...props,
  };
  const view = render(<CodeDialog {...all} />);
  return {
    onClose,
    again: (next: Partial<CodeDialogProps>) => view.rerender(<CodeDialog {...all} {...next} />),
  };
}
const image = () => screen.queryByRole("img", { name: "Mã để quét" });

describe("CodeDialog", () => {
  it("waits without a picture, then shows the code on white in either theme", () => {
    const { again } = open();
    expect(image()).toBeNull();
    again({ picture: "ready", image: PIXEL });
    expect(image()?.getAttribute("src")).toBe(`data:image/png;base64,${PIXEL}`);
    // Phones read dark squares on white: the ground is white itself, not a colour of the theme.
    expect(image()?.parentElement?.className).toMatch(/\bbg-white\b/);
  });

  it("keeps a code that can no longer be scanned out of reach", () => {
    open({ picture: "over", image: PIXEL });
    expect(image()).toBeNull();
  });

  it("tells each step to a screen reader, and not each second", () => {
    const { again } = open();
    const region = screen.getByRole("status");
    expect(region.textContent).toBe("Đang lấy mã");
    again({ picture: "ready", image: PIXEL, line: "Còn 100 giây", ticking: "Còn 92 giây" });
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Còn 100 giây");
    expect(screen.getByText("Còn 92 giây").getAttribute("aria-hidden")).toBe("true");
  });

  it("offers the one next step, and closes from its corner", () => {
    const onClick = vi.fn();
    const { onClose } = open({ picture: "over", action: { label: "Lấy mã mới", onClick } });
    fireEvent.click(screen.getByRole("button", { name: "Lấy mã mới" }));
    expect(onClick).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
