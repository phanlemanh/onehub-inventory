// @vitest-environment jsdom
// Row 2c (luu-goc-nhin-cot-hai), E4 and E10, moved by row IA-3 (cot-thu-hai-chi-noi-chon, E5): the person's saved views
// left the App Shell's second column for the «Góc nhìn» button of the inventory's toolbar; the save buttons and the
// naming dialog stay where they were. Every case of 2c runs on the views button.
//   one view lit — five addresses written ahead: the button names the open view and its list lights exactly that one;
//     a view that is gone lights none. Break: lighting by address prefix → «more than one item active: 2»; a list that
//     does not mark the open view → «open view <id> not marked».
//   changed — the open view's line is marked while the grid differs from what was saved, and only then the region
//     offers «Lưu thay đổi» and «Lưu thành mới».
//   naming — an empty name keeps the dialog open with the sentence under the field; a failed save (500) keeps the typed
//     name with an error and «Thử lại»; a refusal (403) shows the sentence of row 9e; no view yet shows the hint.
//     Break: a dialog that closes on a failed save → «typed name lost on failed save».
//   column — the second column holds no saved view → «saved view still in the column».
//   label — Hỏi-1 chose «kèm tên»: «Góc nhìn: <24 first characters>…» → «views button reads <a>, Hỏi-1 chose <b>».
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { navFor } from "../src/app/(app)/nav";
import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import { typedColumn } from "../src/components/candidate/column-kind";
import type { GridRow } from "../src/components/candidate/data-region";
import { AppShell } from "../src/components/templates/app-shell";
import { PlaceChangeProvider } from "../src/components/templates/app-shell/place-change";
import { GRID_COPY } from "../src/components/candidate/grid-copy";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { sampleUnits, subdivisionNameOf } from "../src/modules/catalog";
import { SessionRoles } from "../src/modules/identity/ui";
import { SAMPLE_COMPANY, buildSampleListings, type SavedView } from "../src/modules/listings";
import {
  INVENTORY_FIELDS,
  InventoryGrid,
  inventoryRows,
  savedViewCopy,
  viewsButtonLabel,
  type InventoryField,
} from "../src/modules/listings/ui";
import { tallGridViewport } from "./virtual-viewport";

const where = vi.hoisted(() => ({ pathname: "/inventory", search: "" }));
const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => where.pathname,
  useSearchParams: () => new URLSearchParams(where.search),
  useRouter: () => router,
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

beforeAll(() => {
  // jsdom's rects lack toJSON, which the tall-viewport helper spreads; menus measure the viewport through it.
  const base = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const r = base.call(this);
    const plain = {
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      left: r.left,
    };
    return { ...plain, toJSON: () => plain } as DOMRect;
  };
  tallGridViewport();
  // Enter opens a listing's record (row 3), and the record asks for the screen width through matchMedia.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.HTMLElement.prototype.hasPointerCapture ??= () => false;
});

beforeEach(() => {
  where.pathname = "/inventory";
  where.search = "";
  router.refresh.mockReset();
  router.push.mockReset();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const LABELS = savedViewLabels();
const COPY = savedViewCopy(LABELS);
const ALL_TITLE = navFor().find((i) => i.href === "/inventory")!.sections![0]!.items[0]!.title;

const EMPTY = { filters: {}, sort: [], grouped: false, hidden: [] };
const VIEWS: SavedView[] = [
  {
    id: "00000000-0000-4000-8000-0000000000a1",
    screen: "inventory",
    name: "[MAU] Toà S1.01",
    view: { ...EMPTY, filters: { "Listing.buildingName": "S1.01" } },
  },
  {
    id: "00000000-0000-4000-8000-0000000000b2",
    screen: "inventory",
    name: "[MAU] Hai phòng ngủ",
    view: { ...EMPTY, filters: { "Unit.bedroomsTotal": "2" } },
  },
  {
    id: "00000000-0000-4000-8000-0000000000c3",
    screen: "inventory",
    name: "[MAU] Giá thấp",
    view: { ...EMPTY, sort: [{ field: "Listing.listPrice", direction: "asc" }] },
  },
];
const [G1, G2] = VIEWS;

const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const sample = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
const rows = inventoryRows({
  listings: sample.listings,
  listingUnits: sample.listingUnits,
  units,
}) as GridRow[];
const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f.split(".")[1]!])) as Record<
  InventoryField,
  string
>;
void typedColumn;

function shell(views: SavedView[] | "unreadable" | null, open: SavedView | null = null) {
  return render(
    <SessionRoles roles={["ListAgent"]}>
      <PlaceChangeProvider>
        <AppShell nav={navFor()} roles={["ListAgent"]}>
          <InventoryGrid
            title="Hàng"
            headers={HEADERS}
            rows={rows}
            state="ready"
            emptyWhy="x"
            reloadLabel="Tải lại"
            savedViews={views}
            openView={open}
            viewLabels={LABELS}
          />
        </AppShell>
      </PlaceChangeProvider>
    </SessionRoles>,
  );
}

