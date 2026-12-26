// @vitest-environment jsdom
// Row ZL-2: the box a person writes in. One press is one message; what is written is never lost; a note never goes out.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import { CARD_WORDS as W, goneSentence, reasonOf } from "./card-copy";
import { INBOX_COPY } from "./copy";
import { InboxDrafts, useDrafts } from "./drafts";
import type { Done } from "./use-inbox";
import { WriteBox, type Cards } from "./write-box";

const told = vi.hoisted(() => vi.fn());
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const NOTE = LABELS.InternalNote.pref;
const onSend = vi.fn<(text: string) => Promise<Done>>();
const onNote = vi.fn<(text: string) => Promise<Done>>();
let touch = false;
beforeEach(() => {
  touch = false;
  told.mockReset();
  onSend.mockReset().mockResolvedValue({ ok: true });
  onNote.mockReset().mockResolvedValue({ ok: true });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: touch && query.includes("coarse") }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = (blocked = false, id = "x") =>
  render(
    <InboxDrafts owner="a">
      <WriteBox
        key={id}
        conversationId={id}
        name="[Tên]"
        blocked={blocked}
        onSend={onSend}
        onNote={onNote}
      />
    </InboxDrafts>,
  );
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const write = (value: string) => fireEvent.change(box(), { target: { value } });
const settle = () => act(async () => {});
const enter = async (more: object = {}) => {
  const event = createEvent.keyDown(box(), { key: "Enter", ...more });
  fireEvent(box(), event);
  await settle();
  return event.defaultPrevented;
};
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await settle();
};
const toNote = () => fireEvent.click(screen.getByRole("tab", { name: NOTE }));

describe("Enter", () => {
  it("sends once, also while it is held down, and empties the box", async () => {
    show();
    write("Dạ còn ạ");
    await enter();
    await enter({ repeat: true });
    await enter({ repeat: true });
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
    expect(box().value).toBe("");
    expect(screen.queryByText(INBOX_COPY.blank)).toBeNull();
  });
  it("with Shift adds a line", async () => {
    show();
    write("a");
    expect(await enter({ shiftKey: true })).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
  });
  it.each([
    ["while a word is composed", { isComposing: true }],
    ["as Safari reports it", { keyCode: 229, isComposing: false }],
  ])("ends the word and sends nothing %s", async (_, how) => {
    show();
    write("vân");
    expect(await enter(how)).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
    expect(box().value).toBe("vân");
  });
  it("on a phone adds a line", async () => {
    touch = true;
    show();
    write("a");
    expect(await enter()).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
  });
  it("in the note pane saves a note", async () => {
    show();
    toNote();
    write("gọi lại");
    await enter();
    expect(onNote).toHaveBeenCalledExactlyOnceWith("gọi lại");
    expect(onSend).not.toHaveBeenCalled();
  });
  it("does nothing while nothing can be sent", async () => {
    show(true);
    write("a");
    await enter();
    expect(onSend).not.toHaveBeenCalled();
    expect(box().value).toBe("a");
  });
});

describe("the button", () => {
  it.each([
    ["nothing written", "", INBOX_COPY.blank],
    ["only spaces", "  \n ", INBOX_COPY.blank],
    ["too long", "a".repeat(2_001), INBOX_COPY.tooLong],
  ])("%s: says so, sends nothing, keeps the text", async (_, text, sentence) => {
    show();
    write(text);
    expect(screen.queryByText(sentence)).toBeNull();
    await press(INBOX_COPY.send);
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe(sentence);
    expect(box().value).toBe(text);
    write("đủ");
    expect(screen.queryByText(sentence)).toBeNull();
  });
  it("2 000 characters go", async () => {
    show();
    write("a".repeat(2_000));
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenCalledOnce();
  });
  it("while nothing can be sent a sentence stands in its place, and notes still work", async () => {
    show(true);
    expect(screen.getByText(INBOX_COPY.cannotSend)).toBeTruthy();
    expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
    toNote();
    write("gọi lại");
    await press(INBOX_COPY.saveNote);
    expect(onNote).toHaveBeenCalledOnce();
  });
  it("is off only while the message is being stored", async () => {
    let done!: (result: Done) => void;
    onSend.mockReturnValue(new Promise((r) => (done = r)));
    const { container } = show();
    const off = () => container.querySelectorAll("[disabled], [aria-disabled=true]").length;
    expect(off()).toBe(0);
    write("a");
    await press(INBOX_COPY.send);
    await press(INBOX_COPY.send);
    await enter();
    expect(onSend).toHaveBeenCalledOnce();
    expect(off()).toBe(1);
    await act(async () => done({ ok: true }));
    expect(off()).toBe(0);
  });
});

