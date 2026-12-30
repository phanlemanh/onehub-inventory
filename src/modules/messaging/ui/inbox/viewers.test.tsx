// @vitest-environment jsdom
// Row ZL-3 (AC-8): who else has the conversation open. Told while the page is seen, and taken back when it goes.
import { act, cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Drafts } from "./drafts";
import { askFor } from "./press";
import { AlsoHere } from "./viewers";

const ASK = askFor(new Drafts("g A"), () => {});

const calls: { path: string; body: unknown; keepalive?: boolean | undefined }[] = [];
let answer: () => Promise<Response>;
let visible: DocumentVisibilityState = "visible";
const others =
  (...names: string[]) =>
  async () =>
    Response.json({ others: names });

beforeEach(() => {
  vi.useFakeTimers();
  calls.length = 0;
  answer = others("[Tên] D");
  visible = "visible";
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visible);
  vi.stubGlobal("fetch", (path: string, init: RequestInit) => {
    calls.push({ path, body: JSON.parse(String(init.body)), keepalive: init.keepalive });
    return answer();
  });
});
afterEach(async () => {
  cleanup();
  // The last good-bye is over before the next test opens the same conversation.
  await vi.advanceTimersByTimeAsync(3_000);
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const settle = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const see = async (next: DocumentVisibilityState) => {
  visible = next;
  document.dispatchEvent(new Event("visibilitychange"));
  await settle();
};
const said = () => screen.queryByRole("status")?.textContent ?? null;

describe("the line", () => {
  it("names the one, or the ones, who also have it open", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    expect(said()).toBeNull();
    await settle();
    expect(said()).toBe("[Tên] D cũng đang mở cuộc trò chuyện này.");
    answer = others("[Tên] D", "[Tên] E", "[Tên] F");
    await settle(10_000);
    expect(said()).toBe("[Tên] D, [Tên] E và [Tên] F cũng đang mở cuộc trò chuyện này.");
    answer = others();
    await settle(10_000);
    expect(said()).toBeNull();
  });

  it.each([401, 403, 404])("goes when nobody can say any more who is there: %i", async (status) => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    answer = async () => Response.json({ error: "x" }, { status });
    await settle(10_000);
    expect(said()).toBeNull();
    answer = others("[Tên] D");
    await settle(10_000);
    expect(said()).not.toBeNull();
    answer = () => Promise.reject(new TypeError("offline"));
    await settle(10_000);
    expect(said()).toBeNull();
  });

  it("does not carry a name over to the next conversation", async () => {
    const { rerender } = render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    let late!: (response: Response) => void;
    answer = () => new Promise((done) => (late = done));
    await settle(10_000);
    const ofX = late;
    rerender(<AlsoHere ask={ASK} conversationId="y" />);
    expect(said()).toBeNull();
    await act(async () => ofX(Response.json({ others: ["[Tên] D"] })));
    expect(said()).toBeNull();
  });
});

describe("being there", () => {
  const beats = () => calls.filter((call) => !("leaving" in (call.body as object)));
  const leaves = () => calls.filter((call) => "leaving" in (call.body as object));

  it("is told at once and every ten seconds, one at a time", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    expect(calls).toEqual([
      { path: "/api/v1/messaging/conversations/x/here", body: {}, keepalive: undefined },
    ]);
    await settle(9_999);
    expect(beats()).toHaveLength(1);
    await settle(1);
    expect(beats()).toHaveLength(2);
    answer = () => new Promise(() => {});
    await settle(60_000);
    expect(beats()).toHaveLength(3);
  });

  it("is taken back when the conversation is left, by a call that outlives the page", async () => {
    const { unmount } = render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    unmount();
    expect(leaves()).toEqual([
      {
        path: "/api/v1/messaging/conversations/x/here",
        body: { leaving: true },
        keepalive: true,
      },
    ]);
    await settle(60_000);
    expect(beats()).toHaveLength(1);
  });

  it("is taken back while the tab is hidden, and told again when it is seen", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    await see("hidden");
    expect(leaves()).toHaveLength(1);
    expect(said()).toBeNull();
    await settle(60_000);
    expect(beats()).toHaveLength(1);
    await see("visible");
    expect(beats()).toHaveLength(2);
    expect(said()).not.toBeNull();
  });

  it("hidden and seen at once: here is told after the good-bye arrived, or the good-bye would take it back", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    let bye!: (response: Response) => void;
    answer = () => new Promise((done) => (bye = done));
    await see("hidden");
    answer = others("[Tên] D");
    await see("visible");
    expect(leaves()).toHaveLength(1);
    expect(beats(), "here was told while the good-bye was on its way").toHaveLength(1);
    bye(Response.json({ others: [] }));
    await settle();
    expect(beats()).toHaveLength(2);
    expect(said()).not.toBeNull();
  });

  it("a good-bye nobody answers keeps nobody out for long", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    answer = () => new Promise(() => {});
    await see("hidden");
    answer = others("[Tên] D");
    await see("visible");
    await settle(10_000);
    expect(beats()).toHaveLength(2);
  });

  it("an answer that comes after the tab was hidden brings nothing back", async () => {
    let late!: (response: Response) => void;
    answer = () => new Promise((done) => (late = done));
    render(<AlsoHere ask={ASK} conversationId="x" />);
    const first = late;
    await see("hidden");
    await act(async () => first(Response.json({ others: ["[Tên] D"] })));
    await settle(60_000);
    expect(said()).toBeNull();
    expect(beats()).toHaveLength(1);
  });

  it("is taken back when the page goes, though the tab was never hidden", async () => {
    render(<AlsoHere ask={ASK} conversationId="x" />);
    await settle();
    window.dispatchEvent(new Event("pagehide"));
    expect(leaves()).toHaveLength(1);
  });

  it("ends as told when React mounts twice", async () => {
    render(
      <StrictMode>
        <AlsoHere ask={ASK} conversationId="x" />
      </StrictMode>,
    );
    await settle();
    expect(calls.at(-1)!.body).toEqual({});
  });
});
