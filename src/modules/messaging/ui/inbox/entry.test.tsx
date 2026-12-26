// @vitest-environment jsdom
// Row ZL-2: one entry of a conversation, as text and nothing else, saying in words what became of it.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS } from "@/generated/labels";

import type { EntryView } from "../../conversation";
import { bodySentence, INBOX_COPY, notSentSentence } from "./copy";
import { Entry } from "./entry";

afterEach(cleanup);
const AT = "2026-12-24T01:12:00.000Z";
type Of<K> = Extract<EntryView, { kind: K }>;
const came = (more: Partial<Of<"in">> = {}): EntryView => ({
  id: "e",
  seq: 1,
  kind: "in",
  body: "text",
  text: "Còn không em?",
  wroteAt: AT,
  ...more,
});
const went = (more: Partial<Of<"out">> = {}): EntryView => ({
  id: "o",
  seq: 2,
  kind: "out",
  text: "Dạ còn ạ",
  author: "[Tên] D",
  at: AT,
  delivery: "delivered",
  ...more,
});
const show = (entry: EntryView, more: { locked?: boolean; resent?: boolean } = {}) => {
  const onResend = vi.fn().mockResolvedValue(undefined);
  const { container } = render(
    <Entry entry={entry} locked={false} resent={false} onResend={onResend} {...more} />,
  );
  return { container, onResend, text: container.textContent ?? "" };
};

it("what the owner wrote is shown as it is: no markup, no link", () => {
  const text = '<img src=x onerror="alert(1)"> https://vi-du.test\ndòng hai';
  const { container } = show(came({ text }));
  expect(
    screen.getByText((_, el) => el?.textContent === text && el.children.length === 0),
  ).toBeTruthy();
  expect(container.querySelector("img, a")).toBeNull();
});

it("a picture is a sentence, and a cut text says it was cut", () => {
  expect(show(came({ body: "photo", text: undefined })).text).toContain(bodySentence("photo"));
  cleanup();
  expect(show(came({ cut: true })).text).toContain(INBOX_COPY.cut);
});

it("a note says it stays inside, and who wrote it", () => {
  const { text } = show({
    id: "n",
    seq: 3,
    kind: "note",
    text: "Gọi lại",
    author: "[Tên] D",
    at: AT,
  });
  expect(text).toContain(LABELS.InternalNote.pref);
  expect(text).toContain("[Tên] D");
});

describe("what became of a message", () => {
  it.each([
    ["sending", INBOX_COPY.sending],
    ["delivered", INBOX_COPY.delivered],
    ["unclear", INBOX_COPY.unclear],
  ] as const)("%s", (delivery, words) => {
    const { text } = show(went({ delivery }));
    expect(text).toContain(words);
    expect(text).toContain("[Tên] D");
    expect(text).toContain("08:12");
  });
  it("not sent says why, and «Gửi lại» is one press for one message", async () => {
    let done!: () => void;
    const { text, onResend } = show(went({ delivery: "not-sent", why: "refused" }));
    onResend.mockReturnValue(new Promise<void>((r) => (done = r)));
    expect(text).toContain(notSentSentence("refused"));
    const button = screen.getByRole("button", { name: INBOX_COPY.resend });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onResend).toHaveBeenCalledExactlyOnceWith("Dạ còn ạ");
    await act(async () => done());
  });
  it("while nothing can be sent, a sentence stands in the button's place", () => {
    const { text } = show(went({ delivery: "unclear" }), { locked: true });
    expect(text).toContain(INBOX_COPY.cannotResend);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("a message already sent again is not offered a second time", () => {
    const { text } = show(went({ delivery: "not-sent" }), { resent: true });
    expect(text).toContain("Chưa đi");
    expect(screen.queryByRole("button")).toBeNull();
    expect(text).not.toContain(INBOX_COPY.cannotResend);
  });
});

it("«Gửi lại» that comes up under the finger: the second press of the one that opened the conversation sends nothing", async () => {
  vi.useFakeTimers();
  const { onResend } = show(went({ delivery: "not-sent", why: "refused" }));
  const point = async (detail: number) => {
    const button = screen.getByRole("button", { name: INBOX_COPY.resend });
    fireEvent.pointerDown(button);
    fireEvent.click(button, { detail });
    await act(async () => {});
  };
  await point(2);
  expect(onResend).not.toHaveBeenCalled();
  await act(() => vi.advanceTimersByTimeAsync(OWN_PRESS_MS));
  await point(1);
  await point(2);
  expect(onResend).toHaveBeenCalledOnce();
  vi.useRealTimers();
});
