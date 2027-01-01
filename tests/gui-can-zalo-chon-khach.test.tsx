// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-4 and AC-5): choosing the buyer units are sent to. The door is asked once typing rests, an answer
// that comes late is nobody's, and nobody is chosen but by a press. The sentences are those of the approved state table.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import type { ContactInput, ContactRow } from "@/modules/contacts";
import { CONTACTS_COPY, type ContactsDoor } from "@/modules/contacts/ui";
import type { Buyer, BuyersAsked, BuyersView } from "@/modules/messaging/buyers";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { BuyerPicker } from "@/modules/messaging/ui/send/buyer-picker";
import { SEND_UNITS_COPY } from "@/modules/messaging/ui/send/send-copy";

const told = vi.hoisted(() => vi.fn());
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const M: Buyer = { contactId: "m", name: "[Tên] M", tails: ["021"] };
const N: Buyer = { contactId: "n", name: "[Tên] N", tails: ["022", "023"] };
type Written = Awaited<ReturnType<ContactsDoor["add"]>>;
type Answer = BuyersView | null | Promise<BuyersView | null>;

let asked: BuyersAsked[] = [];
let door: (of: BuyersAsked) => Answer;
let add: (input: ContactInput) => Written | Promise<Written>;
let chosen: { contactId: string; name: string } | null;

