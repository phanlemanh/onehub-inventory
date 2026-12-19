// @vitest-environment jsdom
// Status shortcuts of the inventory (roadmap row 2a, E10): each filters the inventory grid to its status, and the order
// of statuses is one everywhere — the shortcuts, the grid's status filter, the label file. Row IA-3 moved the shortcuts
// from the App Shell's second column to the status chips above the grid; the measure stays, on the chips.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import { DataRegion, type GridRow } from "../src/components/candidate/data-region";
import { STATUS_ORDER } from "../src/components/candidate/grid-view";
import { label } from "../src/modules/company-config";
import { inventoryFiltersFrom } from "../src/modules/listings/ui/inventory-rows";
import type { ListingStandardStatus } from "../src/generated/ontology";
import { StatusMenu } from "../src/modules/listings/ui/status-menu";
import { litStatus, type LitStatus } from "../src/modules/listings/ui/status-strip";
import { tallGridViewport } from "./virtual-viewport";

const nav = vi.hoisted(() => ({ pathname: "/inventory", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
  useRouter: () => ({ refresh: () => {} }),
}));

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
});
afterEach(cleanup);

/** Status codes in the order ontology/labels.yaml declares them, read from the file itself. */
const LABEL_FILE_ORDER = readFileSync(join(__dirname, "..", "ontology", "labels.yaml"), "utf8")
  .split("\n")
  .map((line) => /^ {2}Status([A-Z][a-zA-Z]+):/.exec(line)?.[1])
  .filter((code): code is string => code !== undefined);

/** Row BH-4: the status button and its list replace the strip of chips. Draws it, opens it and reads its lines. */
async function statusLines(
  lit: LitStatus,
  onPick: (status: ListingStandardStatus | null) => void = () => {},
): Promise<{ status: string; name: string; checked: boolean }[]> {
  if (!document.querySelector('[data-slot="status-menu"]'))
    render(<StatusMenu lit={lit} counts={new Map()} onPick={onPick} />);
  const trigger = document.querySelector<HTMLElement>('[data-slot="status-menu"]')!;
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  return (await screen.findAllByRole("menuitemradio")).map((el) => ({
    status: el.dataset.status ?? "",
    name: el.querySelector(".flex-1")?.textContent?.trim() ?? "",
    checked: el.getAttribute("aria-checked") === "true",
  }));
}

/** The statuses of the inventory's status list, in their order: each with its words and the status it filters by. */
const statusSection = async () => {
  const lines = (await statusLines(null))
    .filter((line) => line.status !== "all")
    .map((line) => ({ status: line.status, title: line.name }));
  cleanup();
  if (lines.length === 0) throw new Error("no status section");
  return lines;
};

/** The grid's status filter lists its choices in the one order; read them from the rendered filter. */
function gridStatusOrder(): string[] {
  const rows: GridRow[] = STATUS_ORDER.flatMap((status, i) => [
    { id: `a${i}`, "Listing.unitNumber": `A${i}`, "Listing.standardStatus": status },
  ]).reverse();
  render(
    <DataRegion
      title="Hàng"
      columns={[
        typedColumn({ field: "Listing.unitNumber", header: "Căn" }),
        typedColumn({ field: "Listing.standardStatus", header: "Trạng thái" }),
      ]}
      rows={rows}
    />,
  );
  // Row 2e: the filter row is always shown, so the status filter's values open straight away.
  const trigger = document.querySelector('[data-filter-mode="values"] button') as HTMLElement;
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.click(trigger);
  });
  const labels = [...document.querySelectorAll('[role="button"][aria-pressed]')].map(
    (el) => el.querySelector("span")?.textContent ?? "",
  );
  cleanup();
  return labels;
}

/** The chips' statuses, the chips' order, grid filter order and the label file must all say the same thing. */
function checkOrder(
  sidebar: readonly { status: string; title: string }[],
  grid: readonly string[],
): void {
  if (sidebar.length !== 6) throw new Error(`status shortcuts: ${sidebar.length}`);
  sidebar.forEach((link, i) => {
    const code = LABEL_FILE_ORDER[i] as string;
    if (link.title !== label(`Status${code}` as never))
      throw new Error("status order differs: sidebar");
    if (link.status !== code) throw new Error(`shortcut status: ${link.status}`);
  });
  const wanted = LABEL_FILE_ORDER.map((code) => label(`Status${code}` as never));
  if (JSON.stringify(grid) !== JSON.stringify(wanted))
    throw new Error("status order differs: grid filter");
}

describe("status shortcuts", () => {
  it("six statuses filter the grid, in the label file's order, the same as the grid's filter", async () => {
    expect(LABEL_FILE_ORDER).toHaveLength(6);
    expect([...STATUS_ORDER]).toEqual(LABEL_FILE_ORDER);
    const section = await statusSection();
    expect(() => checkOrder(section, gridStatusOrder())).not.toThrow();
  });

  it("the order check fails on a sidebar with its own order (Hold before Closed)", async () => {
    const own = [...(await statusSection())];
    const closed = own.findIndex((l) => l.status === "Closed");
    const hold = own.findIndex((l) => l.status === "Hold");
    [own[closed], own[hold]] = [
      own[hold] as (typeof own)[number],
      own[closed] as (typeof own)[number],
    ];
    expect(() => checkOrder(own, gridStatusOrder())).toThrow("status order differs: sidebar");
  });

  it("lights the open shortcut by its query, not «Mọi trạng thái»", () => {
    nav.pathname = "/inventory";
    nav.search = "status=Pending";
    const query = new URLSearchParams(nav.search).get("status") ?? undefined;
    render(
      <StatusMenu
        lit={litStatus(inventoryFiltersFrom(query))}
        counts={new Map()}
        onPick={() => {}}
      />,
    );
    // The lit status buttons, by what they say.
    const current = [
      ...document.querySelectorAll<HTMLElement>('[data-slot="status-menu"]:not([data-lit="all"])'),
    ].map((button) => button.textContent?.trim());
    // The button says one status: the status of the address, not «Mọi trạng thái».
    expect(current.length).toBeGreaterThan(0);
    expect([...new Set(current)]).toEqual([label("StatusPending")]);
    nav.search = "";
  });
});
