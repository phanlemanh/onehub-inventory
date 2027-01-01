// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-7): «Đã gửi» shows what went to buyers through the brokerage's own account. Six columns, newest
// first; a row opens the very words that went, which unit is which number, and the way to the conversation. The door is a stand-in here.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { formatByKind } from "@/lib/format";
import { SessionRoles } from "@/modules/identity/ui";
import type { SentRecord, SentRow } from "@/modules/messaging/sent";
import { UnitPresses } from "@/modules/messaging/ui/send/presses";
import { SentRecordBody } from "@/modules/messaging/ui/sent/sent-record";
import { sentColumns, sentGridRows } from "@/modules/messaging/ui/sent/sent-rows";
import { SentUnits } from "@/modules/messaging/ui/sent/sent-units";

import { tallGridViewport } from "./virtual-viewport";

const again = vi.hoisted(() => ({ read: 0 }));
vi.mock("next/navigation", async (orig) => ({
  ...(await orig<object>()),
  useRouter: () => ({ refresh: () => (again.read += 1), push: () => {}, replace: () => {} }),
}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
beforeEach(() => {
  again.read = 0;
  window.history.replaceState(null, "", "/sent");
});
afterEach(cleanup);

const row = (over: Partial<SentRow>): SentRow => ({
  entryId: "e1",
  conversationId: "talk-m",
  contactId: "m",
  buyer: "[Tên] M",
  sentAt: "2026-12-24T09:30:00+07:00",
  sender: "[Tên] K",
  units: 3,
  outcome: "delivered",
  ...over,
});
const M = row({ repliedAt: "2026-12-24T10:05:00+07:00" });
const M2 = row({
  ...{ entryId: "e2", conversationId: "talk-m2", contactId: "m2", buyer: "[Tên] M2" },
  ...{ sentAt: "2026-12-25T08:00:00+07:00", units: 1, outcome: "not-sent" as const },
});
const record = (of: SentRow, over: Partial<SentRecord> = {}): SentRecord => ({
  ...of,
  text: "Em gửi anh 3 căn.\n\n1. Vinhomes Ocean Park 2\nGiá 3,2 tỷ\n\n2. Masteri\nGiá 4,1 tỷ",
  words: "Em gửi anh 3 căn.",
  // Not in the order the buyer saw them: the screen goes by the number, never by the place in the answer.
  cards: [
    { position: 2, listingId: "l2", code: "S1.01-1303" },
    { position: 1, listingId: "l1", code: "S1.03-0703" },
  ],
  ...over,
});
type Read = (entryId: string) => Promise<SentRecord | "gone" | null>;
let asked: string[] = [];
const draw = (rows: readonly SentRow[], read: Read = async () => record(M), failed = false) => {
  asked = [];
  return render(
    <SessionRoles roles={["BuyerAgent"]}>
      <SentUnits
        rows={failed ? null : rows}
        read={(id) => {
          asked.push(id);
          return read(id);
        }}
      />
    </SessionRoles>,
  );
};
const press = (what: HTMLElement) => act(async () => void fireEvent.click(what));
const open = (buyer: string) => press(screen.getByRole("link", { name: buyer }));
const said = () => document.body.textContent;

describe("the list", () => {
  it("six columns in the order of the design", () => {
    expect(sentColumns().map((c) => [c.header, c.kind])).toEqual([
      ["Khách", "person"],
      ["Kết quả", "status"],
      ["Khách trả lời", "datetime"],
      ["Gửi lúc", "datetime"],
      ["Số căn", "count"],
      ["Người gửi", "text"],
    ]);
  });

  it("newest first, whatever the order they came in, and each value under its own column", () => {
    const fields = sentColumns().map((c) => c.field);
    const rows = sentGridRows([M, M2]).map((r) => [r.id, ...fields.map((f) => r[f])]);
    expect(rows, "not the newest first").toEqual([
      ["e2", "[Tên] M2", "not-sent", null, "2026-12-25T08:00:00+07:00", 1, "[Tên] K"],
      [
        ...["e1", "[Tên] M", "delivered", "2026-12-24T10:05:00+07:00"],
        ...["2026-12-24T09:30:00+07:00", 3, "[Tên] K"],
      ],
    ]);
  });

  describe("sorted and filtered by each of its columns", () => {
    const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
    const three = [
      row({ buyer: "[Tên] M", sentAt: daysAgo(20.5), repliedAt: daysAgo(19.5), units: 3 }),
      row({
        ...{ entryId: "e2", buyer: "[Tên] M2", sentAt: daysAgo(10.5), sender: "[Tên] T" },
        ...{ units: 1, outcome: "not-sent" as const },
      }),
      row({
        ...{ entryId: "e10", buyer: "[Tên] M10", sentAt: daysAgo(2.5), repliedAt: daysAgo(1.5) },
        ...{ units: 10, outcome: "unclear" as const, sender: "[Tên] K2" },
      }),
    ];
    /** Written before any of it is read: whom the rows are for, going up and going down, and once the column is filtered. */
    const COLUMNS: Record<string, { up: string; down: string; by: string; left: string }> = {
      Khách: { up: "M M2 M10", down: "M10 M2 M", by: "m2", left: "M2" },
      // As the words read, not as they are kept: Chưa đi, Chưa rõ, Đã chuyển.
      "Kết quả": { up: "M2 M10 M", down: "M M10 M2", by: "Chưa rõ", left: "M10" },
      // Whoever has not answered stands last both ways.
      "Khách trả lời": { up: "M M10 M2", down: "M10 M M2", by: ">14", left: "M" },
      "Gửi lúc": { up: "M M2 M10", down: "M10 M2 M", by: "<5", left: "M10" },
      "Số căn": { up: "M2 M M10", down: "M10 M M2", by: ">=3", left: "M10 M" },
      "Người gửi": { up: "M M10 M2", down: "M2 M10 M", by: "k2", left: "M10" },
    };
    const listed = () =>
      [...document.querySelectorAll("tbody tr[data-row-id]")]
        .map((tr) => /\[Tên\] (M\d*)/.exec(tr.textContent ?? "")?.[1])
        .join(" ");
    const head = (header: string) =>
      screen
        .getAllByRole("columnheader")
        .find((th) => within(th).queryAllByRole("button", { name: header }).length > 0)!;
    const sort = async (header: string, way: string) => {
      const menu = within(head(header)).getAllByRole("button", { name: header })[0]!;
      await act(async () => {
        fireEvent.pointerDown(menu, { button: 0, pointerType: "mouse" });
        fireEvent.mouseDown(menu, { button: 0 });
        fireEvent.click(menu);
      });
      await press(await screen.findByRole("menuitem", { name: way }));
    };
    const filter = async (header: string, by: string) => {
      const box = within(head(header)).queryByRole("textbox");
      if (box) return act(async () => void fireEvent.change(box, { target: { value: by } }));
      await press(head(header).querySelector<HTMLElement>('[data-slot="column-filter"] button')!);
      await press(await screen.findByRole("button", { name: new RegExp(`^${by}( ?\\d+)?$`) }));
    };

    it("the table names every column", () => {
      expect(sentColumns().map((c) => c.header)).toEqual(Object.keys(COLUMNS));
    });
    it.each(Object.entries(COLUMNS))("«%s»", async (header, { up, down, by, left }) => {
      draw(three);
      expect(listed()).toBe("M10 M2 M");
      await sort(header, "Tăng dần");
      expect(listed(), `«${header}» going up`).toBe(up);
      await sort(header, "Giảm dần");
      expect(listed(), `«${header}» going down`).toBe(down);
      cleanup();
      draw(three);
      await filter(header, by);
      expect(listed(), `«${header}» filtered by ${by}`).toBe(left);
    });
  });

  it("opens in the state the sample company was asked for; «Thử lại» brings the rows back and asks no server", async () => {
    const many = Array.from({ length: 9 }, (_, n) =>
      row({ entryId: `e${n}`, buyer: `[Tên] ${n}` }),
    );
    const links = () => screen.queryAllByRole("link", { name: /^\[Tên\] \d$/ }).length;
    for (const [asked, seen] of [
      ["error", 0],
      ["partial", 7],
      ["forbidden", 0],
    ] as const) {
      const { container } = render(<SentUnits rows={many} read={async () => null} asked={asked} />);
      expect(container.querySelectorAll(`[data-kind="${asked}"]`), asked).toHaveLength(1);
      expect(links(), asked).toBe(seen);
      const retry = screen.queryByRole("button", { name: "Thử lại" });
      expect(retry === null, asked).toBe(asked === "forbidden");
      if (retry) {
        await press(retry);
        expect(links(), `${asked}: the rows did not come back`).toBe(9);
      }
      cleanup();
    }
    expect(again.read).toBe(0);
  });

  it("a press whose answer was lost is let go once its message is seen here, and not for another one", async () => {
    const what = { contactId: "m", listingIds: ["l1"], words: "Em gửi anh" };
    const lost = await new UnitPresses("k").press(what);
    lost.lost();
    const next = async () => (await new UnitPresses("k").press(what)).id;
    draw([row({ press: "another-press" }), M2]);
    expect(await next(), "a press nobody saw was forgotten").toBe(lost.id);
    cleanup();
    draw([M2, row({ press: lost.id })]);
    expect(await next(), "a message sent on purpose was swallowed").not.toBe(lost.id);
    sessionStorage.clear();
  });

  it("says every outcome in words, and what still needs somebody stands out", () => {
    const outcome = sentColumns()[1]!;
    expect(outcome.valueLabels).toEqual({
      sending: "Đang gửi",
      delivered: "Đã chuyển",
      "not-sent": "Chưa đi",
      unclear: "Chưa rõ",
    });
    expect(outcome.valueTones).toEqual({
      delivered: "done",
      "not-sent": "waiting",
      unclear: "waiting",
    });
  });

  it("nothing sent yet: says so, that a copy is not kept here, and leads to Inventory", () => {
    draw([]);
    expect(said()).toContain("Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây.");
    expect(screen.getByRole("link", { name: "Mở Bảng hàng" }).getAttribute("href")).toBe(
      "/inventory",
    );
  });

  it("a list that could not be read is not an empty one, and is asked for again", async () => {
    draw([], undefined, true);
    expect(said()).not.toContain("Chưa gửi căn nào");
    await press(screen.getByRole("button", { name: "Thử lại" }));
    expect(again.read).toBe(1);
  });
});

describe("one of them opened", () => {
  it("shows the very words that went, each unit by its number, and the way to that conversation", async () => {
    draw([M, M2], async (id) => (id === "e1" ? record(M) : null));
    await open("[Tên] M");
    expect(asked).toEqual(["e1"]);
    expect(document.querySelector("[data-slot=sent-text]")!.textContent).toBe(record(M).text);
    const units = within(document.querySelector<HTMLElement>("[data-slot=sent-units]")!);
    expect(units.getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Căn 1: S1.03-0703", "/inventory?record=l1"],
      ["Căn 2: S1.01-1303", "/inventory?record=l2"],
    ]);
    expect(screen.getByRole("link", { name: "Mở cuộc trò chuyện" }).getAttribute("href")).toContain(
      "talk-m",
    );
    expect(said()).toContain(formatByKind("datetime", M.repliedAt));
    expect(screen.queryByRole("link", { name: "Soạn lại" })).toBeNull();
  });

  it("the way to the conversation stays at the foot of the record, and the units have a head of their own", async () => {
    draw([M], async () => record(M));
    await open("[Tên] M");
    const way = screen.getByRole("link", { name: "Mở cuộc trò chuyện" });
    expect(way.closest("[data-slot=record-panel-footer]"), "it scrolls away").not.toBeNull();
    expect(way.closest("[data-slot=sent-units-record]"), "it stands twice").toBeNull();
    const head = screen.getByRole("heading", { name: "Căn trong tin" });
    expect(head.parentElement!.querySelector("[data-slot=sent-units]")).not.toBeNull();
  });

  it("did not go because a unit moved: names that unit, and offers to compose it again", async () => {
    const moved = record(M2, {
      why: "unit-changed",
      cards: [
        { position: 1, listingId: "l1", code: "S1.03-0703" },
        { position: 2, listingId: "l2", code: "S1.01-1303", moved: "unit-changed" },
      ],
    });
    draw([M2], async () => moved);
    await open("[Tên] M2");
    expect(said()).toContain("Chưa đi: căn S1.01-1303 vừa đổi.");
    expect(screen.getByRole("link", { name: "Soạn lại" }).getAttribute("href")).toBe(
      "/inventory?compose=e2",
    );
  });

  it("did not go for another reason: says that one, and offers no composing", async () => {
    draw([M2], async () => record(M2, { why: "offline" }));
    await open("[Tên] M2");
    expect(document.querySelector("[data-slot=sent-why]")!.textContent).toMatch(/^Chưa đi/);
    expect(said()).not.toContain("vừa đổi");
    expect(screen.queryByRole("link", { name: "Soạn lại" })).toBeNull();
  });

  it("whether it went is not known: says where to look before sending again", async () => {
    const unclear = row({ outcome: "unclear" });
    draw([unclear], async () => record(unclear));
    await open("[Tên] M");
    expect(said()).toContain(
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
    );
  });

  it("could not be read: says so with a way to ask again; the second answer is drawn", async () => {
    let first = true;
    draw([M], async () => {
      if (!first) return record(M);
      first = false;
      return null;
    });
    await open("[Tên] M");
    expect(document.querySelector("[data-slot=sent-text]")).toBeNull();
    const again = screen.getByRole("button", { name: "Thử lại" });
    // No state of the table shows it, so the browser never measures it.
    expect(again.closest('[data-slot="touch-target"]'), "too small for a finger").not.toBeNull();
    await press(again);
    expect(asked).toEqual(["e1", "e1"]);
    expect(document.querySelector("[data-slot=sent-text]")!.textContent).toBe(record(M).text);
  });

  it("no longer theirs since the list was read: nothing of the message is shown, and there is nothing to retry", async () => {
    draw([M], async () => "gone");
    await open("[Tên] M");
    expect(document.querySelector("[data-slot=sent-text]")).toBeNull();
    expect(screen.queryByRole("link", { name: "Mở cuộc trò chuyện" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Thử lại" })).toBeNull();
    expect(said()).toContain("Bạn không còn đọc được lần gửi này.");
  });

  it("an answer for the row opened before is not drawn under the next one, in either order", async () => {
    const late: Record<string, (r: SentRecord) => void> = {};
    const read: Read = (id) => new Promise((done) => (late[id] = done));
    // The body alone: the panel around it draws itself anew for each row, which would hide a mistake here.
    const [m2, m] = sentGridRows([M, M2]);
    const body = (of: typeof m) => <SentRecordBody row={of!} columns={sentColumns()} read={read} />;
    const { rerender } = render(body(m));
    rerender(body(m2));
    await act(async () => late.e1!(record(M, { text: "tin của M" })));
    expect(document.querySelector("[data-slot=sent-text]")).toBeNull();
    await act(async () => late.e2!(record(M2, { text: "tin của M2" })));
    expect(document.querySelector("[data-slot=sent-text]")!.textContent).toBe("tin của M2");
  });
});
