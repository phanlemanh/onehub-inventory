// @vitest-environment jsdom
// Row ZL-7: the card of a unit beside what a person writes: which units there are, what the card says, and what a refusal
// leaves behind.
import { readFileSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CARD_WORDS as W, goneSentence, stoppedSentence, type GoneWhy } from "./card-copy";
import { INBOX_COPY } from "./copy";
import { AttachUnit, CardOnBox, type CardUnit, type ChosenCard } from "./unit-card";

const table = readFileSync("_acceptance/the-can-va-anh-chu-gui/design.md", "utf8")
  .split("<!-- <<<UX-STATE-TABLE -->")[1]!
  .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
const inTable = (sentence: string) => expect(table).toContain(sentence);

afterEach(cleanup);
const unit = (n: number, more: Partial<CardUnit> = {}): CardUnit => ({
  listingId: `${n}`,
  unitCode: `S1.01-090${n}`,
  listPrice: 4_200_000_000,
  ...more,
});
const CARD: ChosenCard = {
  listingId: "5",
  code: "S1.01-0905",
  text: "[Loại] · 2 phòng ngủ\nToà S1.01\nGiá chào 4,2 tỷ",
  digest: "d",
};
const text = (element: Element | null) => element?.textContent ?? "";

describe("the sentences, word for word as approved", () => {
  it("a lost message with a card: said as of words, and never which unit", () => {
    expect(W.lost).toBe(
      "Thẻ căn. Chưa rõ đã lưu chưa. Xem cuộc trò chuyện đã có chưa rồi hãy gửi.",
    );
    expect(W.lostSignedOut).toBe(`Thẻ căn. ${INBOX_COPY.unsureSignedOut}`);
  });
  it("a card on its way, and a message of words alone that was lost before one", () => {
    expect(W.coming).toBe("Đang lấy thẻ…");
    expect(W.notYet).toBe("Chưa lấy xong thẻ nên tin chưa đi. Xem thẻ rồi bấm «Gửi».");
    expect(W.lostWords).toBe(
      "Tin vừa bấm chưa rõ đã lưu chưa. Xem cuộc trò chuyện đã có chưa rồi hãy gửi.",
    );
  });
  it("those that never change", () => {
    for (const sentence of [W.attach, W.notSentAlong, W.drop, W.moved, W.stale, W.tooLong])
      inTable(`«${sentence}»`);
    inTable(`«${W.gone}»`);
  });
  // A reason added to the type and not here does not compile.
  const GONE: Record<GoneWhy, true> = {
    "not-active": true,
    "not-ready": true,
    "not-kept": true,
    "not-theirs": true,
  };
  it.each(Object.keys(GONE) as GoneWhy[])("the unit cannot go: %s", (why) => {
    const reason = goneSentence(why).slice(W.gone.length + 1, -1);
    inTable(`«${reason}»`);
    expect(stoppedSentence(`unit-${why}`)).toBe(`Chưa đi: căn không gửi được nữa. ${reason}.`);
  });
  it("after the press", () => {
    inTable(`«${stoppedSentence("unit-changed")}»`);
    inTable("«Chưa đi: căn không gửi được nữa.»");
  });
});

describe(W.attach, () => {
  const show = (units: CardUnit[]) => {
    const onPick = vi.fn();
    render(<AttachUnit units={units} onPick={onPick} />);
    return onPick;
  };
  const open = async () => {
    fireEvent.click(screen.getByRole("button", { name: W.attach }));
    return screen.findByRole("menu");
  };
  it("no unit of this owner is theirs: there is nothing to press", () => {
    show([]);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("holds those units and no other, each with its code and price, and gives the one that is picked", async () => {
    const onPick = show([unit(5), unit(6, { listPrice: null })]);
    await open();
    const items = screen.getAllByRole("menuitem");
    expect(items.map(text)).toEqual(["S1.01-0905 · 4,2 tỷ", "S1.01-0906 · Chưa có giá"]);
    fireEvent.click(items[1]!);
    expect(onPick).toHaveBeenCalledExactlyOnceWith("6");
  });
  it.each([
    ["not-active", "Không còn đang chào"],
    ["not-ready", "Chưa đủ điều kiện gửi"],
  ] as const)(
    "one that cannot go is a line with why, and cannot be pressed: %s",
    async (why, said) => {
      const onPick = show([unit(5), unit(6, { notSendable: why })]);
      const menu = await open();
      expect(text(menu)).toContain(`S1.01-0906${said}`);
      inTable(`«${said}»`);
      expect(screen.getAllByRole("menuitem")).toHaveLength(1);
      fireEvent.click(screen.getByText(said));
      expect(onPick).not.toHaveBeenCalled();
    },
  );
  it("by keyboard alone, and the focus comes back", async () => {
    const onPick = show([unit(5)]);
    const button = screen.getByRole("button", { name: W.attach });
    button.focus();
    const menu = await open();
    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
    expect(onPick).not.toHaveBeenCalled();
  });
});

describe("the card on the box", () => {
  it("shows what will go, character for character, and that the code will not", () => {
    render(<CardOnBox card={CARD} onDrop={vi.fn()} />);
    expect(
      screen.getByText(
        (_, element) => element?.textContent === CARD.text && !element.children.length,
      ),
    ).toBeTruthy();
    expect(text(document.body)).toContain("S1.01-0905 · Mã căn không gửi đi");
  });
  it("words that look like markup stay words", () => {
    render(<CardOnBox card={{ ...CARD, text: "<b>x</b>" }} onDrop={vi.fn()} />);
    expect(document.querySelector("b")).toBeNull();
  });
  it("is dropped with one press", async () => {
    const onDrop = vi.fn();
    render(<CardOnBox card={CARD} onDrop={onDrop} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: W.drop })));
    expect(onDrop).toHaveBeenCalledOnce();
  });
});
