// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung (decision 0024, points 1 to 3): the one record frame of the app beside a list that is not a
// grid. It opens, walks, asks and closes there as beside a grid, it holds one thing at a time, and it measures its width
// against the list. Pinned red messages: «hai ngăn cùng mở», «chữ đang gõ mất», «khung không đo theo danh sách»,
// «đóng rồi còn thừa một bước Lùi».
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, useEffect, useReducer, useState } from "react";
import { flushSync } from "react-dom";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ListRecord, type ListRecordDoor } from "@/components/candidate/list-record";
import { callAvailable, regionRoom } from "@/components/candidate/record-pin";
import { closeRecordAddress, useRecordLeave } from "@/components/candidate/record-panel";

import { setWidth } from "../hom-nay-kho";
import { withRouter } from "../support/browser-moves";
import { holdFade } from "./held-fade";

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
beforeEach(() => {
  setWidth(false);
  window.history.replaceState(null, "", "/");
});
afterEach(cleanup);

/** What leaving put away, in order. */
let left: string[] = [];

function Notes({ id }: { id: string }) {
  const [text, setText] = useState("");
  useRecordLeave({
    dirty: text !== "",
    question: "Bỏ chữ đang gõ?",
    why: "Chữ này chưa lưu.",
    confirm: "Bỏ",
    stay: "Ở lại",
    settle: false,
    onLeave: () => void left.push(id),
  });
  return (
    <input
      aria-label={`Ghi chú ${id}`}
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}

/** How the screen moves the frame: one list is drawn at a time. */
const door = createRef<ListRecordDoor>();

/** Where the links beside the list went, in order. The app's own links move the page from their click, as these do. */
let went: string[] = [];

function To({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        went.push(href);
      }}
    >
      {children}
    </a>
  );
}

function Rows({ onDraft, onOpen }: { onDraft?: () => void; onOpen?: (id: string) => void }) {
  const [writing, setWriting] = useState<string | null>(null);
  return (
    <ListRecord
      ids={["a", "b", "c"]}
      render={(id) => (id === "gone" ? null : { title: `Căn ${id}`, body: <Notes id={id} /> })}
      returnFocus={(id) => {
        const row = document.querySelector<HTMLElement>(`[data-row="${id}"]`);
        row?.focus();
        return row !== null;
      }}
      instead={
        writing === null
          ? undefined
          : {
              open: true,
              about: writing,
              render: () => ({
                title: `Hỏi chủ ${writing}`,
                body: <Notes key={writing} id={`hỏi ${writing}`} />,
              }),
              onClose: () => setWriting(null),
              returnFocus: () => document.querySelector<HTMLElement>(`[data-asks="${writing}"]`),
            }
      }
      door={door}
      onDraft={onDraft}
    >
      {["a", "b", "c", "gone"].map((id) => (
        <button
          key={id}
          type="button"
          data-row={id}
          onClick={() => door.current?.open(id, { before: () => onOpen?.(id) })}
        >
          Mở {id}
        </button>
      ))}
      <button type="button" onClick={() => door.current?.open("b", { focus: () => note("b") })}>
        Ghi vào b
      </button>
      {["a", "b"].map((id) => (
        <button
          key={id}
          type="button"
          data-asks={id}
          onClick={() =>
            door.current?.ask(() => {
              door.current?.close();
              setWriting(id);
            })
          }
        >
          Hỏi về {id}
        </button>
      ))}
      <To href="/inventory">Trang khác</To>
      <To href="/?xem=1">Trang này, mở lại</To>
      <To href="#duoi">Xuống dưới</To>
      <To href="tel:0900000001">Số máy</To>
    </ListRecord>
  );
}

const frame = () => document.querySelector<HTMLElement>('[data-slot="record-panel"]');
const title = () => frame()?.querySelector("h2")?.textContent ?? null;
const press = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const note = (id: string) => screen.getByLabelText(`Ghi chú ${id}`) as HTMLInputElement;
const type = (id: string, text: string) =>
  act(async () => void fireEvent.change(note(id), { target: { value: text } }));
const search = () => window.location.search;

/** A move of the browser, or of the page itself, comes in tasks of its own: until the address is at rest. */
const settled = async () => {
  for (let i = 0; i < 6; i++) await new Promise((done) => setTimeout(done, 0));
};
const rested = () => act(settled);
const go = (step: number) =>
  act(async () => {
    window.history.go(step);
    await settled();
  });
