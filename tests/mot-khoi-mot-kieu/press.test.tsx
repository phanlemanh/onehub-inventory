// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B): the second press of a double click never answers a question that the first
// one brought up. The buttons are those that lose what was typed, or do at once what cannot be taken back; «Ở lại» and
// «Thôi» lose nothing and take a press at once. The conflict of a contact and of an owner is in contacts.test.tsx and
// owner.test.tsx.
import { act, cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useLeaveAsk } from "@/components/candidate/data-region";
import { FormDialog } from "@/components/candidate/form-dialog";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import type { ContactRow } from "@/modules/contacts/contacts";
import type { ContactsDoor } from "@/modules/contacts/ui/contacts-door";
import { EraseDialog } from "@/modules/contacts/ui/erase-dialog";

import { MEMBERS_COPY } from "../../src/app/(app)/settings/members/copy";
import { RemoveDialog } from "../../src/app/(app)/settings/members/member-dialogs";
import * as P from "../support/inventory-page";
import { clockAhead, secondPress } from "../support/second-press";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(""),
}));

/** What the pressed button did, once for each time it did it. */
const did = vi.fn();
let pass: ReturnType<typeof clockAhead>;
beforeEach(() => {
  P.pageBrowser();
  did.mockReset();
  pass = clockAhead();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const named = (slot: string, name: string) => () => {
  const box = P.slot(slot);
  return box && within(box).queryByRole("button", { name });
};
const start = () => P.press(screen.getByRole("button", { name: "Mở" }));

function Leaving() {
  const [text, setText] = useState("");
  const { ask, dialog } = useLeaveAsk(null);
  const leave = {
    dirty: text !== "",
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
  };
  return (
    <>
      <input aria-label="Ô" value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={() => ask(did, leave)}>Mở</button>
      {dialog}
    </>
  );
}

function Form() {
  const [open, setOpen] = useState(true);
  return (
    <FormDialog
      title="Hộp"
      description="Một ô."
      submitLabel="Lưu"
      busyLabel="Đang lưu…"
      busy={false}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) did();
      }}
      onSubmit={() => {}}
    >
      <input aria-label="Ô" />
    </FormDialog>
  );
}

const TODAY = "2026-12-14";
const person = (n: number) =>
  ({
    id: `c-${n}`,
    fullName: `[Tên] Chủ 0${n}`,
    phoneTail: "011",
    phoneCount: 1,
    version: 3,
    ownerOf: [],
  }) as unknown as ContactRow;
const ERASE = { erase: label("EraseContactPersonalData"), requestedOn: label("EraseRequestedOn") };
const eraseDoor = {
  erase: async (id: string) => (did(id), { kind: "erased", version: 4 }),
} as unknown as ContactsDoor;
const erasing = (n: number, door = eraseDoor) => (
  <EraseDialog
    key={n}
    words={ERASE}
    row={person(n)}
    door={door}
    today={TODAY}
    onClose={() => {}}
    onErased={() => {}}
  />
);

const REMOVE = {
  remove: label("RemoveMember"),
  confirmRemove: label("ConfirmRemoveMember"),
  stillHolds: MEMBERS_COPY.removeStillHolds(label("TeamLead")),
  adminLog: label("AdminLog"),
  unit: label("Unit"),
};

const typed = async (open: () => Promise<unknown>) => {
  await P.typeIn(screen.getByLabelText("Ô"), "chữ vừa gõ");
  await open();
};

/** Each guarded button: how its box comes up, the button, and the one beside it that takes a press at once. */
const BUTTONS: Record<
  string,
  { up: () => Promise<unknown>; button: () => HTMLElement | null; beside: () => HTMLElement | null }
> = {
  "«Bỏ thay đổi» of a record": {
    up: async () => {
      render(<Leaving />);
      await typed(start);
    },
    button: () => P.slot("record-leave-drop"),
    beside: () => P.slot("record-leave-stay"),
  },
  "«Bỏ thay đổi» of a form": {
    up: async () => {
      render(<Form />);
      await typed(() => P.press(named("form-dialog", FRAME_COPY.confirm.cancel)()));
    },
    button: named("discard-changes", FRAME_COPY.discard.discard),
    beside: named("discard-changes", FRAME_COPY.discard.stay),
  },
  "erasing a person's data": {
    up: async () => void render(erasing(1)),
    button: named("contact-erase", ERASE.erase),
    beside: named("contact-erase", FRAME_COPY.confirm.cancel),
  },
  "taking a member out": {
    up: async () => {
      vi.stubGlobal("fetch", async () => (did(), Response.json({}, { status: 500 })));
      render(
        <RemoveDialog
          member={{ userId: "u-1", name: "[Tên] A" } as never}
          labels={{ company: "[Công ty A]", title: label("Member") } as never}
          remove={REMOVE}
          open
          onOpenChange={() => {}}
          onRemoved={() => {}}
        />,
      );
    },
    button: named("remove-dialog", REMOVE.confirmRemove),
    beside: named("remove-dialog", FRAME_COPY.confirm.cancel),
  },
};