beforeEach(() => {
  vi.useFakeTimers();
  told.mockReset();
  asked = [];
  chosen = null;
  door = () => ({ buyers: [M, N] });
  add = (input) => ({
    kind: "saved",
    row: { id: "new", fullName: input.fullName } as ContactRow,
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function Form({ everybody = false }: { everybody?: boolean }) {
  const [value, setValue] = useState<typeof chosen>(null);
  return (
    <BuyerPicker
      chosen={value}
      everybody={everybody}
      find={async (of) => {
        asked.push(of);
        return door(of);
      }}
      contacts={{ add: async (input) => add(input) }}
      onChoose={(buyer) => {
        chosen = buyer;
        setValue(buyer);
      }}
    />
  );
}
const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
/** `owner`: the person and the company the page is drawn for. */
const page = (everybody = false, owner = "g A") => (
  <InboxDrafts owner={owner}>
    <Form everybody={everybody} />
  </InboxDrafts>
);
const draw = async (everybody = false) => {
  const drawn = render(page(everybody));
  await wait();
  return drawn;
};
const input = () => document.querySelector<HTMLInputElement>("[data-slot=buyer-picker] input")!;
const open = async () => {
  fireEvent.mouseDown(input());
  fireEvent.click(input());
  await wait();
};
async function type(text: string, ms = 400) {
  fireEvent.focus(input());
  // inputType: a person's key press. Without it the list takes the text for a browser's autofill and stays closed.
  fireEvent.input(input(), { target: { value: text }, inputType: "insertText" });
  await wait(ms);
}
const rows = () => screen.queryAllByRole("option").map((o) => o.textContent);
const said = () => document.body.textContent;
const button = (name: string) => screen.queryByRole("button", { name });
const press = (what: HTMLElement) => act(async () => void fireEvent.click(what));
const wordsAsked = () => asked.flatMap((of) => ("words" in of ? [of.words] : []));

describe("choosing", () => {
  it("lists the buyers with the last digits of their numbers, and a press chooses one", async () => {
    await draw();
    await open();
    expect(rows()).toEqual(["[Tên] M · số đuôi 021", "[Tên] N · số đuôi 022, 023"]);
    expect(chosen).toBeNull();
    await press(screen.getAllByRole("option")[1]!);
    expect(chosen).toEqual({ contactId: "n", name: "[Tên] N" });
    expect(input().value).toBe("[Tên] N");
  });

  it("asks once typing rests, and typing again chooses nobody", async () => {
    await draw();
    await open();
    await press(screen.getAllByRole("option")[0]!);
    asked = [];
    await type("0", 100);
    await type("02", 100);
    await type("022");
    expect(wordsAsked()).toEqual(["022"]);
    expect(chosen).toBeNull();
  });

  it("an older answer that comes late is dropped", async () => {
    await draw();
    let late!: (view: BuyersView) => void;
    door = () => new Promise<BuyersView>((done) => (late = done));
    await type("m");
    door = () => ({ buyers: [N] });
    await type("mn");
    late({ buyers: [M] });
    await wait();
    expect(rows(), "an older answer took the list").toEqual(["[Tên] N · số đuôi 022, 023"]);
  });

  it("says that there are more than are listed", async () => {
    door = () => ({ buyers: [M], more: true });
    await draw();
    await open();
    expect(said()).toContain("Còn khách khác. Gõ thêm để thấy.");
  });

  it("a list that could not be read is asked for again", async () => {
    door = () => null;
    await draw();
    await open();
    expect(rows()).toEqual(["Thử lại"]);
    door = () => ({ buyers: [M] });
    await press(screen.getAllByRole("option")[0]!);
    await wait();
    expect(rows()).toEqual(["[Tên] M · số đuôi 021"]);
    expect(chosen).toBeNull();
  });
});

describe("nobody to choose", () => {
  const NONE = "Bạn chưa phụ trách khách nào.";
  const NO_MATCH = "Không có khách nào khớp. Ở đây chỉ có khách mua, khách thuê bạn phụ trách.";

  it("no buyer at all is said at once, with the way to save one", async () => {
    door = () => ({ buyers: [] });
    await draw();
    expect(said()).toContain(NONE);
    expect(button("Lưu khách mới")).not.toBeNull();
  });

  it("nobody matches what was typed", async () => {
    await draw();
    door = () => ({ buyers: [] });
    await type("zz");
    expect(said()).toContain(NO_MATCH);
    expect(said()).not.toContain(NONE);
    expect(rows()).toEqual([]);
  });

  it("whoever reaches everybody's buyers is not told that they are theirs", async () => {
    door = () => ({ buyers: [] });
    await draw(true);
    expect(said()).toContain(SEND_UNITS_COPY.none(true));
    expect(said()).not.toContain("phụ trách");
    await type("zz");
    expect(said()).toContain("Không có khách nào khớp. Ở đây chỉ có khách mua, khách thuê.");
    expect(said()).not.toContain("phụ trách");
  });
});

describe("saving a new buyer", () => {
  const fill = async () => {
    await press(button("Lưu khách mới")!);
    fireEvent.change(screen.getByLabelText(LABELS.ContactFullName.pref), {
      target: { value: "[Tên] P" },
    });
    fireEvent.change(screen.getByLabelText(LABELS.ContactPhones.pref), {
      target: { value: "0900 000 021" },
    });
    fireEvent.click(screen.getByRole("radio", { name: LABELS.Buyer.pref }));
    asked = [];
    await press(button("Lưu")!);
  };
  const taken = (id: string, fullName: string): Written => ({
    kind: "refused",
    why: "number-taken",
    taken: { id, fullName, index: 0 },
  });

  it("a saved buyer is the one chosen, and the block is closed", async () => {
    await draw();
    await fill();
    expect(chosen).toEqual({ contactId: "new", name: "[Tên] P" });
    expect(button("Lưu")).toBeNull();
    expect(input().value).toBe("[Tên] P");
  });

  // The answer to a first save may be lost: the second press then meets the contact that save made.
  it("a number of one of mine offers them, though they were not in any list yet", async () => {
    add = () => taken("p", "[Tên] P");
    await draw();
    door = (of) => ({
      buyers: "contactId" in of ? [{ contactId: "p", name: "[Tên] P", tails: ["021"] }] : [],
    });
    await fill();
    expect(asked).toEqual([{ contactId: "p" }]);
    expect(said()).toContain(CONTACTS_COPY.numberTaken("[Tên] P"));
    await press(button("Chọn [Tên] P")!);
    expect(chosen).toEqual({ contactId: "p", name: "[Tên] P" });
    expect(button("Lưu")).toBeNull();
  });

  it("a save whose answer was lost, pressed again: that buyer is chosen, and one contact was made", async () => {
    const book: Buyer[] = [];
    // The book saves on the first press, though nothing of it is heard; by then the number is taken.
    add = ({ fullName }) => {
      if (book[0]) return taken(book[0].contactId, book[0].name);
      book.push({ contactId: "p", name: fullName, tails: ["021"] });
      return { kind: "refused", why: "offline" };
    };
    await draw();
    door = (of) => ({
      buyers: "contactId" in of ? book.filter((b) => b.contactId === of.contactId) : [],
    });
    await fill();
    expect(chosen).toBeNull();
    await press(button("Lưu")!);
    await press(button("Chọn [Tên] P")!);
    expect(book).toHaveLength(1);
    expect(chosen).toEqual({ contactId: "p", name: "[Tên] P" });
  });

  it.each([
    ["somebody else's", { buyers: [] }],
    ["whoever could not be read", null],
  ] as [string, BuyersView | null][])(
    "a number of %s says the same and offers nobody",
    async (_, view) => {
      add = () => taken("q", "[Tên] Q");
      await draw();
      door = () => view;
      await fill();
      expect(said()).toContain(CONTACTS_COPY.numberTaken("[Tên] Q"));
      expect(button("Chọn [Tên] Q")).toBeNull();
      expect(chosen).toBeNull();
    },
  );

  it.each([
    ["still theirs", "g A", [[{ message: CONTACTS_COPY.added("[Tên] K") }]]],
    ["another company's", "g B", []],
    ["another person's", "h A", []],
  ])(
    "closed while it was being saved, and the page is %s by then: the buyer is named to nobody else",
    async (_, owner, said) => {
      let answer!: (of: Written) => void;
      add = () => new Promise<Written>((done) => (answer = done));
      const { rerender } = await draw();
      await fill();
      await press(button(FRAME_COPY.confirm.cancel)!);
      rerender(page(false, owner));
      await act(async () =>
        answer({ kind: "saved", row: { id: "k", fullName: "[Tên] K" } as ContactRow }),
      );
      expect(told.mock.calls, "somebody of the company before is named").toEqual(said);
      expect(chosen).toBeNull();
    },
  );

  it("leaving the block chooses nobody and calls nothing", async () => {
    const saved = vi.fn(add);
    add = saved;
    await draw();
    await press(button("Lưu khách mới")!);
    await press(button("Thôi")!);
    expect(button("Lưu khách mới")).not.toBeNull();
    expect(saved).not.toHaveBeenCalled();
    expect(chosen).toBeNull();
  });
});