it.each([
  ["offline", INBOX_COPY.unsure],
  ["error", INBOX_COPY.unsure],
  ["signed-out-unsure", INBOX_COPY.unsureSignedOut],
  ["number-changed", INBOX_COPY.notStored],
  ["signed-out", INBOX_COPY.notStored],
])(
  "what did not end well (%s) stays, and is not called lost while nobody knows",
  async (why, said) => {
    onSend.mockResolvedValue({ ok: false, why });
    show();
    write("Dạ còn ạ");
    await press(INBOX_COPY.send);
    expect(box().value).toBe("Dạ còn ạ");
    expect(screen.getByRole("status").textContent).toBe(said);
  },
);

it("the text of one pane is never in the other", async () => {
  show();
  write("cho chủ nhà");
  toNote();
  expect(box().value).toBe("");
  write("cho trong nhà");
  await press(INBOX_COPY.saveNote);
  fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.reply }));
  expect(box().value).toBe("cho chủ nhà");
  expect(onSend).not.toHaveBeenCalled();
});

it("a message stored after the person moved on empties the box it was written in, not the next one", async () => {
  let done!: (result: Done) => void;
  onSend.mockReturnValue(new Promise((r) => (done = r)));
  const shell = (id: string) => (
    <InboxDrafts owner="a">
      <WriteBox
        key={id}
        conversationId={id}
        name="[Tên]"
        blocked={false}
        onSend={onSend}
        onNote={onNote}
      />
    </InboxDrafts>
  );
  const { rerender } = render(shell("x"));
  write("cho x");
  await press(INBOX_COPY.send);
  rerender(shell("y"));
  write("cho y");
  await act(async () => done({ ok: true }));
  expect(box().value).toBe("cho y");
  rerender(shell("x"));
  expect(box().value).toBe("");
});

