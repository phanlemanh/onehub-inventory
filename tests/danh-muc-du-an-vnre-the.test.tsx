// @vitest-environment jsdom
// Row DT-11 (danh-muc-du-an-vnre): a card of the phone list, with and without a record behind its row. A region that has a
// record keeps the link it always had, letter for letter; one that has none draws no link, and the button beside the card
// is still reached by keyboard and named with its row.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  Element.prototype.getAnimations ??= () => [];
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const rows = [
  { id: "a", "Listing.unitNumber": "[MAU] Một" },
  { id: "b", "Listing.unitNumber": "[MAU] Hai" },
] as unknown as GridRow[];
const nameOf = (row: GridRow) => String(row["Listing.unitNumber"]);

function show(withRecord: boolean) {
  render(
    <ActionPermissionProvider permitted={() => true}>
      <DataRegion
        title="Vùng"
        columns={[typedColumn({ field: "Listing.unitNumber", header: "Cột" })]}
        rows={rows}
        phoneList={{ label: nameOf, card: (row) => <span>{nameOf(row)}</span> }}
        directActions={["Nối thử"]}
        rowActions={() => ({
          actions: [{ action: "updateListing", label: "Nối thử", onSelect: () => {} }],
          mine: true,
        })}
        {...(withRecord
          ? { record: { render: (row: GridRow) => ({ title: nameOf(row), body: null }) } }
          : {})}
      />
    </ActionPermissionProvider>,
  );
  return [...document.querySelectorAll<HTMLElement>('[data-slot="phone-card"]')];
}

it("a row with a record: the card is the link it always was", () => {
  const cards = show(true);
  expect(cards).toHaveLength(2);
  const card = cards[0]!;
  // Written from the card as it was before this row: the tag, every attribute in its order, and every class.
  expect(card.tagName).toBe("A");
  expect([...card.attributes].map((a) => a.name)).toEqual([
    "href",
    "data-slot",
    "data-row-id",
    "data-record-open",
    "class",
  ]);
  expect(card.className).toBe(
    "flex min-w-0 flex-1 py-2.5 pr-4 pl-4 outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
  );
  expect(card.getAttribute("href")).toContain("a");
  expect(card.dataset["recordOpen"]).toBe("a");
  expect(within(screen.getAllByRole("listitem")[0]!).getAllByRole("link")).toEqual([card]);
});

it("a row without a record: no link, and its button is reached by keyboard and says the row", () => {
  const cards = show(false);
  expect(cards.map((c) => c.tagName)).toEqual(["DIV", "DIV"]);
  expect(screen.queryAllByRole("link"), "a card with nothing to open is a link").toEqual([]);
  expect(document.querySelector("[data-record-open]")).toBeNull();
  for (const [i, item] of screen.getAllByRole("listitem").entries()) {
    const name = nameOf(rows[i]!);
    // The name a screen reader says holds the words on the button and the row it is about.
    const button = within(item).getByRole("button", {
      name: new RegExp(`Nối thử.*${name.slice(6)}`),
    });
    expect(button.tabIndex, `the button of ${name} is not a stop of Tab`).toBe(0);
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(cards[i]!.textContent).toBe(name);
  }
});