const column = () =>
  document.querySelector<HTMLElement>('[data-slot="app-shell-second-column"]') as HTMLElement;
const button = () => document.querySelector<HTMLElement>('[data-slot="views-button"]')!;
/** The views list, opened from the button when it is not open yet. */
function list(): HTMLElement {
  const shown = document.querySelector<HTMLElement>('[data-slot="views-list"]');
  if (shown) return shown;
  fireEvent.click(button());
  return document.querySelector<HTMLElement>('[data-slot="views-list"]')!;
}
const lit = () => [...list().querySelectorAll<HTMLElement>('a[aria-current="true"]')];

/** Exactly one entry lit; throws with how many when not. */
function checkOneLit(links: readonly HTMLElement[]): HTMLElement {
  if (links.length !== 1) throw new Error(`more than one item active: ${links.length}`);
  return links[0]!;
}

/** The open view is the lit line of the list. */
function checkOpenMarked(open: SavedView, links: readonly HTMLElement[]): void {
  if (links.length !== 1 || !links[0]!.textContent?.includes(open.name))
    throw new Error(`open view ${open.id} not marked`);
}

/** The second column names no saved view. */
function checkColumnClean(text: string, views: readonly SavedView[]): void {
  if (views.some((v) => text.includes(v.name))) throw new Error("saved view still in the column");
}

/** The button's words follow Hỏi-1 «kèm tên»: the label, then the open view's name cut at 24 characters. */
function checkButtonWords(read: string, open: SavedView | null): void {
  const name = open
    ? open.name.length > 24
      ? `: ${open.name.slice(0, 23)}…`
      : `: ${open.name}`
    : "";
  const want = `${LABELS.view}${name}`;
  if (read !== want) throw new Error(`views button reads ${read}, Hỏi-1 chose ${want}`);
}

describe("views button · one view lit", () => {
  const MATRIX: [string, SavedView | null][] = [
    ["", null],
    ["status=Active", null],
    [`view=${G1!.id}`, G1!],
    [`view=${G2!.id}`, G2!],
    ["view=khong-co", null],
  ];

  it.each(MATRIX)("/inventory?%s", (search, open) => {
    where.search = search;
    shell(VIEWS, open);
    checkButtonWords(button().textContent!.trim(), open);
    if (open) checkOpenMarked(open, lit());
    else expect(lit()).toHaveLength(0);
    checkColumnClean(column().textContent!, VIEWS);
    expect(
      checkOneLit([...column().querySelectorAll<HTMLElement>('a[aria-current="true"]')])
        .textContent,
    ).toContain(ALL_TITLE);
  });

  it("5 addresses written ahead, the list holds every view in order with its «…» and no count", () => {
    expect(MATRIX).toHaveLength(5);
    shell(VIEWS);
    const items = [...list().querySelectorAll<HTMLElement>('[data-slot="views-item"]')];
    expect(items.map((i) => i.querySelector("a")!.textContent!.trim())).toEqual(
      VIEWS.map((v) => v.name),
    );
    expect(list().querySelectorAll('[data-slot="row-actions"]')).toHaveLength(3);
    expect(list().textContent).not.toMatch(/\d+ (căn|dòng)/);
    expect(within(list()).getByRole("navigation", { name: COPY.mine })).toBeTruthy();
  });

  it("the check fails when entries light by address prefix", () => {
    where.search = `view=${G1!.id}`;
    shell(VIEWS, G1!);
    const here = `/inventory?${where.search}`;
    const byPrefix = [
      ...list().querySelectorAll<HTMLAnchorElement>("a[href]"),
      column().querySelector<HTMLAnchorElement>("a[href]")!,
    ].filter((a) => here.startsWith(a.getAttribute("href")!));
    expect(() => checkOneLit(byPrefix)).toThrow("more than one item active: 2");
  });

  it("the checks fail on an unmarked open view, a view left in the column and the wrong words", () => {
    expect(() => checkOpenMarked(G1!, [])).toThrow(`open view ${G1!.id} not marked`);
    expect(() => checkColumnClean(`${ALL_TITLE} ${G2!.name}`, VIEWS)).toThrow(
      "saved view still in the column",
    );
    expect(() => checkButtonWords(LABELS.view, G1!)).toThrow(
      `views button reads ${LABELS.view}, Hỏi-1 chose ${LABELS.view}: ${G1!.name}`,
    );
  });

  it("a long name is cut at 24 characters on the button, and no open view reads the label alone", () => {
    const long = { ...G1!, name: "[MAU] Toà S1.01 hai phòng ngủ" + "x".repeat(2) };
    expect(long.name.length).toBeGreaterThanOrEqual(30);
    expect(viewsButtonLabel(LABELS.view, long)).toBe(`${LABELS.view}: ${long.name.slice(0, 23)}…`);
    expect(viewsButtonLabel(LABELS.view, null)).toBe(LABELS.view);
    shell([...VIEWS, long], long);
    checkButtonWords(button().textContent!.trim(), long);
  });

  it("choosing a line closes the list and goes to its address", async () => {
    shell(VIEWS);
    const link = within(list()).getByRole("link", { name: G2!.name });
    expect(link.getAttribute("href")).toBe(`/inventory?view=${G2!.id}`);
    fireEvent.click(link);
    await waitFor(() => expect(document.querySelector('[data-slot="views-list"]')).toBeNull());
  });
});

