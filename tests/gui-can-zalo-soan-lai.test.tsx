// @vitest-environment jsdom
// Row ZL-8 (AC-3, AC-7): a message with units in the inbox. Its codes stand under it by the number the buyer saw, for whoever the server
// gives them to; one that did not go because a unit moved is composed again and never sent again as it was.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { Words } from "@/modules/messaging/conversation";
import type { SentCard } from "@/modules/messaging/sent";
import { INBOX_COPY, notSentSentence } from "@/modules/messaging/ui/inbox/copy";
import { Entry } from "@/modules/messaging/ui/inbox/entry";
import { UnitPresses } from "@/modules/messaging/ui/send/presses";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const CARDS: SentCard[] = [
  { position: 2, listingId: "l-2", code: "S1.01-1303" },
  { position: 1, listingId: "l-1", code: "S1.03-0703" },
];
type Out = Extract<Words, { kind: "out" }>;
const message = (more: Partial<Out> = {}): Out => ({
  id: "e 1",
  seq: 1,
  kind: "out",
  text: "Căn 1\nCăn 2",
  author: "[Tên] K",
  at: "2026-12-26T01:12:00.000Z",
  delivery: "delivered",
  cards: CARDS,
  ...more,
});
const moved = (...positions: number[]) =>
  CARDS.map((card) => ({
    ...card,
    ...(positions.includes(card.position) && { moved: "unit-changed" as const }),
  }));
/** No press here is the second of a double one. */
const own = { onPointerDownCapture() {}, onKeyDownCapture() {}, onClickCapture() {} };
const show = (
  entry: Words,
  { roles = ["BuyerAgent"], resent = false }: { roles?: Role[]; resent?: boolean } = {},
) =>
  render(
    <SessionRoles roles={roles}>
      <Entry entry={entry} locked={false} resent={resent} own={own} onResend={vi.fn()} />
    </SessionRoles>,
  );
const units = () => document.querySelector<HTMLElement>("[data-slot=sent-units]");

describe("the units of a message", () => {
  it("stand under it by the number the buyer saw, each a way to its record", () => {
    show(message());
    expect(
      within(units()!)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Căn 1: S1.03-0703", "/inventory?record=l-1"],
      ["Căn 2: S1.01-1303", "/inventory?record=l-2"],
    ]);
  });

  it("whoever may not open them is sent none, and a message without units has no list", () => {
    show(message({ cards: undefined }));
    expect(units()).toBeNull();
  });
});

describe("a press whose answer was lost", () => {
  const PRESS = { contactId: "m", listingIds: ["l-1", "l-2"], words: "Căn" };
  it("is let go once its message is seen in the conversation, and not for the message of another press", async () => {
    const lost = await new UnitPresses("k").press(PRESS);
    lost.lost();
    const again = async () => (await new UnitPresses("k").press(PRESS)).id;
    show(message({ press: "another-press" }));
    expect(await again(), "a press nobody saw was forgotten").toBe(lost.id);
    show(message({ press: lost.id }));
    expect(await again(), "a message sent on purpose was swallowed").not.toBe(lost.id);
  });
});

describe("a message that did not go", () => {
  it("because units moved: names them by their number's order, and is composed again, not sent again", () => {
    show(message({ delivery: "not-sent", cards: moved(1, 2) }));
    expect(document.body.textContent).toContain("Chưa đi: căn S1.03-0703, S1.01-1303 vừa đổi.");
    expect(screen.getByRole("link", { name: "Soạn lại" }).getAttribute("href")).toBe(
      "/inventory?compose=e%201",
    );
    expect(screen.queryByRole("button", { name: INBOX_COPY.resend })).toBeNull();
  });

  // An owner's agent opens the drawer to copy, and reads a buyer's message once its line is put on the selling side.
  it.each(["CompanyAdmin", "ListAgent"] as const)(
    "because units moved, read by a %s, who may not send units: the reason and no way on",
    (role) => {
      show(message({ delivery: "not-sent", cards: moved(2) }), { roles: [role] });
      expect(document.body.textContent).toContain("Chưa đi: căn S1.01-1303 vừa đổi.");
      expect(
        screen.queryByRole("link", { name: "Soạn lại" }),
        "a button that leads nowhere",
      ).toBeNull();
      expect(screen.queryByRole("button", { name: INBOX_COPY.resend })).toBeNull();
    },
  );

  it("because units moved, and the same words went since: the reason alone", () => {
    show(message({ delivery: "not-sent", cards: moved(2) }), { resent: true });
    expect(document.body.textContent).toContain("Chưa đi: căn S1.01-1303 vừa đổi.");
    expect(screen.queryByRole("link", { name: "Soạn lại" })).toBeNull();
  });

  it("for another reason: says that one, and is sent again as every message is", () => {
    show(message({ delivery: "not-sent", why: "offline" }));
    expect(document.body.textContent).toContain(notSentSentence("offline"));
    expect(screen.getByRole("button", { name: INBOX_COPY.resend })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Soạn lại" })).toBeNull();
  });

  it("nobody knows whether it went: says where to look first, whatever became of its units since", () => {
    show(message({ delivery: "unclear", cards: moved(1) }));
    expect(document.body.textContent).toContain(INBOX_COPY.unclear);
    expect(document.body.textContent, "said not to have gone while nobody knows").not.toContain(
      "vừa đổi",
    );
    expect(screen.queryByRole("link", { name: "Soạn lại" })).toBeNull();
  });
});
