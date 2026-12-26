// Record canh-mot-khoi-mot-kieu (row NQ-B): the inventory page itself, drawn with its real grid, record panel, owner
// part, draft, add row and send panel, over a fetch that stands in for /api/v1. The cases press what a person presses.
// A test file that uses it mocks what only a server gives, with the factories below: vi.mock is hoisted per file.
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { expect, vi } from "vitest";

import type { ConceptCode } from "@/generated/labels";
import type { Listing, Role } from "@/generated/ontology";
import { label, type ProjectOption } from "@/modules/company-config";
import type { OwnerRow } from "@/modules/contacts/owners";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import { SessionRoles } from "@/modules/identity/ui";
import { applyChange, type ListingChange } from "@/modules/listings/save-door";
import type { FoundUnit } from "@/modules/listings/unit-search-types";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { tallGridViewport } from "../virtual-viewport";

/** A person who keeps units and sends them on: both roles, so every way over the record is on the page. */
export const ROLES: Role[] = ["ListAgent", "BuyerAgent"];

type Data = ReturnType<typeof sampleInventoryData>;

/** Three units the viewer keeps, all for sale; the middle one was offered before, so its record has another listing. */
export function pageData(): Data {
  const all = sampleInventoryData();
  const upiOf = new Map(all.listingUnits.map((x) => [x.listingId, x.upi]));
  const before = new Set(all.earlier.map((l) => upiOf.get(l.id)));
  const open = all.current.filter((l) => l.standardStatus === "Active" && l.listPrice);
  const again = open.find((l) => before.has(upiOf.get(l.id)))!;
  const once = open.filter((l) => !before.has(upiOf.get(l.id))).slice(0, 2);
  const current = [once[0]!, again, once[1]!] as Listing[];
  return {
    ...all,
    current,
    keepers: Object.fromEntries(
      [...current, ...all.earlier].map((l) => [l.id, { kind: "viewer" as const }]),
    ),
  };
}

export const DATA = pageData();
/** The unit whose record the cases open, and the two beside it. */
export const [BEFORE, HERE, AFTER] = DATA.current.map((l) => l.id) as [string, string, string];
export const codeOf = (id: string) => DATA.current.find((l) => l.id === id)!.unitNumber!;

export const [FIRST, SECOND] = ["01", "02"].map((n): OwnerRow => ({
  id: `owner-${n}`,
  contactId: `contact-${n}`,
  fullName: `[Tên] Chủ ${n}`,
  contactType: "Seller",
  phoneTail: `0${n}`,
  contactVersion: 3,
  inCharge: true,
})) as [OwnerRow, OwnerRow];

/** What the page asked /api/v1 to write, and whose numbers it asked for. */
export const calls = { writes: [] as string[], reveals: [] as string[] };
/** The answer of the next adds of a listing; a case replaces it to hold an answer back. */
export const doors: {
  add: () => Promise<Response>;
  units: FoundUnit[];
  /** The projects a person may choose from. */
  projects: ProjectOption[];
  /** The answer of a change or a removal of a listing; without it the server fails. */
  change?: (id: string, method: string, body: unknown) => Promise<Response>;
} = {
  add: async () => Response.json({ id: AFTER, code: "ZZ-9" }, { status: 201 }),
  units: [],
  projects: [],
};

/**
 * Holds every change and removal of a listing back until the case gives its answer: a status, 200 when it went through,
 * 0 when the line is cut and no answer ever comes.
 */
export function holdChanges() {
  const waiting: ((status: number) => void)[] = [];
  doors.change = (id) =>
    new Promise((ok, cut) =>
      waiting.push((status) => {
        if (status === 0) return cut(new TypeError("Failed to fetch"));
        const l = DATA.current.find((x) => x.id === id) as Listing & { version: number };
        const body = status === 200 ? { listing: { ...l, version: l.version + 1 } } : {};
        ok(Response.json(body, { status }));
      }),
    );
  return async (status = 200) => {
    expect(waiting.length, "a change is on its way").toBeGreaterThan(0);
    await act(async () => waiting.splice(0).forEach((give) => give(status)));
    await settle();
    await frame();
  };
}

/**
 * A server that keeps the listings: each change waits, and is judged when the case answers it — by the version it was
 * sent with, as /api/v1 does, so a change that starts from an older version is refused as someone else's. `answer` takes
 * the oldest change waiting; a status other than 200 fails it, 0 cuts the line.
 */