/** Every way a press ends badly, and the sentence the box itself says for it. */
const BAD = [
  ["offline", INBOX_COPY.unsure],
  ["error", INBOX_COPY.unsure],
  ["signed-out-unsure", INBOX_COPY.unsureSignedOut],
  ["signed-out", INBOX_COPY.notStored],
  ["conflict", INBOX_COPY.notStored],
  ["not-found", INBOX_COPY.notStored],
] as const;
describe.each([
  ["message", INBOX_COPY.send, onSend, INBOX_COPY.reply, NOTE],
  ["note", INBOX_COPY.saveNote, onNote, NOTE, INBOX_COPY.reply],
])("a %s that did not go while the person looked elsewhere", (_, button, store, mine, other) => {
  const tab = (name: string) => fireEvent.click(screen.getByRole("tab", { name }));
  const said = () => screen.getByRole("status").textContent;
  const shell = (owner: string, id: string) => (
    <InboxDrafts owner={owner}>
      <WriteBox
        key={id}
        conversationId={id}
        name={`[Tên] ${id}`}
        blocked={false}
        onSend={onSend}
        onNote={onNote}
      />
    </InboxDrafts>
  );
  const going = async () => {
    let end!: (result: Done) => void;
    store.mockReturnValue(new Promise((r) => (end = r)));
    const { rerender, unmount } = render(shell("me", "x"));
    tab(mine);
    write("cho x");
    await press(button);
    return { rerender, unmount, end: (result: Done) => act(async () => end(result)) };
  };

  it.each(BAD)("in another conversation (%s): told, with whose it is", async (why, sentence) => {
    const { rerender, end } = await going();
    rerender(shell("me", "y"));
    await end({ ok: false, why });
    expect(told.mock.calls).toEqual([
      [{ message: `${LABELS.Conversation.pref} với [Tên] x: ${sentence}` }],
    ]);
    expect(said()).toBe("");
    rerender(shell("me", "x"));
    tab(mine);
    expect(box().value).toBe("cho x");
  });
  it.each(BAD)("in the other pane (%s): told, and said in its own pane", async (why, sentence) => {
    const { end } = await going();
    tab(other);
    await end({ ok: false, why });
    expect(told).toHaveBeenCalledOnce();
    expect(said()).toBe("");
    tab(mine);
    expect(said()).toBe(sentence);
    expect(box().value).toBe("cho x");
  });
  it.each(BAD)("still there (%s): said under the box, and nowhere else", async (why, sentence) => {
    const { end } = await going();
    await end({ ok: false, why });
    expect(said()).toBe(sentence);
    expect(told).not.toHaveBeenCalled();
  });
  it("stored: nothing is told, wherever the person is", async () => {
    const away = await going();
    away.rerender(shell("me", "y"));
    await away.end({ ok: true });
    away.unmount();
    const beside = await going();
    tab(other);
    await beside.end({ ok: true });
    expect(said()).toBe("");
    expect(told).not.toHaveBeenCalled();
  });
  it("the page is another person's or another company's by then: the owner is not named", async () => {
    const { rerender, end } = await going();
    rerender(shell("somebody else", "y"));
    await end({ ok: false, why: "error" });
    expect(told).not.toHaveBeenCalled();
  });
  it("the server says the session is somebody else's: the owner is not named", async () => {
    let clear!: () => void;
    const Held = () => {
      const drafts = useDrafts();
      clear = () => drafts.clear();
      return null;
    };
    const { rerender, end } = await going();
    rerender(
      <InboxDrafts owner="me">
        <Held />
      </InboxDrafts>,
    );
    act(() => clear());
    await end({ ok: false, why: "another-owner" });
    expect(told).not.toHaveBeenCalled();
  });
});

