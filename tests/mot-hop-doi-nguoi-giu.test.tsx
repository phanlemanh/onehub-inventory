// @vitest-environment jsdom
// The box of a record is drawn in one place at a time. Beside a conversation two places stand for it, the record and the words of
// the owner (row ZL-6): drawn in both, each box hid the other from who hears the screen.
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { InRecord } from "@/modules/listings/ui/ways-back-context";
import { boxOf } from "@/modules/listings/ui/record-parts/box-target";

const box = boxOf<InRecord>();
const UNIT = { listingId: "l1", unitNumber: "S1.01-0905" };

function Place({ name }: { name: string }) {
  const at = box.useTarget();
  return at ? <p>{`${name}: ${at.unitNumber}`}</p> : null;
}
const drawn = () => screen.queryAllByText(/S1\.01-0905$/).map((line) => line.textContent);
const settle = () => act(async () => {});

afterEach(async () => {
  act(() => box.open(null));
  cleanup();
  await settle();
});

describe("the one place that draws the box", () => {
  it("is the place that came last, and no other", () => {
    render(
      <>
        <Place name="talk" />
        <Place name="record" />
      </>,
    );
    act(() => box.open(UNIT));
    expect(drawn(), "the box is drawn more than once, or not at all").toEqual([
      "record: S1.01-0905",
    ]);
  });

  it("stays where it was opened when another place comes, so nothing chosen in it is lost", () => {
    const at = (more: boolean) => (
      <>
        <Place name="talk" />
        {more ? <Place name="record" /> : null}
      </>
    );
    const { rerender } = render(at(false));
    act(() => box.open(UNIT));
    rerender(at(true));
    expect(drawn(), "the box moved to the place that came").toEqual(["talk: S1.01-0905"]);
  });

  it("stays open when a place that does not draw it goes", async () => {
    const at = (record: boolean) => (
      <>
        {record ? <Place name="record" /> : null}
        <Place name="talk" />
      </>
    );
    const { rerender } = render(at(true));
    act(() => box.open(UNIT));
    rerender(at(false));
    await settle();
    expect(drawn(), "the box went with a place it was not in").toEqual(["talk: S1.01-0905"]);
  });

  it("goes with its place, and does not come up in the one that is left", async () => {
    const at = (record: boolean) => (
      <>
        <Place name="talk" />
        {record ? <Place name="record" /> : null}
      </>
    );
    const { rerender } = render(at(true));
    act(() => box.open(UNIT));
    rerender(at(false));
    await settle();
    expect(drawn(), "the box of a record that was left stands in another place").toEqual([]);
  });

  it("waits for a place: opened before its record is there, the record draws it", () => {
    act(() => box.open(UNIT));
    render(<Place name="record" />);
    expect(drawn(), "the box opened before its record is lost").toEqual(["record: S1.01-0905"]);
  });

  it("is drawn by the next record when it was opened while the one before still stood", async () => {
    const { rerender } = render(<Place key="1" name="before" />);
    act(() => box.open(UNIT));
    await act(async () => {
      box.open({ ...UNIT, listingId: "l2" });
      rerender(<Place key="2" name="next" />);
    });
    await settle();
    expect(drawn(), "the box named for the next record is lost").toEqual(["next: S1.01-0905"]);
  });
});