export function keepServer() {
  const kept = new Map(DATA.current.map((l) => [l.id, l]));
  const sent: { version: number; change: ListingChange }[] = [];
  const waiting: ((status: number) => void)[] = [];
  doors.change = (id, _method, body) => {
    const { version, change } = body as (typeof sent)[number];
    sent.push({ version, change });
    return new Promise((ok, cut) =>
      waiting.push((status) => {
        if (status === 0) return cut(new TypeError("Failed to fetch"));
        if (status !== 200) return ok(Response.json({}, { status }));
        const now = kept.get(id)!;
        if (version !== now.version) return ok(Response.json({ current: now }, { status: 409 }));
        const next = applyChange(now, change, "2026-12-26T03:00:00Z");
        if (!next.ok) return ok(Response.json({ why: next.why }, { status: 400 }));
        kept.set(id, next.listing);
        ok(Response.json({ listing: next.listing }));
      }),
    );
  };
  return {
    sent,
    listing: (id: string) => kept.get(id)!,
    /** Someone else's change, kept by the server; this page has not read it. */
    elsewhere: (id: string, change: ListingChange) => {
      const next = applyChange(kept.get(id)!, change, "2026-12-26T02:00:00Z");
      if (next.ok) kept.set(id, next.listing);
    },
    answer: async (status = 200) => {
      const next = waiting.shift();
      expect(next, "a change is on its way").toBeTruthy();
      await act(async () => next!(status));
      await settle();
      await frame();
    },
  };
}

function answer(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const at = new URL(String(input), "http://x");
  const method = init?.method ?? "GET";
  const json = (body: unknown, status = 200) => Promise.resolve(Response.json(body, { status }));
  if (/\/reveal$/.test(at.pathname)) {
    calls.reveals.push(at.pathname);
    return json({ phones: ["0900000012"] });
  }
  if (method !== "GET") {
    calls.writes.push(`${method} ${at.pathname}`);
    if (at.pathname === "/api/v1/listings") return doors.add();
    const one = /^\/api\/v1\/listings\/([^/]+)$/.exec(at.pathname);
    return one && doors.change
      ? doors.change(one[1]!, method, JSON.parse(String(init?.body ?? "null")))
      : json({}, 500);
  }
  if (/\/owners$/.test(at.pathname)) return json({ owners: [FIRST, SECOND], mine: true });
  if (at.pathname === "/api/v1/catalog/units")
    return json({
      code: at.searchParams.get("code") ?? undefined,
      text: at.searchParams.get("text") ?? undefined,
      projects: [],
      buildings: [],
      units: at.searchParams.has("code") ? doors.units : [],
      near: [],
      more: false,
      keepers: {},
    });
  if (at.pathname === "/api/v1/catalog/projects") {
    const name = at.searchParams.get("name") ?? "";
    return json({
      found: doors.projects.filter((p) => p.name.includes(name)),
      near: [],
      exact: doors.projects.filter((p) => p.name === name),
      canCreate: name !== "" && doors.projects.every((p) => p.name !== name),
      more: false,
    });
  }
  if (/\/photos$/.test(at.pathname)) return json({ photos: [] });
  return json({}, 404);
}

/** How wide the data region is, as the call button measures it at the press. */
let room = 1100;
export const narrow = () => {
  room = 600;
};

/** Before each case: the browser parts jsdom lacks, a wide window, a fetch that stands in for the server. */
export function pageBrowser() {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    matches: /min-width/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
  calls.writes = [];
  calls.reveals = [];
  doors.add = async () => Response.json({ id: AFTER, code: "ZZ-9" }, { status: 201 });
  doors.units = [];
  doors.projects = [];
  delete doors.change;
  Object.assign(live, { again: null, wanted: false, reads: 0 });
  room = 1100;
  vi.stubGlobal("fetch", vi.fn(answer));
}

/** The page open now, and whether it was asked to read its data again since. */
const live: { again: null | (() => Promise<void>); wanted: boolean; reads: number } = {
  again: null,
  wanted: false,
  reads: 0,
};
/**
 * What `router.refresh()` does on this page: a file gives it to its router, and the page is read for real when the case
 * next settles. A `refresh` that does nothing would let a case say «the words stay» of a page that was never read again.
 */
export const refreshPage = () => void (live.wanted = live.again !== null);
/** How many times the page was read again for a `refreshPage` since it opened. */
export const reads = () => live.reads;

export const settle = async () => {
  await act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
  if (!live.wanted || !live.again) return;
  live.wanted = false;
  live.reads++;
  await live.again();
};
export const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));
export const press = async (el: Element | null | undefined, what = "the element to press") => {
  expect(el, what).toBeTruthy();
  await act(async () => {
    fireEvent.click(el!);
  });
  await settle();
};
export const slot = (name: string, from: ParentNode = document) =>
  from.querySelector<HTMLElement>(`[data-slot="${name}"]`);
