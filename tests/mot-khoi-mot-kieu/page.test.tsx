// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the inventory page itself: what opens over the whole unit record asks
// about what is typed in it — an owner being added or edited, the unit's edit, the call, the draft of a new unit — and
// a draft whose save answers late moves nothing. The page is drawn by tests/support/inventory-page.tsx; the ways out of
// the owner part that stay inside the record panel are in owner.test.tsx, the rules of the panel alone in frame.test.tsx.
import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { SecondPress } from "@/components/candidate/second-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { formatMoneyPrecise } from "@/lib/format";
import type { Listing } from "@/generated/ontology";
import { defaultFeeSchedule } from "@/modules/company-config";
import { OWNER_COPY } from "@/modules/contacts/ui/owner-copy";
import type { SaveOutcome, SaveRequest } from "@/modules/listings/save-door";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { RECORD_COPY } from "@/modules/listings/ui/record-copy";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { enterCallMode, leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { geoHref } from "@/modules/listings/ui/geo-tree";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
const refresh = vi.hoisted(() => vi.fn());
/** Where the page sends the person, and the person's saved views: none can be read unless a case says so. */
const site = vi.hoisted(() => ({
  push: (_: string) => {},
  views: null as null | [],
  view: null as unknown,
  unreadable: false,
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: (to: string) => site.push(to), refresh, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", async () => ({
  // The doors of the inbox are built from it when the App Shell loads them.
  ReplyCallBody: (await import("zod")).z.unknown(),
  mySavedViews: async () => site.views,
  mySavedView: async () => site.view,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () =>
      site.unreadable ? { kind: "unreadable" } : { kind: "ready", data: DATA, live: true },
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  // Nobody to look up on the network: the page opens without that part (row ZL-4).
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(() => {
  P.pageBrowser();
  refresh.mockImplementation(P.refreshPage);
});
afterEach(() => {
  cleanup();
  // The call mode is kept outside React, for the life of the page.
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

/** The listings as they were read: a case that draws others leaves these to the next one. */
const AS_READ = P.DATA.current;
afterEach(() => void (P.DATA.current = AS_READ));

const TYPED = "[Tên] vừa gõ";
const open = (query?: string) => P.openPage(Page as never, query);
const DISCARD = FRAME_COPY.discard.title;
const title = (of: Element | undefined = P.questions()[0]) =>
  of?.querySelector('[data-slot="dialog-title"]')?.textContent;

/** What opens over the record, or turns its body to something else: the press, and what stands there after. */
const OVER: Record<
  string,
  { go: () => Promise<void>; then: () => boolean; before?: () => Promise<void> }
> = {
  "lần chào khác của căn": {
    go: () => P.press(P.slot("listing-other")),
    then: () => P.recordShown() === P.HERE && P.slot("listing-in-view")!.textContent!.includes("1"),
  },
  "Ghi cuộc gọi": {
    go: () => P.press(P.slot("record-call-open")),
    then: () => P.slot("call-mode") !== null,
  },
  "Thêm căn": {
    go: () => P.press(P.slot("create-listing")),
    then: () => P.draftShown(),
  },
  "thêm căn khác trong «…»": {
    go: async () => {
      await P.press(P.slot("record-more")!.querySelector("button"));
      const item = screen
        .getAllByRole("menuitem")
        .find((el) => el.textContent === DRAFT_COPY.addAnotherUnit());
      await P.press(item, "the item of «…»");
    },
    then: () => P.draftShown(),
  },
  "dòng thêm ở cuối lưới": {
    go: () => P.addRowEnter("ZZ-9"),
    then: () => P.draftShown() && P.address().get("code") === "ZZ-9",
  },
  "Gửi cho khách": {
    before: () => P.tick(P.HERE),
    go: () => P.press(P.slot("send-strip-send", P.strip())),
    then: () => P.slot("copy-panel") !== null,
  },
};
/** The five of them that replace the record: opened over a record nobody typed in, they open at once. */
const OPENERS = Object.keys(OVER).filter((way) => way !== "lần chào khác của căn");

const ownerPart = () => P.slot("record-owner")!;
const JOBS = {
  "ghi mới": {
    slot: "owner-form",
    start: () => P.press(document.querySelector('[data-action="addListingOwner"]')),
  },
  sửa: {
    slot: "owner-edit",
    start: async () => {
      const name = P.FIRST.fullName;
      await P.press(within(ownerPart()).getByRole("button", { name: OWNER_COPY.moreOn(name) }));
      await P.press(
        screen.getAllByRole("menuitem").find((el) => el.textContent === P.word("Edit")),
        "«Sửa» of the owner",
      );
    },
  },
} as const;
type Job = keyof typeof JOBS;
const nameOf = (job: Job) =>
  within(P.slot(JOBS[job].slot)!).getByLabelText<HTMLInputElement>(P.word("OwnerName"));

/** The boxes under `from` that take characters; a box switched off by the outcome picked is not one of them. */
const boxes = (from: ParentNode | null) =>
  [...from!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")].filter(
    (el) =>
      !el.disabled &&
      !["hidden", "file", "checkbox"].includes(el.type) &&
      el.getAttribute("aria-hidden") !== "true",
  );
const nameOfBox = (el: HTMLElement) => el.dataset.callField ?? el.dataset.editField ?? el.id;
/** The boxes of `from` a person can type in now. */
const takes = (from: ParentNode | null) =>
  boxes(from)
    .filter((el) => !el.readOnly)
    .map(nameOfBox);
const LOST = "takes keys while it saves: what is typed there now is lost when it is answered";

describe("owner · what opens over the whole record", () => {
  for (const job of Object.keys(JOBS) as Job[])
    for (const [way, { go, then, before }] of Object.entries(OVER))
      it(`${job} · ${way}: asks once, stays with every word, then opens`, async () => {
        await open();
        await before?.();
        await JOBS[job].start();
        await P.typeIn(nameOf(job), TYPED);
        const where = window.location.search;
        await go();
        expect(P.questions(), `typing lost when ${way} opened over the record`).toHaveLength(1);
        expect(title()).toBe(DISCARD);
        await P.stay();
        expect(P.questions()).toHaveLength(0);
        expect(nameOf(job).value, "«Ở lại» keeps the typed words").toBe(TYPED);
        expect(document.activeElement, "«Ở lại» gives the focus back").toBe(nameOf(job));
        expect(window.location.search, "«Ở lại» moves no address").toBe(where);

        await go();
        await P.drop();
        expect(then(), `«Bỏ thay đổi» goes on with ${way}`).toBe(true);
        expect(screen.queryByDisplayValue(TYPED), "the dropped words are gone").toBeNull();
        expect(P.calls.writes, "leaving writes nothing").toEqual([]);
      });

  for (const way of OPENERS)
    it(`${way} over a record nobody typed in: opens at once`, async () => {
      await open();
      await OVER[way]!.before?.();
      await JOBS["ghi mới"].start();
      await OVER[way]!.go();
      expect(P.questions(), "asked though nothing was typed").toHaveLength(0);
      expect(OVER[way]!.then()).toBe(true);
    });

  it("«Bỏ chọn» while the unit record is the one open replaces nothing: nothing is asked, the words stay", async () => {
    await open();
    await P.tick(P.HERE);
    await JOBS["ghi mới"].start();
    await P.typeIn(nameOf("ghi mới"), TYPED);
    await P.press(P.slot("send-strip-clear", P.strip()));
    expect(P.questions()).toHaveLength(0);
    expect(P.strip(), "the units are let go").toBeNull();
    expect(nameOf("ghi mới").value).toBe(TYPED);
  });

  it("Ghi cuộc gọi on a phone opens its own sheet: nothing is asked, the words stay", async () => {
    const answer = P.holdChanges();
    const sheet = () => P.slot("call-result");
    const inSheet = (says: string) =>
      [...sheet()!.closest('[role="dialog"]')!.querySelectorAll("button")].find(
        (b) => b.textContent === says,
      );
    await open();
    await JOBS["ghi mới"].start();
    await P.typeIn(nameOf("ghi mới"), TYPED);
    P.phone();
    expect(sheet()).toBeNull();
    for (const end of ["closed", "saved"]) {
      await OVER["Ghi cuộc gọi"]!.go();
      expect(P.questions()).toHaveLength(0);
      expect(sheet()?.closest('[role="dialog"]'), "the call's own sheet").toBeTruthy();
      expect(P.slot("call-mode"), "the call took the place of the record").toBeNull();
      expect(nameOf("ghi mới").value).toBe(TYPED);
      if (end === "closed") await P.press(inSheet(CALL_COPY.cancel), "«Thôi» of the sheet");
      else {
        await P.press(sheet()!.querySelector('[data-call-choice="keep"]'));
        await P.press(inSheet(CALL_COPY.save), "«Lưu» of the sheet");
        expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
        await answer();
      }
      await P.frame();
      expect(sheet(), `the sheet, ${end}`).toBeNull();
      expect(P.questions()).toHaveLength(0);
      expect(nameOf("ghi mới").value, `typing lost once the sheet was ${end}`).toBe(TYPED);
    }
  });

  it("the unit's edit and an owner typed together: one question, both dropped", async () => {
    await open();
    await PLACES["sửa căn"]!.type();
    const unitField = document.activeElement as HTMLInputElement;
    await JOBS["ghi mới"].start();
    await P.typeIn(nameOf("ghi mới"), TYPED);
    await P.closeRecord();
    expect(P.questions(), "the owner's typing was forgotten by the record panel").toHaveLength(1);
    await P.stay();
    expect(nameOf("ghi mới").value).toBe(TYPED);
    expect(unitField.isConnected && unitField.value).toBe("7,77");
    await P.closeRecord();
    await P.drop();
    expect(P.recordShown()).toBeNull();
    expect(P.calls.writes).toEqual([]);
  });
});

/** The places on this page that already asked before this row: how something is typed there, and whose words ask. */
const PLACES: Record<string, { type: () => Promise<void>; over: string; asks: string }> = {
  "sửa căn": {
    type: async () => {
      await P.press(P.slot("record-edit"));
      await P.typeIn(document.getElementById("record-edit-listPrice"), "7,77");
    },
    over: "Thêm căn",
    asks: DISCARD,
  },
  Gọi: {
    type: async () => {
      await P.press(P.slot("record-call-open"));
      await P.typeIn(document.querySelector<HTMLElement>('[data-call-field="note"]'), "ghi chú");
    },
    over: "Gửi cho khách",
    asks: DISCARD,
  },
  "nháp căn": {
    type: async () => {
      await P.press(P.slot("create-listing"));
      await P.typeIn(document.getElementById("draft-list-price"), "7,77");
    },
    over: "Gửi cho khách",
    asks: P.word("DiscardDraftQuestion"),
  },
};

// A cell is picked as the press goes down, and the open record follows the picked row: the double press that put the question
// away asked again, about a row nobody had chosen.
describe("the question put away by a double press, over the grid", () => {
  /** A whole press at one place of the screen, on what stands there now. */
  const pressAt = async (el: Element | null, x: number) => {
    expect(el, "what is pressed").not.toBeNull();
    const at = { clientX: x, clientY: 100, button: 0, detail: 1 };
    await act(async () => {
      fireEvent(el!, createEvent.pointerDown(el!, { ...at, pointerType: "mouse" }));
      fireEvent.mouseDown(el!, at);
      fireEvent(el!, createEvent.pointerUp(el!, { ...at, pointerType: "mouse" }));
      fireEvent.mouseUp(el!, at);
      fireEvent.click(el!, at);
    });
    // The question goes, and the grid tells which cell is picked, a frame later.
    await P.settle();
    await P.frame();
    await P.settle();
    await P.frame();
  };
  const otherCell = () =>
    document.querySelector(`tr[data-row-id="${P.AFTER}"] td[data-col-id="Listing.unitNumber"]`);
  it.each([
    ["at the same place: stays away, and the words stay", 100, 0],
    ["at another place at once: another row is chosen, so it asks", 300, 1],
  ])("%s", async (_, x, asked) => {
    render(<SecondPress />);
    await P.openPage(Page);
    await P.press(P.slot("record-edit"));
    await P.typeIn(document.getElementById("record-edit-listPrice"), "7,77");
    await P.closeRecord();
    expect(P.questions()).toHaveLength(1);
    await pressAt(P.slot("record-leave-stay"), 100);
    expect(P.questions(), "«Ở lại» did not close it").toHaveLength(0);
    await pressAt(otherCell(), x);
    expect(P.questions(), "asked about a row nobody chose").toHaveLength(asked);
    expect((document.getElementById("record-edit-listPrice") as HTMLInputElement).value).toBe(
      "7,77",
    );
  });
});

describe("places · each that asked before asks for everything now", () => {
  for (const [place, { type, over, asks }] of Object.entries(PLACES)) {
    it(`${place}: × asks as before`, async () => {
      await open();
      await type();
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
      expect(title()).toBe(asks);
      await P.drop();
      expect(P.slot("record-panel")).toBeNull();
    });
    it(`${place}: ${over} asks in the words of the place`, async () => {
      await open();
      await OVER[over]!.before?.();
      await type();
      await OVER[over]!.go();
      expect(P.questions(), `typing lost when ${over} opened over the record`).toHaveLength(1);
      expect(title()).toBe(asks);
      await P.drop();
      expect(OVER[over]!.then()).toBe(true);
    });
  }

  for (const [place, { type }] of Object.entries(PLACES))
    it(`${place}: asked, Back, another unit opened: no question comes up over it`, async () => {
      await open();
      await type();
      await P.closeRecord();
      expect(P.questions()).toHaveLength(1);
      await P.backTo("/inventory");
      expect(P.questions()).toHaveLength(0);
      await P.press(document.querySelector(`[data-record-open="${P.AFTER}"]`));
      expect(P.questions(), "the question about the other place came up here").toHaveLength(0);
      expect(P.recordShown()).toBe(P.AFTER);
    });

  it("nháp căn: Thêm căn again, and another code entered in the add row, keep the same draft unasked", async () => {
    await open();
    await PLACES["nháp căn"]!.type();
    await OVER["Thêm căn"]!.go();
    expect(P.questions()).toHaveLength(0);
    expect(price().value).toBe("7,77");
    await P.addRowEnter("ZZ-8");
    expect(P.questions()).toHaveLength(0);
    expect(code().value, "the code goes into the draft that is open").toBe("ZZ-8");
    expect(price().value).toBe("7,77");
  });

  for (const [what, field, text] of [
    ["price", "close-price", "7,7"],
    ["date", "close-date", "2026-01-05"],
  ] as const)
    it(`Gọi: a close ${what} typed, then the outcome taken back, is still asked about`, async () => {
      await open();
      await P.press(P.slot("record-call-open"));
      const call = P.slot("call-mode")!;
      const pick = async (n: string) =>
        P.press(call.querySelector(`[data-call-choice="${n}"], [data-call-outcome="${n}"]`), n);
      await pick("deal");
      await pick("SoldHere");
      await P.typeIn(call.querySelector(`[data-call-field="${field}"]`), text);
      await pick("deal");
      await P.closeRecord();
      expect(P.questions(), `typed close ${what} lost on × without asking`).toHaveLength(1);
    });
});

const UNIT: FoundUnit = {
  kind: "unit",
  unitKey: "k1",
  upi: "UPI-1",
  unitNumber: "S1.05-1260",
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
};
const LISTED: FoundUnit = { ...UNIT, openListingId: P.AFTER };
const told = () => vi.mocked(toast).mock.calls.map(([message]) => message);
const code = () => document.getElementById("draft-unit-code") as HTMLInputElement;
const price = () => document.getElementById("draft-list-price") as HTMLInputElement;

describe("places · «Mở hồ sơ» of a unit already listed", () => {
  it("in the add row: asks about what is typed in the open record", async () => {
    await open();
    await JOBS["ghi mới"].start();
    await P.typeIn(nameOf("ghi mới"), TYPED);
    P.doors.units = [LISTED];
    P.doors.add = async () =>
      Response.json({ error: "conflict", listingId: P.AFTER }, { status: 409 });
    await P.addRowEnter("1260");
    const link = P.slot("them-can-dong-trong")!.querySelector('[data-slot="draft-open-record"]');
    await P.press(link, "«Mở hồ sơ» in the add row");
    expect(P.questions(), "typing lost when Mở hồ sơ opened over the record").toHaveLength(1);
    await P.stay();
    expect(P.recordShown()).toBe(P.HERE);
    await P.press(link);
    await P.drop();
    expect(P.recordShown()).toBe(P.AFTER);
  });
  it("in the draft: goes straight, as today", async () => {
    await open("");
    P.doors.units = [LISTED];
    await P.press(P.slot("create-listing"));
    await P.typeIn(code(), "1260");
    await P.searched();
    await P.press(
      document.querySelector('[data-slot="record-panel"] [data-slot="draft-open-record"]'),
    );
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBe(P.AFTER);
  });
});

describe("draft · its save answers", () => {
  /** A draft on its way to the server, and the answer the case gives when it wants. */
  async function sent() {
    let give: (response: Response) => void = () => {};
    P.doors.add = () => new Promise((ok) => (give = ok));
    P.doors.units = [UNIT];
    await open("");
    await P.press(P.slot("create-listing"));
    await P.typeIn(code(), "1260");
    await P.searched();
    await P.press(P.slot("draft-save"));
    expect(P.calls.writes, "the draft was sent").toEqual(["POST /api/v1/listings"]);
    vi.mocked(toast).mockClear();
    return async (status: number, body: unknown = { id: P.AFTER, code: "1260" }) => {
      await act(async () => give(Response.json(body, { status })));
      await P.settle();
      await P.frame();
    };
  }
  const openRow = (id: string) => P.press(document.querySelector(`[data-record-open="${id}"]`));

  it("still open: the new record opens, nothing asked", async () => {
    const answer = await sent();
    await answer(201);
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBe(P.AFTER);
    expect(told(), "the record itself says it").toEqual([]);
  });

  for (const [how, status, says] of [
    ["saved", 201, ADD_ROW_COPY.added("1260")],
    ["refused", 403, FRAME_COPY.refusedAction],
  ] as const) {
    it(`${how} after another record was opened and typed in: the words and the address stay`, async () => {
      const answer = await sent();
      await openRow(P.HERE);
      await P.drop();
      await JOBS["ghi mới"].start();
      await P.typeIn(nameOf("ghi mới"), TYPED);
      await answer(status);
      expect(P.questions(), "the late answer of a draft asked about the record").toHaveLength(0);
      expect(P.recordShown(), "the late answer of a draft replaced the record").toBe(P.HERE);
      expect(nameOf("ghi mới").value).toBe(TYPED);
      expect(document.activeElement).toBe(nameOf("ghi mới"));
      expect(told()).toEqual([says]);
    });
    it(`${how} after another draft was opened and typed in: that draft stays as it is`, async () => {
      const answer = await sent();
      await P.closeRecord();
      await P.drop();
      await P.press(P.slot("create-listing"));
      await P.typeIn(price(), "7,77");
      await answer(status);
      expect(P.draftShown(), "the late answer of a draft replaced another draft").toBe(true);
      expect(price().value).toBe("7,77");
      expect(P.slot("draft-submit-error")!.textContent, "the error of another draft").toBe("");
      expect(document.activeElement).toBe(price());
      expect(told()).toEqual([says]);
    });
  }

  it("saved while the closed draft still fades: no record opens", async () => {
    const answer = await sent();
    await P.press(P.slot("record-panel-close"));
    await P.press(P.slot("record-leave-drop"));
    await answer(201);
    expect(P.recordShown(), "a closed draft opened a record").toBeNull();
    expect(P.address().has("record")).toBe(false);
    expect(told()).toEqual([ADD_ROW_COPY.added("1260")]);
  });

  for (const [why, give, says] of [
    ["the server failed", 500, /máy chủ/],
    ["the session ended", 401, /[Pp]hiên đăng nhập/],
  ] as const)
    it(`${why} after the draft was dropped: says so, and promises no words that are gone`, async () => {
      const answer = await sent();
      await P.closeRecord();
      await P.drop();
      await answer(give, {});
      expect(told()).toHaveLength(1);
      expect(told()[0]).toMatch(says);
      expect(told()[0]).not.toMatch(/còn nguyên|«Thử lại»/);
    });
});

describe("a new view · its save answers", () => {
  afterEach(() => void Object.assign(site, { push: () => {}, views: null, view: null }));
  const box = () => P.slot("view-name-dialog");
  const typed = () => boxes(document).some((el) => el.value === "123");
  const typeInUnit = async () => {
    await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`), "a unit");
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(
      boxes(P.slot("record-panel")).find((el) => !el.readOnly)!,
      "123",
    );
    expect(typed()).toBe(true);
  };
  /** «Lưu góc nhìn» is sent; what the router does with an address is done by hand. */
  const start = async (first?: () => Promise<void>) => {
    site.views = [];
    const page = await open("");
    await first?.();
    const before = fetch;
    let give = (_: Response) => {};
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      if (!String(url).includes("saved-views")) return before(url, init);
      const { view } = JSON.parse(String(init!.body)) as { view: unknown };
      site.view = { id: "v9", screen: "inventory", name: "Góc mới", view };
      return new Promise<Response>((ok) => (give = ok));
    });
    const pushed: string[] = [];
    site.push = (to) => {
      pushed.push(to);
      window.history.pushState(null, "", to);
    };
    await P.press(P.slot("save-view"), "«Lưu góc nhìn»");
    await P.typeIn(box()!.querySelector("input"), "Góc mới");
    await P.press(box()!.querySelector('button[type="submit"]'));
    vi.mocked(toast).mockClear();
    refresh.mockClear();
    return {
      pushed,
      answer: async () => {
        await act(async () => give(Response.json({ view: { id: "v9", name: "Góc mới" } })));
        await P.settle();
        if (pushed.length === 0) return;
        const tree = await Page({ searchParams: Promise.resolve({ view: "v9" }) });
        await act(async () => page.rerender(P.framed(tree as never)));
        await P.settle();
        await P.frame();
      },
    };
  };
  it("left, a unit opened and typed in since: the page stays, with every word, and says the view is saved", async () => {
    const view = await start();
    fireEvent.keyDown(box()!, { key: "Escape" });
    await P.settle();
    await P.frame();
    expect(box()).toBeNull();
    await typeInUnit();
    await view.answer();
    expect(typed(), "the page went to the new view, and the words with it").toBe(true);
    expect(P.questions(), "asked to leave a unit for a view saved from a box long gone").toEqual(
      [],
    );
    expect(view.pushed).toEqual([]);
    expect(String(vi.mocked(toast).mock.calls[0]?.[0])).toContain("Góc mới");
    expect(P.reads(), "the list of views does not have it").toBeGreaterThan(0);
  });
  it("saved beside a unit that is typed in: asks before the page goes to the new view", async () => {
    const view = await start(typeInUnit);
    await view.answer();
    expect(view.pushed, "the page went to the new view, and the words with it").toEqual([]);
    expect(title()).toBe(DISCARD);
    await P.stay();
    expect(typed()).toBe(true);
    expect(view.pushed).toEqual([]);
  });
  it("the same, the words dropped: the page goes to the new view", async () => {
    const view = await start(typeInUnit);
    await view.answer();
    await P.drop();
    expect(view.pushed).toHaveLength(1);
  });
  describe("the open view removed beside a unit that is typed in, the page read again without it", () => {
    /** The view is open, a unit is typed in, the view is removed; the page is read again as often as it was asked to. */
    const removeOpenView = async () => {
      const own = {
        id: "v1",
        screen: "inventory",
        name: "Góc cũ",
        view: {
          filters: { "Listing.standardStatus": ["Active"] },
          sort: [],
          grouped: false,
          hidden: [],
        },
      };
      Object.assign(site, { views: [own], view: own });
      const pushed: string[] = [];
      site.push = (to) => {
        pushed.push(to);
        window.history.pushState(null, "", to);
      };
      const page = await open("view=v1");
      expect(document.querySelector('[data-slot="page-header"] h1')?.textContent).toBe("Góc cũ");
      await typeInUnit();
      const before = fetch;
      vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
        if (!String(url).includes("saved-views")) return before(url, init);
        Object.assign(site, { views: [], view: null });
        return Promise.resolve(new Response(null, { status: 204 }));
      });
      await P.press(P.slot("views-button"), "the views");
      await P.press(P.slot("views-item")!.querySelector('button[aria-haspopup="menu"]'), "«…»");
      await P.press([...document.querySelectorAll('[role="menuitem"]')].at(-1), "«Xoá»");
      const sure = document.querySelector(
        '[role="alertdialog"], [role="dialog"][data-slot*="confirm"]',
      );
      await P.press(
        [...sure!.querySelectorAll("button")].find((el) => el.textContent === P.word("RemoveView")),
        "sure",
      );
      await P.frame();
      expect(P.reads(), "the page was not read again").toBeGreaterThan(0);
      return { page, pushed };
    };
    const asks = () =>
      P.questions()
        .map((q) => title(q))
        .includes(DISCARD);
    it("asks before the page leaves it, and the question stands", async () => {
      const { pushed } = await removeOpenView();
      expect(pushed, "the page left, and the words with it").toEqual([]);
      expect(asks(), "the question went by itself").toBe(true);
      expect(typed(), "the words went before anyone answered").toBe(true);
    });
    it("«Ở lại»: the words stay, also when the page is read again for something else", async () => {
      const { page, pushed } = await removeOpenView();
      await P.stay();
      expect(typed()).toBe(true);
      await P.readAgain(page, Page as never);
      await P.frame();
      expect(typed(), "read again, the words went").toBe(true);
      const note = P.slot("saved-view-missing")!.textContent;
      expect(note).toContain("này không còn");
      expect(note, "the grid keeps the view's arrangement, not every unit").not.toContain("mọi");
      expect(P.address().get("view"), "the address was written over").toBe("v1");
      expect(P.address().get("record")).toBe(P.HERE);
      expect(pushed).toEqual([]);
    });
    it("«Bỏ thay đổi»: the list of every unit, the view gone from the views", async () => {
      const { page, pushed } = await removeOpenView();
      await P.drop();
      expect(pushed).toEqual(["/inventory"]);
      await P.readAgain(page, Page as never);
      expect(typed()).toBe(false);
      expect(P.slot("saved-view-missing")!.textContent).toBe("");
      await P.press(P.slot("views-button"), "the views");
      expect(P.slot("views-item"), "the removed view is still offered").toBeNull();
    });
  });
  it("still open: the page goes to the new view", async () => {
    const view = await start();
    await view.answer();
    expect(view.pushed).toHaveLength(1);
    expect(view.pushed[0]).toContain("v9");
  });
});

describe("the grid's own filters · the page read again for the address they wrote", () => {
  afterEach(() => void Object.assign(site, { push: () => {}, unreadable: false }));
  const typed = () => boxes(document).some((el) => el.value === "123");
  const lit = () => P.slot("status-menu")!.dataset.lit;
  const shown = () =>
    [...document.querySelectorAll<HTMLElement>("[data-record-open]")].map(
      (el) => el.dataset.recordOpen,
    );
  /** Picks a status on the grid: its place in the list, 0 for every status, 2 for the one all three units have. */
  const pickStatus = async (at: 0 | 2) => {
    await P.press(P.slot("status-menu"), "the statuses");
    await P.press(document.querySelectorAll('[role="menuitemradio"]')[at], "a status");
    await P.frame();
  };
  const typeInUnit = async () => {
    await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`), "a unit");
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(
      boxes(P.slot("record-panel")).find((el) => !el.readOnly)!,
      "123",
    );
    expect(typed()).toBe(true);
  };
  /** What the server draws for `query`, and the page taking it: an answer may come after the address moved on. */
  const drawn = (query: string) =>
    Page({ searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(query))) });
  const take = async (page: Awaited<ReturnType<typeof open>>, tree: unknown) => {
    await act(async () => page.rerender(P.framed(tree as never)));
    await P.settle();
    await P.frame();
  };
  /** The person goes to another address: ⌘K, an entry of the second column, the browser's Back. */
  const goTo = async (page: Awaited<ReturnType<typeof open>>, query: string) => {
    window.history.pushState(null, "", `/inventory${query ? `?${query}` : ""}`);
    await take(page, await drawn(query));
  };
  const project = () => P.DATA.current.find((l) => l.id === P.HERE)!.subdivisionName!;

  const PICKS = {
    "a status": { pick: () => pickStatus(2), word: "status" },
    "a place": { pick: () => P.pickEntry(geoHref(project())), word: "place" },
  };
  for (const [what, { pick, word }] of Object.entries(PICKS)) {
    it(`${what} picked, a unit typed in: the words, the filter and the place in the list stay`, async () => {
      const page = await open("");
      await pick();
      const wrote = P.address().get(word);
      expect(wrote, "the grid did not write its filter").toBeTruthy();
      await typeInUnit();
      const [region, rows, light] = [P.slot("data-region"), shown(), lit()];
      await P.readAgain(page, Page as never);
      await P.frame();
      expect(typed(), "read again, the words went").toBe(true);
      expect(P.slot("data-region") === region, "the list was drawn anew, back at its top").toBe(
        true,
      );
      expect([shown(), lit()]).toEqual([rows, light]);
      expect(P.address().get(word)).toBe(wrote);
    });
  }
  const LAST = {
    "every status": { pick: () => pickStatus(0), lit: "all" },
    "a place too": { pick: () => P.pickEntry(geoHref(project())), lit: "Active" },
  };
  for (const [what, last] of Object.entries(LAST))
    it(`${what} picked last, the answer for the filter before it come late: the words and the last filter stay`, async () => {
      const page = await open("");
      await pickStatus(2);
      const late = await drawn(window.location.search);
      await last.pick();
      const wrote = window.location.search;
      await typeInUnit();
      await take(page, late);
      expect(typed(), "read again, the words went").toBe(true);
      await P.readAgain(page, Page as never);
      expect(typed(), "read again, the words went").toBe(true);
      expect(lit()).toBe(last.lit);
      for (const [word, value] of new URLSearchParams(wrote))
        expect(P.address().get(word)).toBe(value);
    });
  it("a unit more and a unit less in what is read: the list shows them, the words stay", async () => {
    const page = await open("");
    await pickStatus(2);
    await typeInUnit();
    const [first, here] = P.DATA.current as [Listing, Listing];
    P.DATA.current = [here, { ...first, id: "new-one", unitNumber: "ZZ-1" }];
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(shown().sort()).toEqual([P.HERE, "new-one"].sort());
    expect(typed(), "read again, the words went").toBe(true);
  });
  for (const leaves of [false, true])
    it(`a status picked, a call logged${leaves ? " that takes the unit out of it" : ""}, the page read again: «Sau» goes to the next of the picked ones`, async () => {
      const held = (l: Listing): Listing => ({ ...l, standardStatus: "Hold" });
      const [first, here, last] = P.DATA.current as [Listing, Listing, Listing];
      const between = { ...held(last), id: "between", unitNumber: "ZZ-1" };
      P.DATA.current = [first, here, between, last];
      const answer = P.holdChanges();
      const page = await open("");
      const { width } = P.slot("data-region")!.getBoundingClientRect();
      await pickStatus(2);
      // The pick drew the list anew; it is as wide as before, so the call opens in the record.
      P.slot("data-region")!.getBoundingClientRect = () => ({ width }) as DOMRect;
      expect(shown(), "the one on hold is not picked").toEqual([first.id, P.HERE, last.id]);
      await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`), "a unit");
      await P.press(P.slot("record-call-open"));
      await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="no-answer"]'));
      await P.press(P.slot("call-save"));
      if (leaves) P.DATA.current = [first, held(here), between, last];
      const reads = P.reads();
      await answer();
      await P.frame();
      expect(P.reads(), "the page was not read again").toBeGreaterThan(reads);
      expect(shown()).toEqual(leaves ? [first.id, last.id] : [first.id, P.HERE, last.id]);
      expect(P.recordShown()).toBe(P.HERE);
      await P.press(page.getByRole("button", { name: "Sau" }), "«Sau»");
      expect(P.recordShown(), "«Sau» left the picked list").toBe(last.id);
      expect(lit()).toBe("Active");
    });
  for (const read of [false, true]) {
    const since = read ? ", the page read again since" : "";
    it(`a status picked${since}, then the person goes elsewhere: the grid opens as that address says`, async () => {
      const page = await open("");
      await pickStatus(2);
      if (read) await P.readAgain(page, Page as never);
      const region = P.slot("data-region");
      await goTo(page, "building=khong-co");
      expect(P.slot("data-region") === region, "still the list of before").toBe(false);
      expect(lit()).toBe("all");
      expect(shown()).toEqual([]);
      await goTo(page, "status=Active");
      expect(lit()).toBe("Active");
      expect(shown()).toHaveLength(3);
    });
  }
  it("a status picked, the page read again, then Back to the address before: no status any more", async () => {
    const page = await open("");
    await pickStatus(2);
    await P.readAgain(page, Page as never);
    await goTo(page, "");
    expect(lit()).toBe("all");
  });
  it("opened at a place on a read that failed: the first read that works shows that place", async () => {
    const query = geoHref(project()).split("?")[1];
    const [first, ...rest] = P.DATA.current as [Listing, ...Listing[]];
    P.DATA.current = [{ ...first, subdivisionName: "Dự án khác" }, ...rest];
    site.unreadable = true;
    const page = await open(query);
    site.unreadable = false;
    await P.readAgain(page, Page as never);
    expect(shown().sort()).toEqual(rest.map((l) => l.id).sort());
  });
  it("opened with a status, another picked and read, then a link to the first: the first one again", async () => {
    const page = await open("status=Active");
    await pickStatus(0);
    await P.readAgain(page, Page as never);
    expect(lit()).toBe("all");
    await goTo(page, "status=Active");
    expect(lit()).toBe("Active");
  });
});

describe("add row · its save answers", () => {
  const input = () => P.slot("them-can-dong-trong")!.querySelector("input")!;
  for (const [how, status] of [
    ["added", 201],
    ["failed", 500],
  ] as const)
    it(`${how}: the next code, typed meanwhile, stays`, async () => {
      let give: (response: Response) => void = () => {};
      P.doors.add = () => new Promise((ok) => (give = ok));
      P.doors.units = [UNIT];
      await open("");
      await P.typeIn(input(), "1260");
      await P.searched();
      await act(async () => void fireEvent.keyDown(input(), { key: "Enter" }));
      expect(P.calls.writes).toEqual(["POST /api/v1/listings"]);
      await P.typeIn(input(), "1261");
      await act(async () => give(Response.json({ id: P.AFTER, code: "1260" }, { status })));
      await P.settle();
      expect(input().value, "the next code was lost when the last one was answered").toBe("1261");
    });
});

describe("call sheet · an answer that comes late", () => {
  const sheet = () => document.querySelector('[data-call-choice="lower"]');
  const price = () => document.querySelector<HTMLInputElement>('input[inputmode="decimal"]')!;
  /** The sheet with a lower price on its way to the server, and the answer the case gives. */
  async function sending(
    fill = async () => {
      await P.press(sheet());
      await P.typeIn(price(), "2,9 tỷ");
    },
  ) {
    let give: (out: SaveOutcome) => void = () => {};
    const onDone = vi.fn();
    function Sheet() {
      const [shown, setShown] = useState(true);
      return shown ? (
        <CallResultPanel
          listing={{ id: "l-1", version: 1, listPrice: 3_000_000_000, transaction: "sale" }}
          unitName="[Toà] · A-01"
          words={(c) => P.word(c)}
          door={{ save: () => new Promise((ok) => (give = ok)) }}
          open
          onClose={() => setShown(false)}
          onDone={onDone}
        />
      ) : null;
    }
    const view = render(<Sheet />);
    await fill();
    await P.press(
      [...document.querySelectorAll('[data-slot="sheet-content"] button')].find(
        (b) => b.textContent === CALL_COPY.save,
      ),
    );
    vi.mocked(toast).mockClear();
    const answer = async (out: SaveOutcome) => {
      await act(async () => give(out));
      await P.frame();
    };
    return { view, onDone, answer };
  }
  const WHYS = ["offline", "conflict", "refused", "expired", "fault"] as const;
  /** What is told once the call is gone, by the unit's name: never of choices «vẫn giữ nguyên», which are gone too. */
  const NOT_SAVED: Record<(typeof WHYS)[number], string> = {
    offline:
      "Chưa rõ cuộc gọi của [Toà] · A-01 đã lưu chưa vì mất kết nối mạng. Xem «Lịch sử» của căn trước khi ghi lại.",
    conflict:
      "Chưa lưu được cuộc gọi của [Toà] · A-01: lần chào này vừa đổi từ chỗ khác. Tải lại trang rồi ghi lại.",
    refused: "Chưa lưu được cuộc gọi của [Toà] · A-01: vai hiện tại không được sửa lần chào này.",
    expired: `Chưa lưu được cuộc gọi của [Toà] · A-01: phiên đã hết. ${P.word("SignIn")} lại rồi ghi lại.`,
    fault:
      "Chưa rõ cuộc gọi của [Toà] · A-01 đã lưu chưa vì máy chủ báo lỗi. Xem «Lịch sử» của căn trước khi ghi lại.",
  };
  for (const why of WHYS)
    for (const way of ["closed", "its screen gone"] as const)
      it(`${why} once ${way}: says the call was not saved`, async () => {
        const { view, answer, onDone } = await sending();
        if (way === "closed")
          await act(async () => void fireEvent.keyDown(price(), { key: "Escape" }));
        else view.unmount();
        await P.frame();
        expect(sheet()).toBeNull();
        await answer({ kind: why });
        expect(told(), "told once, of a call that is gone").toEqual([NOT_SAVED[why]]);
        expect(onDone).not.toHaveBeenCalled();
      });
  it("still open: a refusal stays in the sheet, and nothing typed while it saves is taken", async () => {
    const { answer } = await sending();
    await P.typeIn(price(), "2,8 tỷ");
    expect(price().value, "words taken after the send are lost when it is answered").toBe("2,9 tỷ");
    await answer({ kind: "fault" });
    expect(price().value).toBe("2,9 tỷ");
    expect(told()).toEqual([]);
    await P.typeIn(price(), "2,8 tỷ");
    expect(price().value).toBe("2,8 tỷ");
  });
  const panel = () => document.querySelector('[data-slot="sheet-content"]');
  it("a lower price is read against the price it was sent over, while it saves and once it fails", async () => {
    const read = () => document.querySelector('[data-slot="price-read"]')?.textContent;
    const against = CALL_COPY.readAs(2_900_000_000, 3_000_000_000);
    const { answer } = await sending();
    expect(read(), "compared with itself").toBe(against);
    await answer({ kind: "fault" });
    expect(read()).toBe(against);
  });
  it("the price is locked while it saves, keeps the cursor, and opens again when the save fails", async () => {
    const { answer } = await sending();
    price().focus();
    expect(boxes(panel())).toHaveLength(1);
    expect(takes(panel()), LOST).toEqual([]);
    expect(document.activeElement, "the cursor left the box").toBe(price());
    await answer({ kind: "fault" });
    expect(takes(panel())).toHaveLength(1);
    expect(price().value).toBe("2,9 tỷ");
    expect(document.activeElement).toBe(price());
  });
  it("the price and the day of a sale are locked while they save, and open again when it fails", async () => {
    const { answer } = await sending(async () => {
      await P.press(document.querySelector('[data-call-choice="deal"]'));
      await P.press(document.querySelector('[data-call-outcome="SoldHere"]'));
      await P.typeIn(price(), "2,9 tỷ");
    });
    expect(boxes(panel()), "the price and the day").toHaveLength(2);
    expect(takes(panel()), LOST).toEqual([]);
    await answer({ kind: "fault" });
    expect(takes(panel())).toHaveLength(2);
    expect(price().value).toBe("2,9 tỷ");
  });
});

describe("call mode · every box is locked while the call saves", () => {
  const LISTING = {
    id: "l-001",
    version: 4,
    listPrice: 4_500_000_000,
    feeInclusion: "Included" as const,
    originalEntryTimestamp: "2026-11-02T03:00:00Z",
  };
  const mode = () => P.slot("call-mode");
  const field = (name: string) =>
    mode()!.querySelector<HTMLInputElement>(`[data-call-field="${name}"]`);
  /** The call of one unit, open with its fees read and one missing detail being written by hand. */
  async function calling() {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes("fee-schedule")
          ? Response.json({ items: defaultFeeSchedule() })
          : Response.json({}, { status: 404 }),
      ),
    );
    let give: (out: SaveOutcome) => void = () => {};
    const save = vi.fn(() => new Promise<SaveOutcome>((ok) => (give = ok)));
    enterCallMode(LISTING.id);
    const { Component } = RECORD_CALL_MODE;
    render(
      <Component
        listing={LISTING}
        unitName="[Toà] · A-01"
        w={P.word}
        many={false}
        door={{ save }}
      />,
    );
    await P.settle();
    const answer = async (out: SaveOutcome) => {
      await act(async () => give(out));
      await P.frame();
    };
    return { save, answer };
  }
  const always = ["gross", "net", "broker", "floor", "note"];
  const CALLS: Record<string, { pick: () => Promise<void>; asks: string[] }> = {
    "a lower price": {
      pick: async () => {
        await P.press(mode()!.querySelector('[data-call-choice="lower"]'));
        await P.typeIn(field("price"), "4,4 tỷ");
      },
      asks: ["price"],
    },
    "a sale here": {
      pick: async () => {
        await P.press(mode()!.querySelector('[data-call-choice="deal"]'));
        await P.press(mode()!.querySelector('[data-call-outcome="SoldHere"]'));
        await P.typeIn(field("close-price"), "4,4 tỷ");
      },
      asks: ["close-price", "close-date"],
    },
  };
  for (const [what, { pick, asks }] of Object.entries(CALLS))
    it(`${what}: no box takes a key until the answer, a failure opens them all with their words`, async () => {
      const { save, answer } = await calling();
      await pick();
      // «Gõ khác…» of each missing detail that has one: the box a person writes the answer in.
      for (const other of [...P.slot("call-missing")!.querySelectorAll("button")].filter(
        (b) => b.textContent === CALL_MODE_COPY.missing.typeOther,
      ))
        await P.press(other);
      const written = [...P.slot("call-missing")!.querySelectorAll("input")].map(nameOfBox);
      expect(written.length, "a missing detail written by hand").toBeGreaterThan(0);
      await P.typeIn(field("note"), "ghi chú 1");
      const all = boxes(mode()).map(nameOfBox).sort();
      expect(all).toEqual([...always, ...asks, ...written].sort());
      await P.press(P.slot("call-save"));
      expect(save).toHaveBeenCalledTimes(1);
      expect(takes(mode()), LOST).toEqual([]);
      expect(document.activeElement, "the cursor left the box").toBe(field("note"));
      await answer({ kind: "fault" });
      expect(takes(mode()).sort()).toEqual(all);
      expect(field("note")!.value).toBe("ghi chú 1");
    });
  /** Every button of `from` that holds a choice, by what it says, and whether it is chosen. */
  const chosen = (from: ParentNode) =>
    [...from.querySelectorAll<HTMLElement>("[aria-pressed], [aria-checked]")].map(
      (el) =>
        `${el.textContent}: ${el.getAttribute("aria-pressed") ?? el.getAttribute("aria-checked")}`,
    );
  const keys: { key: string; code?: string; altKey?: boolean }[] = [
    { key: "¡", code: "Digit1", altKey: true },
    { key: "™", code: "Digit2", altKey: true },
    ...["h", "g", "b", "k", "1", "2", "3", "4", "5"].map((key) => ({ key })),
  ];
  for (const [what, { pick }] of Object.entries(CALLS))
    it(`${what}: no button and no key changes what was sent, and the next save sends the same`, async () => {
      const { save, answer } = await calling();
      await pick();
      await P.typeIn(field("note"), "ghi chú 1");
      const state = () => [chosen(mode()!), boxes(mode()).map((el) => el.value)];
      const was = state();
      await P.press(P.slot("call-save"));
      const buttons = [...mode()!.querySelectorAll<HTMLElement>("[aria-pressed]")];
      expect(buttons.length, "the buttons of the call").toBeGreaterThan(4);
      for (const button of buttons) await P.press(button);
      const inside = mode()!.querySelector<HTMLElement>("[data-call-choice]")!;
      for (const init of keys) await act(async () => void fireEvent.keyDown(inside, init));
      expect(state(), LOST).toEqual(was);
      await answer({ kind: "fault" });
      expect(state()).toEqual(was);
      await P.press(P.slot("call-save"));
      const [first, second] = save.mock.calls as unknown as [SaveRequest][];
      expect(second![0].change, "the save sent again is another one").toEqual(first![0].change);
    });
  it("the fee condition by its keys: held while the call saves, taken again after it failed", async () => {
    const { save, answer } = await calling();
    await P.press(mode()!.querySelector('[data-call-choice="lower"]'));
    await P.typeIn(field("net"), "4 tỷ");
    const inclusion = () =>
      mode()!
        .querySelector('[data-call-inclusion][aria-pressed="true"]')!
        .getAttribute("data-call-inclusion");
    const exclude = () =>
      act(async () => void fireEvent.keyDown(mode()!, { key: "™", code: "Digit2", altKey: true }));
    const included = field("price")!.value;
    await P.press(P.slot("call-save"));
    await exclude();
    expect(inclusion(), "the fees change under a price that was sent").toBe("Included");
    await answer({ kind: "fault" });
    expect([inclusion(), field("price")!.value]).toEqual(["Included", included]);
    await exclude();
    expect(inclusion()).toBe("Excluded");
    // The first was lost and this is another price: told to look at the history once (row mot-lan-luu-mot-dong, AC-4).
    await P.press(P.slot("call-save"));
    await act(() => new Promise((done) => setTimeout(done, OWN_PRESS_MS + 50)));
    await P.press(P.slot("call-save"));
    const sent = save.mock.calls as unknown as [SaveRequest][];
    expect(sent[1]![0].change, "a price of the other fee condition was sent").toMatchObject({
      listPrice: 4_000_000_000,
    });
  });
  it("a new price read under an open call, its own price untouched: completing the details sends no price", async () => {
    const save = vi.fn(async (_request: SaveRequest) => ({ kind: "fault" }) as SaveOutcome);
    enterCallMode(LISTING.id);
    const { Component } = RECORD_CALL_MODE;
    const draw = (listPrice: number) => (
      <Component
        listing={{ ...LISTING, listPrice, standardStatus: "Incomplete" }}
        unitName="[Toà] · A-01"
        w={P.word}
        many={false}
        door={{ save }}
      />
    );
    const view = render(draw(4_500_000_000));
    await P.settle();
    await P.press(mode()!.querySelector('[data-call-outcome="DetailsCompleted"]'));
    await act(async () => view.rerender(draw(4_400_000_000)));
    expect(field("price")!.value).toBe(formatMoneyPrecise(4_400_000_000));
    await P.press(P.slot("call-save"));
    expect(save.mock.calls[0]![0].change, "the old price went over the new one").not.toHaveProperty(
      "listPrice",
    );
  });
  it("the rate of the calculator changes nothing once the call is sent", async () => {
    const { answer } = await calling();
    await P.press(mode()!.querySelector('[data-call-choice="keep"]'));
    const was = field("broker")!.value;
    await P.press(P.slot("call-save"));
    await P.typeIn(field("broker"), "9");
    expect(field("broker")!.value, LOST).toBe(was);
    await answer({ kind: "fault" });
    await P.typeIn(field("broker"), "9");
    expect(field("broker")!.value).toBe("9");
  });
});

describe("record · a slow save, a failed one and a saved one, on the page", () => {
  const sheet = () => P.slot("call-result")?.closest<HTMLElement>('[role="dialog"]') ?? null;
  const inSheet = (says: string) =>
    [...(sheet()?.querySelectorAll("button") ?? [])].find((b) => b.textContent === says);
  /** Each place that saves the open unit: how to get there and type, its text box, its button, what holds its boxes. */
  const SAVES: Record<
    string,
    {
      begin: () => Promise<void>;
      box: () => HTMLInputElement | null;
      save: () => Element | null | undefined;
      from: () => ParentNode | null;
      text: string;
    }
  > = {
    "a unit's edit": {
      begin: () => P.press(P.slot("record-edit")),
      box: () => document.getElementById("record-edit-listPrice") as HTMLInputElement | null,
      save: () => P.slot("record-edit-save"),
      from: () => P.slot("record-panel"),
      text: "4,4 tỷ",
    },
    "a call on a wide page": {
      begin: async () => {
        await P.press(P.slot("record-call-open"));
        await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="keep"]'));
      },
      // The note stands at the record's foot, outside the call's own body.
      box: () => document.querySelector<HTMLInputElement>('[data-call-field="note"]'),
      save: () => P.slot("call-save"),
      from: () => P.slot("record-panel"),
      text: "ghi chú 1",
    },
    "a call on a phone": {
      begin: async () => {
        P.phone();
        await P.press(P.slot("record-call-open"));
        await P.press(sheet()!.querySelector('[data-call-choice="lower"]'));
      },
      box: () => sheet()?.querySelector('input[inputmode="decimal"]') ?? null,
      save: () => inSheet(CALL_COPY.save),
      from: sheet,
      text: "4,4 tỷ",
    },
  };
  for (const [what, { begin, box, save, from, text }] of Object.entries(SAVES))
    for (const [how, status] of [
      ["the server fails", 500],
      ["the line is cut", 0],
    ] as const)
      it(`${what}: locked for as long as it takes; ${how}: open at once with its words; saved: open the next time`, async () => {
        const answer = P.holdChanges();
        await open();
        await begin();
        await P.typeIn(box(), text);
        const all = takes(from());
        expect(all.length).toBeGreaterThan(0);
        const locked = async (writes: number) => {
          await P.press(save(), "«Lưu»");
          expect(P.calls.writes).toHaveLength(writes);
          for (let slow = 0; slow < 5; slow++) {
            await P.frame();
            expect(takes(from()), LOST).toEqual([]);
            expect(document.activeElement, "the cursor left the box").toBe(box());
          }
        };
        await locked(1);
        await answer(status);
        expect(takes(from()), "still locked after the save failed").toEqual(all);
        expect(box()!.value).toBe(text);
        expect(document.activeElement, "the cursor left the box").toBe(box());
        await P.typeIn(box(), `${text} `);
        await P.typeIn(box(), text);
        await locked(2);
        await answer(200);
        expect(box(), "the place closes once it is saved").toBeNull();
        await begin();
        await P.typeIn(box(), text);
        expect(box()!.value, "locked by a save that is over").toBe(text);
        expect(takes(from())).toHaveLength(all.length);
      });
});

describe("record · an answer that comes late touches only what sent it", () => {
  const openRow = (id: string) => P.press(document.querySelector(`[data-record-open="${id}"]`));
  const area = () => document.getElementById("record-edit-livingArea") as HTMLInputElement;
  const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]')!;
  /** Leaves what is open by ×, through the question when there is one, and opens the record of `id`. */
  const leaveTo = async (id: string) => {
    await P.closeRecord();
    if (P.questions().length > 0) await P.drop();
    await openRow(id);
    expect(P.recordShown()).toBe(id);
  };
  beforeEach(() => vi.mocked(toast).mockClear());

  /** Removes the unit of the open record from its «…»; the server's answer is still to come. */
  async function removing() {
    const answer = P.holdChanges();
    await open();
    await P.press(P.slot("record-more")!.querySelector("button"));
    await P.press(
      screen.getAllByRole("menuitem").find((el) => el.textContent === P.word("RemoveListing")),
      "the item that removes the unit",
    );
    await P.press([...P.slot("confirm-change")!.querySelectorAll("button")].pop());
    expect(P.calls.writes).toEqual([`DELETE /api/v1/listings/${P.HERE}`]);
    return answer;
  }
  it("a unit removed: the record of another unit, typed in since, stays", async () => {
    const answer = await removing();
    await openRow(P.AFTER);
    await P.press(P.slot("record-edit"));
    await P.typeIn(area(), "88");
    await answer();
    expect(P.recordShown(), "removing one unit closed the record of another").toBe(P.AFTER);
    expect(area()?.value, "typing lost when another unit was removed").toBe("88");
    expect(told(), "what became of the removal is still said").toHaveLength(1);
  });
  it("a unit removed while its own record is open: that record closes", async () => {
    const answer = await removing();
    await answer();
    expect(P.recordShown()).toBeNull();
    expect(P.address().has("record")).toBe(false);
  });

  /** Writes down a call of the open record; the server's answer is still to come. */
  async function calling() {
    const answer = P.holdChanges();
    await open();
    await P.press(P.slot("record-call-open"));
    await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="no-answer"]'));
    await P.typeIn(note(), "ghi chú 1");
    await P.press(P.slot("call-save"));
    expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
    return answer;
  }
  for (const [where, id] of [
    ["another unit", P.AFTER],
    ["the same unit", P.HERE],
  ] as const)
    for (const [how, status, said] of [
      ["saved", 200, "Đã lưu cuộc gọi của S1.01 · 1303."],
      [
        "refused",
        403,
        "Chưa lưu được cuộc gọi của S1.01 · 1303: vai hiện tại không được sửa lần chào này.",
      ],
      [
        "failed",
        500,
        "Chưa rõ cuộc gọi của S1.01 · 1303 đã lưu chưa vì máy chủ báo lỗi. Xem «Lịch sử» của căn trước khi ghi lại.",
      ],
    ] as const)
      it(`a call ${how} after the call of ${where} was opened: that one stays, with its note`, async () => {
        const answer = await calling();
        await leaveTo(id);
        await P.press(P.slot("record-call-open"));
        await P.typeIn(note(), "ghi chú 2");
        await answer(status);
        expect(P.slot("call-mode"), "a late answer closed another call").not.toBeNull();
        expect(note().value, "the note typed since was lost").toBe("ghi chú 2");
        expect(document.activeElement).toBe(note());
        expect(P.slot("call-failed"), "the error of another call").toBeNull();
        expect(told(), "what became of the first call is said once").toEqual([said]);
      });
  it("a call saved while its mode is open goes back to reading; refused, it says why in place", async () => {
    const answer = await calling();
    await answer(403);
    expect(P.slot("call-failed")).not.toBeNull();
    expect(note().value).toBe("ghi chú 1");
    await P.press(P.slot("call-save"));
    await answer();
    expect(P.slot("call-mode")).toBeNull();
    expect(P.recordShown()).toBe(P.HERE);
  });
  it("a call: what is typed while it saves is not taken, so the answer loses nothing", async () => {
    const answer = await calling();
    await P.typeIn(note(), "ghi chú 1 thêm");
    expect(note().value, "words taken after the send are lost when it is answered").toBe(
      "ghi chú 1",
    );
    await answer();
    expect(P.slot("call-mode")).toBeNull();
  });

  /** Edits the unit of the open record and presses «Lưu»; the server's answer is still to come. */
  async function editing() {
    const answer = P.holdChanges();
    await open();
    await P.press(P.slot("record-edit"));
    await P.typeIn(area(), "77");
    await P.press(P.slot("record-edit-save"));
    expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
    return answer;
  }
  const again: Record<string, () => Promise<void>> = {
    "«Thôi», then edited again": async () => {
      await P.press(P.slot("record-edit-cancel"));
      if (P.questions().length > 0) await P.drop();
    },
    "closed, then opened and edited again": () => leaveTo(P.HERE),
    "another unit opened and edited": () => leaveTo(P.AFTER),
  };
  for (const [way, go] of Object.entries(again))
    for (const [how, status, said] of [
      ["saved", 200, "Đã đổi thông tin căn 1303."],
      ["refused", 403, "Không đủ quyền làm việc này. Tải lại trang để thấy đúng các nút."],
      [
        "changed by someone else",
        409,
        "Chưa lưu căn 1303: căn vừa đổi từ chỗ khác. Ô đã về giá trị cũ; tải lại trang để thấy bản mới.",
      ],
      [
        "failed",
        500,
        "Chưa lưu được căn 1303 — máy chủ báo lỗi. Ô đã về giá trị cũ; thử lại sau ít phút.",
      ],
    ] as const)
      it(`a unit's edit ${how} after ${way}: the new edit stays as it is`, async () => {
        const answer = await editing();
        await go();
        await P.press(P.slot("record-edit"));
        expect(
          (P.slot("record-edit-save") as HTMLButtonElement).disabled,
          "the new edit waits for the answer of the old one",
        ).toBe(false);
        await P.typeIn(area(), "88");
        await answer(status);
        expect(area()?.value, "typing lost when an earlier edit was answered").toBe("88");
        expect(document.activeElement).toBe(area());
        expect(P.slot("record-edit-error"), "the error of an earlier edit").toBeNull();
        expect(told(), "what became of the first edit is said once").toEqual([said]);
      });
  /** A unit's area sent as 77, left by `go`, and its edit begun again before the answer, over a server that keeps it. */
  async function editingAgain(go: () => Promise<void>) {
    const server = P.keepServer();
    await open();
    await P.press(P.slot("record-edit"));
    const was = area().value;
    await P.typeIn(area(), "77");
    await P.press(P.slot("record-edit-save"));
    await go();
    await P.press(P.slot("record-edit"));
    expect(area().value, "the edit shows an area that is being replaced").toBe("77");
    return { server, was };
  }
  const saveEdit = () => P.press(P.slot("record-edit-save"));
  const priceBox = () => document.getElementById("record-edit-listPrice") as HTMLInputElement;
  for (const [way, go] of Object.entries(again).slice(0, 2)) {
    it(`a unit's edit ${way}, one digit typed and taken back: the new value stays`, async () => {
      const { server } = await editingAgain(go);
      await P.typeIn(area(), "778");
      await P.typeIn(area(), "77");
      await server.answer();
      await saveEdit();
      expect(server.sent, "the old value was written back over the new one").toHaveLength(1);
      expect(server.listing(P.HERE)).toMatchObject({ livingArea: 77 });
    });
    for (const when of ["before", "after"] as const)
      it(`a unit's edit ${way}, the old value typed on purpose, saved ${when} the answer: it is kept`, async () => {
        const { server, was } = await editingAgain(go);
        await P.typeIn(area(), was === "" ? "60" : was);
        if (when === "after") await server.answer();
        await saveEdit();
        if (when === "before") await server.answer();
        await server.answer();
        expect(area(), "refused as someone else's change").toBeNull();
        expect(server.sent[1]!.version).toBe(server.sent[0]!.version + 1);
        expect(String(server.listing(P.HERE).livingArea).replace(".", ",")).toBe(
          was === "" ? "60" : was,
        );
      });
    for (const status of [0, 403, 500])
      it(`a unit's edit ${way}, then ${status}: what is untouched goes back to what is kept, the rest stays`, async () => {
        const { server, was } = await editingAgain(go);
        await P.typeIn(priceBox(), "4,4 tỷ");
        await server.answer(status);
        expect(area().value, "an area that was never saved stands in the edit").toBe(was);
        expect(priceBox().value, "typing lost when an earlier save failed").toBe("4,4 tỷ");
        expect(told()).toHaveLength(1);
        await saveEdit();
        await server.answer();
        expect(Object.keys(server.sent[1]!.change).sort()).toEqual(["field", "listPrice"]);
        expect(area()).toBeNull();
      });
    for (const status of [200, 500])
      it(`a unit's edit ${way}, saved again after ${status}: «Hoàn tác» puts back what was kept`, async () => {
        const { server, was } = await editingAgain(go);
        await P.typeIn(area(), "88");
        await saveEdit();
        await server.answer(status);
        await server.answer();
        const undo = vi.mocked(toast).mock.calls.at(-1)![1] as unknown as {
          action: { onClick: () => void };
        };
        await act(async () => undo.action.onClick());
        await server.answer();
        const kept = server.listing(P.HERE).livingArea;
        expect(kept === undefined ? "" : String(kept).replace(".", ",")).toBe(
          status === 200 ? "77" : was,
        );
      });
  }

  for (const [way, go] of Object.entries(again).slice(0, 2))
    it(`a unit's edit ${way}, another box typed in: only that box is sent`, async () => {
      const { server } = await editingAgain(go);
      await P.typeIn(priceBox(), "4,4 tỷ");
      await server.answer();
      await saveEdit();
      await server.answer();
      expect(Object.keys(server.sent[1]!.change).sort(), "a box nobody typed in was sent").toEqual([
        "field",
        "listPrice",
      ]);
      expect(server.listing(P.HERE)).toMatchObject({ livingArea: 77, listPrice: 4_400_000_000 });
    });

  // The first save is answered once the next one was pressed: what stood in the box at that press is what is saved.
  for (const [way, go] of Object.entries(again).slice(0, 2)) {
    for (const status of [0, 500])
      it(`a unit's edit ${way}, another box saved, then the first ${status}: both boxes are saved`, async () => {
        const { server, was } = await editingAgain(go);
        const cost = server.listing(P.HERE).listPrice;
        await P.typeIn(priceBox(), "4,4 tỷ");
        await saveEdit();
        await server.answer(status);
        await server.answer();
        expect(area(), "the edit is closed").toBeNull();
        expect(
          server.listing(P.HERE),
          "a box that showed 77 when «Lưu» was pressed was never saved",
        ).toMatchObject({ livingArea: 77, listPrice: 4_400_000_000 });
        await act(async () =>
          (
            vi.mocked(toast).mock.calls.at(-1)![1] as unknown as { action: { onClick: () => void } }
          ).action.onClick(),
        );
        await server.answer();
        const kept = server.listing(P.HERE);
        expect(kept.listPrice).toBe(cost);
        expect(
          kept.livingArea === undefined ? "" : String(kept.livingArea).replace(".", ","),
          "«Hoàn tác» leaves half of what that save changed",
        ).toBe(was);
      });
    it(`a unit's edit ${way}, another box saved, both failed: both stay, and the next «Lưu» sends both`, async () => {
      const { server } = await editingAgain(go);
      await P.typeIn(priceBox(), "4,4 tỷ");
      await saveEdit();
      await server.answer(500);
      await server.answer(500);
      expect(P.slot("record-edit-error")!.textContent).toBe(RECORD_COPY.editFailed("fault"));
      expect(area().value, "said to be still there, and gone").toBe("77");
      expect(priceBox().value).toBe("4,4 tỷ");
      await saveEdit();
      await server.answer();
      expect(server.listing(P.HERE)).toMatchObject({ livingArea: 77, listPrice: 4_400_000_000 });
    });
    it(`a unit's edit ${way}, another box saved, the first saved: only that box is sent`, async () => {
      const { server } = await editingAgain(go);
      await P.typeIn(priceBox(), "4,4 tỷ");
      await saveEdit();
      await server.answer();
      await server.answer();
      expect(Object.keys(server.sent[1]!.change).sort()).toEqual(["field", "listPrice"]);
    });
  }

  for (const [way, go] of Object.entries(again).slice(0, 2))
    it(`a unit's edit ${way}, another box saved, then the first price of the unit failed: both are saved`, async () => {
      P.DATA.current = P.DATA.current.map((l) =>
        l.id === P.HERE ? { ...l, listPrice: undefined } : l,
      );
      const server = P.keepServer();
      await open();
      await P.press(P.slot("record-edit"));
      await P.typeIn(priceBox(), "4,4 tỷ");
      await saveEdit();
      await go();
      if (!area()) await P.press(P.slot("record-edit"));
      expect(priceBox().value).toBe("4,4 tỷ");
      await P.typeIn(area(), "77");
      await saveEdit();
      await server.answer(500);
      await server.answer();
      expect(
        server.listing(P.HERE),
        "the first price, shown when «Lưu» was pressed, was never saved",
      ).toMatchObject({ livingArea: 77, listPrice: 4_400_000_000 });
    });
  for (const [way, go] of Object.entries(again).slice(0, 2))
    it(`a unit's edit ${way}, twice, three saves one behind the other: «Hoàn tác» of each puts back what it went over`, async () => {
      const { server, was } = await editingAgain(go);
      for (const next of ["88", "99"]) {
        await P.typeIn(area(), next);
        await saveEdit();
        if (next === "99") break;
        await go();
        await P.press(P.slot("record-edit"));
      }
      for (let one = 0; one < 3; one++) await server.answer();
      expect(server.listing(P.HERE)).toMatchObject({ livingArea: 99 });
      const undos = vi
        .mocked(toast)
        .mock.calls.map(
          (call) => (call[1] as unknown as { action: { onClick: () => void } }).action.onClick,
        );
      expect(undos).toHaveLength(3);
      const back: unknown[] = [];
      for (const undo of undos) {
        await act(async () => undo());
        await server.answer();
        back.push(server.listing(P.HERE).livingArea);
      }
      const first = was === "" ? undefined : Number(was.replace(",", "."));
      expect(back, "an undo wrote back the value of the save it undoes").toEqual([first, 77, 88]);
    });

  it("the price of a phone, three saves one behind the other: «Hoàn tác» of the second puts back the first", async () => {
    P.phone();
    const server = P.keepServer();
    await open();
    const prices = [0.98, 0.97, 0.96].map((share) =>
      near(P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!, share),
    );
    for (const price of prices) {
      await P.press(P.slot("quick-edit-price-tap"));
      await P.typeIn(P.slot("quick-edit-price-input"), String(price));
      await P.press(P.slot("quick-edit-save"));
      await P.press(P.slot("quick-edit-cancel"));
      if (P.questions().length > 0) await P.drop();
      await P.frame();
    }
    for (let one = 0; one < 3; one++) await server.answer();
    const second = vi.mocked(toast).mock.calls[1]![1] as unknown as {
      action: { onClick: () => void };
    };
    await act(async () => second.action.onClick());
    await server.answer();
    expect(
      server.listing(P.HERE).listPrice,
      "an undo wrote back the price of the save it undoes",
    ).toBe(prices[0]);
  });

  it("a call's lower price is read against the price it was sent over, while it saves and once it fails", async () => {
    const server = P.keepServer();
    const old = P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!;
    const lower = Math.round((old * 0.98) / 1e6) * 1e6;
    await open();
    await P.press(P.slot("record-call-open"));
    await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="lower"]'));
    await P.typeIn(callPrice(), String(lower));
    const read = () => P.slot("price-read")?.textContent;
    expect(read()).toBe(CALL_COPY.readAs(lower, old));
    await P.press(P.slot("call-save"));
    expect(server.sent).toHaveLength(1);
    expect(read(), "compared with itself").toBe(CALL_COPY.readAs(lower, old));
    await server.answer(500);
    expect(read()).toBe(CALL_COPY.readAs(lower, old));
  });

  /** A lower price sent by the call, its mode left, and the call of the same unit opened again before the answer. */
  async function callingAgain(share = 0.98) {
    const server = P.keepServer();
    const listing = P.DATA.current.find((l) => l.id === P.HERE)!;
    const lower = Math.round((listing.listPrice! * share) / 1e6) * 1e6;
    await open();
    await P.press(P.slot("record-call-open"));
    await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="lower"]'));
    await P.typeIn(callPrice(), String(lower));
    await P.press(P.slot("call-save"));
    await leaveTo(P.HERE);
    await P.press(P.slot("record-call-open"));
    return { server, lower, was: listing.listPrice! };
  }
  const callPrice = () => document.querySelector<HTMLInputElement>('[data-call-field="price"]');
  const callLower = () => P.press(P.slot("call-mode")!.querySelector('[data-call-choice="lower"]'));
  for (const typed of [false, true])
    it(`a call opened again while a lower price saves, its price ${typed ? "typed in and put back" : "untouched"}: that price stays`, async () => {
      const { server, lower } = await callingAgain();
      await callLower();
      const shown = callPrice()!.value;
      expect(shown, "the call shows a price that is being replaced").toBe(
        formatMoneyPrecise(lower),
      );
      if (typed) {
        await P.typeIn(callPrice(), `${shown}0`);
        await P.typeIn(callPrice(), shown);
      }
      await server.answer();
      await P.press(P.slot("call-save"));
      expect(server.sent, "the old price was written back over the new one").toHaveLength(1);
      expect(server.listing(P.HERE).listPrice).toBe(lower);
      expect(P.slot("call-mode"), "it says the price is the same").not.toBeNull();
    });
  for (const when of ["before", "after"] as const)
    it(`a call opened again while a lower price saves, only a note typed, saved ${when} the answer: no price goes with it`, async () => {
      const { server, lower } = await callingAgain();
      await P.press(P.slot("call-mode")!.querySelector('[data-call-choice="keep"]'));
      await P.typeIn(note(), "ghi chú 2");
      if (when === "after") await server.answer();
      await P.press(P.slot("call-save"));
      if (when === "before") await server.answer();
      expect(server.sent).toHaveLength(2);
      expect(server.sent[1]!.change, "a price nobody typed was sent").not.toHaveProperty(
        "listPrice",
      );
      await server.answer();
      expect(server.listing(P.HERE).listPrice).toBe(lower);
    });
  /** Prices more than a fifth away from only one of the two: the one just sent (0.85 of the old), and the old one. */
  const FAR = [
    ["far from the price sent, near the old one", 1.1, true],
    ["near the price sent, far from the old one", 0.7, false],
  ] as const;
  const near = (price: number, share: number) => Math.round((price * share) / 1e6) * 1e6;
  for (const [what, share, asksAgain] of FAR)
    it(`a call opened again while a lower price saves, a price ${what} typed: ${asksAgain ? "asked about" : "not asked about"}`, async () => {
      const { server, lower, was } = await callingAgain(0.85);
      const next = near(was, share);
      await callLower();
      await P.typeIn(callPrice(), String(next));
      await P.press(P.slot("call-save"));
      const asked = CALL_COPY.askAgain(lower, next);
      expect(document.body.textContent!.includes(asked)).toBe(asksAgain);
      await server.answer();
      expect(server.sent, "judged against a price being replaced").toHaveLength(asksAgain ? 1 : 2);
    });
  it("a call opened again while a lower price saves, nothing done: leaving asks nothing", async () => {
    const { server } = await callingAgain();
    await server.answer();
    await P.closeRecord();
    expect(P.questions(), "asked about words nobody typed").toHaveLength(0);
  });
  it("a call opened again, the old price typed on purpose before the answer: it is kept", async () => {
    const { server, was } = await callingAgain();
    await callLower();
    await P.typeIn(callPrice(), String(was));
    await P.press(P.slot("call-save"));
    await server.answer();
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(was);
    expect(P.slot("call-mode")).toBeNull();
  });
  for (const status of [0, 403, 500])
    it(`a call opened again, then ${status}: the price that is kept is shown, the note typed stays`, async () => {
      const { server, was } = await callingAgain();
      await callLower();
      await P.typeIn(note(), "ghi chú 2");
      await server.answer(status);
      expect(callPrice()!.value, "a price that was never saved stands in the call").toBe(
        formatMoneyPrecise(was),
      );
      expect(note().value).toBe("ghi chú 2");
      expect(told()).toHaveLength(1);
      await P.press(P.slot("call-save"));
      expect(server.sent).toHaveLength(1);
      expect(server.listing(P.HERE).listPrice).toBe(was);
    });
  describe("a phone, two calls on their way: the third is judged by the last price sent", () => {
    const button = (says: string) =>
      [...P.slot("call-result")!.closest('[role="dialog"]')!.querySelectorAll("button")].find(
        (b) => b.textContent === says,
      );
    const price = () =>
      P.slot("call-result")!
        .closest('[role="dialog"]')!
        .querySelector<HTMLInputElement>('input[inputmode="decimal"]');
    /** A call sent from the sheet: a lower price, or the same one kept. */
    const send = async (lower?: number) => {
      await P.press(P.slot("record-call-open"));
      const choice = lower === undefined ? "keep" : "lower";
      await P.press(P.slot("call-result")!.querySelector(`[data-call-choice="${choice}"]`));
      if (lower !== undefined) await P.typeIn(price(), String(lower));
      await P.press(button(CALL_COPY.save), "«Lưu» of the sheet");
    };
    const leave = async () => {
      await P.press(button(CALL_COPY.cancel), "«Thôi» of the sheet");
      await P.frame();
    };
    const begin = async () => {
      const server = P.keepServer();
      P.phone();
      await open();
      const was = P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!;
      return { server, at: (share: number) => Math.round((was * share) / 1e6) * 1e6 };
    };
    const sheet = () => P.slot("call-result")!.closest('[role="dialog"]')!.textContent;

    it("a lower price, then the price kept", async () => {
      const { at } = await begin();
      await send(at(0.98));
      await leave();
      await send();
      await leave();
      await send(at(0.98));
      expect(sheet(), "judged by a price that is being replaced").toContain(CALL_COPY.unchanged);
    });
    it("two lower prices, the first one saved", async () => {
      const { server, at } = await begin();
      await send(at(0.98));
      await leave();
      await send(at(0.96));
      await leave();
      await server.answer();
      await send(at(0.96));
      expect(sheet(), "judged by a price that is being replaced").toContain(CALL_COPY.unchanged);
    });
  });

  it("a call on a phone sent again while the first one saves waits its turn, and is saved", async () => {
    const server = P.keepServer();
    P.phone();
    await open();
    const inSheet = (says: string) =>
      [...P.slot("call-result")!.closest('[role="dialog"]')!.querySelectorAll("button")].find(
        (b) => b.textContent === says,
      );
    const keep = async () => {
      await P.press(P.slot("record-call-open"));
      await P.press(P.slot("call-result")!.querySelector('[data-call-choice="keep"]'));
      await P.press(inSheet(CALL_COPY.save), "«Lưu» of the sheet");
    };
    await keep();
    await P.press(inSheet(CALL_COPY.cancel), "«Thôi» of the sheet");
    await P.frame();
    expect(P.slot("call-result")).toBeNull();
    await keep();
    expect(server.sent, "two saves of one listing at once").toHaveLength(1);
    await server.answer();
    await server.answer();
    expect(server.sent.map((s) => s.version)).toEqual([
      server.sent[0]!.version,
      server.sent[0]!.version + 1,
    ]);
    expect(P.slot("call-result"), "refused as someone else's change").toBeNull();
  });

  for (const [what, path] of [
    ["a price kept", null],
    ["a deal", "deposit"],
  ] as const)
    it(`${what} on a phone: no button and no key changes what was sent, and the next save sends the same`, async () => {
      const server = P.keepServer();
      P.phone();
      await open();
      await P.press(P.slot("record-call-open"));
      const sheet = () => P.slot("call-result")!.closest<HTMLElement>('[role="dialog"]')!;
      const save = () =>
        P.press(
          [...sheet().querySelectorAll("button")].find((b) => b.textContent === CALL_COPY.save),
          "«Lưu» of the sheet",
        );
      await P.press(sheet().querySelector(`[data-call-choice="${path ? "deal" : "keep"}"]`));
      const paths = () => [
        ...sheet().querySelectorAll<HTMLElement>("fieldset [data-call-outcome][aria-pressed]"),
      ];
      if (path) await P.press(paths()[0]);
      const state = () => [
        ...[...sheet().querySelectorAll("[aria-pressed]")].map(
          (el) => `${el.textContent}: ${el.getAttribute("aria-pressed")}`,
        ),
        boxes(sheet()).length,
      ];
      const was = state();
      await save();
      const buttons = [...sheet().querySelectorAll<HTMLElement>("[aria-pressed]")];
      expect(buttons.length).toBeGreaterThan(3);
      for (const button of buttons) if (button.isConnected) await P.press(button);
      for (const key of ["h", "g", "b", "k", "1", "2", "3", "4"])
        await act(async () => void fireEvent.keyDown(document.body, { key }));
      expect(state(), "the call sent and the call shown are two").toEqual(was);
      await server.answer(500);
      expect(state()).toEqual(was);
      await save();
      expect(server.sent[1]!.change, "the save sent again is another one").toEqual(
        server.sent[0]!.change,
      );
      await server.answer(500);
      await P.press(sheet().querySelector('[data-call-choice="lower"]'));
      expect(state(), "still locked after the save failed").not.toEqual(was);
    });
  it("a call on a phone after one that was saved, the page not read again: over its version and its price", async () => {
    const server = P.keepServer();
    const listing = P.DATA.current.find((l) => l.id === P.HERE)!;
    const lower = Math.round((listing.listPrice! * 0.98) / 1e6) * 1e6;
    const save = () =>
      P.press(
        [...P.slot("call-result")!.closest('[role="dialog"]')!.querySelectorAll("button")].find(
          (b) => b.textContent === CALL_COPY.save,
        ),
        "«Lưu» of the sheet",
      );
    const begin = async (choice: string) => {
      await P.press(P.slot("record-call-open"));
      await P.press(P.slot("call-result")!.querySelector(`[data-call-choice="${choice}"]`));
    };
    const lowerTo = async (price: number) => {
      await begin("lower");
      await P.typeIn(
        P.slot("call-result")!
          .closest('[role="dialog"]')!
          .querySelector<HTMLInputElement>('input[inputmode="decimal"]'),
        String(price),
      );
      await save();
    };
    P.phone();
    await open();
    await lowerTo(lower);
    await server.answer();
    await lowerTo(lower);
    expect(server.sent, "the price that is kept was sent again").toHaveLength(1);
    await P.press(P.slot("call-result")!.querySelector('[data-call-choice="keep"]'));
    await save();
    expect(server.sent[1]!.version, "refused as someone else's change").toBe(
      server.sent[0]!.version + 1,
    );
    expect(server.sent[1]!.change, "a price nobody typed was sent").not.toHaveProperty("listPrice");
    await server.answer();
    expect(P.slot("call-result")).toBeNull();
  });
  for (const [what, share, asksAgain] of FAR)
    it(`a call on a phone after a lower price, a price ${what} typed: ${asksAgain ? "asked about" : "not asked about"}`, async () => {
      const server = P.keepServer();
      const was = P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!;
      const lower = near(was, 0.85);
      const sheet = () => P.slot("call-result")!.closest<HTMLElement>('[role="dialog"]')!;
      const lowerTo = async (price: number) => {
        await P.press(P.slot("record-call-open"));
        await P.press(sheet().querySelector('[data-call-choice="lower"]'));
        await P.typeIn(sheet().querySelector('input[inputmode="decimal"]'), String(price));
        await P.press(
          [...sheet().querySelectorAll("button")].find((b) => b.textContent === CALL_COPY.save),
          "«Lưu» of the sheet",
        );
      };
      P.phone();
      await open();
      await lowerTo(lower);
      await server.answer();
      await lowerTo(near(was, share));
      const asked = CALL_COPY.askAgain(lower, near(was, share));
      expect(document.body.textContent!.includes(asked)).toBe(asksAgain);
      expect(server.sent, "judged against a price that was replaced").toHaveLength(
        asksAgain ? 1 : 2,
      );
    });

  /** The call sheet of a phone: opened, its lower price typed, saved, left. */
  const phoneCall = () => {
    P.phone();
    const sheet = () => P.slot("call-result")!.closest<HTMLElement>('[role="dialog"]')!;
    const button = (says: string) =>
      P.press(
        [...sheet().querySelectorAll("button")].find((b) => b.textContent === says),
        `«${says}» of the sheet`,
      );
    return {
      sheet,
      type: async (price: number) => {
        await P.press(P.slot("record-call-open"));
        await P.press(sheet().querySelector('[data-call-choice="lower"]'));
        await P.typeIn(sheet().querySelector('input[inputmode="decimal"]'), String(price));
      },
      keep: async () => {
        await P.press(P.slot("record-call-open"));
        await P.press(sheet().querySelector('[data-call-choice="keep"]'));
      },
      save: () => button(CALL_COPY.save),
      leave: async () => {
        await button(CALL_COPY.cancel);
        await P.frame();
        expect(P.slot("call-result")).toBeNull();
      },
    };
  };
  const listed = () => P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!;
  for (const status of [0, 403, 500]) {
    it(`a call on a phone, its lower price typed again before the first save ended in ${status}: it is sent`, async () => {
      const server = P.keepServer();
      const lower = near(listed(), 0.98);
      const call = phoneCall();
      await open();
      await call.type(lower);
      await call.save();
      await call.leave();
      await call.type(lower);
      await server.answer(status);
      await call.save();
      expect(server.sent, "called unchanged beside a price that was never saved").toHaveLength(2);
      await server.answer();
      expect(server.listing(P.HERE).listPrice).toBe(lower);
    });
    for (const [what, share, asksAgain] of [
      ["near the price that was not saved, far from the one kept", 0.7, true],
      ["far from the price that was not saved, near the one kept", 1.1, false],
    ] as const)
      it(`a call on a phone, a price ${what}, typed before the first save ended in ${status}: ${asksAgain ? "asked about" : "not asked about"}`, async () => {
        const server = P.keepServer();
        const was = listed();
        const next = near(was, share);
        const call = phoneCall();
        await open();
        await call.type(near(was, 0.85));
        await call.save();
        await call.leave();
        await call.type(next);
        const said = () => P.slot("price-read", call.sheet())!.textContent;
        expect(said()).toBe(CALL_COPY.readAs(next, near(was, 0.85)));
        await server.answer(status);
        expect(said(), "compared on screen with a price that was never saved").toBe(
          CALL_COPY.readAs(next, was),
        );
        await call.save();
        expect(document.body.textContent!.includes(CALL_COPY.askAgain(was, next))).toBe(asksAgain);
        expect(server.sent, "judged against a price that was never saved").toHaveLength(
          asksAgain ? 1 : 2,
        );
      });
  }
  it("a call on a phone after one saved and one that failed: over the version and the price of the saved one", async () => {
    const server = P.keepServer();
    const lower = near(listed(), 0.98);
    const call = phoneCall();
    await open();
    await call.type(lower);
    await call.save();
    await server.answer();
    await call.type(near(listed(), 0.96));
    await call.save();
    await server.answer(500);
    await call.type(lower);
    await call.save();
    expect(server.sent, "the price that is kept was sent again").toHaveLength(2);
    await P.press(call.sheet().querySelector('[data-call-choice="keep"]'));
    await call.save();
    await server.answer();
    expect(P.slot("call-result"), "refused as someone else's change").toBeNull();
    expect(server.listing(P.HERE).listPrice).toBe(lower);
  });
  it("a call on a phone behind a price kept, behind a lower price that failed: the lower price is no price of the unit", async () => {
    const server = P.keepServer();
    const lower = near(listed(), 0.98);
    const call = phoneCall();
    await open();
    await call.type(lower);
    await call.save();
    await call.leave();
    await call.keep();
    await call.save();
    await call.leave();
    await call.type(lower);
    await server.answer(500);
    await call.save();
    await server.answer();
    expect(server.sent, "called unchanged beside a price that was never saved").toHaveLength(3);
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(lower);
  });

  it("a unit's edit: what is typed while it saves is not taken, so the answer loses nothing", async () => {
    const answer = await editing();
    await P.typeIn(area(), "78");
    expect(area().value, "words taken after the send are lost when it is answered").toBe("77");
    await answer();
    expect(area()).toBeNull();
    expect(told()).toHaveLength(1);
  });
  it("a unit's edit: every field is locked while it saves, and opens again when the save fails", async () => {
    const answer = await editing();
    const body = P.slot("record-panel");
    const all = boxes(body).filter((el) => el.dataset.editField);
    expect(all.length).toBeGreaterThan(3);
    const choices = [...body!.querySelectorAll('[role="combobox"][data-edit-field]')];
    expect(choices.length, "the fields that are chosen, not typed").toBeGreaterThan(0);
    const open = () => [
      ...all.filter((el) => !el.readOnly).map(nameOfBox),
      ...choices
        .filter((el) => el.getAttribute("aria-readonly") !== "true")
        .map((el) => nameOfBox(el as HTMLElement)),
    ];
    expect(open(), LOST).toEqual([]);
    expect(document.activeElement, "the cursor left the box").toBe(area());
    await answer(500);
    expect(open()).toHaveLength(all.length + choices.length);
    expect(area().value).toBe("77");
    expect(document.activeElement).toBe(area());
  });
  it("a unit's edit: its project is locked while it saves, and the cursor stays in the box", async () => {
    const upi = P.DATA.listingUnits.find((x) => x.listingId === P.HERE)!.upi;
    P.DATA.waiting = { [upi]: {} };
    try {
      const answer = P.holdChanges();
      await open();
      await P.press(P.slot("record-edit"));
      const project = () => document.getElementById("record-edit-project") as HTMLInputElement;
      await P.typeIn(area(), "77");
      project().focus();
      await P.press(P.slot("record-edit-save"));
      expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
      expect(project().readOnly, LOST).toBe(true);
      expect(project().disabled, "a box switched off drops the cursor").toBe(false);
      expect(document.activeElement, "the cursor left the box").toBe(project());
      await P.press(project());
      expect(screen.queryAllByRole("option"), "a project can be chosen while it saves").toEqual([]);
      await answer(500);
      expect(project().readOnly).toBe(false);
      expect(document.activeElement).toBe(project());
    } finally {
      delete P.DATA.waiting;
    }
  });
  it("a unit's edit refused while it is open says so in place, with every word", async () => {
    const answer = await editing();
    await answer(500);
    expect(area().value).toBe("77");
    expect(P.slot("record-edit-error")).not.toBeNull();
    expect(told()).toEqual([]);
  });
});