// Row ZL-7: the card of a unit goes in the same message, and no words are lost over it.
describe("with the card of a unit", () => {
  const card = (n: number, text = "[Thẻ]") => ({
    listingId: `${n}`,
    code: `S1.01-090${n}`,
    text,
    digest: `d${n}`,
  });
  const read = vi.fn<Cards["read"]>();
  const units = [5, 6].map((n) => ({ listingId: `${n}`, unitCode: `S1.01-090${n}`, listPrice: 1 }));
  beforeEach(() => {
    read.mockReset().mockImplementation(async (id) => ({ ok: true, card: card(Number(id)) }));
  });
  const open = (more: { blocked?: boolean; cards?: Cards } = {}) =>
    render(
      <InboxDrafts owner="a">
        <WriteBox
          conversationId="x"
          name="[Tên]"
          blocked={more.blocked ?? false}
          cards={"cards" in more ? more.cards : { units, read }}
          onSend={onSend}
          onNote={onNote}
        />
      </InboxDrafts>,
    );
  const attach = async (n = 5) => {
    fireEvent.click(screen.getByRole("button", { name: W.attach }));
    fireEvent.click(await screen.findByRole("menuitem", { name: new RegExp(`090${n}`) }));
    await settle();
  };
  const onBox = () => document.querySelector("[data-slot=card-on-box]")?.textContent ?? null;

  it("words and card in one message; then both are gone from the box", async () => {
    open();
    write("Dạ đây ạ");
    await attach();
    expect(read).toHaveBeenCalledExactlyOnceWith("5");
    expect(onBox()).toContain("[Thẻ]");
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ đây ạ", card(5));
    expect(box().value).toBe("");
    expect(onBox()).toBeNull();
  });
  it("a card alone goes too; dropped, the words go without it and the focus is on the button of the units", async () => {
    open();
    await attach();
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenLastCalledWith("", card(5));
    await attach(6);
    await press(W.drop);
    expect(onBox()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: W.attach }));
    write("a");
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenLastCalledWith("a");
  });
  it("pressed twice, it goes once", async () => {
    let stored!: (done: Done) => void;
    onSend.mockReturnValue(new Promise((done) => (stored = done)));
    open();
    await attach();
    await press(INBOX_COPY.send);
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenCalledOnce();
    await act(async () => stored({ ok: true }));
  });
  it("too long together: the sentence, and nothing is sent", async () => {
    read.mockResolvedValue({ ok: true, card: card(5, "t".repeat(1_000)) });
    open();
    await attach();
    write("a".repeat(998));
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenCalledOnce();
    await attach();
    write("a".repeat(999));
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenCalledOnce();
    expect(screen.getByText(W.tooLong)).toBeTruthy();
    expect(onBox()).toContain("t");
  });
  it("the unit changed: the new card stands there, the words stay, and nothing goes by itself", async () => {
    onSend.mockResolvedValueOnce({ ok: false, why: "unit-changed", card: card(5, "[Thẻ mới]") });
    open();
    write("Dạ đây ạ");
    await attach();
    await press(INBOX_COPY.send);
    expect(onBox()).toContain("[Thẻ mới]");
    expect(box().value).toBe("Dạ đây ạ");
    expect(screen.getByText(W.moved)).toBeTruthy();
    expect(onSend).toHaveBeenCalledOnce();
    await press(INBOX_COPY.send);
    expect(onSend).toHaveBeenLastCalledWith("Dạ đây ạ", card(5, "[Thẻ mới]"));
  });
  it.each(["not-active", "not-ready", "not-kept", "not-theirs"] as const)(
    "the unit cannot go any more (%s): the card is gone, the words stay",
    async (why) => {
      onSend.mockResolvedValue({ ok: false, why: `unit-${why}` });
      open();
      write("Dạ đây ạ");
      await attach();
      await press(INBOX_COPY.send);
      expect(onBox()).toBeNull();
      expect(box().value).toBe("Dạ đây ạ");
      expect(screen.getByText(goneSentence(why))).toBeTruthy();
    },
  );
  it("the unit changed while the person looked at another conversation: told there, and the new card waits here", async () => {
    let end!: (result: Done) => void;
    onSend.mockReturnValue(new Promise((r) => (end = r)));
    const shell = (id: string) => (
      <InboxDrafts owner="a">
        <WriteBox
          key={id}
          conversationId={id}
          name={`[Tên] ${id}`}
          blocked={false}
          cards={{ units, read }}
          onSend={onSend}
          onNote={onNote}
        />
      </InboxDrafts>
    );
    const { rerender } = render(shell("x"));
    await attach();
    await press(INBOX_COPY.send);
    rerender(shell("y"));
    await act(async () => end({ ok: false, why: "unit-changed", card: card(5, "[Thẻ mới]") }));
    expect(told.mock.calls).toEqual([
      [{ message: `${LABELS.Conversation.pref} với [Tên] x: ${W.moved}` }],
    ]);
    expect(onBox()).toBeNull();
    rerender(shell("x"));
    expect(onBox()).toContain("[Thẻ mới]");
  });
  it("nobody knows whether it went: words and card stay, to be pressed again", async () => {
    onSend.mockResolvedValue({ ok: false, why: "offline" });
    open();
    write("a");
    await attach();
    await press(INBOX_COPY.send);
    expect(onBox()).toContain("[Thẻ]");
    expect(screen.getByText(INBOX_COPY.unsure)).toBeTruthy();
  });
  it("a card that cannot be read says so, and the one before stays", async () => {
    open();
    await attach(5);
    read.mockResolvedValueOnce({ ok: false, why: "offline" });
    await attach(6);
    expect(screen.getByText(W.notRead)).toBeTruthy();
    expect(onBox()).toContain("S1.01-0905");
    read.mockResolvedValueOnce({ ok: false, why: "unit-not-active" });
    await attach(6);
    expect(screen.getByText(reasonOf("not-active"), { exact: false })).toBeTruthy();
  });
  it("of two picked in a row, the one picked last stands there, whichever is read first", async () => {
    const answers: ((end: Awaited<ReturnType<Cards["read"]>>) => void)[] = [];
    read.mockImplementation(() => new Promise((done) => answers.push(done)));
    open();
    await attach(5);
    await attach(6);
    await act(async () => answers[1]!({ ok: true, card: card(6) }));
    await act(async () => answers[0]!({ ok: true, card: card(5) }));
    expect(onBox()).toContain("S1.01-0906");
  });
  describe("while the card is on its way", () => {
    /** A unit is picked and its card does not come until it is told to. */
    const coming = async (n = 5) => {
      let end!: (read: Awaited<ReturnType<Cards["read"]>>) => void;
      read.mockReturnValueOnce(new Promise((r) => (end = r)));
      await attach(n);
      return (got: Awaited<ReturnType<Cards["read"]>> = { ok: true, card: card(n) }) =>
        act(async () => end(got));
    };
    const waits = () => document.querySelector("[data-slot=card-coming]")?.textContent ?? null;
    const goes = [
      ["«Gửi»", () => press(INBOX_COPY.send)],
      ["Enter", enter],
    ] as const;

    it.each(goes)("%s sends nothing and says why; what came is seen first", async (_, go) => {
      vi.useFakeTimers();
      try {
        read.mockImplementationOnce(
          () => new Promise((r) => setTimeout(r, 1_500, { ok: true, card: card(5) })),
        );
        open();
        write("Dạ đây ạ");
        fireEvent.click(screen.getByRole("button", { name: W.attach }));
        await act(() => vi.advanceTimersByTimeAsync(100));
        fireEvent.click(screen.getByRole("menuitem", { name: /0905/ }));
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(waits(), "nothing says that the card is on its way").toBe(`S1.01-0905${W.coming}`);
        await go();
        expect(onSend, "the words went without the card").not.toHaveBeenCalled();
        expect(screen.getByText(W.notYet)).toBeTruthy();
        expect(box().value).toBe("Dạ đây ạ");
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect([waits(), onBox() !== null]).toEqual([null, true]);
        expect(screen.queryByText(W.notYet)).toBeNull();
        expect(onSend, "it went by itself").not.toHaveBeenCalled();
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        await go();
        expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ đây ạ", card(5));
      } finally {
        vi.useRealTimers();
      }
    });
    it("it does not come: said, and then the words go alone", async () => {
      open();
      write("a");
      const end = await coming();
      await press(INBOX_COPY.send);
      await end({ ok: false, why: "offline" });
      expect(waits()).toBeNull();
      expect(screen.getByText(W.notRead)).toBeTruthy();
      await press(INBOX_COPY.send);
      expect(onSend).toHaveBeenCalledExactlyOnceWith("a");
    });
    it("dropped meanwhile: the words go alone, and the card does not come after all", async () => {
      open();
      write("a");
      const end = await coming();
      await press(W.drop);
      expect(document.activeElement).toBe(screen.getByRole("button", { name: W.attach }));
      await press(INBOX_COPY.send);
      expect(onSend).toHaveBeenCalledExactlyOnceWith("a");
      await end();
      expect(onBox(), "a dropped card came").toBeNull();
    });
    it("in place of the card that stands there, which does not go either", async () => {
      open();
      await attach(5);
      const end = await coming(6);
      expect(onBox()).toBeNull();
      await press(INBOX_COPY.send);
      expect(onSend).not.toHaveBeenCalled();
      await end();
      expect(onBox()).toContain("S1.01-0906");
    });
    it("the focus stays on the way to drop it as it comes, and goes to the units when it does not", async () => {
      open();
      const drop = () => screen.getByRole("button", { name: W.drop });
      const end = await coming();
      drop().focus();
      await end();
      expect(document.activeElement).toBe(drop());
      await press(W.drop);
      const fail = await coming();
      drop().focus();
      await fail({ ok: false, why: "offline" });
      expect(document.activeElement).toBe(screen.getByRole("button", { name: W.attach }));
    });
    it("a note is saved meanwhile, and the card waits in its own pane", async () => {
      open();
      const end = await coming();
      toNote();
      expect(waits()).toBeNull();
      write("gọi lại");
      await press(INBOX_COPY.saveNote);
      expect(onNote).toHaveBeenCalledExactlyOnceWith("gọi lại");
      await end();
      fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.reply }));
      expect(onBox()).toContain("[Thẻ]");
    });
    it("it does not come while the note is written: told, and said in its own pane", async () => {
      open();
      const end = await coming();
      toNote();
      await end({ ok: false, why: "offline" });
      expect(told.mock.calls).toEqual([
        [{ message: `${LABELS.Conversation.pref} với [Tên]: ${W.notRead}` }],
      ]);
      expect(screen.queryByText(W.notRead)).toBeNull();
      fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.reply }));
      expect(screen.getByText(W.notRead)).toBeTruthy();
    });
    it("they left and came back: still nothing goes, and of two picked the last one stands there", async () => {
      const shell = (id: string) => (
        <InboxDrafts owner="a">
          <WriteBox
            key={id}
            conversationId={id}
            name="[Tên]"
            blocked={false}
            cards={{ units, read }}
            onSend={onSend}
            onNote={onNote}
          />
        </InboxDrafts>
      );
      const { rerender } = render(shell("x"));
      write("a");
      const first = await coming(5);
      rerender(shell("y"));
      expect(waits(), "in the conversation of somebody else").toBeNull();
      rerender(shell("x"));
      expect(waits() ?? "", "forgotten once they left").toContain("S1.01-0905");
      await press(INBOX_COPY.send);
      expect(onSend, "the words went without the card").not.toHaveBeenCalled();
      const second = await coming(6);
      await second();
      await first();
      expect(onBox()).toContain("S1.01-0906");
      expect(screen.queryByText(W.notYet)).toBeNull();
    });
  });
  it("a note never has one: no button, no card, and it stays where it was", async () => {
    open();
    await attach();
    toNote();
    expect(screen.queryByRole("button", { name: W.attach })).toBeNull();
    write("ghi");
    await press(INBOX_COPY.saveNote);
    expect(onNote.mock.calls, "card in a note").toEqual([["ghi"]]);
    expect(onBox(), "card in a note").toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.reply }));
    expect(onBox()).toContain("[Thẻ]");
  });
  it("nothing can be sent now: no button, and the chosen card stays", async () => {
    const { rerender } = open();
    await attach();
    rerender(
      <InboxDrafts owner="a">
        <WriteBox
          conversationId="x"
          name="[Tên]"
          blocked
          cards={{ units, read }}
          onSend={onSend}
          onNote={onNote}
        />
      </InboxDrafts>,
    );
    expect(screen.queryByRole("button", { name: W.attach })).toBeNull();
    expect(onBox()).toContain("[Thẻ]");
  });
  it("who keeps no unit of this owner sees no way to attach one", () => {
    open({ cards: { units: [], read } });
    expect(screen.queryByRole("button", { name: W.attach })).toBeNull();
    cleanup();
    open({ cards: undefined });
    expect(screen.queryByRole("button", { name: W.attach })).toBeNull();
  });
});
