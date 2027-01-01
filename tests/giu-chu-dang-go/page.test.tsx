// @vitest-environment jsdom
// Record giu-chu-khi-ho-so-dung-lai (row NQ-E), on the inventory page itself: words typed in the open record outlive
// what used to draw the record anew. Four groups, each run alone by rang/chay.sh: «status», «phone», «link», «gone».
// Pinned red messages: «typed words lost», «call sheet closed on rotation», «left without asking», «words gone with the
// unit», «words of another person».
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OneWayDialog } from "@/components/candidate/one-way-dialog";
import { SecondColumnNav } from "@/components/templates/app-shell/second-column";
import { SidebarProvider } from "@/components/ui/sidebar";
import type { Listing } from "@/generated/ontology";
import { formatMoneyPrecise } from "@/lib/format";
import { geoHref, geoSections, geoTree } from "@/modules/listings/ui/geo-tree";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_READING_COPY } from "@/modules/listings/ui/record-parts/record-reading-copy";

import Page from "../../src/app/(app)/inventory/page";
import { placesOf, rowsOf } from "../../src/app/(app)/inventory-view";
import { navFor } from "../../src/app/(app)/nav";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
const site = vi.hoisted(() => ({
  push: (_: string) => {},
  view: null as unknown,
  /** Who the page is read for: undefined for a session that names neither a person nor a brokerage. */
  who: { user: "user-1", company: "company-1" } as { user: string; company: string } | null,
  unreadable: false,
  forbidden: false,
  roles: ["ListAgent", "BuyerAgent"],
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: (to: string) => site.push(to),
    refresh: () => P.refreshPage(),
    replace: () => {},
  }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
// As Next follows a link: its own handler first, then a move in the page unless the handler took the press.
vi.mock("next/link", () => ({
  default: ({ href, onClick, ...rest }: React.ComponentProps<"a"> & { href: string }) => (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        site.push(href);
      }}
    />
  ),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", async () => ({
  ReplyCallBody: (await import("zod")).z.unknown(),
  mySavedViews: async () => (site.view ? [site.view] : []),
  mySavedView: async () => site.view,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () =>
      site.forbidden
        ? { kind: "forbidden" }
        : site.unreadable
          ? { kind: "unreadable" }
          : { kind: "ready", data: DATA, live: true },
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({
    roles: site.roles,
    ...(site.who ? { userId: site.who.user, company: { id: site.who.company } } : {}),
  }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

// ---- a window whose width changes, as a phone that is turned -----------------------------------------------------

let width = 1440;
const heard = new Set<() => void>();
async function turn(next: number) {
  await act(async () => {
    width = next;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: next });
    for (const listener of [...heard]) listener();
  });
  await P.settle();
  await P.frame();
}

const AS_READ = P.DATA.current;
const UNITS = P.DATA.units;
beforeEach(() => {
  P.pageBrowser();
  vi.mocked(toast).mockClear();
  width = 1440;
  heard.clear();
  window.matchMedia = ((query: string) => ({
    get matches() {
      const max = /max-width:\s*(\d+)px/.exec(query);
      const min = /min-width:\s*(\d+)px/.exec(query);
      return (!max || width <= Number(max[1])) && (!min || width >= Number(min[1]));
    },
    media: query,
    addEventListener: (_: string, f: () => void) => heard.add(f),
    removeEventListener: (_: string, f: () => void) => heard.delete(f),
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Object.assign(site, {
    push: () => {},
    view: null,
    who: { user: "user-1", company: "company-1" },
    unreadable: false,
    forbidden: false,
    roles: ["ListAgent", "BuyerAgent"],
  });
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  P.DATA.current = AS_READ;
  P.DATA.units = UNITS;
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

// ---- the four works, and no work at all --------------------------------------------------------------------------

const WORDS = "[Tên] vừa gõ";
interface Work {
  start: () => Promise<void>;
  /** The box typed in, as the page draws it now. */
  box: () => HTMLInputElement | HTMLTextAreaElement | null;
  text: string;
}
const WORKS: Record<string, Work> = {
  "sửa căn": {
    start: () => P.press(P.slot("record-edit")),
    box: () => document.querySelector("#record-edit-listPrice, [data-edit-field='listPrice']"),
    text: "7,77",
  },
  "ghi chủ nhà": {
    start: () => P.press(document.querySelector('[data-action="addListingOwner"]')),
    box: () => P.slot("owner-form")?.querySelector<HTMLInputElement>("input") ?? null,
    text: WORDS,
  },
  "ghi cuộc gọi": {
    start: () => P.press(P.slot("record-call-open")),
    box: () => document.querySelector('[data-call-field="note"]'),
    text: WORDS,
  },
  "soạn căn mới": {
    start: () => P.press(P.slot("create-listing")),
    box: () => document.querySelector("#draft-list-price"),
    text: "8,88",
  },
};
async function typing(work: Work) {
  await work.start();
  await P.typeIn(work.box(), work.text);
  expect(work.box()!.value, "nothing was typed: this case measures nothing").toBe(work.text);
  return work.box()!;
}
const open = (query?: string) => P.openPage(Page as never, query);

const PRICE = "Listing.listPrice";
/** A saved view of the list. */
const view = (id: string, filters: Record<string, unknown>, hidden: string[]) => ({
  id,
  name: `[MAU] ${id}`,
  screen: "inventory",
  version: 1,
  view: {
    filters,
    sort: [{ field: PRICE, direction: "desc" }],
    grouped: false,
    hidden,
  },
});

/** The rows the grid draws. */
const drawnRows = () =>
  new Set(
    [...document.querySelectorAll<HTMLElement>("tr[data-row-id]")].map((tr) => tr.dataset.rowId),
  );
const region = () => P.slot("data-region")!;
const lit = () => P.slot("status-menu")!.dataset.lit;
async function pickStatus(status: "all" | "Active" | "Hold") {
  await P.press(P.slot("status-menu"), "the statuses");
  const items = [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
  const item = status === "all" ? items[0] : items.find((el) => el.dataset.status === status);
  await P.press(item, `the status ${status}`);
  await P.frame();
  await P.settle();
}

// ---- AC-1, AC-2, AC-3 --------------------------------------------------------------------------------------------

describe("status", () => {
  for (const [name, work] of Object.entries(WORKS))
    for (const [fits, first, then] of [
      ["the unit has that status", "Active", "Hold"],
      ["the unit has another status", "Hold", "Active"],
    ] as const)
      it(`${name} · ${fits}: picked, changed, dropped, and every word stays`, async () => {
        await open();
        const box = await typing(work);
        const shown = P.recordShown();
        for (const status of [first, then, "all"] as const) {
          await pickStatus(status);
          expect(work.box()?.value, `typed words lost: ${status}`).toBe(work.text);
          expect(work.box() === box, `typed words lost: the box was drawn anew, ${status}`).toBe(
            true,
          );
          expect(P.questions(), "asked though nothing is left").toHaveLength(0);
          expect(P.recordShown()).toBe(shown);
          // The list did change: without this, a pick that does nothing would pass.
          expect(lit()).toBe(status);
          expect(drawnRows().size).toBe(status === "Hold" ? 0 : P.DATA.current.length);
          expect(P.address().get("status") !== null).toBe(status !== "all");
        }
      });

  const columns = () => [
    ...new Set(
      [...document.querySelectorAll("thead tr:first-child th[data-col-id]")].map((th) =>
        th.getAttribute("data-col-id"),
      ),
    ),
  ];
  const order = () => [...drawnRows()];

  it("nothing typed: an open saved view keeps its filters, its order and its hidden columns", async () => {
    const pushed: string[] = [];
    site.push = (to) => void pushed.push(to);
    const AREA = "Unit.livingArea";
    site.view = view("a", { [PRICE]: ">1" }, []);
    await open("view=a");
    expect(columns(), "control: the column to hide is not one of the grid's").toContain(AREA);
    cleanup();
    site.view = view("a", { [PRICE]: ">1" }, [AREA]);
    await open("view=a");
    const before = { columns: columns(), order: order() };
    expect(before.columns).not.toContain(AREA);
    await pickStatus("Active");
    expect(lit()).toBe("Active");
    expect({ columns: columns(), order: order() }, "the view's arrangement was dropped").toEqual(
      before,
    );
    expect(
      [...document.querySelectorAll("input")].some((el) => el.value === ">1"),
      "the view's own filter was dropped",
    ).toBe(true);
    await pickStatus("all");
    expect({ columns: columns(), order: order() }).toEqual(before);
    expect(P.address().get("view"), "the pick left the view").toBe("a");
    expect(pushed).toEqual([]);
  });

  it("a status picked on one saved view does not follow into another, nor wait on the first", async () => {
    site.view = view("a", {}, []);
    const page = await open("view=a");
    await pickStatus("Active");
    expect(lit()).toBe("Active");
    for (const id of ["b", "a"]) {
      site.view = view(id, {}, []);
      window.history.pushState(null, "", `/inventory?view=${id}`);
      await P.readAgain(page, Page as never);
      await P.frame();
      expect(lit(), `view ${id} opened with the status of another view's pick`).toBe("all");
    }
  });

  it("the keyboard stays on the status button, which is the same one", async () => {
    await open("");
    const button = P.slot("status-menu")!;
    await pickStatus("Active");
    expect(P.slot("status-menu") === button, "the grid was drawn anew").toBe(true);
    expect(document.activeElement).toBe(button);
  });
});

// ---- AC-4 --------------------------------------------------------------------------------------------------------

describe("phone", () => {
  const sheet = () => P.slot("call-result");
  const inSheet = (says: string) =>
    [...sheet()!.closest('[role="dialog"]')!.querySelectorAll("button")].find(
      (b) => b.textContent === says,
    );
  const priceBox = () => sheet()?.querySelector<HTMLInputElement>('input[inputmode="decimal"]');
  async function calling(types = true) {
    await turn(390);
    await open();
    await P.press(P.slot("record-call-open"), "«Ghi cuộc gọi»");
    expect(sheet(), "the sheet did not open: this case measures nothing").not.toBeNull();
    if (!types) return;
    await P.press(sheet()!.querySelector('[data-call-choice="lower"]'), "«Giảm giá»");
    await P.typeIn(priceBox()!, "4,9 tỷ");
  }
  const opener = () => P.slot("record-call-open");

  it("the call's sheet stays open through a turn and back, with its words, and saves once", async () => {
    const answer = P.holdChanges();
    await calling();
    const box = priceBox();
    for (const next of [844, 390, 844]) {
      await turn(next);
      expect(sheet(), `call sheet closed on rotation: ${next}`).not.toBeNull();
      expect(priceBox()?.value, `typed words lost: ${next}`).toBe("4,9 tỷ");
      expect(priceBox() === box, "the sheet was drawn anew").toBe(true);
      // Drawn is not enough: the record's own frame came back over the sheet, and nothing in it could be reached.
      const dialog = sheet()!.closest('[role="dialog"]')!;
      expect(dialog.closest('[aria-hidden="true"]'), `the sheet is under: ${next}`).toBeNull();
      const frame = P.slot("record-panel")!;
      expect(
        frame.compareDocumentPosition(dialog) & Node.DOCUMENT_POSITION_FOLLOWING,
        `the record is drawn over the sheet: ${next}`,
      ).toBeTruthy();
      expect(dialog.contains(document.activeElement), `the keyboard left: ${next}`).toBe(true);
      expect(P.questions()).toHaveLength(0);
    }
    await P.press(inSheet(CALL_COPY.save), "«Lưu»");
    // A price far from the last one is asked about first.
    if (P.calls.writes.length === 0) await P.press(inSheet(CALL_COPY.confirmPrice), "the answer");
    expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
    await answer();
    await P.frame();
    expect(sheet()).toBeNull();
    expect(P.recordShown()).toBe(P.HERE);
  });

  it("the list behind reads its width again once the phone is turned", async () => {
    await turn(390);
    await open();
    expect(region().hasAttribute("data-hydrated"), "control: the cards are ready").toBe(true);
    await turn(844);
    await P.frame();
    expect(region().querySelector('[role="grid"]'), "control: the table is drawn").not.toBeNull();
    expect(region().hasAttribute("data-hydrated"), "the table never read its width").toBe(true);
  });

  it("a record closed under its sheet opens no sheet on the next unit", async () => {
    await calling(false);
    await P.backTo("/inventory");
    expect(sheet(), "the sheet outlived its record").toBeNull();
    await P.backTo(`/inventory?record=${P.AFTER}`);
    await P.frame();
    expect(P.recordShown()).toBe(P.AFTER);
    expect(sheet(), "the sheet opened by itself").toBeNull();
    await P.backTo(`/inventory?record=${P.HERE}`);
    expect(sheet(), "the sheet opened by itself").toBeNull();
  });

  it("turned, then closed: the keyboard goes back to the button that opened it, where it stands now", async () => {
    await calling(false);
    const before = opener();
    await turn(844);
    await P.press(inSheet(CALL_COPY.cancel), "«Thôi»");
    await P.frame();
    expect(sheet()).toBeNull();
    expect(opener() === before, "the foot was not drawn anew: this case measures nothing").toBe(
      false,
    );
    expect(document.activeElement, "the keyboard is not on the button").toBe(opener());
  });

  it("an earlier offer of the unit on show: the call is still of the one on sale", async () => {
    await turn(390);
    const answer = P.holdChanges();
    await open();
    await P.press(P.slot("listing-other"), "the earlier offer");
    await P.press(opener());
    await P.press(sheet()!.querySelector('[data-call-choice="keep"]'));
    await P.press(inSheet(CALL_COPY.save));
    expect(P.calls.writes).toEqual([`PATCH /api/v1/listings/${P.HERE}`]);
    await answer();
  });

  // Every key the sheet hears from anywhere on the page, under every box that can stand over it.
  const BOXES: Record<string, { open: () => Promise<unknown>; close: () => Promise<unknown> }> = {
    "the sheet's own question": {
      open: () => P.press(inSheet(CALL_COPY.cancel), "«Thôi»"),
      close: P.stay,
    },
    "the record's question, on Back": { open: () => P.backTo("/inventory"), close: P.stay },
    "a box of the page": {
      open: async () => {
        const box = { title: "[MAU]", why: "[MAU]", button: "[MAU] Đi tiếp", slot: "box-over" };
        const over = render(<OneWayDialog open {...box} onPress={() => over.unmount()} />);
        await P.frame();
      },
      close: () => P.press(P.slot("box-over")!.querySelector("button")),
    },
  };
  // What the sheet holds before the keys, and the keys that would change it from there: each of the seven is in a line.
  const FROM = [
    { picked: ["lower"], keys: ["g", "b", "k"] },
    { picked: ["deal", "1"], keys: ["h", "g", "k", "2", "3"] },
    { picked: ["deal", "3"], keys: ["1"] },
  ];
  for (const [name, box] of Object.entries(BOXES))
    for (const { picked, keys } of FROM)
      it(`keys under ${name}, from ${picked.join(" ")}: none changes the call behind it`, async () => {
        await calling();
        const pick = async () => {
          await P.press(sheet()!.querySelector(`[data-call-choice="${picked[0]}"]`));
          if (picked[1])
            await P.press(sheet()!.querySelector(`[aria-keyshortcuts="${picked[1]}"]`));
        };
        const held = () => ({
          pressed: [...sheet()!.querySelectorAll('[aria-pressed="true"]')].map((el) =>
            el.getAttribute("aria-keyshortcuts"),
          ),
          price: priceBox()?.value,
        });
        const key = (k: string) =>
          act(
            async () => void fireEvent.keyDown(document.activeElement ?? document.body, { key: k }),
          );
        await pick();
        const before = held();
        expect(before.pressed, "the scene: what it starts from is not picked").toHaveLength(
          picked.length,
        );
        await box.open();
        const over = [...document.querySelectorAll('[role="alertdialog"], [data-slot="box-over"]')];
        expect(over, "no box stands over the sheet: this case measures nothing").toHaveLength(1);
        expect(over[0]!.contains(document.activeElement), "control: the keyboard is in it").toBe(
          true,
        );
        for (const k of keys) {
          await key(k);
          expect(held(), `«${k}» changed the call under the box`).toEqual(before);
        }
        await box.close();
        await P.frame();
        expect(held(), "changed as the box closed").toEqual(before);
        // Control: with nothing over the sheet each of these keys does change it, so silence above says something.
        for (const k of keys) {
          await pick();
          await act(async () => sheet()!.querySelector<HTMLElement>("[data-call-choice]")!.focus());
          await key(k);
          expect(held().pressed, `control: «${k}» is dead`).not.toEqual(before.pressed);
        }
      });

  // A record opened is announced by its name, whatever had the keyboard as it last closed, and however it closed.
  const CLOSES = {
    Back: () => P.backTo("/inventory"),
    Escape: async () => {
      await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
      await P.settle();
    },
    "«Đóng»": P.closeRecord,
  };
  for (const width of [390, 1440])
    for (const [how, close] of Object.entries(CLOSES))
      for (const [which, next] of [
        ["the same unit", P.HERE],
        ["another unit", P.AFTER],
      ] as const)
        it(`${width} · closed by ${how} from its foot, ${which} opened: the keyboard is on its name`, async () => {
          await turn(width);
          await open();
          await act(async () => opener()!.focus());
          expect(document.activeElement, "control: the foot has the keyboard").toBe(opener());
          await close();
          await P.frame();
          expect(P.recordShown(), "control: the record did not close").toBeNull();
          await P.backTo(`/inventory?record=${next}`);
          await P.frame();
          expect(P.recordShown()).toBe(next);
          expect(document.activeElement?.tagName, "the keyboard is not on the name").toBe("H2");
          expect(P.slot("record-panel")!.contains(document.activeElement)).toBe(true);
        });

  for (const name of ["sửa căn", "ghi chủ nhà", "soạn căn mới"])
    it(`${name}: the words stay through a turn and back`, async () => {
      await turn(390);
      await open();
      await typing(WORKS[name]!);
      for (const next of [844, 390]) {
        await turn(next);
        expect(WORKS[name]!.box()?.value, `typed words lost: ${next}`).toBe(WORKS[name]!.text);
        expect(P.questions()).toHaveLength(0);
      }
    });
});

// ---- AC-5 --------------------------------------------------------------------------------------------------------

describe("link", () => {
  /**
   * The three units in two projects, in the catalog and in the listings alike. The column unfolds the place on show only,
   * so the first two stand in one complex, or in `apart` ones, for the entry pressed to be there and to change the rows.
   */
  const putAt = (apart: boolean) => [
    { subdivisionName: "[MAU] Dự án A", complexName: "[MAU] Khu A1", buildingName: "A.01" },
    {
      subdivisionName: "[MAU] Dự án A",
      complexName: apart ? "[MAU] Khu A2" : "[MAU] Khu A1",
      buildingName: "A.02",
    },
    { subdivisionName: "[MAU] Dự án B", complexName: "[MAU] Khu B1", buildingName: "B.01" },
  ];
  const spread = (apart: boolean) => {
    const PUT = putAt(apart);
    const at = new Map(AS_READ.map((l, i) => [l.id, PUT[i]!]));
    // A unit may hold earlier listings too: only the one on sale says where it stands.
    const upi = new Map(
      P.DATA.listingUnits.flatMap((u) =>
        at.has(u.listingId) ? [[u.upi, at.get(u.listingId)]] : [],
      ) as [string, (typeof PUT)[number]][],
    );
    P.DATA.current = AS_READ.map((l) => ({
      ...l,
      subdivisionName: at.get(l.id)!.subdivisionName,
      buildingName: at.get(l.id)!.buildingName,
    })) as typeof AS_READ;
    P.DATA.units = UNITS.map((u) => ({ ...u, ...upi.get(u.upi) })) as typeof UNITS;
  };
  /** The very places the page itself counts: with others, an entry would open nothing and its case would still pass. */
  const places = () => geoTree(rowsOf(P.DATA), placesOf(P.DATA));
  /** The page with the real second column beside it, as the App Shell draws them. */
  const Both = async (props: Parameters<typeof Page>[0]) => (
    <>
      <SidebarProvider>
        <SecondColumnNav
          roles={P.ROLES}
          items={navFor({
            roles: P.ROLES,
            geography: geoSections(places(), { all: "x", emptyTitle: "y", empty: "z" }),
          })}
        />
      </SidebarProvider>
      {await Page(props)}
    </>
  );
  const entry = (name: string) =>
    [...document.querySelectorAll<HTMLAnchorElement>("nav a")].find(
      (a) => a.textContent?.trim() === name,
    );
  const unitHere = `record=${P.HERE}`;
  const at = (key: string) => `${new URL(geoHref(key), "http://x").search.slice(1)}&${unitHere}`;
  const openBoth = async (query: string, apart = false) => {
    spread(apart);
    return P.openPage(Both as never, query);
  };

  interface Way {
    from: string;
    name: string;
    rows: string[];
    apart?: boolean;
  }
  const WAYS = {
    "another project": { from: unitHere, name: "[MAU] Dự án B", rows: [P.AFTER] },
    "a complex": {
      from: at("[MAU] Dự án A"),
      name: "[MAU] Khu A2",
      rows: [P.HERE],
      apart: true,
    },
    "a building": {
      from: at("[MAU] Dự án A›[MAU] Khu A1"),
      name: "A.01",
      rows: [P.BEFORE],
    },
    "the lit entry": {
      from: at("[MAU] Dự án A"),
      name: "[MAU] Dự án A",
      rows: [P.BEFORE, P.HERE],
    },
  };
  it("a draft opened by its address: asked about as a record is", async () => {
    await openBoth("them=1");
    const draft = WORKS["soạn căn mới"]!;
    await P.typeIn(draft.box(), draft.text);
    await P.press(entry("[MAU] Dự án B"), "another project");
    expect(P.questions(), "left without asking").toHaveLength(1);
    await P.stay();
    expect(draft.box()?.value, "typed words lost").toBe(draft.text);
  });

  it("each place opens its own rows: without this, the cases below could pass on an entry that opens nothing", async () => {
    const shown: Record<string, string[]> = {};
    for (const key of [
      "[MAU] Dự án A",
      "[MAU] Dự án A›[MAU] Khu A1",
      "[MAU] Dự án A›[MAU] Khu A1›A.01",
    ]) {
      await openBoth(at(key));
      shown[key] = [...drawnRows()] as string[];
      cleanup();
    }
    expect(Object.values(shown).map((rows) => rows.sort())).toEqual([
      [P.BEFORE, P.HERE].sort(),
      [P.BEFORE, P.HERE].sort(),
      [P.BEFORE],
    ]);
  });

  for (const [way, { from, name, rows, apart }] of Object.entries<Way>(WAYS)) {
    it(`${way}: asks once; stays with every word; drops and goes there`, async () => {
      await openBoth(from, apart);
      const work = WORKS["sửa căn"]!;
      await typing(work);
      const before = { rows: [...drawnRows()], search: window.location.search };
      await P.press(entry(name), `«${name}» in the column`);
      expect(P.questions(), "left without asking").toHaveLength(1);
      await P.stay();
      expect(work.box()?.value, "typed words lost").toBe(work.text);
      expect({ rows: [...drawnRows()], search: window.location.search }).toEqual(before);

      await P.press(entry(name), `«${name}» in the column`);
      await P.drop();
      await P.settle();
      expect(P.questions()).toHaveLength(0);
      expect(screen.queryByDisplayValue(work.text), "the dropped words are still there").toBeNull();
      expect([...drawnRows()].sort()).toEqual([...rows].sort());
    });
    it(`${way}: nothing typed, nothing asked`, async () => {
      await openBoth(from, apart);
      await P.press(entry(name), `«${name}» in the column`);
      expect(P.questions(), "asked though nothing was typed").toHaveLength(0);
      expect([...drawnRows()].sort()).toEqual([...rows].sort());
    });
  }
});

// ---- AC-6, AC-8, AC-9 -------------------------------------------------------------------------------------------

describe("gone", () => {
  const gone = () => P.slot("record-gone");
  const copied = () => gone()?.querySelector("textarea")?.value ?? "";
  const here = () => AS_READ.find((l) => l.id === P.HERE) as Listing;
  const taken = () => void (P.DATA.current = AS_READ.filter((l) => l.id !== P.HERE));
  const panelText = () => P.slot("record-panel")?.textContent ?? "";
  const price = () => formatMoneyPrecise(here().listPrice!);

  for (const name of ["sửa căn", "ghi chủ nhà", "ghi cuộc gọi"])
    it(`${name}: taken by somebody else, the unit leaves and the words stay to be copied`, async () => {
      const page = await open();
      await typing(WORKS[name]!);
      taken();
      await P.readAgain(page, Page as never);
      await P.frame();
      expect(copied(), "words gone with the unit").toContain(WORKS[name]!.text);
      expect(gone()!.textContent).toContain(RECORD_READING_COPY.gone);
      expect(panelText(), "the unit's price is still there").not.toContain(price());
      expect(panelText(), "an owner of the unit is still there").not.toContain(P.FIRST.fullName);
      expect(vi.mocked(toast), "said twice").not.toHaveBeenCalled();
      expect([...drawnRows()].sort()).toEqual([P.BEFORE, P.AFTER].sort());

      await P.closeRecord();
      expect(P.questions(), "the words went unasked").toHaveLength(1);
      await P.drop();
      expect(P.recordShown()).toBeNull();
      expect(document.activeElement, "the keyboard was left at the top of the page").toBe(
        P.slot("data-region"),
      );
      expect(P.address().has("record")).toBe(false);
      await P.readAgain(page, Page as never);
      expect(vi.mocked(toast)).not.toHaveBeenCalled();
    });

  it("a phone's call sheet: its words stay to be copied too", async () => {
    await turn(390);
    const page = await open();
    await P.press(P.slot("record-call-open"));
    const sheet = P.slot("call-result")!;
    await P.press(sheet.querySelector('[data-call-choice="lower"]'));
    await P.typeIn(sheet.querySelector<HTMLInputElement>('input[inputmode="decimal"]'), "4,9 tỷ");
    taken();
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(P.slot("call-result")).toBeNull();
    expect(copied(), "words gone with the unit").toContain("4,9 tỷ");
  });

  it("a phone's quick price: its words stay to be copied too", async () => {
    await turn(390);
    const page = await open();
    await P.press(P.slot("quick-edit-price-tap"));
    await P.typeIn(P.slot("quick-edit-price-input"), "3,9 tỷ");
    taken();
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(P.slot("quick-edit-price")).toBeNull();
    expect(copied(), "words gone with the unit").toContain("3,9 tỷ");
  });

  it("nothing typed: the frame says why, and closes at once", async () => {
    const page = await open();
    taken();
    await P.readAgain(page, Page as never);
    expect(gone()?.textContent).toBe(RECORD_READING_COPY.gone);
    expect(vi.mocked(toast)).not.toHaveBeenCalled();
    await P.closeRecord();
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBeNull();
  });

  it("a draft of a new unit is nobody's to take: it stays", async () => {
    const page = await open("");
    await typing(WORKS["soạn căn mới"]!);
    taken();
    await P.readAgain(page, Page as never);
    expect(WORKS["soạn căn mới"]!.box()?.value).toBe("8,88");
    expect(gone()).toBeNull();
  });

  for (const [who, next] of [
    ["another person", { user: "user-2", company: "company-1" }],
    ["another brokerage", { user: "user-1", company: "company-2" }],
    ["nobody known", null],
  ] as const)
    it(`${who}: the record closes, with no word of the one before`, async () => {
      const page = await open();
      await typing(WORKS["sửa căn"]!);
      site.who = next;
      taken();
      await P.readAgain(page, Page as never);
      await P.frame();
      expect(gone(), "words of another person").toBeNull();
      expect(screen.queryByDisplayValue(/7,77/), "words of another person").toBeNull();
      expect(document.body.textContent).not.toContain(price());
      expect(P.recordShown()).toBeNull();
    });

  it("another person of the same brokerage, the unit still there: no word of the one before", async () => {
    const page = await open();
    await typing(WORKS["sửa căn"]!);
    site.who = { user: "user-2", company: "company-1" };
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(screen.queryByDisplayValue(/7,77/), "words of another person").toBeNull();
    expect(gone()).toBeNull();
    expect(WORKS["sửa căn"]!.box(), "the work of another person is still open").toBeNull();
    // The unit is theirs to see too: its record is there, read for them, not a blank page.
    expect(P.recordShown(), "the record did not open again for them").toBe(P.HERE);
    expect(P.slot("record-panel")!.textContent, "its price is not read").toContain(price());
  });

  it("a page nobody is named on draws no such frame", async () => {
    site.who = null;
    const page = await open();
    await typing(WORKS["sửa căn"]!);
    taken();
    await P.readAgain(page, Page as never);
    expect(gone(), "words of another person").toBeNull();
    expect(P.recordShown()).toBeNull();
  });

  it("an old link to a unit that is not there: one sentence in the corner, no frame", async () => {
    taken();
    await open();
    expect(gone()).toBeNull();
    expect(P.recordShown()).toBeNull();
    expect(vi.mocked(toast)).toHaveBeenCalledTimes(1);
  });

  it("a reading that failed takes no unit away", async () => {
    const page = await open();
    site.unreadable = true;
    await P.readAgain(page, Page as never);
    expect(gone(), "a failed reading was taken for a removal").toBeNull();
    site.unreadable = false;
    await P.readAgain(page, Page as never);
    expect(gone()).toBeNull();
    expect(P.recordShown()).toBe(P.HERE);
  });

  // Every reading that can come while the same person is at the page: none of them is a reason to draw the list anew.
  const ME = { user: "user-1", company: "company-1" };
  const READINGS = {
    "read as before": {},
    "the units could not be read": { unreadable: true },
    "nothing could be read": { unreadable: true, who: null },
    "the session alone could not be read": { who: null },
    "other roles, the page still theirs": { roles: ["TeamLead"] },
  };
  const OTHERS = {
    "another person": { user: "user-2", company: "company-1" },
    "another brokerage": { user: "user-1", company: "company-2" },
  };
  for (const [what, reading] of Object.entries(READINGS)) {
    const passing = async (page: Awaited<ReturnType<typeof open>>, view = site.view) => {
      Object.assign(site, reading, { view: "who" in reading ? null : view });
      await P.readAgain(page, Page as never);
      await P.frame();
    };
    const readWell = async (page: Awaited<ReturnType<typeof open>>, who = ME, view = site.view) => {
      Object.assign(site, { who, unreadable: false, view });
      await P.readAgain(page, Page as never);
      await P.frame();
    };

    it(`${what}, then well: the list, its status and its address stay`, async () => {
      const page = await open("");
      await pickStatus("Hold");
      const frame = region();
      const rows = [...drawnRows()];
      await passing(page);
      expect(region() === frame, "drawn anew by that reading").toBe(true);
      await readWell(page);
      expect(region() === frame, "drawn anew by the reading after it").toBe(true);
      expect(lit(), "the status was dropped").toBe("Hold");
      expect(P.address().get("status")).toBe("Hold");
      expect([...drawnRows()]).toEqual(rows);
    });

    it(`${what}, then well, on a saved view: its status stays`, async () => {
      const saved = view("a", {}, []);
      site.view = saved;
      const page = await open("view=a");
      await pickStatus("Hold");
      const frame = region();
      await passing(page);
      await readWell(page, ME, saved);
      expect(region() === frame, "drawn anew").toBe(true);
      expect(lit(), "the status was dropped").toBe("Hold");
    });

    // With no units read the words leave with the list, as before this row: that is row NQ-I.
    if (!("unreadable" in reading))
      it(`${what}, then well: the words being typed stay`, async () => {
        const page = await open();
        await typing(WORKS["sửa căn"]!);
        await passing(page);
        expect(WORKS["sửa căn"]!.box()?.value, "typed words lost").toBe(WORKS["sửa căn"]!.text);
        await readWell(page);
        expect(WORKS["sửa căn"]!.box()?.value, "typed words lost").toBe(WORKS["sửa căn"]!.text);
        expect(P.recordShown()).toBe(P.HERE);
      });

    for (const [who, next] of Object.entries(OTHERS))
      it(`${what}, then it was ${who}'s: no word of the one before`, async () => {
        const page = await open();
        await typing(WORKS["sửa căn"]!);
        await passing(page);
        await readWell(page, next);
        expect(screen.queryByDisplayValue(/7,77/), "words of another person").toBeNull();
        expect(P.recordShown(), "the record did not open again for them").toBe(P.HERE);
      });
  }

  it("the page is not theirs to see any more: it says so, with no unit and no word", async () => {
    const page = await open();
    await typing(WORKS["sửa căn"]!);
    site.forbidden = true;
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(document.querySelector('[data-slot="page-state"]')?.getAttribute("data-kind")).toBe(
      "forbidden",
    );
    expect(screen.queryByDisplayValue(/7,77/)).toBeNull();
    expect(document.body.textContent).not.toContain(price());
    expect(P.recordShown()).toBeNull();
  });

  it("the session could not be read as the page opened, then it could: the status picked meanwhile stays", async () => {
    site.who = null;
    const page = await open("");
    await pickStatus("Hold");
    const frame = region();
    site.who = { user: "user-1", company: "company-1" };
    await P.readAgain(page, Page as never);
    await P.frame();
    expect(region() === frame, "drawn anew").toBe(true);
    expect(lit()).toBe("Hold");
  });

  it("removed from its own «…»: the record closes as before, no frame", async () => {
    let answer = () => {};
    P.doors.change = () =>
      new Promise((ok) => (answer = () => ok(new Response(null, { status: 204 }))));
    await open();
    await P.press(P.slot("record-more")!.querySelector("button"));
    await P.press(
      screen.getAllByRole("menuitem").find((el) => el.textContent === P.word("RemoveListing")),
    );
    await P.press([...P.slot("confirm-change")!.querySelectorAll("button")].pop());
    taken();
    await act(async () => answer());
    await P.settle();
    await P.frame();
    await P.settle();
    expect(P.reads(), "the page was not read again: this case measures nothing").toBe(1);
    expect(gone(), "one's own removal was told as somebody else's").toBeNull();
    expect(P.recordShown()).toBeNull();
  });
});
