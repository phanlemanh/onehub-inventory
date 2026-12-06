// @vitest-environment jsdom
// Row 12 (them-can), the record head's «…»: «Gắn sang căn khác» acts on the listing in view (ledger -54, from the
// evidence gate of slice VP10-2), never on a closed one. The supervisor's order G-2911-146 held it off the real screen
// while its dialog had no unit-code search; the dialog now has the draft's own search (draft-unit-code.tsx), and the
// record's «…» places the dialog (record-more-menu.tsx), so it is offered.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";

import {
  addAnotherUnitAction,
  MOVE_TO_OTHER_UNIT_OFFERED,
  moveToOtherUnitAction,
  moveToOtherUnitWords,
  useMoreActions,
} from "./more";
import { forgetPickedListing, setPickedListing } from "./more-in-view";
import type { RecordPartProps } from "./types";

vi.mock("server-only", () => ({}));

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
