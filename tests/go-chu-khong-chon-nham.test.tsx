// @vitest-environment jsdom
// Row go-chu-khong-chon-nham: the lists that save on a press, in a cell of a grid and on a phone. Typing never chooses. The keys are
// pressed as a browser presses them (Space on a button is a click when the key comes up, Enter one when it goes down); the
// real browser does the same scenes in tests/e2e/go-chu-khong-chon-nham.spec.ts.
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CellEditor } from "@/components/candidate/cell-editor";
import type { CellEditSession, GridRow } from "@/components/candidate/data-region";
import { LABELS } from "@/generated/labels";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import { useLayerCellEdit } from "@/modules/company-config/ui/layer-cell-edit";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { ListingCellEdit } from "@/modules/listings/ui/listing-cell-edit";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import { useQuickEdit } from "@/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { SessionRoles } from "@/modules/identity/ui";

const labels = cellEditLabels((c) => LABELS[c].pref);
const ROW: GridRow = {
  id: "4d415500-0001-4000-8000-000000000002",
  "Listing.unitNumber": "1101",
  "Listing.standardStatus": "Active",
  "Listing.feeInclusion": LABELS.FeeExcluded.pref,
  "Unit.directionFaces": "Đông Nam",
  "custom.view": "Phố",
  "custom.pets": false,
  "CompanyValueAlias.value": "Tạm ngừng",
};
const LAYER: CompanyLayer = {
  labels: [],
  fields: [],
  aliases: [{ id: ROW.id, field: "Listing.standardStatus", raw: "tam dung", value: "Hold" }],
  pendingUnits: [],
  templates: [],
  pendingProjects: [],
};

/** Everything that left a list: a value written, a dialog asked for, a request sent. */
let out: unknown[] = [];
let close = vi.fn();
let phone = false;
/** Whether the list stands in the editor of a cell, as a grid opens it, or by itself. */
let inCell = false;
const show = (list: ReactNode) => {
  const cell = document.createElement("td");
  document.body.append(cell);
  render(
    inCell ? (
      <CellEditor anchor={cell} label="sửa" onClose={close}>
        {list}
      </CellEditor>
    ) : (
      <>{list}</>
    ),
  );
};

const opened = (field: string, typed: string | undefined): CellEditSession => ({
  row: ROW,
  field: field as CellEditSession["field"],
  ...(typed === undefined ? {} : { initialText: typed }),
  close,
});
const listing = (
  field: string,
  custom?: { kind: "single_select" | "boolean"; options: string[] },
) => {
  return (typed?: string) => {
    show(
      <ListingCellEdit
        labels={labels}
        session={opened(field, typed)}
        onSave={(edit) => out.push(edit)}
        onAsk={(ask) => out.push(ask.to)}
        {...(custom && {
          custom: {
            field: { code: field.slice(7), field, header: "Trường riêng", position: 1, ...custom },
            onSave: (edit: unknown) => out.push(edit),
          } as never,
        })}
      />,
    );
  };
};
/** The status sheet of a record on a phone, opened by its button: it has no cell to type over. */
function Sheet() {
  const quick = useQuickEdit({
    view: {},
    data: { unit: { unitNumber: "1101" }, listings: [] },
    listing: { id: ROW.id, standardStatus: "Active", listPrice: 1, transaction: "sale" },
    isNewest: true,
    open: true,
  } as unknown as RecordPartProps);
  return (
    <>
      {quick.status(<span>STATUS</span>)}
      {quick.layer}
    </>
  );
}
const phoneSheet = (typed?: string) => {
  phone = true;
  const api = {
    write: async (_id: string, change: unknown) => {
      out.push(change);
      return "saved";
    },
    saved: () => undefined,
    changed: () => {},
    tick: 0,
    editLabels: labels,
  } as unknown as DetailsEditApi;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <Sheet />
      </DetailsEditProvider>
    </SessionRoles>,
  );
  fireEvent.click(screen.getByRole("button", { name: /^Đổi trạng thái/ }));
  if (typed) fireEvent.keyDown(rows()[0]!, { key: typed });
};
const LISTS: [name: string, open: (typed?: string) => void][] = [
  ["the status", listing("Listing.standardStatus")],
  ["the fee", listing("Listing.feeInclusion")],
  ["a single choice", listing("custom.view", { kind: "single_select", options: ["Hồ", "Phố"] })],
  ["yes or no", listing("custom.pets", { kind: "boolean", options: [] })],
  [
    "a spelling",
    (typed) => {
      const edit = renderHook(() => useLayerCellEdit("aliases", LAYER, vi.fn())).result.current!;
      show(edit.render(opened(edit.fields[0]!, typed)));
    },
  ],
  ["the phone's status sheet", phoneSheet],
];