describe("press · the second press of a double click", () => {
  // Every other test takes the pause from the product, so a longer one would pass them all: this is the length the card promises.
  it("the pause is 0.6 seconds", () => expect(OWN_PRESS_MS).toBe(600));

  for (const [name, b] of Object.entries(BUTTONS)) {
    it(`${name}: not taken, however often within the pause; taken once after it`, async () => {
      const unanswered = () =>
        expect(did, "a double click answered for the person").not.toHaveBeenCalled();
      await b.up();
      await secondPress(b.button());
      unanswered();
      await pass(OWN_PRESS_MS / 2);
      await secondPress(b.button());
      unanswered();
      expect(b.button(), "the box went away").not.toBeNull();
      await pass(OWN_PRESS_MS);
      await secondPress(b.button());
      expect(did).toHaveBeenCalledTimes(1);
    });
    it(`${name}: Enter still held, or pressed again at once, is not taken`, async () => {
      await b.up();
      const enter = (repeat: boolean) => fireEvent.keyDown(b.button()!, { key: "Enter", repeat });
      expect(enter(false), "Enter pressed again at once").toBe(false);
      await pass(OWN_PRESS_MS);
      expect(enter(true), "Enter still held").toBe(false);
      expect(enter(false), "Enter after the pause").toBe(true);
    });
    it(`${name}: the button beside it loses nothing and takes a press at once`, async () => {
      await b.up();
      const wasDid = did.mock.calls.length;
      await secondPress(b.beside());
      await P.frame();
      if (/Bỏ thay đổi/.test(name)) {
        expect(b.button(), "«Ở lại» waited").toBeNull();
        expect((screen.getByLabelText("Ô") as HTMLInputElement).value).toBe("chữ vừa gõ");
      }
      expect(did).toHaveBeenCalledTimes(wasDid);
    });
  }

  it("the question of a form covers it: a press beside the question lands on its backdrop and stays", async () => {
    render(<Form />);
    await typed(() => P.press(named("form-dialog", FRAME_COPY.confirm.cancel)()));
    const backdrop = P.slot("form-leave-backdrop");
    expect(backdrop, "the form under the question takes the press").not.toBeNull();
    await P.press(backdrop);
    // The library takes it away a frame or two after it closed.
    await waitFor(() =>
      expect(P.slot("discard-changes"), "a press beside the question is «Ở lại»").toBeNull(),
    );
    expect((screen.getByLabelText("Ô") as HTMLInputElement).value).toBe("chữ vừa gõ");
    expect(did, "the form closed").not.toHaveBeenCalled();
  });

  it("erasing goes on to the next person with the same number: the pause begins again with their name", async () => {
    const view = render(erasing(1));
    await pass(OWN_PRESS_MS);
    await secondPress(BUTTONS["erasing a person's data"]!.button());
    expect(did.mock.calls).toEqual([["c-1"]]);
    await act(async () => view.rerender(erasing(2)));
    expect(P.slot("contact-erase")!.textContent).toContain("[Tên] Chủ 02");
    await secondPress(BUTTONS["erasing a person's data"]!.button());
    expect(did.mock.calls, "the next person was erased unread").toEqual([["c-1"]]);
    await pass(OWN_PRESS_MS);
    await secondPress(BUTTONS["erasing a person's data"]!.button());
    expect(did.mock.calls).toEqual([["c-1"], ["c-2"]]);
  });

  it("the person was edited meanwhile: their new name is on screen for a while before a press erases them", async () => {
    const sent: number[] = [];
    const door = {
      erase: async (_: string, version: number) => {
        sent.push(version);
        const row = { ...person(1), fullName: "[Tên] Chủ mới", version: 9 };
        return {
          kind: "refused",
          why: "conflict",
          by: "[Tên] Đồng nghiệp",
          gone: null,
          latest: 9,
          row,
        };
      },
    } as unknown as ContactsDoor;
    render(erasing(1, door));
    await pass(OWN_PRESS_MS);
    await secondPress(BUTTONS["erasing a person's data"]!.button());
    expect(P.slot("contact-erase")!.textContent).toContain("[Tên] Chủ mới");
    const again = named("contact-erase", FRAME_COPY.retry);
    await secondPress(again());
    expect(sent, "a name nobody has read yet was erased").toEqual([3]);
    await pass(OWN_PRESS_MS);
    await secondPress(again());
    expect(sent).toEqual([3, 9]);
  });

  it("the form of any other box takes a press at once", async () => {
    const onSubmit = vi.fn();
    render(
      <FormDialog
        title="Hộp"
        description="Một ô."
        submitLabel="Lưu"
        busyLabel="Đang lưu…"
        busy={false}
        open
        onOpenChange={() => {}}
        onSubmit={onSubmit}
      >
        <input aria-label="Ô" />
      </FormDialog>,
    );
    await secondPress(named("form-dialog", "Lưu")());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
