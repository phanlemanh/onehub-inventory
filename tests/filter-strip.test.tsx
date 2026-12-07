// @vitest-environment jsdom
// Row VP11-3 (_acceptance/chuan-hoa-he-design-3), S4 round 1: on a phone the «Đang lọc» strip sits inside the phone
// list, and the shared region breaks find the result cards as that list's `ul > li` (tools/e2e_templates/recipes.ts,
// PHONE_ITEMS_JS). A strip drawn as `ul > li` put its chips first in that set, so the break «them mot dong khong khop»
// cloned a chip instead of a card and could not turn red at 360 and 414. The strip is a list by role.
import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { FilterStrip, type StripChip } from "../src/components/candidate/filter-strip";

afterEach(cleanup);

const CHIPS: StripChip[] = [
  {
    field: "Listing.standardStatus",
    text: "Trạng thái: Đang bán",
    removeLabel: "Bỏ lọc Trạng thái",
    onRemove: () => {},
  },
  {
    field: "Listing.listPrice",
    text: "Giá chào: đến 5 tỷ",
    removeLabel: "Bỏ lọc Giá chào",
    onRemove: () => {},
  },
];

/** The phone list as PhoneList draws it: the strip's slot, then the cards. */
function phoneList(strip: ReactNode) {
  return render(
    <div data-slot="data-region">
      <div data-slot="phone-list">
        <div data-slot="phone-filter-chips">{strip}</div>
        <ul>
          <li data-slot="phone-card">1101</li>
          <li data-slot="phone-card">1603</li>
        </ul>
      </div>
    </div>,
  );
}

/** What the shared breaks read as the result items (PHONE_ITEMS_JS). */
const breakItems = (root: HTMLElement) =>
  [
    ...root.querySelectorAll(
      '[data-slot="data-region"]:has([data-slot="phone-filter-chips"]) [data-slot="phone-list"] ul > li',
    ),
  ] as HTMLElement[];

function checkOnlyCards(root: HTMLElement): void {
  const items = breakItems(root);
  const strays = items.filter((li) => li.dataset["slot"] !== "phone-card");
  if (strays.length > 0)
    throw new Error(`the phone list's items hold ${strays.length} chip(s) of the strip`);
}

describe("strip inside the phone list", () => {
  it("the strip's chips are list items by role, never the list's `ul > li`", () => {
    const { container } = phoneList(<FilterStrip chips={CHIPS} onClearAll={() => {}} />);
    checkOnlyCards(container);
    expect(breakItems(container)).toHaveLength(2);
    expect(container.querySelectorAll('[data-slot="filter-strip"] [role="listitem"]')).toHaveLength(
      2,
    );
    expect(container.querySelector('[data-slot="filter-strip"] [role="list"]')).not.toBeNull();
  });

  it("red: a strip drawn as ul > li is caught", () => {
    const { container } = phoneList(
      <div data-slot="filter-strip">
        <ul>
          {CHIPS.map((chip) => (
            <li key={chip.field}>{chip.text}</li>
          ))}
        </ul>
      </div>,
    );
    expect(() => checkOnlyCards(container)).toThrow(
      "the phone list's items hold 2 chip(s) of the strip",
    );
  });
});
