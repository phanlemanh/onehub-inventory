// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung (decision 0024, points 1 to 3): the one record frame of the app beside a list that is not a
// grid. It opens, walks, asks and closes there as beside a grid, it holds one thing at a time, and it measures its width
// against the list. Pinned red messages: «hai ngăn cùng mở», «chữ đang gõ mất», «khung không đo theo danh sách».
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ListRecord, type ListRecordDoor } from "@/components/candidate/list-record";
import { callAvailable, regionRoom } from "@/components/candidate/record-pin";
import { useRecordLeave } from "@/components/candidate/record-panel";

import { setWidth } from "../hom-nay-kho";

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

function show(more: { onDraft?: () => void; onOpen?: (id: string) => void } = {}) {
  left = [];
  render(<Rows {...more} />);
}

describe("the record of a row, beside the list", () => {
  it("opens in the app's one frame, in the page address, with the list still in use", async () => {
    show();
    expect(frame()).toBeNull();
    await press("Mở b");
    expect(title()).toBe("Căn b");
    expect(search()).toBe("?record=b");
    // Not modal: the rows stay in the accessibility tree and take a press.
    expect(frame()!.closest('[role="dialog"]')?.getAttribute("aria-modal")).toBe("false");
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

  it("closes from the screen without a question, in the same address entry, and gives the focus to the row", async () => {
    show();
    await press("Mở b");
    await type("b", "đã lưu rồi");
    const entries = window.history.length;
    await act(async () => door.current!.close());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(frame()).toBeNull();
    expect(search()).toBe("");
    expect(window.history.length).toBe(entries);
    expect((document.activeElement as HTMLElement).dataset["row"]).toBe("b");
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
    await press("Đóng");
    await press("Bỏ");
    expect(fading(), "khung không còn mờ dần").not.toBeNull();
    expect(fading()!.querySelector("h2")?.textContent).toBe("Hỏi chủ a");
    expect(screen.queryByLabelText("Ghi chú hỏi a"), "ô đã đóng vẫn sống trong khung").toBeNull();
    await press("Hỏi về a");
    expect(note("hỏi a").value).toBe("");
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