const at = () => window.location.pathname + search();

function show(more: { onDraft?: () => void; onOpen?: (id: string) => void } = {}) {
  left = [];
  went = [];
  const screen = render(<Rows {...more} />);
  return { again: () => act(async () => screen.rerender(<Rows {...more} />)) };
}

describe("the record of a row, beside the list", () => {
  it("opens in the app's one frame, in the page address, with the list still in use", async () => {
    show();
    expect(frame()).toBeNull();
    await press("Mở b");
    expect(title()).toBe("Căn b");
    expect(search()).toBe("?record=b");
    // Not modal: the rows stay in the accessibility tree and take a press, and nothing lies over them.
    expect(frame()!.closest('[role="dialog"]')?.getAttribute("aria-modal")).toBe("false");
    expect(
      document.querySelector('[data-slot$="overlay"], [data-slot$="backdrop"]'),
      "một lớp mờ phủ lên danh sách",
    ).toBeNull();
    await press("Mở c");
    expect(title()).toBe("Căn c");
    expect(document.querySelectorAll('[data-slot="record-panel"]')).toHaveLength(1);
  });

  it("gives the focus to the record's name, or to what the screen says works by keys", async () => {
    show();
    await press("Mở a");
    expect(document.activeElement).toBe(frame()!.querySelector("h2"));
    await press("Đóng");
    await press("Ghi vào b");
    expect(document.activeElement).toBe(note("b"));
  });

  it("walks the rows in the order of the list", async () => {
    show();
    await press("Mở b");
    await press("Sau");
    expect(title()).toBe("Căn c");
    expect(screen.getByRole("button", { name: "Sau" })).toHaveProperty("disabled", true);
    await press("Trước");
    await press("Trước");
    expect(title()).toBe("Căn a");
  });

  it("stays closed for a row the page has no record of", async () => {
    show();
    await press("Mở gone");
    expect(frame()).toBeNull();
  });

  it("opens from the page address, and closes with the browser's back", async () => {
    window.history.replaceState(null, "", "/?record=a");
    show();
    await waitFor(() => expect(title()).toBe("Căn a"));
    await act(async () => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(frame()).toBeNull();
  });

  it("asks before typed words are dropped, whoever opens the next one", async () => {
    const opened: string[] = [];
    show({ onOpen: (id) => opened.push(`${id} sau ${left.join()}`) });
    await press("Mở a");
    await type("a", "[Tên] hẹn chiều");
    await press("Mở b");
    expect(screen.getByRole("alertdialog", { name: "Bỏ chữ đang gõ?" })).toBeTruthy();
    expect(title(), "chữ đang gõ mất").toBe("Căn a");
    await press("Ở lại");
    expect(note("a").value, "chữ đang gõ mất").toBe("[Tên] hẹn chiều");
    await press("Mở b");
    await press("Bỏ");
    expect(title()).toBe("Căn b");
    // What the row does as its record opens comes after the words of the one before are put away.
    expect(opened).toEqual(["a sau ", "b sau a"]);
  });

  it("closes from the screen without a question, and gives the focus to the row", async () => {
    show();
    await press("Mở b");
    await type("b", "đã lưu rồi");
    await act(async () => door.current!.close());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(frame()).toBeNull();
    expect((document.activeElement as HTMLElement).dataset["row"]).toBe("b");
    await rested();
    expect(at()).toBe("/");
  });

  it("keeps the open record in the page address when the page is read again", async () => {
    const list = show();
    await press("Mở b");
    // What the router does once a new reading of the page is on the screen: it writes the address it knows.
    window.history.replaceState(window.history.state, "", "/");
    await list.again();
    expect(title()).toBe("Căn b");
    expect(search(), "địa chỉ mất căn đang mở").toBe("?record=b");
    await press("Đóng");
    await rested();
    await list.again();
    expect(search()).toBe("");
    // Asked about the record while it was open, the router may write its address back once it is closed.
    window.history.replaceState(window.history.state, "", "/?record=b");
    await list.again();
    expect(frame()).toBeNull();
    expect(search(), "địa chỉ nói một căn đã đóng").toBe("");
  });

  // The router takes no notice of a write that carries its mark, `__NA`, as every write of the frame does: it reads the page at the
  // address it was told last.
  it.each<[string, () => Promise<unknown>, string]>([
    ["with the open record in its address", () => press("Mở b"), "/?record=b"],
    [
      "at the list alone, once the record is closed",
      async () => {
        await press("Mở b");
        await act(async () => door.current!.close());
        await rested();
      },
      "/",
    ],
    [
      "at the list alone, while the browser is on its way back to it",
      async () => {
        await press("Mở b");
        act(() => door.current!.close());
      },
      "/",
    ],
  ])("a new reading of the page is made %s", async (_, before, address) => {
    show();
    let known = at();
    const write = window.history.replaceState.bind(window.history);
    write({ __NA: true }, "", at());
    window.history.replaceState = (state: { __NA?: true } | null, unused, url) => {
      if (!state?.__NA) known = String(url);
      write({ ...state, __NA: true }, unused, url);
    };
    const read = vi.fn(() => void expect(known, "đọc lại mà không hỏi căn đang mở").toBe(address));
    await before();
    act(() => door.current!.reading(read));
    await rested();
    Reflect.deleteProperty(window.history, "replaceState");
    expect(read).toHaveBeenCalledTimes(1);
    expect(at()).toBe(address);
  });

  it("tells the screen when the record's menu asks for a new record", async () => {
    const onDraft = vi.fn();
    show({ onDraft });
    await press("Mở a");
    expect(onDraft).not.toHaveBeenCalled();
    await act(async () => {
      window.history.pushState(null, "", "/?them=1");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(frame()).toBeNull();
  });
});

describe("the browser's back, once a record is closed", () => {
  const LEFT_OVER = "đóng rồi còn thừa một bước Lùi";
  /** Back from the closed list leaves it, for the page the person came from. */
  const backLeaves = async () => {
    await rested();
    expect(frame()).toBeNull();
    expect(at()).toBe("/");
    await go(-1);
    expect(at(), LEFT_OVER).toBe("/contacts");
  };
  const close = () => act(async () => door.current!.close());
  beforeEach(() => {
    window.history.replaceState(null, "", "/contacts");
    window.history.pushState(null, "", "/");
  });

  it("leaves the list at once, however many rows were worked through", async () => {
    show();
    for (const id of ["a", "b", "c"]) {
      await press(`Mở ${id}`);
      expect(search()).toBe(`?record=${id}`);
      await close();
      await rested();
      expect(search()).toBe("");
    }
    await backLeaves();
  });

  it("nor does the rest of the page hear that the step was taken off", async () => {
    const heard: string[] = [];
    const hear = () => void heard.push(at());
    window.addEventListener("popstate", hear);
    show();
    await press("Mở a");
    await close();
    await rested();
    window.removeEventListener("popstate", hear);
    expect(heard, "bộ dẫn trang nghe một bước không ai bấm").toEqual([]);
  });

  it("closes the record that is open, whichever row was walked to", async () => {
    show();
    await press("Mở a");
    await press("Sau");
    await press("Mở c");
    expect(search()).toBe("?record=c");
    await go(-1);
    expect(frame()).toBeNull();
    await backLeaves();
  });

  it.each([
    [
      "in the same breath",
      () =>
        act(() => {
          door.current!.close();
          door.current!.open("b");
        }),
    ],
    [
      "before the browser is back on the list",
      () => {
        act(() => door.current!.close());
        act(() => door.current!.open("b"));
      },
    ],
  ])("the next record opened %s has its own address, and one step", async (_, goOn) => {
    show();
    await press("Mở a");
    goOn();
    await rested();
    expect(title()).toBe("Căn b");
    expect(search()).toBe("?record=b");
    await go(-1);
    await backLeaves();
  });

  it.each<[string, (list: ReturnType<typeof show>) => Promise<unknown>]>([
    [
      "gone back from and come forward to",
      async () => {
        await go(-1);
        expect(frame()).toBeNull();
        await go(1);
      },
    ],
    [
      "on a page loaded again",
      async () => {
        cleanup();
        show();
        await waitFor(() => expect(title()).toBe("Căn a"));
      },
    ],
    [
      "over a new reading of the page, which writes an entry of its own",
      async (list) => {
        window.history.replaceState({ __NA: true }, "", "/");
        await list.again();
      },
    ],
  ])("a record %s: closed, it leaves no step", async (_, meanwhile) => {
    const list = show();
    await press("Mở a");
    await meanwhile(list);
    expect(title()).toBe("Căn a");
    expect(search()).toBe("?record=a");
    await close();
    await backLeaves();
  });

  it("forward opens the record closed last again, to be closed as any other", async () => {
    show();
    await press("Mở a");
    await close();
    await rested();
    await go(1);
    expect(title()).toBe("Căn a");
    expect(search()).toBe("?record=a");
    await close();
    await backLeaves();
  });

  it("a record that closed because its unit was removed leaves none either", async () => {
    show();
    await press("Mở a");
    await act(async () => closeRecordAddress("a"));
    await backLeaves();
  });

  it("the page the record came with in its address stays: nothing of this list is under it", async () => {
    window.history.replaceState(null, "", "/?record=a");
    show();
    await waitFor(() => expect(title()).toBe("Căn a"));
    await press("Mở b");
    expect(search()).toBe("?record=b");
    await close();
    await backLeaves();
  });
});

describe("leaving the page with words typed in the frame", () => {
  /** What the rest of the page hears of the browser's own moves, the router first of all. */
  let heard: string[] = [];
  const hear = () => void heard.push(at());
  beforeEach(() => {
    heard = [];
    window.addEventListener("popstate", hear);
  });
  afterEach(() => {
    window.removeEventListener("popstate", hear);
    Reflect.deleteProperty(window, "navigation");
  });

  const answer = (name: "Bỏ" | "Ở lại") =>
    act(async () => {
      fireEvent.click(screen.getByRole("button", { name }));
      await settled();
    });
  const asks = () => screen.queryByRole("alertdialog", { name: "Bỏ chữ đang gõ?" });
  const click = (text: string, how: MouseEventInit = {}) =>
    act(async () => void fireEvent.click(screen.getByText(text), how));
  const SAID = "[Tên] hẹn chiều";

  it.each(["Trang khác", "Trang này, mở lại"])(
    "«%s»: a link asks first, and goes there once the person agreed",
    async (text) => {
      show();
      await press("Mở a");
      await click(text);
      expect(went, "chưa gõ gì mà bị chặn").toHaveLength(1);
      await press("Mở b");
      await type("b", SAID);
      await click(text);
      expect(asks(), "chữ đang gõ mất").not.toBeNull();
      expect(went, "chữ đang gõ mất").toHaveLength(1);
      await answer("Ở lại");
      expect(note("b").value, "chữ đang gõ mất").toBe(SAID);
      await click(text);
      expect(asks(), "lần sau không hỏi nữa").not.toBeNull();
      await answer("Bỏ");
      expect(went).toHaveLength(2);
      expect(left).toContain("b");
    },
  );

  it("lets a link go that leaves the page as it is: a new tab, further down, a phone number", async () => {
    show();
    await press("Mở a");
    await type("a", SAID);
    await click("Trang khác", { metaKey: true });
    await click("Xuống dưới");
    await click("Số máy");
    expect(asks()).toBeNull();
    expect(went).toEqual(["/inventory", "#duoi", "tel:0900000001"]);
    expect(note("a").value).toBe(SAID);
  });

  it("the browser's back asks first, and nobody hears of it until the person agreed", async () => {
    show();
    await press("Mở a");
    await type("a", SAID);
    await go(-1);
    expect(asks(), "chữ đang gõ mất").not.toBeNull();
    expect(at(), "địa chỉ rời căn đang mở").toBe("/?record=a");
    await answer("Ở lại");
    expect(note("a").value, "chữ đang gõ mất").toBe(SAID);
    await go(-1);
    expect(asks(), "lần sau không hỏi nữa").not.toBeNull();
    expect(heard, "bộ dẫn trang đã nghe cú Lùi").toEqual([]);
    await answer("Bỏ");
    expect(heard).toEqual(["/"]);
    expect(frame()).toBeNull();
    expect(left).toEqual(["a"]);
  });

  it("back to the page before asks about what stands in place of a record, which no address names", async () => {
    window.history.replaceState(null, "", "/contacts");
    window.history.pushState(null, "", "/");
    show();
    await press("Hỏi về a");
    await type("hỏi a", SAID);
    await go(-1);
    expect(asks(), "chữ đang gõ mất").not.toBeNull();
    expect(at(), "trang đã bị rời").toBe("/");
    await answer("Bỏ");
    expect(at()).toBe("/contacts");
    expect(heard).toEqual(["/contacts"]);
  });

  it("back once more while it asks goes: the person was told what is lost", async () => {
    show();
    await press("Mở a");
    await type("a", SAID);
    await go(-1);
    expect(asks()).not.toBeNull();
    await go(-1);
    expect(frame()).toBeNull();
    expect(asks(), "câu hỏi ở lại khi ngăn đã đóng").toBeNull();
    // The next record asks for itself.
    await press("Mở b");
    await type("b", SAID);
    await go(-1);
    expect(asks(), "lần sau không hỏi nữa").not.toBeNull();
  });

  it("a move forward asks too, and comes back the other way, in a browser that says where it stands", async () => {
    window.history.pushState(null, "", "/contacts");
    await go(-1);
    heard = [];
    const entries = Object.assign(new EventTarget(), { currentEntry: { index: 0 } });
    Object.defineProperty(window, "navigation", { configurable: true, value: entries });
    show();
    await press("Hỏi về a");
    await type("hỏi a", SAID);
    // The browser says it before it tells the page of its move.
    const moved = (from: number, to: number) => {
      entries.currentEntry = { index: to };
      const event = new Event("currententrychange");
      entries.dispatchEvent(
        Object.assign(event, { navigationType: "traverse", from: { index: from } }),
      );
    };
    window.addEventListener("popstate", () => moved(1, 0), { once: true, capture: true });
    moved(0, 1);
    await go(1);
    expect(asks(), "chữ đang gõ mất").not.toBeNull();
    expect(at(), "trang đã bị rời").toBe("/");
    await answer("Bỏ");
    expect(at()).toBe("/contacts");
  });
});

describe("in a browser, where the router came first", () => {
  /** What the router hears of the browser's moves. */
  let heard: string[] = [];
  let draw = () => {};
  /** The page as the router draws it. */
  function Routed() {
    const [, again] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
      draw = () => flushSync(again);
      return () => void (draw = () => {});
    }, []);
    return <Rows />;
  }
  // The router goes where the browser went and has the page drawn again before whoever came after it is told.
  withRouter(() => {
    heard.push(at());
    draw();
  });
  beforeEach(() => {
    heard = [];
    left = [];
    window.history.replaceState(null, "", "/contacts");
    window.history.pushState(null, "", "/");
    render(<Routed />);
  });
  const asks = () => screen.queryByRole("alertdialog", { name: "Bỏ chữ đang gõ?" });
  const answer = async (name: "Bỏ" | "Ở lại") => {
    await press(name);
    await rested();
  };

  it("back closes the open record, and the next one leaves the page", async () => {
    await press("Mở a");
    await go(-1);
    expect(title(), "Lùi mà hồ sơ không đóng").toBeNull();
    expect(at()).toBe("/");
    await go(-1);
    expect(at()).toBe("/contacts");
  });

  it("forward opens the record closed last, at its own address", async () => {
    await press("Mở a");
    await act(async () => door.current!.close());
    await rested();
    expect(heard, "bộ dẫn trang nghe một bước không ai bấm").toEqual([]);
    await go(1);
    expect(title(), "Tới mà hồ sơ không mở").toBe("Căn a");
    expect(at()).toBe("/?record=a");
    await go(-1);
    expect(frame()).toBeNull();
    expect(at()).toBe("/");
  });

  it("back with words typed asks before the router hears of it, and goes once the person agreed", async () => {
    await press("Mở a");
    await type("a", "[Tên] hẹn chiều");
    await go(-1);
    expect(asks(), "chữ đang gõ mất").not.toBeNull();
    expect(heard, "bộ dẫn trang đã nghe cú Lùi").toEqual([]);
    await answer("Ở lại");
    expect(note("a").value, "chữ đang gõ mất").toBe("[Tên] hẹn chiều");
    expect(at()).toBe("/?record=a");
    await go(-1);
    await answer("Bỏ");
    expect(heard).toEqual(["/"]);
    expect(title()).toBeNull();
    await go(-1);
    expect(at()).toBe("/contacts");
  });

  it("back once more while it asks goes", async () => {
    await press("Mở a");
    await type("a", "[Tên] hẹn chiều");
    await go(-1);
    await go(-1);
    expect(title()).toBeNull();
    expect(asks()).toBeNull();
    expect(at()).toBe("/");
  });

  it("the page is drawn again while the browser is on its way back to it: the list's own entry names no record", async () => {
    await press("Mở a");
    await type("a", "[Tên] hẹn chiều");
    const step = vi.spyOn(window.history, "go");
    const move = step.getMockImplementation() ?? History.prototype.go.bind(window.history);
    step.mockImplementation((by) => {
      move(by);
      if (by === 1) draw();
    });
    await go(-1);
    step.mockRestore();
    await answer("Bỏ");
    expect(title(), "mục của danh sách mang mã căn").toBeNull();
    expect(at()).toBe("/");
  });
});

describe("something else of a row in the same frame", () => {
  it("takes the place of the record: one frame, with «Đóng» alone at its head", async () => {
    show();
    await press("Mở a");
    await press("Hỏi về a");
    expect(
      document.querySelectorAll('[data-slot="record-panel"]'),
      "hai ngăn cùng mở",
    ).toHaveLength(1);
    expect(title()).toBe("Hỏi chủ a");
    await rested();
    expect(search()).toBe("");
    expect(screen.queryByRole("button", { name: "Sau" })).toBeNull();
    await press("Đóng");
    expect(frame()).toBeNull();
    expect((document.activeElement as HTMLElement).textContent).toBe("Hỏi về a");
  });

  it("takes the focus as it opens and as another row comes in its place, and gives it to the last one's row", async () => {
    show();
    await press("Hỏi về a");
    expect(document.activeElement).toBe(note("hỏi a"));
    screen.getByRole("button", { name: "Hỏi về b" }).focus();
    await press("Hỏi về b");
    expect(title()).toBe("Hỏi chủ b");
    expect(document.activeElement).toBe(note("hỏi b"));
    // Pressed again on the row it is of already: the screen only brings the person back to it.
    screen.getByRole("button", { name: "Hỏi về b" }).focus();
    await act(async () => door.current!.focus());
    expect(document.activeElement).toBe(note("hỏi b"));
    await press("Đóng");
    expect((document.activeElement as HTMLElement).textContent).toBe("Hỏi về b");
  });

  it("gives way to a record, after asking about its own words", async () => {
    show();
    await press("Hỏi về a");
    await type("hỏi a", "[Tên] còn bán không?");
    await press("Mở c");
    expect(title(), "chữ đang gõ mất").toBe("Hỏi chủ a");
    await press("Bỏ");
    expect(title()).toBe("Căn c");
    expect(left).toEqual(["hỏi a"]);
    // The frame is open still: the focus is the record's, not the row's that was asked about.
    expect((document.activeElement as HTMLElement).textContent).not.toBe("Hỏi về a");
    await act(async () => window.history.back());
    // The question is not what the browser's back brings up again.
    await waitFor(() => expect(frame()).toBeNull());
  });
});

describe("the frame that fades away", () => {
  const fading = () => document.querySelector<HTMLElement>('[data-slot="record-panel-leaving"]');

  it("no longer holds what stood in place of a record: opened again at once, it starts anew", async () => {
    show();
    await press("Hỏi về a");
    await type("hỏi a", "[Tên] còn bán không?");
    const fadeAway = holdFade();
    await press("Đóng");
    await press("Bỏ");
    expect(fading(), "khung không còn mờ dần").not.toBeNull();
    expect(fading()!.querySelector("h2")?.textContent).toBe("Hỏi chủ a");
    expect(screen.queryByLabelText("Ghi chú hỏi a"), "ô đã đóng vẫn sống trong khung").toBeNull();
    await press("Hỏi về a");
    expect(note("hỏi a").value).toBe("");
    await fadeAway();
  });
});

describe("how wide the frame may get", () => {
  const room = (width: number, margin = "0px") => {
    const region = document.querySelector<HTMLElement>("[data-record-region]")!;
    region.style.marginRight = margin;
    region.getBoundingClientRect = () => ({ width }) as DOMRect;
  };

  it("is measured against the list, the width it gave up to a pinned record included", () => {
    expect(regionRoom()).toBe(0);
    show();
    room(1184);
    expect(regionRoom(), "khung không đo theo danh sách").toBe(1184);
    room(704, "480px");
    expect(regionRoom(), "khung không đo theo danh sách").toBe(1184);
  });

  it.each([
    { window: 1440, room: 1184, inRecord: true },
    { window: 1024, room: 728, inRecord: true },
    { window: 768, room: 656, inRecord: true },
    { window: 767, room: 735, inRecord: false },
    { window: 360, room: 328, inRecord: false },
    { window: 1440, room: 0, inRecord: false },
  ])("a call at $window with a region of $room: in the record $inRecord", (at) => {
    expect(callAvailable(at.window, at.room)).toBe(at.inRecord);
  });
});
