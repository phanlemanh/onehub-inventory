// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the inventory page itself: what opens over the whole unit record asks
// about what is typed in it — an owner being added or edited, the unit's edit, the call, the draft of a new unit — and
// a draft whose save answers late moves nothing. The page is drawn by tests/support/inventory-page.tsx; the ways out of
// the owner part that stay inside the record panel are in owner.test.tsx, the rules of the panel alone in frame.test.tsx.
import { act, cleanup, screen, within } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { OWNER_COPY } from "@/modules/contacts/ui/owner-copy";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", () => ({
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

beforeEach(() => P.pageBrowser());
afterEach(() => {
  cleanup();
  // The call mode is kept outside React, for the life of the page.
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const TYPED = "[Tên] vừa gõ";
const open = (query?: string) => P.openPage(Page as never, query);
const DISCARD = FRAME_COPY.discard.title;
const title = () => P.questions()[0]?.querySelector('[data-slot="dialog-title"]')?.textContent;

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

  it("Ghi cuộc gọi on a narrow page opens its own sheet: nothing is asked, the words stay", async () => {
    await open();
    await JOBS["ghi mới"].start();
    await P.typeIn(nameOf("ghi mới"), TYPED);
    P.narrow();
    await OVER["Ghi cuộc gọi"]!.go();
    expect(P.questions()).toHaveLength(0);
    expect(screen.queryAllByRole("dialog").length, "the call's own sheet").toBeGreaterThan(0);
    expect(nameOf("ghi mới").value).toBe(TYPED);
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
