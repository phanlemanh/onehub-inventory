// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2: one listing edited from two places while a save is on its way. A cell of
// the grid, the record and the phone's quick edit all start from what was sent last, and «Hoàn tác» goes back one step:
// to what the listing held when that very save went through.
import { act, cleanup, fireEvent } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatMoneyPrecise, statusLabel } from "@/lib/format";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("../../src/modules/listings/server", async () => ({
  // The doors of the inbox are built from it when the App Shell loads them.
  ReplyCallBody: (await import("zod")).z.unknown(),
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(() => {
  P.pageBrowser();
  vi.mocked(toast).mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const PRICE = "Listing.listPrice";
const cell = (field: string) =>
  document.querySelector(`tr[data-row-id="${P.HERE}"] td[data-col-id="${field}"]`)!;
const box = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
async function openCell(field: string) {
  expect(cell(field), `the cell ${field}`).toBeTruthy();
  await act(async () => {
    for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
      fireEvent[on](cell(field));
    await new Promise((ok) => setTimeout(ok, 5));
  });
  await act(async () => void fireEvent.doubleClick(cell(field)));
  expect(box(), "the cell's editor").not.toBeNull();
}
const enter = async () => {
  await act(async () => void fireEvent.keyDown(box(), { key: "Enter" }));
  await P.settle();
};
const field = (key: string) => document.getElementById(`record-edit-${key}`) as HTMLInputElement;
const editRecord = () => P.press(P.slot("record-edit"));
const saveRecord = () => P.press(P.slot("record-edit-save"));
/** Presses the «Hoàn tác» of the n-th result said, the last one by default; its answer is still to come. */
const undo = async (n = -1) => {
  const call = vi.mocked(toast).mock.calls.at(n)![1] as unknown as
    { action?: { onClick: () => void } } | undefined;
  expect(call?.action, "«Hoàn tác» is not offered").toBeDefined();
  await act(async () => call!.action!.onClick());
};
const was = P.DATA.current.find((l) => l.id === P.HERE)!;
const near = (share: number) => Math.round((was.listPrice! * share) / 1e6) * 1e6;
/** A price as the open cell writes it. */
const inCell = (price: number) => price.toLocaleString("vi-VN");
const [ONE, TWO] = [near(0.98), near(0.97)];

describe("one price, from the record and from the grid", () => {
  /** A new price sent from the record, which is then left; its answer is still to come. */
  async function sentFromRecord() {
    const server = P.keepServer();
    await P.openPage(Page as never);
    await editRecord();
    await P.typeIn(field("listPrice"), String(ONE));
    await saveRecord();
    await P.closeRecord();
    if (P.questions().length > 0) await P.drop();
    return server;
  }

  it("the cell opened meanwhile starts from the price on its way, and leaves it alone", async () => {
    const server = await sentFromRecord();
    await openCell(PRICE);
    expect(box().value, "the cell shows a price that is being replaced").toBe(inCell(ONE));
    await server.answer();
    await enter();
    expect(server.sent, "the old price was written back over the new one").toHaveLength(1);
    expect(server.listing(P.HERE).listPrice).toBe(ONE);
  });

  it("the old price typed on purpose in the cell meanwhile: it is sent", async () => {
    const server = await sentFromRecord();
    await openCell(PRICE);
    await P.typeIn(box(), String(was.listPrice));
    await enter();
    await server.answer();
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(was.listPrice);
  });

  it("sent from the record, then from the cell: the record begun again starts from the cell's", async () => {
    const server = await sentFromRecord();
    await openCell(PRICE);
    await P.typeIn(box(), String(TWO));
    await enter();
    await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`));
    await editRecord();
    expect(field("listPrice").value, "the record shows a price already replaced").toContain(
      formatMoneyPrecise(TWO).replace(/[^\d.,]/g, ""),
    );
    await server.answer();
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(TWO);
    await undo();
    await server.answer();
    expect(server.listing(P.HERE).listPrice, "«Hoàn tác» of the cell went back two steps").toBe(
      ONE,
    );
  });
});

describe("«Hoàn tác» pressed, and the value edited before it is answered", () => {
  it("from the cell, then the cell again: it starts from the price that comes back", async () => {
    const server = P.keepServer();
    await P.openPage(Page as never, "");
    await openCell(PRICE);
    await P.typeIn(box(), String(ONE));
    await enter();
    await server.answer();
    await undo();
    await openCell(PRICE);
    expect(box().value, "the cell starts from the price being taken back").toBe(
      inCell(was.listPrice!),
    );
    await server.answer();
    await enter();
    expect(server.sent, "what was taken back was written again").toHaveLength(2);
    expect(server.listing(P.HERE).listPrice).toBe(was.listPrice);
  });

  it("from the cell, then the record", async () => {
    const server = P.keepServer();
    await P.openPage(Page as never);
    await openCell(PRICE);
    await P.typeIn(box(), String(ONE));
    await enter();
    await server.answer();
    await editRecord();
    const before = field("listPrice").value;
    await P.press(P.slot("record-edit-cancel"));
    await undo();
    await editRecord();
    expect(field("listPrice").value, "the record starts from the price being taken back").not.toBe(
      before,
    );
    await server.answer();
    await P.typeIn(field("livingArea"), "77");
    await saveRecord();
    await server.answer();
    expect(server.listing(P.HERE)).toMatchObject({ listPrice: was.listPrice, livingArea: 77 });
  });

  it("from the record, then the record", async () => {
    const server = P.keepServer();
    await P.openPage(Page as never);
    await editRecord();
    const before = field("listPrice").value;
    await P.typeIn(field("listPrice"), String(ONE));
    await saveRecord();
    await server.answer();
    await undo();
    await editRecord();
    expect(field("listPrice").value).toBe(before);
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(was.listPrice);
  });

  it("from the record, then the cell", async () => {
    const server = P.keepServer();
    await P.openPage(Page as never);
    await editRecord();
    await P.typeIn(field("listPrice"), String(ONE));
    await saveRecord();
    await server.answer();
    await undo();
    await openCell(PRICE);
    expect(box().value).toBe(inCell(was.listPrice!));
    await server.answer();
    await enter();
    expect(server.sent).toHaveLength(2);
  });
});

describe("«Hoàn tác» goes back one step", () => {
  it("the catalog's value taken again while a new one is on its way: back to that new one", async () => {
    const server = P.keepServer();
    await P.openPage(Page as never);
    // An own area first, so the record offers the catalog's again.
    await editRecord();
    await P.typeIn(field("livingArea"), "77");
    await saveRecord();
    await server.answer();
    await editRecord();
    await P.typeIn(field("livingArea"), "88");
    await saveRecord();
    await P.press(P.slot("record-edit-cancel"));
    if (P.questions().length > 0) await P.drop();
    await P.press(
      document.querySelector('[data-slot="record-panel"] [data-slot="attribute-differs"]'),
      "the mark of an area unlike the catalog's",
    );
    await P.press(P.slot("attribute-revert"), "«Lấy lại»");
    await server.answer();
    await server.answer();
    expect(server.sent).toHaveLength(3);
    expect(server.listing(P.HERE).livingArea).toBeUndefined();
    await undo();
    await server.answer();
    expect(server.listing(P.HERE).livingArea, "two steps back").toBe(88);
  });

  it("two moves of the status in a row on a phone: back to the first move", async () => {
    P.phone();
    const server = P.keepServer();
    await P.openPage(Page as never);
    for (const to of ["Pending", "Active"]) {
      await P.press(P.slot("quick-edit-status-tap"));
      await P.press(
        P.slot("quick-edit-status")!.querySelector(`[data-status-option="${to}"]`),
        `the move to ${to}`,
      );
      await P.press(P.slot("quick-edit-cancel"));
      await P.frame();
    }
    await server.answer();
    await server.answer();
    expect(server.listing(P.HERE).standardStatus).toBe("Active");
    await undo();
    await server.answer();
    expect(server.listing(P.HERE).standardStatus, "two steps back").toBe("Pending");
  });

  it("two moves in a row from a listing not ready yet: the second one offers «Hoàn tác», back to the first", async () => {
    const at = P.DATA.current.findIndex((l) => l.id === P.HERE);
    P.DATA.current = P.DATA.current.with(at, { ...was, standardStatus: "Incomplete" });
    try {
      P.phone();
      const server = P.keepServer();
      await P.openPage(Page as never);
      for (const to of ["Active", "Hold"]) {
        await P.press(P.slot("quick-edit-status-tap"));
        await P.press(
          P.slot("quick-edit-status")!.querySelector(`[data-status-option="${to}"]`),
          `the move to ${to}`,
        );
        await P.press(P.slot("quick-edit-cancel"));
        await P.frame();
      }
      await server.answer();
      await server.answer();
      expect(server.listing(P.HERE).standardStatus).toBe("Hold");
      // No way leads back to «not ready»: read against that one, the second move offered nothing.
      await undo();
      await server.answer();
      expect(server.listing(P.HERE).standardStatus).toBe("Active");
    } finally {
      P.DATA.current = P.DATA.current.with(at, was);
    }
  });
});

describe("words pasted while a save of the same listing is on its way", () => {
  /** Pastes one cell as Excel hands it over; the preview is open after. */
  async function paste(field: string, text: string) {
    const at = cell(field);
    expect(at, `the cell ${field}`).toBeTruthy();
    await act(async () => {
      for (const on of ["mouseDown", "mouseUp", "click"] as const) fireEvent[on](at);
    });
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", {
      value: { getData: (type: string) => (type === "text/plain" ? text : "") },
    });
    await act(async () => void at.dispatchEvent(event));
    await P.settle();
  }
  const lines = () => document.querySelector('[data-slot="paste-changes"]')?.textContent ?? "";
  const apply = () =>
    P.press(
      [...document.querySelectorAll("button")].find((b) =>
        /^Áp \d+ ô$/.test(b.textContent!.trim()),
      ),
    );
  const AREA = "Unit.livingArea";
  for (const [what, key, on, sent] of [
    ["price", "listPrice", PRICE, String(ONE)],
    ["area", "livingArea", AREA, "71,5"],
  ] as const) {
    const start = async () => {
      const server = P.keepServer();
      await P.openPage(Page as never);
      const old = what === "price" ? String(was.listPrice) : cell(on).textContent!.trim();
      await editRecord();
      await P.typeIn(field(key), sent);
      await saveRecord();
      await P.closeRecord();
      if (P.questions().length > 0) await P.drop();
      expect(server.sent).toHaveLength(1);
      return { server, old };
    };
    it(`the old ${what} pasted on purpose is offered, sent, and stays`, async () => {
      const { server, old } = await start();
      await paste(on, old);
      expect(lines(), "the pasted value is counted as no change").not.toBe("");
      await apply();
      await server.answer();
      await server.answer();
      expect(server.sent).toHaveLength(2);
      expect(lines()).toBe("");
      if (what === "price") expect(server.listing(P.HERE).listPrice).toBe(was.listPrice);
      else expect(cell(on).textContent!.trim()).toBe(old);
    });
    it(`the ${what} on its way pasted again changes nothing`, async () => {
      const { server } = await start();
      await paste(on, sent);
      expect(lines(), "the same value is offered as a change").toBe("");
      await server.answer();
      expect(server.sent).toHaveLength(1);
    });
  }
});

describe("a box opened while a save of the same listing is on its way", () => {
  /** A press of Tab, the other key that saves a cell. */
  const tab = async () => {
    await act(async () => void fireEvent.keyDown(box(), { key: "Tab" }));
    await P.settle();
  };
  /** A new price on its way from the record, which is left; the cell of the price open, showing it. */
  const sentThenOpened = async () => {
    const server = P.keepServer();
    await P.openPage(Page as never);
    await editRecord();
    await P.typeIn(field("listPrice"), String(ONE));
    await saveRecord();
    await P.closeRecord();
    if (P.questions().length > 0) await P.drop();
    await openCell(PRICE);
    return server;
  };
  for (const [key, leave] of [
    ["Enter", enter],
    ["Tab", tab],
  ] as const) {
    // bang-hang-du-cot, Ngoài-1, and design/behaviors.md: pressing away writes nothing, Enter and Tab still write.
    it(`the price sent from the record fails, its cell untouched, then ${key}: it is sent once more`, async () => {
      const server = await sentThenOpened();
      await server.answer(500);
      const cellOpen = document.querySelector('[data-slot="cell-editor"]');
      await leave();
      expect(cellOpen?.isConnected, "the cell of the price stays open").toBe(false);
      expect(server.sent, "one's own price, not saved, was dropped").toHaveLength(2);
      await server.answer();
      expect(server.listing(P.HERE).listPrice).toBe(ONE);
    });
    it(`«Hoàn tác» of a price fails, its cell untouched, then ${key}: it is sent once more`, async () => {
      const server = P.keepServer();
      await P.openPage(Page as never, "");
      await openCell(PRICE);
      await P.typeIn(box(), String(ONE));
      await enter();
      await server.answer();
      await undo();
      await openCell(PRICE);
      expect(box().value).toBe(inCell(was.listPrice!));
      await server.answer(500);
      await leave();
      expect(server.sent, "one's own undo, not saved, was dropped").toHaveLength(3);
      await server.answer();
      expect(server.listing(P.HERE).listPrice).toBe(was.listPrice);
    });
    it(`someone else's price was there first, the cell untouched, then ${key}: theirs is not written over`, async () => {
      const server = await sentThenOpened();
      server.elsewhere(P.HERE, { field: "listPrice", listPrice: TWO });
      await server.answer();
      await leave();
      expect(server.sent, "an older price goes over theirs").toHaveLength(1);
      expect(server.listing(P.HERE).listPrice).toBe(TWO);
    });
  }
  it("the price sent from the record fails, its cell untouched, then pressed away: nothing is sent", async () => {
    const server = await sentThenOpened();
    await server.answer(500);
    await act(async () => {
      for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
        fireEvent[on](document.body);
      await new Promise((ok) => setTimeout(ok, 5));
    });
    await P.settle();
    expect(box()).toBeNull();
    expect(server.sent).toHaveLength(1);
  });

  it("the status sheet of a phone: its list stays as pressed until the answer", async () => {
    P.phone();
    const server = P.keepServer();
    await P.openPage(Page as never);
    const list = () =>
      [...P.slot("quick-edit-status")!.querySelectorAll<HTMLElement>("[data-status-option]")].map(
        (o) => o.dataset.statusOption,
      );
    const pending = () =>
      P.slot("quick-edit-status")!.querySelector<HTMLElement>('[data-status-option="Pending"]');
    await P.press(P.slot("quick-edit-status-tap"));
    const before = list();
    await P.press(pending(), "the move to Pending");
    expect(list(), "the list changed under the finger").toEqual(before);
    expect(pending()!.getAttribute("aria-pressed")).toBe("true");
    await server.answer(500);
    expect(P.slot("quick-edit-error"), "why it was not saved").not.toBeNull();
    expect(list()).toEqual(before);
    await P.press(pending(), "the move to Pending, again");
    await server.answer();
    expect(server.listing(P.HERE).standardStatus).toBe("Pending");
    expect(P.slot("quick-edit-status")).toBeNull();
  });

  describe("the owner changed their mind, told in a call", () => {
    const STATUS = "Listing.standardStatus";
    const editor = () => document.querySelector<HTMLElement>('[data-slot="cell-editor"]');
    const options = () => editor()?.querySelectorAll("[data-status-option]").length ?? 0;
    const openStatus = async () => {
      await act(async () => {
        for (const on of ["pointerDown", "mouseDown", "pointerUp", "mouseUp", "click"] as const)
          fireEvent[on](cell(STATUS));
        await new Promise((ok) => setTimeout(ok, 5));
      });
      await act(async () => void fireEvent.doubleClick(cell(STATUS)));
    };
    const called = async () => {
      const server = P.keepServer();
      await P.openPage(Page as never);
      await P.press(P.slot("record-call-open"));
      const mode = P.slot("call-mode")!;
      await P.press(mode.querySelector('[data-call-outcome="OwnerChangedMind"]'));
      await P.press(P.slot("call-save"));
      expect(server.sent).toHaveLength(1);
      return server;
    };
    it("the status cell opened meanwhile says why it takes nothing, and never stands empty", async () => {
      const server = await called();
      await openStatus();
      expect(editor()!.textContent, "an empty box").toContain(statusLabel("Withdrawn", "sale"));
      expect(options()).toBe(0);
      expect(editor()!.contains(document.activeElement), "Esc has nowhere to go").toBe(true);
      await server.answer();
      expect(server.listing(P.HERE).standardStatus).toBe("Withdrawn");
      expect(server.sent).toHaveLength(1);
    });
    it("the call is not saved: the cell takes a status again", async () => {
      const server = await called();
      await openStatus();
      await server.answer(500);
      expect(options()).toBeGreaterThan(0);
    });
  });
});
