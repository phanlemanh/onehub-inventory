// @vitest-environment jsdom
// Row ZL-2: what a person has begun to write stays with its conversation and its pane, in the memory of the App Shell and nowhere else.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { InboxDrafts, useDraft } from "./drafts";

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
