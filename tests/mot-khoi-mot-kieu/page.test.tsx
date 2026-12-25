// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on the inventory page itself: what opens over the whole unit record asks
// about what is typed in it — an owner being added or edited, the unit's edit, the call, the draft of a new unit — and
// a draft whose save answers late moves nothing. The page is drawn by tests/support/inventory-page.tsx; the ways out of
// the owner part that stay inside the record panel are in owner.test.tsx, the rules of the panel alone in frame.test.tsx.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { OWNER_COPY } from "@/modules/contacts/ui/owner-copy";
import type { SaveOutcome } from "@/modules/listings/save-door";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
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
  async function sending() {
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
    await P.press(sheet());
    await P.typeIn(price(), "2,9 tỷ");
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
        expect(told(), "left while saving: nobody was told").toHaveLength(1);
        expect(told()[0]).not.toMatch(/giữ nguyên/);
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
    for (const [how, status] of [
      ["saved", 200],
      ["refused", 403],
      ["failed", 500],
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
        expect(told(), "what became of the first call is said once").toHaveLength(1);
        expect(told()[0]).not.toMatch(/giữ nguyên|còn nguyên/);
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
    for (const [how, status] of [
      ["saved", 200],
      ["refused", 403],
      ["changed by someone else", 409],
      ["failed", 500],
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
        expect(told(), "what became of the first edit is said once").toHaveLength(1);
        expect(told()[0]).not.toMatch(/còn nguyên/);
      });
  it("a unit's edit: what is typed while it saves is not taken, so the answer loses nothing", async () => {
    const answer = await editing();
    await P.typeIn(area(), "78");
    expect(area().value, "words taken after the send are lost when it is answered").toBe("77");
    await answer();
    expect(area()).toBeNull();
    expect(told()).toHaveLength(1);
  });
  it("a unit's edit refused while it is open says so in place, with every word", async () => {
    const answer = await editing();
    await answer(500);
    expect(area().value).toBe("77");
    expect(P.slot("record-edit-error")).not.toBeNull();
    expect(told()).toEqual([]);
  });
});
