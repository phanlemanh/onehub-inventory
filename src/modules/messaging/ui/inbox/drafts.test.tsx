// @vitest-environment jsdom
// Row ZL-2: what a person has begun to write stays with its conversation and its pane, in the memory of the App Shell and nowhere else.
import { useEffect } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { EntryView } from "../../conversation";
import { Drafts, InboxDrafts, useDraft, useDrafts, useLeftDrafts } from "./drafts";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function Box({ id, pane }: { id: string; pane: "reply" | "note" }) {
  const [text, setText] = useDraft(id, pane);
  return (
    <Input aria-label={`${id} ${pane}`} value={text} onChange={(e) => setText(e.target.value)} />
  );
}
const box = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name });
const type = (name: string, value: string) => fireEvent.change(box(name), { target: { value } });
const shell = (owner: string, boxes: [string, "reply" | "note"][]) => (
  <InboxDrafts owner={owner}>
    {boxes.map(([id, pane]) => (
      <Box key={id + pane} id={id} pane={pane} />
    ))}
  </InboxDrafts>
);

it("each conversation and each pane has its own", () => {
  render(
    shell("a", [
      ["x", "reply"],
      ["x", "note"],
      ["y", "reply"],
    ]),
  );
  type("x reply", "dạ còn ạ");
  expect([box("x reply").value, box("x note").value, box("y reply").value]).toEqual([
    "dạ còn ạ",
    "",
    "",
  ]);
});

it("is still there after another screen", () => {
  const { rerender } = render(shell("a", [["x", "reply"]]));
  type("x reply", "viết dở");
  rerender(shell("a", []));
  rerender(shell("a", [["x", "reply"]]));
  expect(box("x reply").value).toBe("viết dở");
});

it("is gone for the next person and the next company", () => {
  const { rerender } = render(shell("a", [["x", "reply"]]));
  type("x reply", "viết dở");
  rerender(shell("b", [["x", "reply"]]));
  expect(box("x reply").value).toBe("");
  rerender(shell("a", [["x", "reply"]]));
  expect(box("x reply").value).toBe("");
});

it("a draft changed after its box is gone is still changed", async () => {
  let stored!: () => void;
  const answer = new Promise<void>((done) => (stored = done));
  function Send() {
    const [, write] = useDraft("x", "reply");
    return <Button onClick={() => void answer.then(() => write(""))}>gửi</Button>;
  }
  const { rerender } = render(
    <InboxDrafts owner="a">
      <Box id="x" pane="reply" />
      <Send />
    </InboxDrafts>,
  );
  type("x reply", "đã gửi");
  fireEvent.click(screen.getByRole("button"));
  rerender(shell("a", []));
  await act(async () => stored());
  rerender(shell("a", [["x", "reply"]]));
  expect(box("x reply").value).toBe("");
});

it("leaves nothing in the browser or the address", () => {
  const set = vi.spyOn(Storage.prototype, "setItem");
  const push = vi.spyOn(history, "pushState");
  const replace = vi.spyOn(history, "replaceState");
  const open = vi.fn();
  vi.stubGlobal("indexedDB", { open });
  render(shell("a", [["x", "reply"]]));
  type("x reply", "0900 000 001");
  for (const used of [set, push, replace, open]) expect(used).not.toHaveBeenCalled();
  expect(document.cookie).toBe("");
  vi.unstubAllGlobals();
});

it("what is left in the boxes is told as it changes, and whether anybody knows it is stored", () => {
  const held: { drafts?: Drafts } = {};
  function Left() {
    const own = useDrafts();
    useEffect(() => void (held.drafts = own), [own]);
    return <p>{useLeftDrafts().map(({ pane, text, unsure }) => `${pane} ${text} ${unsure}`)}</p>;
  }
  const { container } = render(
    <InboxDrafts owner="a">
      <Left />
    </InboxDrafts>,
  );
  const told = () => container.textContent;
  const drafts = held.drafts!;
  act(() => drafts.write("reply x", "dạ còn ạ"));
  expect(told()).toBe("reply dạ còn ạ false");
  const press = drafts.press("x", "reply", "dạ còn ạ");
  act(() => drafts.write("note y", "gọi lại"));
  expect(told()).toBe("reply dạ còn ạ truenote gọi lại false");
  act(() => press.over());
  expect(told()).toBe("reply dạ còn ạ falsenote gọi lại false");
  act(() => drafts.write("reply x", ""));
  expect(told()).toBe("note gọi lại false");
});

it("an answer to the press before says nothing about the press after it", () => {
  const drafts = new Drafts("a");
  const before = drafts.press("x", "reply", "một");
  const after = drafts.press("x", "reply", "hai");
  before.over();
  expect(drafts.press("x", "reply", "hai")).toMatchObject({ id: after.id, again: true });
  expect(drafts.press("x", "reply", "một")).toMatchObject({ again: false });
});

