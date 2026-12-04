// @vitest-environment jsdom
// Record ap-quyet-dinh-thiet-ke-0312, AC-3 (E4), ledger row decision:leave-unsaved-asks: closing a form dialog whose input
// differs from when it opened asks «Bỏ thay đổi?»; «Ở lại» keeps what was typed and puts focus back in the field;
// «Bỏ thay đổi» closes both. Nothing typed (or typed and put back) closes at once. Matrix: 3 ways to close × typed or
// untouched = 6 cells, plus a select changed, an edit dialog opened with values, and a dialog the server refused
// (row 9e), which closes at once on each of the 3 ways.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { FormDialog } from "@/components/candidate/form-dialog";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";

afterEach(cleanup);
beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
});

function Harness({
  start = "",
  withSelect = false,
  refused = false,
}: {
  start?: string;
  withSelect?: boolean;
  refused?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState(start);
  const [kind, setKind] = useState("a");
  return (
    <>
      <span data-testid="state">{open ? "open" : "closed"}</span>
      <FormDialog
        title="Thêm nhãn"
        description="Một câu."
        submitLabel="Lưu"
        busyLabel="Đang lưu"
        busy={false}
        open={open}
        onOpenChange={setOpen}
        onSubmit={() => setOpen(false)}
        refused={refused}
      >
        <label htmlFor="ten">Tên</label>
        <input id="ten" value={name} onChange={(e) => setName(e.target.value)} />
        {withSelect ? (
          <button
            type="button"
            role="combobox"
            aria-controls="loai"
            aria-expanded="false"
            onClick={() => setKind("b")}
          >
            {kind}
          </button>
        ) : null}
      </FormDialog>
    </>
  );
}

const isOpen = () => screen.getByTestId("state").textContent === "open";
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const field = () => document.getElementById("ten") as HTMLInputElement;

const WAYS = {
  Esc: () => fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }),
  "nút ×": () => fireEvent.click(screen.getByRole("button", { name: /Đóng/ })),
  "bấm ra ngoài": () => {
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement;
    fireEvent.pointerDown(backdrop);
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
  },
} as const;
type Way = keyof typeof WAYS;

async function closeBy(way: Way) {
  await act(async () => WAYS[way]());
}

describe("«Bỏ thay đổi?» before a typed dialog closes (AC-3)", () => {
  const cells: [Way, "typed" | "untouched"][] = [];
  for (const way of Object.keys(WAYS) as Way[])
    for (const s of ["typed", "untouched"] as const) cells.push([way, s]);

  it("the matrix has six cells", () => {
    expect(cells).toHaveLength(6);
  });

  for (const [way, s] of cells) {
    it(`${way} — ${s}`, async () => {
      render(<Harness />);
      if (s === "typed") fireEvent.change(field(), { target: { value: "[Tên]" } });
      await closeBy(way);
      if (s === "untouched") {
        expect(asks(), `${way}: nothing typed closes at once`).toBeNull();
        expect(isOpen()).toBe(false);
        return;
      }
      expect(asks(), `typed input lost on ${way} without asking`).not.toBeNull();
      expect(isOpen(), "the form dialog stays open while asking").toBe(true);
    });
  }

  it("«Ở lại» keeps the typed words and puts focus back in the field", async () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "[Tên]" } });
    field().focus();
    await closeBy("Esc");
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: label("StayInDialog") })),
    );
    await waitFor(() => expect(asks()).toBeNull());
    expect(isOpen()).toBe(true);
    expect(field().value).toBe("[Tên]");
    await waitFor(() => expect(document.activeElement).toBe(field()));
  });

  it("«Bỏ thay đổi» closes both", async () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "[Tên]" } });
    await closeBy("Esc");
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: label("DiscardChanges") })),
    );
    await waitFor(() => expect(asks()).toBeNull());
    expect(isOpen()).toBe(false);
  });

  it("typed then put back to the opening value closes at once", async () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "[Tên]" } });
    fireEvent.change(field(), { target: { value: "" } });
    await closeBy("Esc");
    expect(asks()).toBeNull();
    expect(isOpen()).toBe(false);
  });

  it("a changed select asks too", async () => {
    render(<Harness withSelect />);
    fireEvent.click(screen.getByRole("combobox"));
    await closeBy("Esc");
    expect(asks(), "changed select did not ask").not.toBeNull();
  });

  it("an edit dialog opened with values and closed unchanged does not ask", async () => {
    render(<Harness start="Toà A" />);
    await closeBy("Esc");
    expect(asks()).toBeNull();
    expect(isOpen()).toBe(false);
  });

  // Row 9e: after the server refused (403) what was typed can no longer be sent, so there is nothing to keep — the
  // dialog closes at once and the screen behind says the person lacks the right (tu-choi-403-cau-rieng).
  for (const way of Object.keys(WAYS) as Way[])
    it(`refused by the server, typed — ${way} closes without asking`, async () => {
      render(<Harness refused />);
      fireEvent.change(field(), { target: { value: "[Tên]" } });
      await closeBy(way);
      expect(asks(), `${way} asked after a refusal`).toBeNull();
      expect(isOpen()).toBe(false);
    });

  it("the words come from the labels", () => {
    expect(FRAME_COPY.discard.title).toBe(`${label("DiscardChanges")}?`);
    expect(FRAME_COPY.discard.discard).toBe(label("DiscardChanges"));
    expect(FRAME_COPY.discard.stay).toBe(label("StayInDialog"));
  });
});