describe("views button · changed mark and save buttons", () => {
  it("marks the open view while the grid differs from what was saved, and only then offers both saves", async () => {
    where.search = `view=${G1!.id}`;
    shell(VIEWS, G1!);
    const mark = () => list().querySelectorAll('[data-slot="place-changed"]');
    expect(mark()).toHaveLength(0);
    expect(screen.queryByRole("button", { name: LABELS.saveChanges })).toBeNull();
    expect(screen.getByRole("button", { name: LABELS.add })).toBeTruthy();

    // Row 2e: the region has no search box (owner 2026-11-13); text typed in a column filter is part of the view.
    expect(screen.queryAllByRole("searchbox")).toHaveLength(0);
    const code = screen.getByLabelText("Lọc cột unitNumber") as HTMLInputElement;
    const before = code.value;
    fireEvent.change(code, { target: { value: `${before}S1.02` } });
    expect(mark()).toHaveLength(1);
    fireEvent.change(code, { target: { value: before } });
    expect(mark()).toHaveLength(0);
    expect(screen.queryByRole("button", { name: LABELS.saveChanges })).toBeNull();

    await tickGrouping();
    expect(mark()).toHaveLength(1);
    expect(lit()[0]!.querySelector('[data-slot="place-changed"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: LABELS.saveChanges })).toBeTruthy();
    expect(screen.getByRole("button", { name: LABELS.saveAsNew })).toBeTruthy();

    await tickGrouping();
    expect(mark()).toHaveLength(0);
    expect(screen.queryByRole("button", { name: LABELS.saveChanges })).toBeNull();
  });
});

/**
 * Row BH-4: the grouping tick lives in «Hiển thị» on Bảng hàng. Opens the menu when it is shut (it stays open between
 * ticks) and ticks «Nhóm theo …».
 */
async function tickGrouping() {
  if (!screen.queryByRole("menuitemcheckbox", { name: /^Nhóm theo/ })) {
    const trigger = screen.getByRole("button", { name: GRID_COPY.sheet.display });
    act(() => {
      fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(trigger, { button: 0 });
      fireEvent.click(trigger);
    });
  }
  fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: /^Nhóm theo/ }));
}

describe("views button · naming dialog", () => {
  const dialog = () => document.querySelector<HTMLElement>('[data-slot="view-name-dialog"]');
  const nameBox = () => within(dialog()!).getByLabelText(COPY.nameLabel) as HTMLInputElement;
  async function openSave() {
    fireEvent.click(screen.getByRole("button", { name: LABELS.add }));
    await waitFor(() => expect(dialog()).not.toBeNull());
  }
  async function submit() {
    await act(async () => {
      fireEvent.submit(nameBox().closest("form")!);
    });
  }

  /** After a failed save the dialog is still open and keeps what was typed. */
  function checkKept(open: HTMLElement | null, typed: string, value: string | undefined): void {
    if (!open || value !== typed) throw new Error("typed name lost on failed save");
  }

  it("an empty name keeps the dialog open with the sentence under the field", async () => {
    shell(VIEWS);
    await openSave();
    await submit();
    expect(dialog()).not.toBeNull();
    expect(within(dialog()!).getByText(COPY.nameErrors["name-empty"])).toBeTruthy();
    expect(nameBox().getAttribute("aria-invalid")).toBe("true");
  });

  it("a taken name (another case) is refused under the field before sending", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    shell(VIEWS);
    await openSave();
    fireEvent.change(nameBox(), { target: { value: G1!.name.toUpperCase() } });
    await submit();
    expect(within(dialog()!).getByText(COPY.nameErrors["name-taken"])).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("a failed save keeps the typed name, says so and offers «Thử lại»", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 500 })),
    );
    shell(VIEWS);
    await openSave();
    fireEvent.change(nameBox(), { target: { value: "[MAU] Mới" } });
    await submit();
    await waitFor(() => expect(within(dialog()!).getByRole("alert").textContent).toBe(COPY.failed));
    checkKept(dialog(), "[MAU] Mới", nameBox().value);
    expect(within(dialog()!).getByRole("button", { name: FRAME_COPY.retry })).toBeTruthy();
    expect(() => checkKept(null, "[MAU] Mới", undefined)).toThrow("typed name lost on failed save");
  });

  it("a refusal (403) shows the sentence of row 9e and nothing to try again", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 403 })),
    );
    shell(VIEWS);
    await openSave();
    fireEvent.change(nameBox(), { target: { value: "[MAU] Mới" } });
    await submit();
    await waitFor(() =>
      expect(within(dialog()!).getByRole("alert").textContent).toBe(FRAME_COPY.refusedAction),
    );
    expect(within(dialog()!).queryByRole("button", { name: FRAME_COPY.retry })).toBeNull();
  });

  it("a saved view opens at its address and the page refreshes", async () => {
    const saved = { ...G2!, id: "00000000-0000-4000-8000-0000000000d4", name: "[MAU] Mới" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ view: saved }, { status: 201 })),
    );
    shell(VIEWS);
    await openSave();
    fireEvent.change(nameBox(), { target: { value: "  [MAU] Mới  " } });
    await submit();
    await waitFor(() => expect(router.push).toHaveBeenCalledWith(`/inventory?view=${saved.id}`));
    const body = JSON.parse(
      ((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]![1] as RequestInit)
        .body as string,
    );
    expect(body.name).toBe("[MAU] Mới");
    expect(Object.keys(body.view).sort()).toEqual(["filters", "grouped", "hidden", "sort"]);
  });

  it("no view yet shows the hint in the list", () => {
    shell([]);
    expect(within(list()).getByText(COPY.empty)).toBeTruthy();
    expect(list().querySelectorAll('[data-slot="views-item"]')).toHaveLength(0);
  });
});

