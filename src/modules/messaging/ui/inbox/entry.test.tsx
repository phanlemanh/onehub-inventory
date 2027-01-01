// @vitest-environment jsdom
// Row ZL-2: one entry of a conversation, as text and nothing else, saying in words what became of it.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import type { Words } from "../../conversation";
import { CARD_WORDS, stoppedSentence } from "./card-copy";
import { SENT_COPY } from "../sent/sent-copy";
import { bodySentence, INBOX_COPY, notSentSentence } from "./copy";
import { Entry } from "./entry";

afterEach(cleanup);
const AT = "2026-12-24T01:12:00.000Z";
type Of<K> = Extract<Words, { kind: K }>;
const came = (more: Partial<Of<"in">> = {}): Words => ({
  id: "e",
  seq: 1,
  kind: "in",
  body: "text",
  text: "Còn không em?",
  wroteAt: AT,
  ...more,
});
const went = (more: Partial<Of<"out">> = {}): Words => ({
  id: "o",
  seq: 2,
  kind: "out",
  text: "Dạ còn ạ",
  author: "[Tên] D",
  at: AT,
  delivery: "delivered",
  ...more,
});
/** The lock of the list: inbox-screen.test.tsx presses twice. */
const own = { onPointerDownCapture() {}, onKeyDownCapture() {}, onClickCapture() {} };
const show = (entry: Words, more: { locked?: boolean; resent?: boolean } = {}) => {
  const onResend = vi.fn().mockResolvedValue(undefined);
  const { container } = render(
    <Entry entry={entry} locked={false} resent={false} own={own} onResend={onResend} {...more} />,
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

// Row ZL-8, AC-3: the units may have changed since; the server says so at the press, and what is offered then is to compose it again.
describe("«Gửi lại» of a message with units", () => {
  const units = went({
    ...{ delivery: "not-sent", why: "offline" },
    cards: [
      { position: 1, listingId: "u1", code: "S1.01" },
      { position: 2, listingId: "u2", code: "S1.02" },
    ],
  });
  const drawn = async (roles: Role[], moved: string[] | undefined) => {
    const onResend = vi.fn().mockResolvedValue(moved);
    const { container } = render(
      <SessionRoles roles={roles}>
        <Entry entry={units} locked={false} resent={false} own={own} onResend={onResend} />
      </SessionRoles>,
    );
    return { container, onResend };
  };
  const button = () => screen.queryByRole("button", { name: INBOX_COPY.resend });

  it("one of them is another now: says which, and offers «Soạn lại» in the button's place", async () => {
    const { container } = await drawn(["BuyerAgent"], ["u2"]);
    await act(async () => fireEvent.click(button()!));
    expect(container.textContent).toContain(SENT_COPY.moved(["S1.02"]));
    expect(button(), "the old text is offered once more").toBeNull();
    expect(screen.getByRole("link", { name: SENT_COPY.compose })).toBeTruthy();
  });

  it("a unit that was removed has no code left: it is named by the number the buyer saw", () => {
    const gone = went({
      ...{ delivery: "not-sent", why: "unit-moved" },
      cards: [
        { position: 1, listingId: "u1", code: "S1.01", moved: "unit-changed" },
        { position: 2, listingId: "u2", code: "", moved: "unit-not-active" },
      ],
    });
    const { container } = render(
      <SessionRoles roles={["BuyerAgent"]}>
        <Entry entry={gone} locked={false} resent={false} own={own} onResend={vi.fn()} />
      </SessionRoles>,
    );
    const said = container.textContent;
    expect(said, "a unit is told without a name").toContain("Chưa đi: căn S1.01, số 2 vừa đổi.");
    expect(
      screen.getAllByRole("listitem").map((line) => line.textContent),
      "a colon with nothing after it",
    ).toEqual([`${LABELS.Unit.pref} 1: S1.01`, `${LABELS.Unit.pref} 2`]);
  });

  it("they are as they were: nothing is said to have changed", async () => {
    const { container, onResend } = await drawn(["BuyerAgent"], undefined);
    await act(async () => fireEvent.click(button()!));
    expect(onResend).toHaveBeenCalledOnce();
    expect(container.textContent).toContain(notSentSentence("offline"));
  });

  it("whoever may not send units is offered nothing", async () => {
    await drawn(["CompanyAdmin"], undefined);
    expect(button()).toBeNull();
  });
});

// Row ZL-7: a unit that reads otherwise now is said under the very message, not in a passing notice.
it("sent again about a unit that has changed: the sentence stands under it until it goes", async () => {
  const { container, onResend } = show(went({ delivery: "not-sent", why: "offline", card: {} }));
  const press = async () => {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: INBOX_COPY.resend }));
    });
    return container.textContent ?? "";
  };
  onResend.mockResolvedValueOnce("card-moved");
  expect(await press()).toContain(CARD_WORDS.stale);
  expect(await press()).not.toContain(CARD_WORDS.stale);
});

// Row ZL-7: a message with a card that was stopped after the press says why.
it.each([
  "unit-changed",
  "unit-not-active",
  "unit-not-ready",
  "unit-not-kept",
  "unit-not-theirs",
] as const)("stopped after the press: %s", (why) => {
  expect(show(went({ delivery: "not-sent", why })).text).toContain(stoppedSentence(why));
});
