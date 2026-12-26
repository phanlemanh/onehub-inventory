// @vitest-environment jsdom
// Row ZL-2: the box a person writes in. One press is one message; what is written is never lost; a note never goes out.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS } from "@/generated/labels";

import { INBOX_COPY } from "./copy";
import { InboxDrafts, useDrafts } from "./drafts";
import type { Done } from "./use-inbox";
import { WriteBox } from "./write-box";
import { FRAME_MS, pressesKeepTime } from "../../../../../tests/event-clock";

pressesKeepTime();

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

const at = (blocked = false, id = "x") => (
  <InboxDrafts owner="a">
    <WriteBox
      key={id}
      conversationId={id}
      name="[Tên]"
      blocked={blocked}
      onSend={onSend}
      onNote={onNote}
    />
  </InboxDrafts>
);
const show = (blocked = false, id = "x") => render(at(blocked, id));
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

// On a phone the conversation opens over the list, and send stands where a row of the list was: the second tap of a double
// one is nobody's word to send what was left there (SP-3).
describe("the second press of the one that opened the conversation", () => {
  const send = () => screen.getByRole("button", { name: INBOX_COPY.send });
  const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const point = async (detail: number) => {
    fireEvent.pointerDown(send());
    fireEvent.click(send(), { detail });
    await settle();
  };
  /** Left with words in the box, and opened again. */
  const again = () => {
    const { rerender } = show();
    write("Dạ còn ạ");
    rerender(at(false, "y"));
    expect(box().value).toBe("");
    rerender(at());
    expect(box().value).toBe("Dạ còn ạ");
  };
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each([1, 2])("does not send the words that were left there (tap %i)", async (detail) => {
    again();
    await pass(80);
    await point(detail);
    expect(onSend, "sent by the press that opened the conversation").not.toHaveBeenCalled();
    expect(box().value).toBe("Dạ còn ạ");
    await pass(OWN_PRESS_MS + FRAME_MS);
    await point(1);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
  });
  it("nothing to send: a press at once is told so", async () => {
    show();
    await point(1);
    expect(screen.getByText(INBOX_COPY.blank)).toBeTruthy();
    expect(onSend).not.toHaveBeenCalled();
  });
  it("another pane was stored: the words that wait in this one go at once", async () => {
    show();
    write("Dạ còn ạ");
    toNote();
    write("ghi chú");
    await press(INBOX_COPY.saveNote);
    fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.reply }));
    await point(1);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
  });
  it("nothing could be sent for a while: as «Gửi» comes back, a press at once is not for it", async () => {
    const { rerender } = show();
    write("Dạ còn ạ");
    rerender(at(true));
    expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
    rerender(at());
    await pass(80);
    await point(1);
    expect(onSend, "sent by the press made before it came back").not.toHaveBeenCalled();
    await pass(OWN_PRESS_MS + FRAME_MS);
    await point(1);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
  });
  it("nothing can be sent, and a note is written: it is kept at once", async () => {
    show(true);
    toNote();
    write("ghi chú");
    await pass(FRAME_MS);
    const keep = screen.getByRole("button", { name: INBOX_COPY.saveNote });
    fireEvent.pointerDown(keep);
    fireEvent.click(keep, { detail: 1 });
    await settle();
    expect(onNote, "the press on the note is lost").toHaveBeenCalledExactlyOnceWith("ghi chú");
  });
  it("words written now go at once", async () => {
    show();
    write("Dạ còn ạ");
    await point(1);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
  });
  it("it was not stored and send comes back under the finger: the second press does not send again", async () => {
    onSend.mockResolvedValue({ ok: false, why: "offline" } as Done);
    show();
    write("Dạ còn ạ");
    await point(1);
    await point(2);
    expect(onSend).toHaveBeenCalledOnce();
    await pass(OWN_PRESS_MS + FRAME_MS);
    await point(1);
    expect(onSend).toHaveBeenCalledTimes(2);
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
