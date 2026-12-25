// @vitest-environment jsdom
// Row 3i, AC-10 (E14): someone else changes the unit while a person's edits of it are on their way. One rule for every way
// to change a cell: what was pressed before their change was seen is not written over it; what is pressed after is.
//
// The table was written by hand before the code: the intention × how their change arrives × the write it arrives at.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { runDoorBatch } from "@/components/candidate/use-change";
import type { Listing } from "@/generated/ontology";
import { applyChange, type ListingChange, type ListingSaveDoor } from "@/modules/listings";
import { CELL_EDIT_COPY } from "@/modules/listings/ui/cell-edit-copy";

import {
  DETAIL_WORDS,
  DIRECTION_FIELD,
  FLOOR_FIELD,
  applyButton,
  cellOf,
  choose,
  desktopBrowser,
  editorOpen,
  flat,
  gridOf,
  listingOf,
  openCell,
  own,
  pasteOn,
  pick,
  shownIn,
  type Case,
} from "./support/bang-hang-du-cot";
import { hookOf, paste, typeIn } from "./support/bang-hang-du-cot-chong";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
beforeAll(desktopBrowser);
beforeEach(() => {
  vi.mocked(toast).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(cleanup);

const PRICE = "Listing.listPrice";
const FURNISHED = "Listing.furnished";
const FIELD = { T: FLOOR_FIELD, H: DIRECTION_FIELD, N: FURNISHED, G: PRICE } as const;
/** T: the floor, H: the direction, N: the furnishing, side by side on the grid; G: the price. */
type Cell = keyof typeof FIELD;
const FURNISHING = DETAIL_WORDS.furnishedValues;
/** What each cell shows: before anyone changed it, with the person's value, and with the other person's. */
const SHOWS: Record<Cell, { old: string; mine: string; theirs: string }> = {
  T: { old: "12", mine: "15", theirs: "18" },
  H: { old: "Đông", mine: "Tây", theirs: "Nam" },
  N: { old: FURNISHING.Furnished, mine: FURNISHING.Partially, theirs: FURNISHING.Unfurnished },
  G: { old: "3 tỷ", mine: "3,1 tỷ", theirs: "5 tỷ" },
};
const START: Listing = {
  ...listingOf({ code: "A", own: {} }),
  ...own("floor", "12", "Typed"),
  ...own("directionFaces", "Đông", "Typed"),
  furnished: "Furnished",
};
const A: Case = { code: "A", own: START, catalog: flat({ floor: "10", directionFaces: "Bắc" }) };
/** The other person's change touches every one of the four cells, so a write over it is always seen. */
const theirs = (l: Listing): Listing => ({
  ...l,
  ...own("floor", "18", "Typed"),
  ...own("directionFaces", "Nam", "Typed"),
  furnished: "Unfurnished",
  listPrice: 5_000_000_000,
  version: l.version + 1,
});

/**
 * How their change arrives, at the write numbered `at`:
 * `answer` — it landed before that write, which the server refuses as a conflict;
 * `page`   — it landed after that write was saved, and the page reads it before the write's answer comes back;
 * `own`    — nobody else changed anything: the page only reads the person's own save early (the control).
 */
type Arrival = "answer" | "page" | "own";

const cellOfChange = (change: ListingChange): string => {
  const said = JSON.stringify(change);
  if (change.field === "call") return "C";
  if (change.field === "listPrice") return "G";
  if (change.field === "standardStatus") return "S";
  if (said.includes("furnished")) return "N";
  if (said.includes("directionFaces")) return "H";
  if (said.includes("floor")) return "T";
  throw new Error(`lần ghi lạ: ${said}`);
};

/** A door that holds each save, checks the version as the server does, and lets the other person in at one write. */
function doorWith(arrival: Arrival, at: number, faults: readonly number[] = []) {
  let kept = START;
  let saves = 0;
  const sent: string[] = [];
  const waiting: (() => void)[] = [];
  const page = { read: (() => {}) as (l: Listing) => void };
  const door: ListingSaveDoor = {
    save: async ({ version, change }) => {
      await new Promise<void>((go) => waiting.push(go));
      sent.push(cellOfChange(change));
      saves += 1;
      if (faults.includes(saves)) return { kind: "fault" };
      const here = saves === at;
      if (here && arrival === "answer") kept = theirs(kept);
      if (version !== kept.version) return { kind: "conflict", current: kept };
      // A call that is only noted leaves the listing and its version as they are, as the server does.
      if (change.field === "call") return { kind: "saved", listing: kept };
      const next = applyChange(kept, change, "2026-12-24T02:00:00.000Z");
      if (!next.ok) return { kind: "invalid", why: next.why };
      kept = next.listing;
      if (here && arrival === "page") kept = theirs(kept);
      if (here && arrival !== "answer") page.read(kept);
      return { kind: "saved", listing: next.listing };
    },
  };
  const one = () => act(async () => waiting.shift()!());
  const letGo = async () => {
    while (waiting.length > 0) await one();
  };
  return { door, sent, page, one, letGo, kept: () => kept };
}

const buttons = (from: { mock: { calls: unknown[][] } }) =>
  from.mock.calls.flatMap((call) => {
    const action = (call[1] as { action?: { onClick: () => void } } | undefined)?.action;
    return action ? [action] : [];
  });
const pressUndo = async (n: number) =>
  act(async () => buttons(vi.mocked(toast) as never)[n]!.onClick());
const pressAgain = async () =>
  act(async () =>
    buttons(vi.mocked(toast.error) as never)
      .at(-1)!
      .onClick(),
  );

function open(arrival: Arrival, at: number, faults?: readonly number[]) {
  const held = doorWith(arrival, at, faults);
  const view = render(gridOf([A], { door: held.door, live: true }));
  held.page.read = (l) =>
    view.rerender(gridOf([{ ...A, own: l }], { door: held.door, live: true }));
  const container = view.container;
  const change: Record<Cell, () => Promise<void>> = {
    T: () => typeIn(container, "A", FLOOR_FIELD, SHOWS.T.mine),
    H: () => choose(container, "A", DIRECTION_FIELD, SHOWS.H.mine),
    N: () => choose(container, "A", FURNISHED, SHOWS.N.mine),
    G: () => typeIn(container, "A", PRICE, SHOWS.G.mine),
  };
  const shown = () =>
    Object.fromEntries(
      (Object.keys(FIELD) as Cell[]).map((c) => [c, shownIn(container, "A", FIELD[c])]),
    );
  return { ...held, container, change, shown };
}
type Open = ReturnType<typeof open>;

/**
 * The cells a notice names; a sentence writes the column's name in small letters. The undo of one cell names it by the
 * value it could not take back.
 */
const NAMES = { T: "tầng", H: "hướng", N: DETAIL_WORDS.furnished.toLocaleLowerCase("vi") } as const;
const named = (said: string): string =>
  (["T", "H", "N"] as const)
    .filter(
      (c) =>
        said.toLocaleLowerCase("vi").includes(NAMES[c]) ||
        (said.startsWith("Chưa hoàn tác được") && said.includes(`vẫn là ${SHOWS[c].mine}`)),
    )
    .join("");
const errors = () => vi.mocked(toast.error).mock.calls.map((c) => String(c[0]));

interface Row {
  at: number;
  /** The cells sent to the server, in order, from the start. */
  sent: string;
  /** The cells the notices of failure name. */
  failed: string;
}
interface Intention {
  name: string;
  run: (o: Open) => Promise<void>;
  /** How many writes it makes when nobody else changes the unit; none is left out then. */
  all: string;
  /** Which of the four cells the person's writes leave as they were before («old») or as theirs («mine»), alone. */
  alone: Partial<Record<Cell, "old" | "mine">>;
  answer: readonly Row[];
  page: readonly Row[];
}

const block = (o: Open, words: string) => paste(o.container, "A", FLOOR_FIELD, words);
const THREE = `${SHOWS.T.mine}\t${SHOWS.H.mine}\t${SHOWS.N.mine}`;

const TABLE: readonly Intention[] = [
  {
    name: "three cells, one after the other",
    run: async (o) => {
      await o.change.T();
      await o.change.H();
      await o.change.N();
      await o.letGo();
    },
    all: "THN",
    alone: { T: "mine", H: "mine", N: "mine" },
    answer: [
      { at: 1, sent: "T", failed: "THN" },
      { at: 2, sent: "TH", failed: "HN" },
      { at: 3, sent: "THN", failed: "N" },
    ],
    page: [
      { at: 1, sent: "T", failed: "HN" },
      { at: 2, sent: "TH", failed: "N" },
      { at: 3, sent: "THN", failed: "" },
    ],
  },
  {
    name: "undo of one cell, behind another cell's edit",
    run: async (o) => {
      await o.change.T();
      await o.letGo();
      await o.change.H();
      await pressUndo(0);
      await o.change.N();
      await o.letGo();
    },
    all: "THTN",
    alone: { T: "old", H: "mine", N: "mine" },
    answer: [
      { at: 2, sent: "TH", failed: "THN" },
      { at: 3, sent: "THT", failed: "TN" },
      { at: 4, sent: "THTN", failed: "N" },
    ],
    page: [
      { at: 2, sent: "TH", failed: "TN" },
      { at: 3, sent: "THT", failed: "N" },
      { at: 4, sent: "THTN", failed: "" },
    ],
  },
  {
    name: "undo of a block, last cell first",
    run: async (o) => {
      await block(o, THREE);
      await o.letGo();
      await pressUndo(0);
      await o.letGo();
    },
    all: "THNNHT",
    alone: { T: "old", H: "old", N: "old" },
    answer: [
      { at: 4, sent: "THNN", failed: "THN" },
      { at: 5, sent: "THNNH", failed: "TH" },
      { at: 6, sent: "THNNHT", failed: "T" },
    ],
    page: [
      { at: 4, sent: "THNN", failed: "TH" },
      { at: 5, sent: "THNNH", failed: "T" },
      { at: 6, sent: "THNNHT", failed: "" },
    ],
  },
];

const SHOWN_PRICE: Readonly<Record<number, string>> = {
  3_000_000_000: SHOWS.G.old,
  3_100_000_000: SHOWS.G.mine,
  5_000_000_000: SHOWS.G.theirs,
};
/** The page shows what the server keeps, and the server keeps theirs wherever they changed after the person did. */
function ends(o: Open, wants: Record<Cell, string>) {
  expect(o.shown(), "màn khác giá trị đã lưu").toEqual(wants);
  const l = o.kept();
  expect(
    [l.floor, l.directionFaces, FURNISHING[l.furnished!], SHOWN_PRICE[l.listPrice!]],
    "máy chủ giữ giá trị khác",
  ).toEqual([wants.T, wants.H, wants.N, wants.G]);
}
const all = (which: "old" | "mine" | "theirs"): Record<Cell, string> => ({
  T: SHOWS.T[which],
  H: SHOWS.H[which],
  N: SHOWS.N[which],
  G: SHOWS.G[which],
});

describe("someone else's change, seen after the press (E14)", () => {
  for (const intention of TABLE) {
    for (const arrival of ["answer", "page"] as const)
      for (const row of intention[arrival])
        it(`khac-${arrival}: ${intention.name}, at write ${row.at}`, async () => {
          const o = open(arrival, row.at);
          await intention.run(o);
          expect(o.sent.join(""), "các ô đã gửi").toBe(row.sent);
          expect(
            (["T", "H", "N"] as const)
              .filter((c) => errors().some((e) => named(e).includes(c)))
              .join(""),
            "các ô lời báo kể tên",
          ).toBe(row.failed);
          ends(o, all("theirs"));
        });
    it(`khac-khong-ai: ${intention.name}, the page only reads the person's own saves early`, async () => {
      for (let at = 1; at <= intention.all.length; at += 1) {
        const o = open("own", at);
        await intention.run(o);
        expect(o.sent.join(""), `lần ${at}`).toBe(intention.all);
        expect(errors(), `lần ${at}`).toEqual([]);
        ends(o, {
          ...all("old"),
          ...Object.fromEntries(
            Object.entries(intention.alone).map(([c, v]) => [c, SHOWS[c as Cell][v]]),
          ),
        });
        cleanup();
        vi.mocked(toast).mockClear();
      }
    });
  }

  // A pasted block says how many cells were left, not which: its lines are counted.
  for (const [arrival, at, sent, notice] of [
    ["answer", 1, "T", "Chưa"],
    ["answer", 2, "TH", "1 "],
    ["answer", 3, "THN", "2 "],
    ["page", 1, "T", "1 "],
    ["page", 2, "TH", "2 "],
    ["page", 3, "THN", "3 "],
    ["own", 1, "THN", "3 "],
    ["own", 2, "THN", "3 "],
    ["own", 3, "THN", "3 "],
  ] as const)
    it(`khac-khoi-${arrival}: a pasted block, at write ${at}`, async () => {
      const o = open(arrival, at);
      await block(o, THREE);
      await o.letGo();
      expect(o.sent.join(""), "các ô đã gửi").toBe(sent);
      const said = [...vi.mocked(toast).mock.calls.map((c) => String(c[0])), ...errors()];
      expect(said).toHaveLength(1);
      expect(said[0]).toContain(notice);
      ends(
        o,
        arrival === "own"
          ? { ...all("old"), T: SHOWS.T.mine, H: SHOWS.H.mine, N: SHOWS.N.mine }
          : all("theirs"),
      );
    });

  // One notice of the block and one of the price, each saying whether it was saved.
  for (const [arrival, at, sent, blockSays, priceFails] of [
    ["answer", 1, "T", "Chưa", true],
    ["answer", 2, "TG", "1 ", true],
    ["answer", 3, "TGH", "1 ", false],
    ["page", 1, "T", "1 ", true],
    ["page", 2, "TG", "1 ", false],
    ["page", 3, "TGH", "2 ", false],
    ["own", 1, "TGH", "2 ", false],
    ["own", 2, "TGH", "2 ", false],
    ["own", 3, "TGH", "2 ", false],
  ] as const)
    it(`khac-xen-${arrival}: the price edited in the middle of a block, at write ${at}`, async () => {
      const o = open(arrival, at);
      await block(o, `${SHOWS.T.mine}\t${SHOWS.H.mine}`);
      await o.change.G();
      await o.letGo();
      expect(o.sent.join(""), "các ô đã gửi").toBe(sent);
      const said = [...vi.mocked(toast).mock.calls.map((c) => String(c[0])), ...errors()];
      const ofPrice = said.filter((e) => e.includes(SHOWS.G.mine));
      expect([said.length, ofPrice.length], "mỗi việc một lời báo").toEqual([2, 1]);
      expect(errors().includes(ofPrice[0]!), "giá báo chưa lưu").toBe(priceFails);
      expect(
        said.find((e) => e !== ofPrice[0]),
        "khối",
      ).toContain(blockSays);
      ends(
        o,
        arrival === "own"
          ? { ...all("old"), T: SHOWS.T.mine, H: SHOWS.H.mine, G: SHOWS.G.mine }
          : all("theirs"),
      );
    });

  // Pressed once their change is on the screen, the person knows what they write over.
  it("khac-da-thay: an undo pressed after their change was seen is sent", async () => {
    for (const arrival of ["answer", "page"] as const) {
      const o = open(arrival, 2);
      await o.change.T();
      await o.letGo();
      await o.change.H();
      await o.letGo();
      await pressUndo(0);
      await o.letGo();
      expect(o.sent.join(""), arrival).toBe("THT");
      ends(o, { ...all("theirs"), T: SHOWS.T.old });
      cleanup();
      vi.mocked(toast).mockClear();
    }
  });

  it("khac-thu-lai: «Thử lại» after a block's undo met their change sends exactly the cells it named", async () => {
    for (const [arrival, at, left] of [
      ["answer", 4, "NHT"],
      ["answer", 5, "HT"],
      ["answer", 6, "T"],
      ["page", 4, "HT"],
      ["page", 5, "T"],
    ] as const) {
      const o = open(arrival, at);
      await block(o, THREE);
      await o.letGo();
      await pressUndo(0);
      await o.letGo();
      const before = o.sent.length;
      await pressAgain();
      await o.letGo();
      expect(o.sent.slice(before).join(""), `${arrival} ${at}`).toBe(left);
      const back = Object.fromEntries([...left].map((c) => [c, SHOWS[c as Cell].old]));
      ends(o, { ...all("theirs"), ...back });
      cleanup();
      vi.mocked(toast).mockClear();
      vi.mocked(toast.error).mockClear();
    }
  });

  it("khac-thu-lai-chua-thay: «Thử lại» pressed before their change is on the screen writes nothing over it", async () => {
    for (const [name, arrival, make, faults, at, sent] of [
      // One cell's undo fails, then a price is on its way and meets their change behind which «Thử lại» waits.
      ["một ô", "answer", (o: Open) => o.change.T(), [2], 3, "TTG"],
      ["một ô", "page", (o: Open) => o.change.T(), [2], 3, "TTG"],
      ["khối", "answer", (o: Open) => block(o, THREE), [4, 5, 6], 7, "THNNHTG"],
      ["khối", "page", (o: Open) => block(o, THREE), [4, 5, 6], 7, "THNNHTG"],
    ] as const) {
      const o = open(arrival, at, faults);
      await make(o);
      await o.letGo();
      await pressUndo(0);
      await o.letGo();
      await o.change.G();
      await pressAgain();
      await o.letGo();
      expect(o.sent.join(""), `${name}, ${arrival}`).toBe(sent);
      ends(o, all("theirs"));
      cleanup();
      vi.mocked(toast).mockClear();
      vi.mocked(toast.error).mockClear();
    }
  });

  it("khac-cua-chung: the shared batch does the same with and without being told of a press", async () => {
    const run = async (undoing?: () => void) => {
      vi.mocked(toast).mockClear();
      vi.mocked(toast.error).mockClear();
      const log: string[] = [];
      const answers = ["saved", "saved", "saved", "fault", "saved"] as const;
      const go = (what: string) => async () => {
        log.push(what);
        return answers[log.length - 1]!;
      };
      await runDoorBatch({
        writes: ["1", "2"].map((n) => ({ what: n, write: go(`ghi ${n}`), undo: go(`về ${n}`) })),
        done: (saved) => `xong ${saved}`,
        partly: () => "một phần",
        noneSaved: () => "không ô nào",
        undone: (count) => `đã về ${count}`,
        undoFailed: (still, why) => `chưa về ${still.join()} ${why}`,
        ...(undoing ? { undoing } : {}),
      });
      await pressUndo(0);
      await pressAgain();
      const said = [vi.mocked(toast), vi.mocked(toast.error)].map((t) =>
        t.mock.calls.map((c) => c[0]),
      );
      return { log, said };
    };
    const told = vi.fn();
    const plain = await run();
    expect(plain.log).toEqual(["ghi 1", "ghi 2", "về 2", "về 1", "về 1"]);
    expect(plain.said).toEqual([["xong 2", "đã về 2"], ["chưa về 1 fault"]]);
    expect(await run(told)).toEqual(plain);
    expect(told, "một lần cho mỗi lần bấm").toHaveBeenCalledTimes(2);
  });

  // What a person opens before the other's change is seen — a cell's editor, the paste preview, the dialog of a status
  // move — was filled from what they saw then. `own` is the control: only their own save arrives meanwhile.
  const input = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
  const typeOver = (words: string) =>
    act(async () => void fireEvent.change(input(), { target: { value: words } }));
  const enter = () => act(async () => void fireEvent.keyDown(input(), { key: "Enter" }));
  const pressAway = () =>
    act(async () => {
      fireEvent.pointerDown(document.body);
      fireEvent.mouseDown(document.body);
      fireEvent.pointerUp(document.body);
      fireEvent.mouseUp(document.body);
      fireEvent.click(document.body);
      await new Promise((done) => setTimeout(done, 5));
    });

  for (const c of ["T", "G"] as const)
    for (const arrival of ["answer", "page", "own"] as const) {
      it(`khac-o-mo-khong-go: ${c} open and nothing typed, pressed away, ${arrival}`, async () => {
        const o = open(arrival, 1);
        await o.change.H();
        await openCell(o.container, "A", FIELD[c]);
        await o.letGo();
        vi.mocked(toast.error).mockClear();
        await pressAway();
        await o.letGo();
        expect(editorOpen(), "ô sửa đã đóng").toBe(false);
        expect(o.sent.join("")).toBe("H");
        expect(errors()).toEqual([]);
        ends(o, arrival === "own" ? { ...all("old"), H: SHOWS.H.mine } : all("theirs"));
      });
      it(`khac-o-mo-da-go: ${c} typed in an editor opened before, ${arrival}`, async () => {
        const o = open(arrival, 1);
        await o.change.H();
        await openCell(o.container, "A", FIELD[c]);
        await typeOver(SHOWS[c].mine);
        await o.letGo();
        vi.mocked(toast.error).mockClear();
        await enter();
        // A price far from the one now on the page is asked about once more before it goes.
        const sure = [
          ...document.querySelectorAll<HTMLElement>('[data-slot="cell-editor"] button'),
        ];
        const yes = sure.find((b) => b.textContent === CELL_EDIT_COPY.changePrice);
        if (yes) await act(async () => void fireEvent.click(yes));
        await o.letGo();
        expect(o.sent.join("")).toBe(arrival === "own" ? `H${c}` : "H");
        expect(errors()).toHaveLength(arrival === "own" ? 0 : 1);
        ends(
          o,
          arrival === "own"
            ? { ...all("old"), H: SHOWS.H.mine, [c]: SHOWS[c].mine }
            : all("theirs"),
        );
      });
    }

  // The person's own edit that failed while its cell was open again is no one else's change: Enter sends it once more,
  // as do the same words typed again; pressing away with nothing typed does not.
  for (const c of ["T", "G"] as const)
    for (const [how, again] of [
      ["Enter", true],
      ["gõ lại rồi bấm ra ngoài", true],
      ["chỉ bấm ra ngoài", false],
    ] as const)
      it(`khac-o-mo-gui-lai: ${c} open on an edit of one's own that then fails, ${how}`, async () => {
        const o = open("own", 9, [1]);
        await o.change[c]();
        await openCell(o.container, "A", FIELD[c]);
        const words = input().value;
        await o.letGo();
        if (how === "Enter") await enter();
        else {
          if (again) {
            await typeOver(`${words}1`);
            await typeOver(words);
          }
          await pressAway();
        }
        await o.letGo();
        expect(editorOpen(), "ô sửa đã đóng").toBe(false);
        expect(o.sent.join("")).toBe(again ? `${c}${c}` : c);
        ends(o, again ? { ...all("old"), [c]: SHOWS[c].mine } : all("old"));
      });

  for (const c of ["T", "G"] as const)
    it(`khac-o-sang-o: an editor goes straight from a price to ${c} of another unit and starts afresh there`, async () => {
      const B: Case = {
        ...A,
        code: "B",
        own: { ...START, id: "id-B", unitNumber: "B", version: 4 },
      };
      const sent: string[] = [];
      const door: ListingSaveDoor = {
        save: async ({ id, version, change }) => {
          sent.push(`${id}@${version}:${cellOfChange(change)}`);
          const next = applyChange({ ...START, id, version }, change, "2026-12-24T02:00:00.000Z");
          return next.ok
            ? { kind: "saved", listing: { ...next.listing, version: version + 1 } }
            : { kind: "invalid", why: next.why };
        },
      };
      const { container } = render(gridOf([A, B], { door, live: true }));
      await openCell(container, "A", PRICE);
      await typeOver("abc");
      // A price not understood keeps its editor open; a double click opens the other unit's cell from there.
      const other = cellOf(container, "B", FIELD[c]);
      await act(async () => {
        fireEvent.pointerDown(other);
        fireEvent.mouseDown(other);
        fireEvent.pointerUp(other);
        fireEvent.mouseUp(other);
        fireEvent.click(other);
        await new Promise((done) => setTimeout(done, 5));
      });
      await act(async () => void fireEvent.doubleClick(other));
      expect(input().getAttribute("aria-label"), "ô sửa sang căn B").toContain("căn B");
      expect(input().value, "ô của căn B giữ chữ gõ ở căn A").not.toBe("abc");
      await typeOver(SHOWS[c].mine);
      await enter();
      expect(sent).toEqual([`id-B@4:${c}`]);
      expect(errors()).toEqual([]);
    });

  for (const arrival of ["answer", "page", "own"] as const) {
    it(`khac-o-mo-chon: a value picked from a list opened before, ${arrival}`, async () => {
      const o = open(arrival, 1);
      await o.change.T();
      await openCell(o.container, "A", DIRECTION_FIELD);
      await o.letGo();
      vi.mocked(toast.error).mockClear();
      await pick(SHOWS.H.mine);
      await o.letGo();
      expect(o.sent.join("")).toBe(arrival === "own" ? "TH" : "T");
      expect(errors()).toHaveLength(arrival === "own" ? 0 : 1);
      ends(
        o,
        arrival === "own" ? { ...all("old"), T: SHOWS.T.mine, H: SHOWS.H.mine } : all("theirs"),
      );
    });

    it(`khac-xem-truoc: a block applied from a preview opened before, ${arrival}`, async () => {
      const o = open(arrival, 1);
      await o.change.G();
      await pasteOn(o.container, "A", FLOOR_FIELD, THREE);
      await o.letGo();
      vi.mocked(toast.error).mockClear();
      await act(async () => void fireEvent.click(applyButton()));
      await o.letGo();
      expect(o.sent.join("")).toBe(arrival === "own" ? "GTHN" : "G");
      expect(errors()).toHaveLength(arrival === "own" ? 0 : 1);
      ends(o, arrival === "own" ? all("mine") : all("theirs"));
    });

    it(`khac-hop-hoi: a status move answered in a dialog opened before, ${arrival}`, async () => {
      const o = open(arrival, 1);
      await o.change.T();
      await openCell(o.container, "A", "Listing.standardStatus");
      await act(
        async () =>
          void fireEvent.click(document.querySelector('[data-status-option="Withdrawn"]')!),
      );
      await o.letGo();
      vi.mocked(toast.error).mockClear();
      const dialog = document.querySelector('[data-slot="status-dialog"]')!;
      await act(async () => void fireEvent.click(dialog.querySelector('[role="radio"]')!));
      const submit = [...dialog.querySelectorAll("button")].find(
        (b) => b.textContent === CELL_EDIT_COPY.changeStatus,
      )!;
      await act(async () => void fireEvent.click(submit));
      await o.letGo();
      expect(o.sent.join("")).toBe(arrival === "own" ? "TS" : "T");
      expect(errors()).toHaveLength(arrival === "own" ? 0 : 1);
      expect(o.kept().standardStatus).toBe(arrival === "own" ? "Withdrawn" : START.standardStatus);
    });
  }

  it("khac-goi-chi-ghi: a call that is only noted keeps the version; the edits behind a conflict still end", async () => {
    const held = doorWith("answer", 2);
    const { result, unmount } = hookOf(A, held);
    const noted = result.current.writeListing(
      "id-A",
      { field: "call", outcome: "NoAnswer" },
      "2026-12-24T01:00:00.000Z",
    );
    await held.letGo();
    expect(await noted).toBe("saved");
    act(() => {
      result.current.revertAttribute("id-A", FLOOR_FIELD);
      result.current.revertAttribute("id-A", DIRECTION_FIELD);
    });
    await held.letGo();
    expect(held.sent.join("")).toBe("CT");
    expect(result.current.rows[0]!["Unit.floor"]).toBe("18");
    unmount();
  });

  // «Đưa lên bảng hàng» goes through the record's own door call; here through the hook the record uses.
  it("khac-san-sang: the record's «ready» behind a cell's edit is not sent over their change; pressed after, it is", async () => {
    for (const arrival of ["answer", "page"] as const) {
      const held = doorWith(arrival, 1);
      const { result, rerender, pageOf, unmount } = hookOf(A, held);
      held.page.read = (l) => rerender(pageOf(l));
      const ready = () =>
        result.current.writeListing(
          "id-A",
          { field: "standardStatus", standardStatus: "Hold" },
          "2026-12-24T01:00:00.000Z",
          "record-ready",
        );
      act(() => result.current.revertAttribute("id-A", FLOOR_FIELD));
      let first!: Promise<string>;
      act(() => void (first = ready()));
      await held.letGo();
      expect([await first, held.sent.join("")], arrival).toEqual(["conflict", "T"]);
      act(() => void (first = ready()));
      await held.letGo();
      expect([await first, held.sent.join("")], arrival).toEqual(["saved", "TS"]);
      expect(held.kept().floor, arrival).toBe("18");
      unmount();
    }
  });
});
