// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), AC-1: on a phone the record is a box of its own, and the library draws no
// backdrop for a box inside another. A press beside the short confirmation, or beside a form opened from the head of the
// record, then lands on what is under it. Positive control: at a computer each has the one backdrop it always had.
import { cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FormDialog } from "@/components/candidate/form-dialog";
import { RecordPanel } from "@/components/candidate/record-panel";
import { useChange } from "@/components/candidate/use-change";

import * as P from "../support/inventory-page";

beforeEach(P.pageBrowser);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const applied = vi.fn();
function Confirm() {
  const { run, dialog } = useChange();
  return (
    <>
      <button
        onClick={() =>
          void run({ verb: "Gỡ", what: "căn", done: "Đã gỡ", reversible: false, apply: applied })
        }
      >
        Mở
      </button>
      {dialog}
    </>
  );
}
function Form() {
  const [open, setOpen] = useState(false);
  return (
    <FormDialog
      trigger={{ render: <button />, label: "Mở" }}
      title="Hộp"
      description="Một ô."
      submitLabel="Gửi"
      busyLabel="Đang gửi…"
      busy={false}
      open={open}
      onOpenChange={setOpen}
      onSubmit={() => {}}
    >
      <input aria-label="Ô" />
    </FormDialog>
  );
}

const BOXES = {
  "the short confirmation": { box: <Confirm />, slot: "confirm-change" },
  "a form": { box: <Form />, slot: "form-dialog" },
};
/** The backdrops over the record, the library's own or one a nested box draws. */
const backdrops = () =>
  document.querySelectorAll<HTMLElement>("[data-slot$=overlay], [data-slot$=backdrop]");

describe("a box opened from the record has a backdrop", () => {
  for (const [name, { box, slot }] of Object.entries(BOXES))
    for (const place of ["head", "body"] as const)
      for (const at of ["phone", "computer"] as const)
        it(`${name}, from the ${place}, on a ${at}: one, and a press on it puts the box away`, async () => {
          if (at === "phone") P.phone();
          render(
            P.framed(
              <RecordPanel
                ids={["a"]}
                openId="a"
                onNavigate={() => {}}
                render={() =>
                  ({
                    title: "0503",
                    actions: place === "head" ? box : null,
                    body: place === "body" ? box : null,
                  }) as never
                }
              />,
            ),
          );
          const before = backdrops().length;
          await P.press(screen.getByText("Mở"));
          expect(P.slot(slot), "the box did not open").not.toBeNull();
          expect(backdrops().length - before, "the record under the box takes the press").toBe(1);
          await P.press([...backdrops()].at(-1));
          await vi.waitFor(() => expect(P.slot(slot), "the box is still open").toBeNull());
          expect(applied).not.toHaveBeenCalled();
        });
});
