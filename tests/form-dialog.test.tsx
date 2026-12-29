// @vitest-environment jsdom
// The shared form dialog (row 9): Enter submits, busy blocks a second send, a failed send offers «Thử lại», Esc
// closes. Each check is paired with the broken case it must catch.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FormDialog } from "../src/components/candidate/form-dialog";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { Button } from "../src/components/ui/button";

afterEach(cleanup);

function Harness({
  busy = false,
  formError,
  onSubmit,
  startOpen = true,
  badge,
  focusCancel,
  ...more
}: {
  badge?: ReactNode;
  focusCancel?: boolean;
  busy?: boolean;
  formError?: string;
  onSubmit: () => void;
  startOpen?: boolean;
  closeLabel?: string;
  hideSubmit?: boolean | "room";
  missing?: () => { message: string }[];
}) {
  const [open, setOpen] = useState(startOpen);
  return (
    <FormDialog
      trigger={{ render: <Button />, label: "Mở" }}
      title="Tiêu đề"
      description="Một câu."
      submitLabel="Gửi"
      busyLabel="Đang gửi"
      busy={busy}
      open={open}
      onOpenChange={setOpen}
      onSubmit={onSubmit}
      formError={formError}
      badge={badge}
      focusCancel={focusCancel}
      {...more}
    >
      <input aria-label="ô" />
    </FormDialog>
  );
}

