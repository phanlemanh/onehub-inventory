// Row hom-nay-dung-khung-chung: the Today screen as its page draws it, over three units the viewer keeps, with the records the
// page reads for them (`unitsOf`) and a door that keeps the listings as the server does. The cases press what a person
// presses. A file that uses it mocks what only a server gives: vi.mock is hoisted per file.
import { act, render } from "@testing-library/react";
import { vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { OwnerDoorProvider, type OwnerWords } from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";
import { todayQueue, vnDay, type TodayQueue } from "@/modules/listings";
import {
  applyChange,
  type ListingSaveDoor,
  type SaveOutcome,
  type SaveRequest,
} from "@/modules/listings/save-door";
import type { AsksView, AskView } from "@/modules/messaging";
import { InboxDrafts } from "@/modules/messaging/ui";
import type { ListRecordUnits } from "@/modules/listings/ui";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { listedOn, unitsOf } from "../../src/app/(app)/list-units";
import * as P from "../support/inventory-page";

const KEEPER = "agent-a";

const OWNER_WORDS: OwnerWords = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  erased: label("ErasedOnRequest"),
  edit: label("Edit"),
  unit: label("Unit"),
};

/** Never confirmed, so every unit is due by the list's own rule until a call confirms its price. */
const due = ({ lastConfirmedAt: _c, priceSetAt: _p, ...listing }: Listing): Listing => ({
  ...listing,
  listAgentKey: KEEPER,
  version: 1,
});

export const DATA = { ...P.DATA, current: P.DATA.current.map(due), earlier: P.DATA.earlier };
/** The three units in the order Today shows them: none has a date, so by their id. */
export const [ONE, TWO, THREE] = DATA.current.map((l) => l.id).toSorted() as [
  string,
  string,
  string,
];
const listingOf = (id: string) => DATA.current.find((x) => x.id === id)!;
export const codeOf = (id: string) => listingOf(id).unitNumber!;
export const nameOf = (id: string) =>
  [listingOf(id).buildingName, listingOf(id).unitNumber].filter(Boolean).join(" · ");

export const queueOf = (...ids: string[]): TodayQueue =>
  todayQueue(
    DATA.current.filter((l) => ids.includes(l.id)),
    new Set([KEEPER]),
    vnDay(new Date()),
  );

/** The person of the page, in their brokerage. */
export const VIEWER = "u co-a";

/**
 * What the page reads of the units of `queue`, and of the one its address names. `data`: what the company has by then, null
 * where the page could not read it.
 */
export const unitsFor = (
  queue: TodayQueue,
  named?: string,
  live = true,
  data: typeof DATA | null = DATA,
): ListRecordUnits =>
  unitsOf(data, listedOn(queue), {
    overrides: {},
    fees: null,
    sent: [],
    activate: "own",
    live,
    now: new Date(),
    owner: VIEWER,
    viewer: KEEPER,
    named,
  });

/** What the company has once one of its units was taken off the inventory. */
export const without = (id: string): typeof DATA => ({
  ...DATA,
  current: DATA.current.filter((l) => l.id !== id),
  listingUnits: DATA.listingUnits.filter((x) => x.listingId !== id),
});

/** The calls and edits that reached the door, and the listings as it keeps them. */
export const sent: SaveRequest[] = [];
let kept = new Map<string, Listing>();
/** Someone else changed the listings: the server keeps these from now on. */
export const serverKeeps = (listings: readonly Listing[]) =>
  void (kept = new Map(listings.map((l) => [l.id, l])));
let answered: Promise<void> | null = null;
let refusal: Exclude<SaveOutcome, { kind: "saved" }> | null = null;
/** The door keeps nothing from now on, and says why; null: it keeps again. */
export const refuseSaves = (why: typeof refusal) => void (refusal = why);
/** Holds the answers of the door back; what it returns gives them. */
export function holdSaves(): () => Promise<void> {
  let give = () => {};
  answered = new Promise((ok) => (give = ok));
  return async () => {
    answered = null;
    await act(async () => give());
    await P.settle();
  };
}
const door: ListingSaveDoor = {
  save: async (request) => {
    sent.push(request);
    if (answered) await answered;
    if (refusal) return refusal;
    const now = kept.get(request.id)!;
    if (request.version !== now.version) return { kind: "conflict", current: now };
    const next = applyChange(now, request.change, new Date().toISOString());
    if (!next.ok) return { kind: "invalid", why: next.why };
    kept.set(request.id, next.listing);
    return { kind: "saved", listing: next.listing };
  },
};
/** The same server over HTTP, where the sheet at a record's foot saves. */
const overHttp = async (id: string, _method: string, body: unknown): Promise<Response> => {
  const { version, change } = body as Pick<SaveRequest, "version" | "change">;
  const out = await door.save({ id, version, change, at: "" });
  return out.kind === "saved"
    ? Response.json({ listing: out.listing })
    : Response.json(out, { status: out.kind === "conflict" ? 409 : 400 });
};