beforeEach(() => {
  out = [];
  close = vi.fn();
  phone = false;
  inCell = false;
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: phone,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      out.push(JSON.parse(String(init!.body)));
      return new Response("{}", { status: 200 });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const rows = () => [
  ...document.querySelectorAll<HTMLElement>('[role="option"], [data-status-option]'),
];
const here = () => rows().indexOf(document.activeElement as HTMLElement);
/** One key, down and up, on whatever has the keyboard, with the click a browser makes of it. */
async function press(
  key: string,
  more: { repeat?: boolean; metaKey?: boolean } = {},
): Promise<void> {
  await act(async () => {
    const at = document.activeElement!;
    const down = fireEvent.keyDown(at, { key, ...more });
    if (down && key === "Enter") fireEvent.click(at);
    const up = fireEvent.keyUp(at, { key });
    if (down && up && key === " ") fireEvent.click(at);
    if (down && key === "Tab") rows()[here() + 1]?.focus();
  });
}
const type = async (text: string) => {
  for (const key of text) await press(key);
};
/** What left the list, with the dialog a phone opens for a status that needs more. */
const left = () => {
  const asked = document.querySelector('[data-slot="status-dialog"]');
  return asked ? [...out, asked.textContent] : out;
};
const nothing = (what: string) => {
  expect(left(), what).toEqual([]);
  expect(close, `${what}: the list closed`).not.toHaveBeenCalled();
};

/** One value left the list; what follows starts from nothing. */
const something = (what: string) => {
  expect(close.mock.calls.length + left().length, what).toBeGreaterThan(0);
  cleanup();
  out = [];
  close.mockClear();
};

describe.each(LISTS)("%s", (_name, open) => {
  it("words with spaces choose nothing, opened by a key or by the first letter", async () => {
    open();
    expect(here(), "the keyboard is not in the list").toBe(0);
    await type("Tam ngung ban");
    nothing("typing chose a value");
    expect(here()).toBe(0);
    cleanup();
    open("T");
    await type("am ngung ban");
    nothing("typing over the cell chose a value");
    cleanup();
    open("T");
    await press("Enter");
    nothing("Enter after the letter that opened the list chose the first row");
  });

  it("Space alone, and Enter after letters, take no row nobody went to", async () => {
    open();
    await press(" ");
    nothing("a space chose the first row");
    // A browser that presses a button when Space comes up asks that key alone.
    const up = fireEvent.keyUp(document.activeElement!, { key: " " });
    expect(up, "a space going up would press the first row").toBe(false);
    await type("Tam");
    await press("Enter");
    nothing("Enter after letters chose the first row");
    // The last one is a letter with its marks apart, three characters in one key.
    for (const key of ["Process", "Dead", "a\u0302\u0301"]) {
      cleanup();
      open();
      await press(key);
      await press("Enter");
      nothing(`Enter after a letter of an input method (${key}) chose the first row`);
    }
  });

  it("text that comes by no key counts as letters do", async () => {
    for (const by of ["paste", "drop", "input", "compositionStart"] as const) {
      open();
      if (by === "paste") await press("v", { metaKey: true });
      fireEvent[by](document.activeElement!);
      await press("Enter");
      nothing(`Enter after text that came by ${by} chose the first row`);
      await press("ArrowDown");
      await press(" ");
      nothing("a space after text that came by no key chose a row");
      await press("Enter");
      something("Enter after a move chose nothing");
    }
  });

  it("Enter takes the row it stands on, once, and not while the key that opened the list is held", async () => {
    open();
    await press("Enter", { repeat: true });
    nothing("the held key that opened the list chose the first row");
    await press("Enter");
    something("Enter chose nothing");
  });

  it("the arrows go from row to row and stop at both ends; Space and Enter then take that row", async () => {
    open();
    const last = rows().length - 1;
    const scrolls = fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(scrolls, "an arrow would scroll the page").toBe(false);
    await press("ArrowUp");
    expect(here()).toBe(0);
    for (let n = 0; n <= last; n += 1) await press("ArrowDown");
    expect(here(), "the arrows do not walk the list").toBe(last);
    await press("ArrowUp");
    expect(here()).toBe(last - 1);
    const by: unknown[][] = [];
    for (const key of [" ", "Enter"]) {
      cleanup();
      out = [];
      open();
      await press("ArrowDown");
      await press(key);
      by.push(left());
    }
    cleanup();
    out = [];
    open();
    fireEvent.click(rows()[1]!);
    await act(async () => {});
    expect(by, "a key takes another row than the pointer").toEqual([left(), left()]);
  });

  it("a mouse that lies on a row, or turns its wheel there, takes the keyboard nowhere", async () => {
    open();
    const last = rows().length - 1;
    const mouse = () => {
      const at = rows()[last]!;
      for (const by of ["mouseEnter", "mouseOver", "mouseMove", "pointerMove", "wheel"] as const)
        fireEvent[by](at);
    };
    mouse();
    expect(here(), "the mouse took the keyboard to its row").toBe(0);
    await press("ArrowDown");
    expect(here(), "the arrows do not walk the list").toBe(1);
    mouse();
    expect(here(), "the mouse took the keyboard to its row").toBe(1);
    await type("t");
    mouse();
    await press("Enter");
    nothing("a mouse on a row gave Enter back after letters");
  });

  it("a letter after a move holds Enter until the next move, and Space for good", async () => {
    open();
    await press("ArrowDown");
    await type("t ");
    await press("Backspace");
    await press("Enter");
    nothing("letters after a move chose a row");
    await press("ArrowUp");
    await press(" ");
    nothing("a space after letters chose a row");
    await press("Enter");
    something("Enter after a move chose nothing");
  });

  it("Tab is a move as an arrow is, and a shortcut is no letter", async () => {
    open();
    await press("Tab");
    expect(here()).toBe(1);
    await press(" ");
    something("Tab went nowhere: Space chose nothing");
    open();
    await type("t");
    await press("Tab");
    await press("Enter");
    something("Tab went nowhere: Enter chose nothing");
    open();
    await press("c", { metaKey: true });
    await press("Enter");
    something("a shortcut counted as a letter: Enter chose nothing");
  });

  it("a letter that opened the list holds Space, also after a move, and Enter takes the row", async () => {
    open("T");
    await press("ArrowDown");
    await press(" ");
    nothing("Space chose a row in a list a letter had opened");
    await press("Enter");
    something("Enter after a move chose nothing");
  });

  it("the up arrow on the first row is a move: Enter takes that row after letters", async () => {
    open();
    await type("Tam");
    await press("ArrowUp");
    expect(here()).toBe(0);
    await press("Enter");
    something("the up arrow on the first row did not count as a move");
  });

  it("the pointer chooses whatever was typed before", async () => {
    open("T");
    await type("am ngung");
    nothing("letters before the pointer chose a value");
    fireEvent.click(rows()[1]!);
    await act(async () => {});
    something("the pointer chose nothing");
  });
});

// A press outside is no press of a row: the list a cell opened closes with nothing written. Left open, it would follow the
// grid to the cell that was pressed and still save for the one it was opened on. The phone's sheet has no cell beside it.
describe.each(LISTS.slice(0, 5))("%s", (_name, open) => {
  it("a press outside closes the list and writes nothing", async () => {
    inCell = true;
    open();
    await act(async () => {
      for (const press of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
        fireEvent[press](document.body);
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(out, "a press outside chose a row").toEqual([]);
    expect(close, "a press outside left the list open").toHaveBeenCalledTimes(1);
  });

  it("Escape closes the list and writes nothing, letters typed or not", async () => {
    inCell = true;
    for (const typed of [undefined, "T"]) {
      open(typed);
      await act(async () => {
        fireEvent.keyDown(document.activeElement!, { key: "Escape" });
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(out, "Escape chose a row").toEqual([]);
      expect(close, "Escape left the list open").toHaveBeenCalledTimes(1);
      cleanup();
      close.mockClear();
    }
  });
});