describe("FormDialog", () => {
  it("Enter in a field submits once", async () => {
    const submit = vi.fn();
    render(<Harness onSubmit={submit} />);
    const field = await screen.findByLabelText("ô");
    await act(async () => {
      fireEvent.submit(field.closest("form")!);
    });
    expect(submit).toHaveBeenCalledOnce();
  });

  it("keeps the room of an error sentence once it goes, so no button comes under the finger", async () => {
    // jsdom lays nothing out: a sentence of two lines at 40px, one of one line at 20px.
    const tall = vi
      .spyOn(HTMLElement.prototype, "offsetHeight", "get")
      .mockImplementation(function (this: HTMLElement) {
        return this.textContent === "Hai dòng"
          ? 40
          : this.dataset["slot"] === "form-error"
            ? 20
            : 0;
      });
    const submit = () => undefined;
    const box = () => document.querySelector<HTMLElement>('[data-slot="form-dialog"]')!;
    const room = () => {
      const el = box().querySelector<HTMLElement>(
        '[data-slot="form-error"], [data-slot="form-error-room"]',
      );
      if (el) expect(el.className).toContain("min-h-(--error-room)");
      return Number.parseFloat(el?.style.getPropertyValue("--error-room") || "0");
    };
    const { rerender } = render(<Harness onSubmit={submit} />);
    await screen.findByLabelText("ô");
    expect(room(), "a dialog that failed nothing has no gap").toBe(0);
    rerender(<Harness onSubmit={submit} formError="Hai dòng" />);
    rerender(<Harness onSubmit={submit} busy />);
    expect(box().textContent, "an old error under a send on its way").not.toContain("Hai dòng");
    expect(room(), "the dialog shrinks and «Thôi» moves to where «Thử lại» was").toBe(40);
    rerender(<Harness onSubmit={submit} formError="Một" />);
    expect(room(), "a shorter sentence moves the buttons too").toBe(40);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    rerender(<Harness onSubmit={submit} />);
    fireEvent.click(screen.getByRole("button", { name: "Mở" }));
    await screen.findByLabelText("ô");
    expect(room(), "the gap of an earlier opening").toBe(0);
    tall.mockRestore();
  });

  it("does not submit while busy, and says so on the button", async () => {
    const submit = vi.fn();
    render(<Harness busy onSubmit={submit} />);
    const button = await screen.findByRole("button", { name: "Đang gửi" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await act(async () => {
      fireEvent.submit(button.closest("form")!);
    });
    expect(submit).not.toHaveBeenCalled();
  });

  it("after a failed send shows the sentence and offers retry", async () => {
    render(<Harness formError="Chưa lưu được." onSubmit={() => {}} />);
    expect((await screen.findByRole("alert")).textContent).toBe("Chưa lưu được.");
    expect(screen.getByRole("button", { name: FRAME_COPY.retry })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
  });

  it("opens from its trigger and closes on «Thôi»", async () => {
    render(<Harness startOpen={false} onSubmit={() => {}} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Mở" }));
    });
    expect(await screen.findByRole("dialog")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("without closeLabel and hideSubmit a dialog is as it was: «Thôi» beside the main button, which sends", async () => {
    const submit = vi.fn();
    render(<Harness onSubmit={submit} />);
    const send = await screen.findByRole("button", { name: "Gửi" });
    expect(send.getAttribute("type")).toBe("submit");
    expect(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel })).toBeTruthy();
    await act(async () => {
      fireEvent.submit(send.closest("form")!);
    });
    expect(submit).toHaveBeenCalledOnce();
  });

  it("closeLabel: the second button says it, closes, and sends nothing", async () => {
    const submit = vi.fn();
    render(<Harness closeLabel="Để sau" onSubmit={submit} />);
    const later = await screen.findByRole("button", { name: "Để sau" });
    expect(screen.queryByRole("button", { name: FRAME_COPY.confirm.cancel })).toBeNull();
    expect(screen.getByRole("button", { name: "Gửi" })).toBeTruthy();
    await act(async () => {
      fireEvent.click(later);
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(submit).not.toHaveBeenCalled();
  });

  it("a dialog that does not ask for the room keeps the buttons of before: two of them, or «Thôi» alone", async () => {
    const buttons = () => {
      const foot = document.querySelector('[data-slot="dialog-footer"]')!;
      expect(foot.querySelector("[aria-hidden], .invisible"), "a room nobody asked for").toBeNull();
      return [...foot.children].map((el) => `${el.tagName} ${el.textContent}`);
    };
    const cancel = `BUTTON ${FRAME_COPY.confirm.cancel}`;
    const { rerender } = render(<Harness onSubmit={vi.fn()} />);
    await screen.findByLabelText("ô");
    expect(buttons(), "another dialog lost the place of its buttons").toEqual([
      cancel,
      "BUTTON Gửi",
    ]);
    rerender(<Harness hideSubmit={false} onSubmit={vi.fn()} />);
    expect(buttons()).toEqual([cancel, "BUTTON Gửi"]);
    rerender(<Harness hideSubmit onSubmit={vi.fn()} />);
    expect(buttons()).toEqual([cancel]);
  });

  it("hideSubmit «room»: no main button either, but what stands in the foot does not change when it comes", async () => {
    const submit = vi.fn();
    const foot = () =>
      [...document.querySelectorAll('[data-slot="dialog-footer"] button')].map(
        (b) => `${b.textContent} ${b.closest(".invisible") ? "unseen" : "seen"}`,
      );
    const { rerender } = render(<Harness hideSubmit="room" onSubmit={submit} />);
    const field = await screen.findByLabelText("ô");
    expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
    expect(field.closest("form")!.querySelector("[type=submit]")).toBeNull();
    expect(foot()).toEqual([`${FRAME_COPY.confirm.cancel} seen`, "Gửi unseen"]);
    await act(async () => {
      fireEvent.submit(field.closest("form")!);
    });
    expect(submit).not.toHaveBeenCalled();
    rerender(<Harness onSubmit={submit} />);
    expect(foot()).toEqual([`${FRAME_COPY.confirm.cancel} seen`, "Gửi seen"]);
  });

  it("hideSubmit: no main button, and Enter in a field neither sends nor says what is missing", async () => {
    const submit = vi.fn();
    const missing = vi.fn(() => [{ message: "Còn thiếu." }]);
    const { rerender } = render(<Harness hideSubmit missing={missing} onSubmit={submit} />);
    const field = await screen.findByLabelText("ô");
    expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
    expect(field.closest("form")!.querySelector("[type=submit]")).toBeNull();
    // A browser submits a form of one field on Enter even when it has no submit button.
    await act(async () => {
      fireEvent.submit(field.closest("form")!);
    });
    expect(missing).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<Harness hideSubmit onSubmit={submit} />);
    await act(async () => {
      fireEvent.submit(field.closest("form")!);
    });
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel })).toBeTruthy();
  });

  // Row 18b: a dialog that cannot be undone opens on «Thôi»; every other dialog still opens on its first field.
  it("opens with focus on the first field by default", async () => {
    render(<Harness onSubmit={() => {}} />);
    const field = await screen.findByLabelText("ô");
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
  });

  it("focusCancel: opens with focus on «Thôi», and Enter there sends nothing", async () => {
    const submit = vi.fn();
    render(<Harness focusCancel onSubmit={submit} />);
    const cancel = await screen.findByRole("button", { name: FRAME_COPY.confirm.cancel });
    await vi.waitFor(() => expect(document.activeElement).toBe(cancel));
    // Enter as a browser does it: the key, then the focused button's click unless the key was taken (S4-r6 t13).
    await act(async () => {
      if (fireEvent.keyDown(document.activeElement!, { key: "Enter" }))
        fireEvent.click(document.activeElement!);
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(submit).not.toHaveBeenCalled();
  });

  // Row 9c, AC-5: the badge beside the title (ReUI dialog-2) is off by default, so the other dialogs keep their shape.
  /** The header's children as tag names: the title must be a direct child when no badge is passed. */
  function headerShape(): string[] {
    const title = screen.getByText("Tiêu đề");
    const header = title.closest('[data-slot="dialog-header"]') ?? title.parentElement!;
    return [...header.children].map((c) => c.getAttribute("data-slot") ?? c.tagName.toLowerCase());
  }

  /** Throws the pinned message when the header was changed without a badge. */
  function assertPlainHeader(shape: string[]): void {
    if (shape[0] !== "dialog-title")
      throw new Error(`header changed without badge: ${shape.join(",")}`);
  }

  it("khong nhan: without a badge the title is a direct child of the header", async () => {
    render(<Harness onSubmit={() => undefined} />);
    await screen.findByText("Tiêu đề");
    expect(headerShape()).toEqual(["dialog-title", "dialog-description"]);
    expect(() => assertPlainHeader(headerShape())).not.toThrow();
  });

  it("co nhan: with a badge the badge and the title sit side by side in one element", async () => {
    render(<Harness onSubmit={() => undefined} badge={<span data-slot="nhan">[Sàn mẫu]</span>} />);
    const title = await screen.findByText("Tiêu đề");
    const badge = screen.getByText("[Sàn mẫu]");
    expect(badge.parentElement).toBe(title.parentElement);
    expect(title.parentElement!.getAttribute("data-slot")).not.toBe("dialog-header");
  });

  it("pha thu: a header that always wraps the title is caught", () => {
    expect(() => assertPlainHeader(["div", "dialog-description"])).toThrow(
      "header changed without badge: div,dialog-description",
    );
  });
});