describe("views button · comes with the first paint", () => {
  it("the server's markup already holds the button with the open view's name, and the column no view (no loading state)", () => {
    const html = renderToString(
      <SessionRoles roles={["ListAgent"]}>
        <PlaceChangeProvider>
          <AppShell nav={navFor()} roles={["ListAgent"]}>
            <InventoryGrid
              title="Hàng"
              headers={HEADERS}
              rows={rows}
              state="ready"
              emptyWhy="x"
              reloadLabel="Tải lại"
              savedViews={VIEWS}
              openView={G1!}
              viewLabels={LABELS}
            />
          </AppShell>
        </PlaceChangeProvider>
      </SessionRoles>,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    const desktop = doc.querySelector('[data-slot="app-shell-second-column"]')!;
    const sheet = doc.querySelector('[data-sidebar="sidebar"] .md\\:hidden')!;
    for (const place of [desktop, sheet]) {
      checkColumnClean(place.textContent!, VIEWS);
      expect(place.querySelector('[data-sidebar="menu-skeleton"]')).toBeNull();
    }
    const openers = [...doc.querySelectorAll('[data-slot="views-button"]')];
    // The computer's toolbar shows the words; the phone's cards toolbar the icon alone, named by the views label and
    // titled with the open view (row IA-3, G-0812-28).
    const wide = openers.find((b) => !b.closest('[data-slot="phone-toolbar"]'))!;
    checkButtonWords(wide.textContent!.trim(), G1!);
    const phone = openers.find((b) => b.closest('[data-slot="phone-toolbar"]'))!;
    expect(phone.textContent!.trim()).toBe("");
    expect(phone.getAttribute("aria-label")).toBe(LABELS.view);
    expect(phone.getAttribute("title")).toBe(`${LABELS.view}: ${G1!.name}`);
  });
});

describe("views button · views that could not be read", () => {
  it("the list says so and the rest of the shell still works", () => {
    shell("unreadable");
    expect(within(list()).getByText(COPY.unreadable)).toBeTruthy();
    expect(list().querySelectorAll('[data-slot="views-item"]')).toHaveLength(0);
    expect(within(column()).getByRole("link", { name: ALL_TITLE })).toBeTruthy();
    expect(screen.getByRole("button", { name: LABELS.add })).toBeTruthy();
  });

  it("saving stays open: a name the unread list may hold goes to the server, which checks it again", async () => {
    const fetchSpy = vi.fn(async () => new Response("{}", { status: 500 }));
    vi.stubGlobal("fetch", fetchSpy);
    shell("unreadable");
    fireEvent.click(screen.getByRole("button", { name: LABELS.add }));
    const dialog = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[data-slot="view-name-dialog"]');
      expect(found).not.toBeNull();
      return found!;
    });
    const box = within(dialog).getByLabelText(COPY.nameLabel) as HTMLInputElement;
    fireEvent.change(box, { target: { value: G1!.name } });
    await act(async () => {
      fireEvent.submit(box.closest("form")!);
    });
    expect(within(dialog).queryByText(COPY.nameErrors["name-taken"])).toBeNull();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
