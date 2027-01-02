// @vitest-environment jsdom
// Row 12 (them-can), the record head's «…»: «Gắn sang căn khác» acts on the listing in view (ledger -54, from the
// evidence gate of slice VP10-2), never on a closed one. The supervisor's order G-2911-146 held it off the real screen
// while its dialog had no unit-code search; the dialog now has the draft's own search (draft-unit-code.tsx), and the
// record's «…» places the dialog (record-more-menu.tsx), so it is offered.
import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";

import { ChangeRefused } from "@/components/candidate/use-change";

import { DetailsEditProvider, type DetailsEditApi } from "../listing-details-edit";

import {
  addAnotherUnitAction,
  MOVE_TO_OTHER_UNIT_OFFERED,
  moveToOtherUnitAction,
  moveToOtherUnitWords,
  removeListingAction,
  useMoreActions,
} from "./more";
import { forgetPickedListing, setPickedListing } from "./more-in-view";
import { REMOVE_COPY } from "./remove-copy";
import type { RecordPartProps } from "./types";

vi.mock("server-only", () => ({}));
const refreshed = vi.hoisted(() => ({ count: 0 }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => (refreshed.count += 1) }),
}));
const notified = vi.hoisted(() => [] as string[]);
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (n: { message: string }) => notified.push(n.message),
}));

const listing = (id: string, standardStatus = "Active") =>
  ({ id, standardStatus }) as RecordPartProps["listing"];
const props = (over: Partial<RecordPartProps>) =>
  ({
    view: { id: "row", unitNumber: "S1.05-1260" },
    data: { listings: [listing("newest")] },
    listing: listing("newest"),
    isNewest: true,
    open: true,
    ...over,
  }) as RecordPartProps;

const keys = (p: RecordPartProps) =>
  renderHook(() => useMoreActions(p)).result.current.map((a) => a.key);

describe("record-more · Gắn sang căn khác (them-can AC-8)", () => {
  it("moves the listing in view, an earlier one too, through updateListing", () => {
    const started: string[] = [];
    const action = moveToOtherUnitAction(
      props({ listing: listing("earlier"), isNewest: false }),
      (id) => started.push(id),
    );
    expect(action).toMatchObject({
      key: "move-to-other-unit",
      label: moveToOtherUnitWords(label("Unit")),
      permission: "updateListing",
    });
    action!.onSelect();
    expect(started).toEqual(["earlier"]);
  });

  it("is not offered on a sold or withdrawn listing, nor on a record without a listing", () => {
    expect(moveToOtherUnitAction(props({ open: false }), () => {})).toBeNull();
    expect(moveToOtherUnitAction(props({ listing: undefined as never }), () => {})).toBeNull();
  });

  it("the real screen offers it on an open listing, now that its dialog has the unit-code search", () => {
    expect(MOVE_TO_OTHER_UNIT_OFFERED).toBe(true);
    expect(keys(props({}))).toEqual(["move-to-other-unit", "add-another-unit"]);
    expect(keys(props({ open: false }))).toEqual(["add-another-unit"]);
  });

  it("follows the listing the body turned to: an earlier open one is moved, the closed newest is not", () => {
    const closedNewest = props({
      data: { listings: [listing("newest", "Withdrawn"), listing("earlier")] } as never,
      listing: listing("newest", "Withdrawn"),
      open: false,
    });
    const { result } = renderHook(() => useMoreActions(closedNewest));
    expect(result.current.map((a) => a.key)).toEqual(["add-another-unit"]);
    act(() => setPickedListing("row", "earlier"));
    expect(result.current.map((a) => a.key)).toEqual(["move-to-other-unit", "add-another-unit"]);
    act(() => forgetPickedListing("row"));
    expect(result.current.map((a) => a.key)).toEqual(["add-another-unit"]);
  });

  it("adding another unit opens a new draft through createListing, on any record", () => {
    let opened = 0;
    const action = addAnotherUnitAction(() => (opened += 1));
    expect(action).toMatchObject({
      key: "add-another-unit",
      label: `Thêm ${label("Unit").toLocaleLowerCase("vi")} khác`,
      permission: "createListing",
    });
    action.onSelect();
    expect(opened).toBe(1);
  });
});

