// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi (E1, E3, E5, E7): the screen keeps the words of a box that was left while it saved and whose
// save failed, and one notice that stays brings them back. The notices here are the real ones, not a stand-in.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { toast } from "sonner";

import { dropWaysBack, useWayBack, type Left, type OnLeft } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { STANDING_REGION } from "@/components/templates/notify";
import { Toaster } from "@/components/ui/sonner";

import { pageBrowser } from "../support/inventory-page";
import { noticesDone } from "./notices-done";

/** The question of the record on the page: null when nothing is typed there. */
let asks: ((go: () => void) => void) | null = null;
const order: string[] = [];
vi.mock("@/components/candidate/record-panel", () => ({
  leaveOpenRecord: (go: () => void) => {
    order.push("asked");
    if (asks) asks(go);
    else go();
  },
}));

type Draft = { text: string };
type Offer = Parameters<OnLeft<Draft>>[0];
const LEFT: Offer = {
  name: "[MAU] Nhãn A",
  message: "Chưa lưu được [MAU] Nhãn A.",
  draft: { text: "chữ đã gõ" },
  errors: { form: "Máy chủ đang lỗi." },
};
let offer: OnLeft<Draft>;
let opened: (Left<Draft> & { n: number })[] = [];
function Screen({ open }: { open?: (left: Left<Draft>) => void }) {
  const way = useWayBack<Draft>(open);
  useEffect(() => {
    offer = way.offer;
  }, [way.offer]);
  useEffect(() => {
    if (!way.back) return;
    opened.push(way.back);
    order.push("opened");
  }, [way.back]);
  return way.back ? <button onClick={way.close}>close {way.back.draft.text}</button> : null;
}
const page = (screenOn = true, open?: (left: Left<Draft>) => void) => (
  <>
    {screenOn ? <Screen {...(open ? { open } : {})} /> : null}
    <Toaster />
    <Toaster id={STANDING_REGION} toastOptions={{ closeButtonAriaLabel: FRAME_COPY.closeNotice }} />
  </>
);
/** In steps: a notice leaves by a frame, then a drawing, then a wait of its own. */
const settle = async (ms = 20) => {
  for (let step = 0; step < 5; step += 1)
    await act(async () => void (await vi.advanceTimersByTimeAsync(ms / 5)));
};
const give = async (left: Partial<Offer> = {}, by = offer) => {
  act(() => by({ ...LEFT, ...left }));
  await settle();
};
const buttons = () => screen.queryAllByRole("button", { name: FRAME_COPY.reopen });
const press = async (nth = 0) => {
  fireEvent.click(buttons()[nth]!);
  await settle();
};

beforeEach(() => {
  pageBrowser();
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "setInterval",
      "clearInterval",
      "Date",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  asks = null;
  order.length = 0;
  opened = [];
});
afterEach(async () => {
  act(() => dropWaysBack());
  toast.dismiss();
  await settle(1000);
  cleanup();
  vi.useRealTimers();
});
afterAll(noticesDone);

describe("mo-lai: the notice", () => {
  it("says what was not saved, with one button and a way to put it away", async () => {
    render(page());
    await give();
    expect(screen.getAllByText(LEFT.message)).toHaveLength(1);
    expect(buttons()).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: FRAME_COPY.closeNotice })).toHaveLength(1);
  });

  it("is still there after a minute", async () => {
    render(page());
    await give();
    await settle(60_000);
    expect(buttons(), "the way back left by itself").toHaveLength(1);
  });

  it("asks the server first, then about what is typed, then opens with the very words and sentences", async () => {
    render(page());
    await give({ there: async () => (order.push("there"), true) });
    await press();
    expect(order).toEqual(["there", "asked", "opened"]);
    expect(opened).toEqual([{ draft: LEFT.draft, errors: LEFT.errors, n: 1 }]);
    await settle(1000);
    expect(buttons()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /^close/ }));
    expect(screen.queryByRole("button", { name: /^close/ })).toBeNull();
  });

  it("opens where its screen says, when the box stands elsewhere", async () => {
    const elsewhere = vi.fn();
    render(page(true, elsewhere));
    await give();
    await press();
    expect(elsewhere).toHaveBeenCalledExactlyOnceWith({ draft: LEFT.draft, errors: LEFT.errors });
    expect(opened).toEqual([]);
  });

  it("two presses, one box", async () => {
    render(page());
    let answer = (_: boolean) => {};
    await give({ there: () => new Promise<boolean>((ok) => (answer = ok)) });
    const button = buttons()[0]!;
    fireEvent.click(button);
    fireEvent.click(button);
    await act(async () => answer(true));
    fireEvent.click(button);
    await settle();
    expect(opened.map((o) => o.n)).toEqual([1]);
  });

  it("another box opened while the server is asked: none comes over it, and the notice waits", async () => {
    render(
      <>
        {page()}
        <div role="dialog" data-testid="other" data-closed="" />
      </>,
    );
    const other = screen.getByTestId("other");
    let answer = (_: boolean) => {};
    await give({ there: () => new Promise<boolean>((ok) => (answer = ok)) });
    await press();
    other.removeAttribute("data-closed");
    await act(async () => answer(true));
    await settle();
    expect(opened, "a box over the one being filled in").toEqual([]);
    other.setAttribute("data-closed", "");
    await press();
    await act(async () => answer(true));
    await settle();
    expect(opened, "the way back is dead").toHaveLength(1);
  });

  it("the server never answers: the box opens after a moment", async () => {
    render(page());
    await give({ there: () => new Promise<boolean>(() => {}) });
    await press();
    expect(opened).toEqual([]);
    await settle(6_000);
    expect(opened, "the way back is dead").toHaveLength(1);
  });

  it("the box that opens keeps the focus", async () => {
    const field = document.createElement("input");
    render(
      <>
        <button>before</button>
        {page(true, () => field.focus())}
      </>,
    );
    document.body.append(field);
    screen.getByRole("button", { name: "before" }).focus();
    await give();
    buttons()[0]!.focus();
    await press();
    await settle(1000);
    expect(document.activeElement, "the focus went behind the box").toBe(field);
    field.remove();
  });

  it("two boxes left, each notice keeps its own", async () => {
    render(page());
    await give({ message: "một", draft: { text: "một" } });
    await give({ message: "hai", draft: { text: "hai" } });
    expect(buttons()).toHaveLength(2);
    const one = screen.getByText("một").closest("li")!;
    fireEvent.click([...one.querySelectorAll("button")].find((b) => b.textContent === "Mở lại")!);
    await settle(1000);
    expect(opened.map((o) => o.draft.text)).toEqual(["một"]);
    expect(screen.queryByText("hai")).not.toBeNull();
    await press();
    expect(opened.map((o) => [o.draft.text, o.n])).toEqual([
      ["một", 1],
      ["hai", 2],
    ]);
  });
});

