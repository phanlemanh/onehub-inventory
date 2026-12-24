// @vitest-environment jsdom
// Row ZL-2: the box a person writes in. One press is one message; what is written is never lost; a note never goes out.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import { INBOX_COPY } from "./copy";
import { InboxDrafts } from "./drafts";
import type { Done } from "./use-inbox";
import { WriteBox } from "./write-box";

const NOTE = LABELS.InternalNote.pref;
const onSend = vi.fn<(text: string) => Promise<Done>>();
const onNote = vi.fn<(text: string) => Promise<Done>>();
const onTyping = vi.fn();
let touch = false;
beforeEach(() => {
  touch = false;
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
        onTyping={onTyping}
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

it("each change of the words is told, a press is not", async () => {
  onTyping.mockReset();
  show();
  write("Dạ");
  await enter();
  expect(onTyping).toHaveBeenCalledOnce();
});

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

it("what could not be stored stays, with a sentence", async () => {
  onSend.mockResolvedValue({ ok: false, why: "offline" });
  show();
  write("Dạ còn ạ");
  await press(INBOX_COPY.send);
  expect(box().value).toBe("Dạ còn ạ");
  expect(screen.getByRole("status").textContent).toBe(INBOX_COPY.notStored);
});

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
        onTyping={onTyping}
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