describe("record · the project of a waiting unit, its edit begun again while a save is on its way", () => {
  const [A, B, C] = ["A", "B", "C"].map((n, i) => ({
    source: "company" as const,
    pendingSubdivisionId: `00000000-0000-4000-8000-00000000000${i + 1}`,
    name: `Dự án ${n}`,
  })) as [Own, Own, Own];
  type Own = { source: "company"; pendingSubdivisionId: string; name: string };
  const idOf = ({ pendingSubdivisionId }: Own) => ({ pendingSubdivisionId });
  const unit = P.DATA.units.find(
    (u) => u.upi === P.DATA.listingUnits.find((x) => x.listingId === P.HERE)!.upi,
  )!;
  const drawnAs = unit.subdivisionName;
  const listing = P.DATA.current.findIndex((l) => l.id === P.HERE);
  const drawn = P.DATA.current[listing]!;
  /** What the page reads of the unit: a project of the company's, said by its file. */
  const reads = (project: Own | null) => {
    P.DATA.waiting = {
      [unit.upi]: project ? { project: idOf(project), projectSource: "File" } : {},
    };
    if (project) unit.subdivisionName = project.name;
    else delete unit.subdivisionName;
  };
  beforeEach(() => {
    vi.mocked(toast).mockClear();
    P.doors.projects = [A, B, C];
    reads(A);
  });
  afterEach(() => {
    delete P.DATA.waiting;
    P.DATA.current = P.DATA.current.with(listing, drawn);
    if (drawnAs) unit.subdivisionName = drawnAs;
    else delete unit.subdivisionName;
  });

  const project = () => document.getElementById("record-edit-project") as HTMLInputElement;
  const area = () => document.getElementById("record-edit-livingArea") as HTMLInputElement;
  const edit = () => P.press(P.slot("record-edit"));
  const save = () => P.press(P.slot("record-edit-save"));
  /** Types a project's name and chooses it in the list; null clears the box. */
  const choose = async (name: string | null) => {
    await P.typeIn(project(), name ?? "");
    if (name === null) return;
    await P.searched();
    await P.press(
      screen.getAllByRole("option").find((el) => el.textContent!.includes(name)),
      `«${name}» in the list`,
    );
    expect(project().value).toBe(name);
  };
  const again: Record<string, () => Promise<void>> = {
    "«Thôi», then edited again": async () => {
      await P.press(P.slot("record-edit-cancel"));
      if (P.questions().length > 0) await P.drop();
    },
    "closed, then opened and edited again": async () => {
      await P.closeRecord();
      if (P.questions().length > 0) await P.drop();
      await P.press(document.querySelector(`[data-record-open="${P.HERE}"]`));
    },
  };
  const undo = (n: number) =>
    act(async () =>
      (
        vi.mocked(toast).mock.calls.at(n)![1] as unknown as { action: { onClick: () => void } }
      ).action.onClick(),
    );
  /** The unit moved from A to `next`, its edit left by `go` and begun again before the answer. */
  async function movedTo(next: string | null, go: () => Promise<void>) {
    const server = P.keepServer();
    const view = await open();
    await edit();
    expect(project().value).toBe(A.name);
    await choose(next);
    await save();
    expect(server.sent).toHaveLength(1);
    await go();
    await edit();
    expect
      .soft(project().value, "the edit shows a project that is being replaced")
      .toBe(next ?? "");
    return { server, view };
  }
  const change = (server: ReturnType<typeof P.keepServer>, n: number) =>
    server.sent[n]!.change as { project?: unknown; projectSaid?: unknown };

  for (const [way, go] of Object.entries(again)) {
    for (const when of ["before", "after"] as const)
      it(`${way}, the old project chosen on purpose, saved ${when} the answer: it is sent`, async () => {
        const { server } = await movedTo(B.name, go);
        if (when === "after") await server.answer();
        expect(project().value).toBe(B.name);
        await choose(A.name);
        await save();
        if (when === "before") await server.answer();
        expect(server.sent, "the person's choice was dropped, and nothing said so").toHaveLength(2);
        expect(change(server, 1).project).toEqual(idOf(A));
        await server.answer();
        expect(project(), "refused as someone else's change").toBeNull();
      });
    it(`${way}, begun once more after the answer, the page not read again: still the project that was saved`, async () => {
      const { server } = await movedTo(B.name, go);
      await server.answer();
      await go();
      await edit();
      expect(project().value).toBe(B.name);
      await choose(A.name);
      await save();
      expect(change(server, 1)?.project).toEqual(idOf(A));
    });
    it(`${way}, another box typed in: no project goes with it`, async () => {
      const { server } = await movedTo(B.name, go);
      await P.typeIn(area(), "77");
      await server.answer();
      await save();
      expect(Object.keys(change(server, 1)), "a project nobody chose was sent").not.toContain(
        "project",
      );
    });
    it(`${way}, after the project was cleared: the box is empty, and the old one can be chosen`, async () => {
      const { server } = await movedTo(null, go);
      expect(change(server, 0).project).toBeNull();
      await server.answer();
      await choose(A.name);
      await save();
      expect(change(server, 1).project).toEqual(idOf(A));
    });
    for (const status of [0, 403, 500]) {
      it(`${way}, then ${status}: a project left alone goes back to the one that is kept`, async () => {
        const { server } = await movedTo(B.name, go);
        await P.typeIn(area(), "77");
        await server.answer(status);
        expect(project().value, "a project that was never saved stands in the edit").toBe(A.name);
        expect(area().value, "typing lost when an earlier save failed").toBe("77");
        await choose(B.name);
        await save();
        expect(change(server, 1).project).toEqual(idOf(B));
      });
      it(`${way}, another project chosen, then ${status}: that one stays`, async () => {
        const { server } = await movedTo(B.name, go);
        await choose(C.name);
        await server.answer(status);
        expect(project().value).toBe(C.name);
        await save();
        expect(change(server, 1).project).toEqual(idOf(C));
      });
    }
    for (const status of [200, 500])
      it(`${way}, another project saved after ${status}: «Hoàn tác» puts back the project the unit had then`, async () => {
        const { server } = await movedTo(B.name, go);
        await choose(C.name);
        await save();
        await server.answer(status);
        await server.answer();
        await undo(-1);
        const back = change(server, 2);
        expect(back.project, "the undo went more than one step back").toEqual(
          idOf(status === 200 ? B : A),
        );
        // Who said it: the person, for the one just sent; the file, for the one the page read.
        expect(back.projectSaid).toEqual(status === 200 ? undefined : { source: "File" });
      });
  }

  it("a project made by its name, then another: «Hoàn tác» goes back to the one just made", async () => {
    const { server } = await movedTo("Dự án D", again["«Thôi», then edited again"]!);
    expect(change(server, 0).project).toEqual({ newSubdivisionName: "Dự án D" });
    await choose(C.name);
    await save();
    await server.answer();
    await server.answer();
    // Known by the name typed until the page reads the unit again: that is no project the server can look for.
    expect(Object.keys(change(server, 1)), "a name is said to be what was seen").not.toContain(
      "projectRead",
    );
    await undo(-1);
    expect(change(server, 2).project).toEqual({ newSubdivisionName: "Dự án D" });
  });

  it("edited after «Hoàn tác» is saved, the page not read again: starts from the project that came back", async () => {
    const { server } = await movedTo(B.name, again["«Thôi», then edited again"]!);
    await again["«Thôi», then edited again"]!();
    await server.answer();
    await undo(-1);
    await server.answer();
    await edit();
    expect(project().value).toBe(A.name);
    await choose(B.name);
    await save();
    expect(change(server, 2).project).toEqual(idOf(B));
  });

  it("the page read again after the save: what someone else chose since stands", async () => {
    const { server, view } = await movedTo(B.name, again["«Thôi», then edited again"]!);
    await again["«Thôi», then edited again"]!();
    await server.answer();
    for (const [read, version, shown] of [
      [A, 0, B],
      [C, 2, C],
    ] as const) {
      reads(read);
      P.DATA.current = P.DATA.current.with(listing, {
        ...drawn,
        version: drawn.version + version,
      });
      await P.readAgain(view, Page as never);
      await edit();
      expect(
        project().value,
        version === 0 ? "a read that began before the save came in" : "someone else's project",
      ).toBe(shown.name);
      await again["«Thôi», then edited again"]!();
    }
  });

  describe("a unit of two listings: the project the person saw goes with the one they choose", () => {
    const saw = (server: ReturnType<typeof P.keepServer>, n: number) =>
      (server.sent[n]!.change as { projectRead?: unknown }).projectRead;
    const OLD = "the server cannot tell that a colleague changed it through the other listing";
    const cancel = () => again["«Thôi», then edited again"]!();
    /** The page reads the unit again, with `project` and the listing `on` versions further. */
    const readAgain = async (view: Awaited<ReturnType<typeof open>>, now: Own, on: number) => {
      reads(now);
      P.DATA.current = P.DATA.current.with(listing, { ...drawn, version: drawn.version + on });
      await P.readAgain(view, Page as never);
    };

    it("the one the page read; none when the unit had none", async () => {
      const { server } = await movedTo(B.name, cancel);
      expect(saw(server, 0), OLD).toEqual(idOf(A));
      cleanup();
      reads(null);
      const other = P.keepServer();
      await open();
      await edit();
      await choose(B.name);
      await save();
      expect(saw(other, 0), OLD).toBeNull();
    });
    it("nothing about the project when it was left alone", async () => {
      const server = P.keepServer();
      await open();
      await edit();
      await P.typeIn(area(), "77");
      await save();
      expect(Object.keys(server.sent[0]!.change)).not.toContain("projectRead");
    });
    for (const [status, then] of [
      [200, B],
      [500, A],
    ] as const)
      it(`sent behind an earlier one answered ${status}: the one that stands then`, async () => {
        const { server } = await movedTo(B.name, cancel);
        await choose(C.name);
        await save();
        await server.answer(status);
        expect(saw(server, 1)).toEqual(idOf(then));
      });
    it("the page read again with the person's own save under the open edit: still that one", async () => {
      const { server, view } = await movedTo(B.name, cancel);
      await server.answer();
      await readAgain(view, B, 1);
      await choose(C.name);
      await save();
      expect(saw(server, 1), "the person's own save is met as someone else's").toEqual(idOf(B));
    });
    it("the page read again with a colleague's under the open edit: the one the edit began from", async () => {
      const server = P.keepServer();
      const view = await open();
      await edit();
      await choose(B.name);
      await readAgain(view, C, 0);
      await save();
      expect(saw(server, 0), "written over a project the person never saw").toEqual(idOf(A));
    });
    for (const read of [false, true])
      it(`«Hoàn tác»${read ? ", the page read again since" : ""}: the one it takes back`, async () => {
        const { server, view } = await movedTo(B.name, cancel);
        await cancel();
        await server.answer();
        if (read) await readAgain(view, B, 1);
        await undo(-1);
        expect(saw(server, 1)).toEqual(idOf(B));
      });
    for (const status of [200, 500])
      it(`left alone in the next edit, saved with another box, then the first ${status}: the unit has it`, async () => {
        const { server } = await movedTo(B.name, cancel);
        await P.typeIn(area(), "77");
        await save();
        await server.answer(status);
        await server.answer();
        const second = server.sent[1]!.change as { project?: unknown };
        if (status === 200) expect(Object.keys(second)).not.toContain("project");
        else {
          expect(second.project, "the project shown at «Lưu» was never saved").toEqual(idOf(B));
          expect(saw(server, 1)).toEqual(idOf(A));
        }
        await edit();
        expect(project().value).toBe(B.name);
      });
    describe("a row for each listing: the record of either edits the unit's newest one", () => {
      const at = P.DATA.listingUnits.findIndex((x) => x.listingId === P.AFTER);
      const own = P.DATA.listingUnits[at]!;
      beforeEach(() => void (P.DATA.listingUnits[at] = { ...own, upi: unit.upi }));
      afterEach(() => void (P.DATA.listingUnits[at] = own));
      for (const when of ["before", "after"] as const)
        it(`given through one, then changed through the other ${when} the first answer: its own step, no colleague's`, async () => {
          const server = P.keepServer();
          await open();
          await edit();
          await choose(B.name);
          await save();
          if (when === "after") await server.answer();
          await P.closeRecord();
          if (P.questions().length > 0) await P.drop();
          await P.press(document.querySelector(`[data-record-open="${P.AFTER}"]`));
          expect(P.recordShown()).toBe(P.AFTER);
          await edit();
          expect(project().value, "the other listing shows a project already replaced").toBe(
            B.name,
          );
          await choose(C.name);
          await save();
          if (when === "before") {
            expect(server.sent, "sent before what it stands on was answered").toHaveLength(1);
            await server.answer();
          }
          expect(server.sent).toHaveLength(2);
          expect(change(server, 1).project).toEqual(idOf(C));
          expect(saw(server, 1), "told as a colleague's change").toEqual(idOf(B));
        });
      it("the first one not saved: the other goes over the project the unit still has", async () => {
        const server = P.keepServer();
        await open();
        await edit();
        await choose(B.name);
        await save();
        await P.closeRecord();
        if (P.questions().length > 0) await P.drop();
        await P.press(document.querySelector(`[data-record-open="${P.AFTER}"]`));
        await edit();
        await choose(C.name);
        await save();
        await server.answer(500);
        expect(saw(server, 1)).toEqual(idOf(A));
      });
    });
    it("changed by a colleague meanwhile: said in the edit, and the page is read again", async () => {
      const { server, view } = await movedTo(B.name, cancel);
      await server.answer(409);
      refresh.mockClear();
      await choose(C.name);
      await save();
      await server.answer(409);
      expect(P.slot("record-edit-error")!.textContent).toBe(RECORD_COPY.editFailed("conflict"));
      expect(project().value).toBe(C.name);
      expect(refresh, "«Thôi» shows the project that was replaced").toHaveBeenCalled();
      // «Thôi», as the error says: their project is shown, and another one can be chosen over it.
      await readAgain(view, B, 0);
      await cancel();
      await edit();
      expect(project().value).toBe(B.name);
      await choose(C.name);
      await save();
      expect(saw(server, 2), "refused again and again").toEqual(idOf(B));
      await server.answer();
      expect(project()).toBeNull();
    });
  });

  it("someone else's project read by the page, then another chosen: «Hoàn tác» goes back to theirs", async () => {
    const { server, view } = await movedTo(B.name, again["«Thôi», then edited again"]!);
    await again["«Thôi», then edited again"]!();
    await server.answer();
    const theirs = P.doors.change!(P.HERE, "PATCH", {
      version: server.listing(P.HERE).version,
      change: { ...server.sent[0]!.change, project: idOf(C) },
    });
    await server.answer();
    expect((await theirs).status).toBe(200);
    reads(C);
    P.DATA.current = P.DATA.current.with(listing, server.listing(P.HERE));
    await P.readAgain(view, Page as never);
    await edit();
    expect(project().value).toBe(C.name);
    await choose(A.name);
    await save();
    expect(change(server, 2).project).toEqual(idOf(A));
    await server.answer();
    await undo(-1);
    expect(change(server, 3).project, "the undo went back past someone else's project").toEqual(
      idOf(C),
    );
  });
});