export const typeIn = async (el: HTMLElement | null, text: string) => {
  expect(el, "the field to type in").toBeTruthy();
  await act(async () => {
    el!.focus();
    fireEvent.input(el!, { target: { value: text }, inputType: "insertText" });
  });
  await settle();
};

/** The page as Next calls it. */
type PageOf = (props: {
  searchParams: Promise<Record<string, string | string[]>>;
}) => Promise<React.ReactElement>;

/**
 * What the server is asked for: the address the browser shows now, with what the grid wrote on it since. Next sends that
 * one on router.refresh() too, so a page read again is not always asked for what it was opened with.
 */
function asked(): Promise<Record<string, string | string[]>> {
  const at = new URLSearchParams(window.location.search);
  return Promise.resolve(
    Object.fromEntries(
      [...new Set(at.keys())].map((name) => {
        const all = at.getAll(name);
        return [name, all.length > 1 ? all : all[0]!];
      }),
    ),
  );
}

const column: { pick: (href: string) => boolean } = { pick: () => false };
/** Presses a place or a status in the second column, which the open screen may take in place (row 2d). */
export const pickEntry = async (href: string) => {
  await act(async () => void expect(column.pick(href), "taken in place").toBe(true));
  await settle();
};
function Column() {
  const { pick } = usePlaceChange();
  useEffect(() => void (column.pick = pick), [pick]);
  return null;
}
/** The page as the app draws it: under the person's roles and beside the second column. */
export const framed = (tree: React.ReactNode) => (
  <PlaceChangeProvider>
    <Column />
    <SessionRoles roles={ROLES}>{tree}</SessionRoles>
  </PlaceChangeProvider>
);

/** Opens the page at `query`; `Page` comes from the test file, after its mocks. */
export async function openPage(Page: PageOf, query = `record=${HERE}`) {
  window.history.replaceState(null, "", `/inventory${query ? `?${query}` : ""}`);
  const tree = await Page({ searchParams: asked() });
  const view = render(framed(tree));
  live.again = () => readAgain(view, Page);
  await settle();
  const region = slot("data-region")!;
  region.getBoundingClientRect = () => ({ width: room, left: 0, right: room }) as DOMRect;
  return view;
}

/** A phone, where the record offers its quick edit. */
export function phone() {
  const wide = window.matchMedia;
  window.matchMedia = (query) => ({ ...wide(query), matches: /max-width/.test(query) });
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 375 });
}

/** The page reads its data again, as after router.refresh(): the same screen, with what DATA holds now. */
export async function readAgain(view: ReturnType<typeof render>, Page: PageOf) {
  const tree = await Page({ searchParams: asked() });
  await act(async () => view.rerender(framed(tree)));
  await settle();
}

export const word = (code: ConceptCode) => label(code);
export const address = () => new URLSearchParams(window.location.search);
/** What the browser's Back does: the address is another one, and the page hears of it. */
export const backTo = async (to: string) => {
  await act(async () => {
    window.history.replaceState(null, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await settle();
};
export const recordShown = () => slot("record-panel")?.dataset.recordId ?? null;
export const draftShown = () => slot("record-panel")?.dataset.recordMode === "draft";
export const closeRecord = () => press(slot("record-panel-close"));
export const questions = () => screen.queryAllByRole("alertdialog");
export const stay = async () => {
  await press(slot("record-leave-stay"), "«Ở lại»");
  await frame();
};
export const drop = async () => {
  await press(slot("record-leave-drop"), "«Bỏ»");
  await frame();
};

/** The unit search waits a moment for the next key before it asks. */
export const searched = () => act(() => new Promise<void>((ok) => setTimeout(ok, 400)));

/** The add row under the grid: a code no unit has, then Enter, opens the draft with it. */
export async function addRowEnter(code: string) {
  const input = slot("them-can-dong-trong")!.querySelector("input")!;
  await typeIn(input, code);
  await searched();
  await act(async () => {
    fireEvent.keyDown(input, { key: "Enter" });
  });
  await settle();
}

/** Ticks a unit on the grid, so the strip with «Gửi cho khách» stands over it. */
export const tick = (id: string) =>
  press(document.querySelector(`tr[data-row-id="${id}"] [data-slot="row-tick"] [role="checkbox"]`));
export const strip = () => document.querySelector<HTMLElement>('[data-place="strip"]')!;