describe("ban-ghi-doi: the record meanwhile", () => {
  it("gone: one sentence, no box, no button left", async () => {
    render(page());
    await give({ there: async () => false });
    await press();
    await settle(1000);
    expect(opened, "an empty box for a record that is gone").toEqual([]);
    expect(screen.getAllByText(FRAME_COPY.reopenGone(LEFT.name))).toHaveLength(1);
    expect(buttons()).toHaveLength(0);
    expect(order).toEqual([]);
  });
  it.each([
    ["cannot be asked", async () => null],
    ["the asking fails", () => Promise.reject(new Error("offline"))],
  ])("%s: the box opens anyway", async (_, there) => {
    render(page());
    await give({ there });
    await press();
    expect(opened).toHaveLength(1);
  });
});

describe("dang-go: something typed elsewhere", () => {
  it("staying keeps the notice and its button, which asks again", async () => {
    asks = () => {};
    render(page());
    await give();
    await press();
    expect(opened, "typed words dropped by the way back").toEqual([]);
    expect(buttons()).toHaveLength(1);
    asks = (go) => go();
    await press();
    expect(opened).toHaveLength(1);
  });
});

describe("bo-nho: the words end with the screen", () => {
  it("no store of the browser, no cookie and no address ever has them", async () => {
    const kept = () => {
      const stores = [localStorage, sessionStorage].map((s) => JSON.stringify({ ...s }));
      return [...stores, document.cookie, window.location.href].filter((s) =>
        s.includes("chữ đã gõ"),
      );
    };
    sessionStorage.setItem("control", "chữ đã gõ");
    expect(kept(), "the control is not seen").toHaveLength(1);
    sessionStorage.removeItem("control");
    render(page());
    await give();
    expect(kept(), "unsaved words kept on the device").toEqual([]);
    await press();
    expect(kept(), "unsaved words kept on the device").toEqual([]);
  });
  it("put away: the words go, the button too", async () => {
    render(page());
    await give();
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.closeNotice }));
    await settle(1000);
    expect(buttons()).toHaveLength(0);
    expect(JSON.stringify(toast.getHistory())).not.toContain("chữ đã gõ");
  });
  it("leaving the screen takes its notices along", async () => {
    const { rerender } = render(page());
    await give();
    rerender(page(false));
    await settle(1000);
    expect(buttons(), "the way back leads nowhere").toHaveLength(0);
  });
  it("a save that fails after its screen is gone says so, with no button", async () => {
    const { rerender } = render(page());
    const old = offer;
    rerender(page(false));
    await give({}, old);
    expect(screen.getAllByText(LEFT.message)).toHaveLength(1);
    expect(buttons(), "the way back leads nowhere").toHaveLength(0);
  });
  it("another company or a sign-out: nothing left, and a save from before has no button; a later one has", async () => {
    render(page());
    await give();
    const old = offer;
    act(() => dropWaysBack());
    await settle(1000);
    expect(buttons()).toHaveLength(0);
    await give({}, old);
    expect(buttons()).toHaveLength(0);
    await give();
    expect(buttons()).toHaveLength(1);
  });
  it("dropped while the server is being asked: no box comes", async () => {
    render(page());
    let answer = (_: boolean) => {};
    await give({ there: () => new Promise<boolean>((ok) => (answer = ok)) });
    await press();
    act(() => dropWaysBack());
    await act(async () => answer(false));
    await settle(1000);
    expect(opened).toEqual([]);
    expect(screen.queryByText(FRAME_COPY.reopenGone(LEFT.name))).toBeNull();
  });
});