it("emptying the box while an answer is waited for forgets nothing, the first time and the next", () => {
  const drafts = new Drafts("a");
  const first = drafts.press("x", "reply", "dạ");
  drafts.write("reply x", "");
  const next = drafts.press("x", "reply", "dạ");
  expect(next).toMatchObject({ id: first.id, again: true });
  next.lost();
  drafts.press("x", "reply", "dạ");
  drafts.write("reply x", "");
  expect(drafts.press("x", "reply", "dạ").id).toBe(first.id);
});

it("another tab ended the session: the drafts here are gone", async () => {
  render(shell("a", [["x", "reply"]]));
  type("x reply", "viết dở");
  // Another object of the same name is what another tab holds.
  const tab = new BroadcastChannel("session-changed");
  tab.postMessage(null);
  await vi.waitFor(() => expect(box("x reply").value).toBe(""));
  tab.close();
});

it("what was set aside goes with the session", () => {
  const drafts = new Drafts("a");
  drafts.aside.add("s-1");
  expect(drafts.aside.has("s-1")).toBe(true);
  drafts.clear();
  expect(drafts.aside.has("s-1"), "set aside by the session before").toBe(false);
});

it("the greetings begun beside a question go with the session, and are of one unit alone", () => {
  const drafts = new Drafts("a");
  drafts.greeted("unit", "t-1", "c-1");
  drafts.greeted("unit", "t-2", "c-2");
  expect([...drafts.greetingsOf("unit")]).toEqual([
    ["t-1", "c-1"],
    ["t-2", "c-2"],
  ]);
  expect(drafts.greetingsOf("another").size).toBe(0);
  drafts.clear();
  expect(drafts.greetingsOf("unit").size, "greetings of the session before").toBe(0);
});
// Row ZL-7: the card of a unit stands beside the words of one conversation.
describe("a card beside the words", () => {
  const card = (n: number, digest = "d") => ({
    listingId: `${n}`,
    code: `S1.01-090${n}`,
    text: "[Thẻ]",
    digest,
  });
  it("belongs to its conversation, and goes with the person", () => {
    const drafts = new Drafts("a");
    drafts.choose("x", card(5));
    expect(drafts.cardOf("x")).toEqual(card(5));
    expect(drafts.cardOf("y")).toBeNull();
    drafts.clear();
    expect(drafts.cardOf("x")).toBeNull();
  });
  it("the same words with another card, or with none, are another message; with the same card, the same one", () => {
    const drafts = new Drafts("a");
    const lost = drafts.press("x", "reply", "dạ", undefined, card(5));
    lost.lost();
    const id = (chosen?: ReturnType<typeof card>) =>
      drafts.press("x", "reply", "dạ", undefined, chosen).id;
    expect(id(card(5))).toBe(lost.id);
    expect(new Set([lost.id, id(card(6)), id(card(5, "e")), id()]).size).toBe(4);
  });
  it("a box with a card is not empty: the press of it is remembered, also when the card is dropped too", () => {
    const drafts = new Drafts("a");
    drafts.choose("x", card(5));
    drafts.write("reply x", "dạ");
    const lost = drafts.press("x", "reply", "", undefined, card(5));
    lost.lost();
    drafts.write("reply x", "");
    expect(drafts.press("x", "reply", "", undefined, card(5)).id).toBe(lost.id);
    drafts.press("x", "reply", "", undefined, card(5)).lost();
    drafts.choose("x", null);
    expect(
      drafts.press("x", "reply", "", undefined, card(5)).id,
      "the same card again is a second message",
    ).toBe(lost.id);
  });
  it("words that went with a card and nobody knows of are «unsure» too", () => {
    const drafts = new Drafts("a");
    drafts.choose("x", card(5));
    drafts.write("reply x", "dạ");
    drafts.press("x", "reply", "dạ", undefined, card(5)).lost();
    expect(drafts.left()).toMatchObject([{ text: "dạ", unsure: true }]);
  });
  it.each([
    ["with its card", card(5)],
    ["words alone", undefined],
  ])("words seen in the conversation after all are not «unsure» any more: %s", (_, chosen) => {
    const drafts = new Drafts("a");
    if (chosen) drafts.choose("x", chosen);
    drafts.write("reply x", "dạ");
    const lost = drafts.press("x", "reply", "dạ", undefined, chosen);
    lost.lost();
    expect(drafts.isUnsure("x", "reply"), "the scene: nothing was lost").toBe(true);
    drafts.seen([{ id: "e", seq: 2, kind: "out", press: lost.id } as unknown as EntryView]);
    expect(drafts.isUnsure("x", "reply"), "still not known though it is there").toBe(false);
  });
});