/** The person who owns each unit, and how the reading of their conversation is answered. */
export const OWNER = { contactId: "c-a", name: "[Tên] A" };
const VIEW: AskView = {
  owners: [OWNER],
  contactId: OWNER.contactId,
  channel: { state: "connected" },
  shared: false,
  zalo: null,
  talk: { conversationId: "v-a", block: null, entries: [] },
};
const talk = async () => Response.json(VIEW);
export const talks: { answer: () => Promise<Response> } = { answer: talk };
/** Holds the reading of a conversation back; what it returns gives it. */
export function holdTalk(): () => Promise<void> {
  let give = () => {};
  const wait = new Promise<void>((ok) => (give = ok));
  talks.answer = () => wait.then(talk);
  return () => act(async () => give());
}

/** What the server says of the questions once the page asks for them again; null for no word. */
export const asksNow: { view: AsksView | null } = { view: null };

/** The numbers a phone was asked to dial. */
export const dialled: string[] = [];

/** The window's width, which the page's queries answer by, and who hears of a change. */
let width = 1440;
const heard = new Set<() => void>();
const PX = /\((min|max)-width:\s*([\d.]+)(px|rem|em)\)/;
function answers(query: string): boolean {
  const [, bound, size, unit] = PX.exec(query) ?? [];
  if (bound === undefined) return false;
  const at = Number(size) * (unit === "px" ? 1 : 16);
  return bound === "min" ? width >= at : width <= at;
}
/** Turns the tablet, or makes the window narrow: the page hears of it as in a browser. */
export async function windowAt(px: number) {
  await act(async () => {
    width = px;
    vi.stubGlobal("innerWidth", px);
    for (const hear of [...heard]) hear();
    window.dispatchEvent(new Event("resize"));
  });
  await P.settle();
}

/** How wide the list is beside the record: jsdom lays nothing out, so a case says it. */
export function listWide(px: number) {
  const list = document.querySelector<HTMLElement>("[data-record-region]")!;
  list.getBoundingClientRect = () => ({ width: px, left: 0, right: px }) as DOMRect;
}

/** Before each case: the browser parts jsdom lacks, a wide window, a fetch and a door that stand in for the server. */
export function browser() {
  P.pageBrowser();
  width = 1440;
  heard.clear();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return answers(query);
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, hear: () => void) => heard.add(hear),
    removeEventListener: (_: string, hear: () => void) => heard.delete(hear),
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  sent.length = 0;
  refusal = null;
  dialled.length = 0;
  answered = null;
  serverKeeps(DATA.current);
  P.doors.change = overHttp;
  talks.answer = talk;
  asksNow.view = null;
  const pageServer = globalThis.fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const { pathname } = new URL(String(input), "http://x");
      if (pathname.startsWith(`${ASKS_DOOR}/`)) return talks.answer();
      if (pathname === ASKS_DOOR && asksNow.view)
        return Promise.resolve(Response.json(asksNow.view));
      return pageServer(input, init);
    }),
  );
}

const ASKS_DOOR = "/api/v1/messaging/asks";
export const ASKS: AsksView = { zalo: "connected", reach: [ONE, TWO, THREE], marks: {} };

export interface Shown {
  queue?: TodayQueue;
  /** Null: this reading of the page brought no units. */
  units?: ListRecordUnits | null;
  asks?: AsksView;
}
const tree = ({ queue = queueOf(ONE, TWO, THREE), units, asks = ASKS }: Shown) => (
  <InboxDrafts owner={VIEWER}>
    <SessionRoles roles={["ListAgent"]}>
      <OwnerDoorProvider live words={OWNER_WORDS}>
        <main>
          <TodayScreen
            state={{ kind: "ready", data: { queue } }}
            units={units === null ? undefined : (units ?? unitsFor(queue))}
            door={door}
            dial={(href) => void dialled.push(href)}
            asks={asks}
            company="[Tên sàn]"
          />
        </main>
      </OwnerDoorProvider>
    </SessionRoles>
  </InboxDrafts>
);

/** Opens Today at `query`; what it returns draws it again, as after a new reading of the page. */
export async function open(shown: Shown = {}, query = "") {
  window.history.replaceState(null, "", `/${query}`);
  const view = render(tree(shown));
  await P.settle();
  return async (again: Shown) => {
    await act(async () => view.rerender(tree(again)));
    await P.settle();
  };
}

export const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-listing="${id}"]`);
/** A button of a row, by the words it starts with. */
export const buttonOf = (id: string, words: string) =>
  [...(rowOf(id)?.querySelectorAll<HTMLElement>("button") ?? [])].find((b) =>
    b.getAttribute("aria-label")?.startsWith(`${words} · `),
  );
/** Presses a row's button as a person does: the button has the focus first. */
export async function pressOn(id: string, words: string) {
  const button = buttonOf(id, words);
  button?.focus();
  await P.press(button, `«${words}» of ${id}`);
}
export const listed = () =>
  [...document.querySelectorAll<HTMLElement>("[data-listing]")].map(
    (row) => row.dataset["listing"],
  );

/** How `target` is given the focus and scrolled to from now on: jsdom lays nothing out, so the asking itself is what shows. */
export function watchFocusOf(target: HTMLElement) {
  const focus = vi.spyOn(target, "focus");
  const scroll = vi.fn<Element["scrollIntoView"]>();
  target.scrollIntoView = scroll;
  return {
    focused: () => focus.mock.calls.map(([how]) => how),
    scrolled: () => scroll.mock.calls.map(([how]) => how),
  };
}
