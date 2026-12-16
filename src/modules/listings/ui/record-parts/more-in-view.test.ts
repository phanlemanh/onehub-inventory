// @vitest-environment jsdom
// Row 12 (them-can): the record head's «…» reads the listing the body shows (decision -54), through a small store.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  forgetPickedListing,
  inViewProps,
  setPickedListing,
  usePickedListingId,
} from "./more-in-view";
import type { RecordPartProps } from "./types";

const listing = (id: string, standardStatus: string) =>
  ({ id, standardStatus }) as RecordPartProps["listing"];
const frame = {
  view: { id: "row" },
  data: { listings: [listing("newest", "Sold"), listing("earlier", "Active")] },
  listing: listing("newest", "Sold"),
  isNewest: true,
  open: false,
} as unknown as RecordPartProps;

describe("more-in-view", () => {
  it("keeps the frame's props while nothing is picked, or when the pick is the newest", () => {
    expect(inViewProps(frame, undefined)).toBe(frame);
    expect(inViewProps(frame, "newest")).toBe(frame);
  });

  it("turns to the picked listing: an earlier open one is open and not the newest", () => {
    const turned = inViewProps(frame, "earlier");
    expect(turned.listing.id).toBe("earlier");
    expect(turned.isNewest).toBe(false);
    expect(turned.open).toBe(true);
    expect(frame.listing.id).toBe("newest");
  });

  // S4-r6 t6 (row 18b, AC-9): each listing has its own holder; the head's removal is judged by the one in view.
  it("turns the holder with the listing: another person's, nobody's, and unknown where the page does not say", () => {
    const viewer = { kind: "viewer" } as const;
    const other = { kind: "other", name: "[Tên] Đầu chủ 02" } as const;
    const held = { ...frame, keeper: viewer, keepers: { newest: viewer, earlier: other } };
    expect(inViewProps(held, "earlier").keeper).toEqual(other);
    expect(inViewProps(held, "newest").keeper).toEqual(viewer);
    expect(inViewProps({ ...held, keepers: { newest: viewer } }, "earlier").keeper).toBeNull();
    expect(inViewProps(frame, "earlier")).not.toHaveProperty("keeper");
  });

  it("falls back to the frame's listing when the pick is no longer on the unit", () => {
    expect(inViewProps(frame, "gone")).toBe(frame);
  });

  it("the head reads what the body writes, per record, until the record closes", () => {
    const { result } = renderHook(() => usePickedListingId("row"));
    expect(result.current).toBeUndefined();
    act(() => setPickedListing("row", "earlier"));
    act(() => setPickedListing("other", "x"));
    expect(result.current).toBe("earlier");
    act(() => forgetPickedListing("row"));
    expect(result.current).toBeUndefined();
    act(() => forgetPickedListing("other"));
  });
});
