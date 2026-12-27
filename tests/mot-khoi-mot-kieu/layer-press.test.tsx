// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), AC-1, AC-2: a press that closes what stands over the page — a question by its
// backdrop or «Ở lại», a form, a menu, a list — has nothing to say to what it uncovers. The second press of a double click
// lands there, on «Lưu» as often as not (src/components/candidate/second-press.ts). The library's own boxes, closing its way.
import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { cleanup, createEvent, fireEvent, render, screen, act } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FormDialog } from "@/components/candidate/form-dialog";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { useLeaveAsk } from "@/components/candidate/record-panel";
import { SecondPress } from "@/components/candidate/second-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import * as P from "../support/inventory-page";
import { clockAhead } from "../support/second-press";

const saved = vi.fn();
/** A cell of a grid, picked as the press goes down (the grid's own habit). */
const picked = vi.fn();
let pass: ReturnType<typeof clockAhead>;
beforeEach(() => {
  P.pageBrowser();
  pass = clockAhead();
  saved.mockReset();
  picked.mockReset();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Down, up and the click, at one place of the screen. */
async function pressAt(el: Element | null | undefined, x = 100, y = 100) {
  expect(el, "what is pressed").toBeTruthy();
  const at = { clientX: x, clientY: y, button: 0, detail: 1 };
  await act(async () => {
    fireEvent(el!, createEvent.pointerDown(el!, { ...at, pointerType: "mouse" }));
    fireEvent.mouseDown(el!, at);
    fireEvent.pointerUp(el!, { ...at, pointerType: "mouse" });
    fireEvent.mouseUp(el!, at);
    fireEvent.click(el!, at);
    await new Promise((ok) => setTimeout(ok, 0));
  });
}

function Question() {
  const { ask, dialog } = useLeaveAsk("x");
  const leave = {
    dirty: true,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
  };
  return (
    <>
      <button onClick={() => ask(() => {}, leave)}>Mở</button>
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
      onSubmit={saved}
    >
      <input aria-label="Ô" />
    </FormDialog>
  );
}
const Menu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Mở</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>Mục</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
const List = () => (
  <Select>
    <SelectTrigger aria-label="Mở">
      <SelectValue placeholder="Mở" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="a">Mục</SelectItem>
    </SelectContent>
  </Select>
);
/** A box that hangs beside its button and dims nothing, as the editor of a grid's cell does; `option`: one of its choices. */
const Hanging = ({ option = false }: { option?: boolean }) => (
  <Popover.Root>
    <Popover.Trigger>Mở</Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner>
        <Popover.Popup data-slot="hanging">
          <Popover.Close role={option ? "option" : undefined}>Mục</Popover.Close>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
);
/** What is over the page, and «Lưu» of the page under it. */
const page = (over: React.ReactNode) =>
  render(
    <>
      <SecondPress />
      {over}
      <button onClick={saved}>Lưu</button>
      <p onMouseDown={picked}>Ô lưới</p>
      <input aria-label="Tìm" />
    </>,
  );
const cell = () => screen.getByText("Ô lưới");
const typing = (type: string) =>
  new InputEvent(type, { bubbles: true, cancelable: true, inputType: "insertText", data: "a" });
const save = () => screen.getByText("Lưu");
const inBox = (slot: string, says: string) =>
  [...(P.slot(slot)?.querySelectorAll("button") ?? [])].find((b) => b.textContent === says);

/** What the library lays under an open menu, list or box, for a press beside it to land on. Nothing is drawn there. */
const seeThrough = () => document.querySelector("[role=presentation][data-base-ui-inert]");

/** Each way of closing what is over the page, and what is gone once it is. */
const CLOSES: Record<
  string,
  { over: () => React.ReactNode; by: () => Element | null | undefined; box: string }
> = {
  "a question, by its backdrop": {
    over: () => <Question />,
    by: () => P.slot("dialog-overlay"),
    box: "record-leave",
  },
  "a question, by «Ở lại»": {
    over: () => <Question />,
    by: () => P.slot("record-leave-stay"),
    box: "record-leave",
  },
  "a form, by its backdrop": {
    over: () => <Form />,
    by: () => P.slot("dialog-overlay"),
    box: "form-dialog",
  },
  "a form, by «Thôi»": {
    over: () => <Form />,
    by: () => inBox("form-dialog", FRAME_COPY.confirm.cancel),
    box: "form-dialog",
  },
  "a menu, by an item": {
    over: () => <Menu />,
    by: () => screen.getByText("Mục"),
    box: "dropdown-menu-content",
  },
  // The library's own see-through layer: a box that draws no backdrop of its own is closed on it, and is a box all the same.
  "a box with no backdrop drawn, by what is beside it": {
    over: () => (
      <Dialog.Root>
        <Dialog.Trigger>Mở</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Popup data-slot="bare">Hộp</Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    ),
    by: seeThrough,
    box: "bare",
  },
};

describe("the second press on what the first one uncovered", () => {
  for (const [how, { over, by, box }] of Object.entries(CLOSES)) {
    const closed = async () => {
      page(over());
      await P.press(screen.getAllByText("Mở")[0]);
      expect(P.slot(box), "nothing came up over the page").not.toBeNull();
      // A press of its own, well after the one that opened it.
      await pass(2 * OWN_PRESS_MS);
      await pressAt(by());
      const el = P.slot(box);
      expect(!el || el.hasAttribute("data-closed"), "it did not close").toBe(true);
    };
    it(`${how}: saves nothing, a third one neither; a press of its own does`, async () => {
      await closed();
      await pass(150);
      await pressAt(save(), 110, 95);
      expect(saved, "the second press saved").not.toHaveBeenCalled();
      await pass(150);
      await pressAt(save());
      expect(saved, "a third press saved").not.toHaveBeenCalled();
      await pass(OWN_PRESS_MS);
      await pressAt(save());
      expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
    });
    it(`${how}: picks no cell on the way down either; at another place at once it does, and so does a press of its own`, async () => {
      await closed();
      await pass(150);
      await pressAt(cell(), 110, 95);
      expect(picked, "the second press picked the cell under it").not.toHaveBeenCalled();
      await pass(50);
      await pressAt(cell(), 200);
      expect(picked, "a press at another place is lost").toHaveBeenCalledOnce();
      await pass(OWN_PRESS_MS);
      await pressAt(cell());
      expect(picked, "a press of its own is lost").toHaveBeenCalledTimes(2);
    });
    // The keyboard of a phone, an input method and a paste say what they put in, not always which key: either word is enough.
    it.each([
      ["input", (field: Element) => fireEvent.input(field, { target: { value: "a" } })],
      ["beforeinput", (field: Element) => fireEvent(field, typing("beforeinput"))],
    ])(
      `${how}: words typed since (%s) make the next press one of its own, at the same place too`,
      async (_, type) => {
        await closed();
        await pass(100);
        await act(async () => void type(screen.getByLabelText("Tìm")));
        await pass(100);
        await pressAt(save());
        expect(saved, "a press after typing is lost").toHaveBeenCalledOnce();
      },
    );
    it(`${how}: a press at once at another place is one of its own`, async () => {
      await closed();
      await pass(150);
      await pressAt(save(), 200);
      expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
    });
  }

  // What stands beside an open menu or list is seen as it is, not dimmed: the first press at a button there only closed the
  // menu, and the next one is meant for the button.
  for (const [over, box] of [
    [<Menu key="menu" />, "dropdown-menu-content"],
    [<List key="list" />, "select-content"],
  ] as const) {
    const closed = async () => {
      await P.press(screen.getAllByText("Mở")[0]);
      expect(P.slot(box), "nothing came up over the page").not.toBeNull();
      await pass(2 * OWN_PRESS_MS);
      await pressAt(seeThrough());
      const el = P.slot(box);
      expect(!el || el.hasAttribute("data-closed"), "it did not close").toBe(true);
      await pass(150);
    };
    it(`${box}, by a press beside it: the next one at once, at the same place, counts`, async () => {
      page(over);
      await closed();
      await pressAt(save());
      expect(saved, "a press on a button in sight is lost").toHaveBeenCalledOnce();
    });
    it(`${box}, by a press beside it: what sends out of the company still waits`, async () => {
      page(
        <>
          {over}
          <span data-sends-out="">
            <button onClick={saved}>Gửi</button>
          </span>
        </>,
      );
      await closed();
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "the second press sent it out").not.toHaveBeenCalled();
      await pass(OWN_PRESS_MS);
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
    });
  }

  // Who fills a form fast picks in a list and presses the button under it at once; what hangs beside a cell dims nothing, and
  // what is under it was in sight. Both are as on the page itself: the next press counts, wherever it lands.
  for (const [how, over, by, box] of [
    [
      "an option of a list",
      <List key="list" />,
      () => screen.getByRole("option"),
      "select-content",
    ],
    [
      "an option of a cell's list",
      <Hanging key="option" option />,
      () => screen.getByText("Mục"),
      "hanging",
    ],
    [
      "a button of what hangs beside a cell",
      <Hanging key="hanging" />,
      () => screen.getByText("Mục"),
      "hanging",
    ],
  ] as const) {
    const picked = async () => {
      await P.press(screen.getAllByText("Mở")[0]);
      await pass(2 * OWN_PRESS_MS);
      await pressAt(by());
      const el = P.slot(box);
      expect(!el || el.hasAttribute("data-closed"), "it did not close").toBe(true);
      await pass(100);
    };
    it.each([
      ["at the same place", 100],
      ["at another place", 300],
    ])(`${how}: the next press at once counts, %s`, async (_, x) => {
      page(over);
      await picked();
      await pressAt(save(), x);
      expect(saved, "a press after picking is lost").toHaveBeenCalledOnce();
    });
    it(`${how}: what sends out of the company still waits`, async () => {
      page(
        <>
          {over}
          <span data-sends-out="">
            <button onClick={saved}>Gửi</button>
          </span>
        </>,
      );
      await picked();
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "the second press sent it out").not.toHaveBeenCalled();
    });
  }

  // An input method may put its word in while the first press is still down, and any word may come between the two: what sends
  // out of the company waits all the same. Words only say that nothing was uncovered.
  it.each(["before the first press is let go", "between the two presses"])(
    "words that come %s: the second press sends nothing out",
    async (when) => {
      render(
        <>
          <SecondPress />
          <input aria-label="Tìm" />
          <button>Mục</button>
          <span data-sends-out="">
            <button onClick={saved}>Gửi</button>
          </span>
        </>,
      );
      const field = screen.getByLabelText("Tìm");
      const word = () => void fireEvent.input(field, { target: { value: "a" } });
      const first = screen.getByText("Mục");
      const at = { clientX: 100, clientY: 100, button: 0, detail: 1 };
      await act(async () => {
        fireEvent(first, createEvent.pointerDown(first, { ...at, pointerType: "mouse" }));
        if (when.startsWith("before")) word();
        fireEvent.click(first, at);
        if (when.startsWith("between")) word();
      });
      await pass(150);
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "the second press sent it out").not.toHaveBeenCalled();
      await pass(OWN_PRESS_MS);
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
    },
  );

  it("the question of a form, by its backdrop: does not send the form it stood over", async () => {
    page(<Form />);
    await P.press(screen.getByText("Mở"));
    await P.typeIn(screen.getByLabelText("Ô"), "chữ vừa gõ");
    await P.press(inBox("form-dialog", FRAME_COPY.confirm.cancel));
    await pass(2 * OWN_PRESS_MS);
    await pressAt(P.slot("form-leave-backdrop"));
    await pass(150);
    await pressAt(inBox("form-dialog", "Gửi"));
    expect(saved, "the second press sent the form").not.toHaveBeenCalled();
    await pass(OWN_PRESS_MS);
    await pressAt(inBox("form-dialog", "Gửi"));
    expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
  });

  it("a box still fading out has closed: what shows through it is not saved", async () => {
    // An exit that never ends, as the library asks for it: the box stays in the page, marked closed.
    vi.stubGlobal("BASE_UI_ANIMATIONS_DISABLED", false);
    const plain = Element.prototype.getAnimations;
    Element.prototype.getAnimations = () => [{ finished: new Promise(() => {}) } as never];
    try {
      page(<Question />);
      await P.press(screen.getByText("Mở"));
      await pass(2 * OWN_PRESS_MS);
      await pressAt(P.slot("record-leave-stay"));
      expect(P.slot("record-leave")?.hasAttribute("data-closed"), "it is not on its way out").toBe(
        true,
      );
      await pass(150);
      await pressAt(save());
      expect(saved, "the second press saved").not.toHaveBeenCalled();
    } finally {
      Element.prototype.getAnimations = plain;
    }
  });

  // The picked item fades out for some 100 ms: still in the page, it takes no press, and the next one goes through it. Drawn by
  // hand, outside the library's menu, so that only what the first press landed on can tell (the rule of what sends out, ZL-4).
  it.each(["menuitemradio", "menuitemcheckbox", "option"])(
    "a %s still in the page was pressed: the next press at once sends nothing out",
    async (role) => {
      render(
        <>
          <SecondPress />
          <div role={role} aria-checked="false" aria-selected="false">
            Mục
          </div>
          <span data-sends-out="">
            <button onClick={saved}>Gửi</button>
          </span>
        </>,
      );
      await pressAt(screen.getByText("Mục"));
      await pass(150);
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "the second press sent it out").not.toHaveBeenCalled();
      await pass(OWN_PRESS_MS);
      await pressAt(screen.getByText("Gửi"));
      expect(saved, "a press of its own is lost").toHaveBeenCalledOnce();
    },
  );

  it("two quick presses at one place in a box that stays open both count", async () => {
    const did = vi.fn();
    render(
      <>
        <SecondPress />
        <FormDialog
          title="Hộp"
          description="Hai nút."
          submitLabel="Gửi"
          busyLabel="Đang gửi…"
          busy={false}
          open
          onOpenChange={() => {}}
          onSubmit={() => {}}
        >
          <button type="button" onClick={() => did("a")}>
            a
          </button>
          <button type="button" onClick={() => did("b")}>
            b
          </button>
        </FormDialog>
      </>,
    );
    await pressAt(screen.getByText("a"));
    await pass(100);
    await pressAt(screen.getByText("b"));
    expect(did.mock.calls, "a press in an open box is lost").toEqual([["a"], ["b"]]);
  });

  it("nothing over the page: two items put away at once at one place both go", async () => {
    function Items() {
      const [items, setItems] = useState(["a", "b", "c"]);
      return (
        <button key={items[0]} data-testid="first" onClick={() => setItems(items.slice(1))}>
          {items[0]}
        </button>
      );
    }
    page(<Items />);
    await pressAt(screen.getByTestId("first"));
    await pass(100);
    await pressAt(screen.getByTestId("first"));
    expect(screen.getByTestId("first").textContent, "a press on the page is lost").toBe("c");
  });
});