describe("record-more · RemoveListing (sua-go-xoa-du-lieu AC-7, AC-9)", () => {
  const kept = (id: string, standardStatus = "Incomplete") =>
    ({ id, standardStatus, version: 3 }) as RecordPartProps["listing"];
  const of = (l: RecordPartProps["listing"], over: Partial<RecordPartProps> = {}) =>
    props({ data: { listings: [l] } as never, listing: l, ...over });

  it("is the last item, a removal, through removeListing; own scope reads the keeper", () => {
    const l = kept("x2");
    expect(keys(of(l))).toEqual(["move-to-other-unit", "add-another-unit", "remove-listing"]);
    const mine = removeListingAction(of(l, { keeper: { kind: "viewer" } as never }), {
      close: () => {},
      refresh: () => {},
    });
    expect(mine).toMatchObject({
      key: "remove-listing",
      label: label("RemoveListing"),
      permission: "removeListing",
      mine: true,
    });
    expect(mine?.remove?.verb).toBe(label("RemoveListing"));
    expect(mine?.remove?.what).toBe(
      `S1.05-1260 rời ${label("Inventory")}; sàn vẫn ghi ai xoá và lúc nào.`,
    );
    expect(mine?.remove?.done).toBe("Đã xoá căn S1.05-1260.");
    const other = removeListingAction(of(l, { keeper: { kind: "other" } as never }), {
      close: () => {},
      refresh: () => {},
    });
    expect(other?.mine).toBe(false);
  });

  it("is not offered on a sold or leased unit, a unit sent in a link, or a listing read without its version", () => {
    expect(keys(of(kept("x2", "Closed")))).not.toContain("remove-listing");
    expect(keys(of(kept("x2"), { sent: ["x2"] }))).not.toContain("remove-listing");
    // Đối chứng: another listing's link does not hide it.
    expect(keys(of(kept("x2"), { sent: ["x9"] }))).toContain("remove-listing");
    expect(keys(of({ id: "x2", standardStatus: "Active" } as never))).not.toContain(
      "remove-listing",
    );
    for (const status of ["Incomplete", "Active", "Pending", "Hold", "Withdrawn"])
      expect(keys(of(kept("x2", status), { open: status !== "Withdrawn" })), status).toContain(
        "remove-listing",
      );
  });

  // S4-r6 t6 (AC-9): the removal is judged by the holder and the links of the listing in view, not the newest one's.
  it("ai xoá được căn: turned to an earlier listing, the removal reads that listing's holder and links", () => {
    const [newest, earlier] = [kept("newest"), kept("earlier", "Withdrawn")];
    const viewer = { kind: "viewer" } as const;
    const other = { kind: "other", name: "[Tên] 02" } as const;
    const frame = (over: Partial<RecordPartProps>) =>
      props({ data: { listings: [newest, earlier] } as never, listing: newest, ...over });
    const removal = (p: RecordPartProps) => {
      const { result, unmount } = renderHook(() => useMoreActions(p));
      const seen = () => result.current.find((a) => a.key === "remove-listing");
      const before = seen();
      act(() => setPickedListing("row", "earlier"));
      const after = seen();
      act(() => forgetPickedListing("row"));
      unmount();
      return [before?.mine, after?.mine];
    };
    expect(removal(frame({ keeper: viewer, keepers: { newest: viewer, earlier: other } }))).toEqual(
      [true, false],
    );
    expect(removal(frame({ keeper: other, keepers: { newest: other, earlier: viewer } }))).toEqual([
      false,
      true,
    ]);
    // A link of the earlier listing hides the removal there only.
    expect(
      removal(
        frame({ keeper: viewer, keepers: { newest: viewer, earlier: viewer }, sent: ["earlier"] }),
      ),
    ).toEqual([true, undefined]);
  });

  // S4-r6 t7: an edit saved in this record a moment ago moved the version; the page has not been read again.
  it("bản vừa lưu: the removal carries the version, and follows the status, the grid last saved", async () => {
    const sent: unknown[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)));
      return new Response(null, { status: 204 });
    });
    const removal = (saved: unknown, page = kept("x2")) => {
      const api = { saved: (id: string) => (id === "x2" ? saved : undefined) } as DetailsEditApi;
      const { result } = renderHook(() => useMoreActions(of(page)), {
        wrapper: ({ children }) => createElement(DetailsEditProvider, { api } as never, children),
      });
      return result.current;
    };
    const run = async (items: ReturnType<typeof removal>) => {
      const item = items.find((a) => a.key === "remove-listing")!;
      await (item as { remove: { apply: () => Promise<void> } }).remove.apply();
    };
    await run(removal({ version: 5, standardStatus: "Active" }));
    // Read again since, by a reload after someone else's save: the page's own newer version stands.
    await run(removal({ version: 2, standardStatus: "Active" }));
    expect(sent).toEqual([{ version: 5 }, { version: 3 }]);
    // Sold on the grid a moment ago: neither the move nor the removal is offered any more.
    expect(removal({ version: 5, standardStatus: "Closed" }).map((a) => a.key)).toEqual([
      "add-another-unit",
    ]);
    vi.unstubAllGlobals();
  });

  it("removing sends one DELETE with the version, closes the record and reads the inventory again", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(null, { status: 204 });
    });
    let closed = 0;
    let read = 0;
    const action = removeListingAction(of(kept("x2")), {
      close: () => (closed += 1),
      refresh: () => (read += 1),
    })!;
    await action.remove!.apply();
    expect(calls).toEqual([
      {
        url: "/api/v1/listings/x2",
        init: expect.objectContaining({ method: "DELETE", body: JSON.stringify({ version: 3 }) }),
      },
    ]);
    expect([closed, read]).toEqual([1, 1]);
    vi.unstubAllGlobals();
  });

  it("a refused removal says why and is not done: sent, sold, changed, gone, the session ended, no right", async () => {
    const cases: [number, unknown, string][] = [
      [409, { error: "blocked", reason: "shared" }, "đã gửi cho khách"],
      [409, { error: "blocked", reason: "sent" }, REMOVE_COPY.refused.sent("S1.05-1260")],
      [409, { error: "blocked", reason: "closed" }, "đã bán hoặc đã cho thuê"],
      [409, { error: "conflict", latest: { version: 4 } }, "vừa có người sửa"],
      [404, { error: "not-found" }, "không còn"],
      // S4-r7 t3: 401 is not a missing right.
      [401, { error: "unauthenticated" }, "phiên đăng nhập đã hết"],
      [403, { error: "forbidden" }, "Không đủ quyền"],
    ];
    for (const [status, body, why] of cases) {
      notified.length = 0;
      vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));
      let closed = 0;
      const action = removeListingAction(of(kept("x2")), {
        close: () => (closed += 1),
        refresh: () => {},
      })!;
      await expect(action.remove!.apply(), why).rejects.toBeInstanceOf(ChangeRefused);
      expect(notified.join(" "), why).toContain(why);
      expect(closed, why).toBe(0);
    }
    vi.unstubAllGlobals();
  });

  // S4-r1 t5: «xem lại rồi xoá lại» must be possible — a conflict reads the record again, so the next removal carries the
  // newer version; a sent or sold unit is not read again (nothing changed that the person could retry).
  it("a conflict reads the record again, so the next removal carries the newer version", async () => {
    const cases: [number, unknown, number][] = [
      [409, { error: "conflict", latest: { version: 4 } }, 1],
      [404, { error: "not-found" }, 1],
      [409, { error: "blocked", reason: "shared" }, 0],
      [409, { error: "blocked", reason: "sent" }, 0],
    ];
    for (const [status, body, reads] of cases) {
      vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));
      let read = 0;
      const action = removeListingAction(of(kept("x2")), {
        close: () => {},
        refresh: () => (read += 1),
      })!;
      await expect(action.remove!.apply()).rejects.toBeInstanceOf(ChangeRefused);
      expect(read, JSON.stringify(body)).toBe(reads);
    }
    vi.unstubAllGlobals();
  });
});
