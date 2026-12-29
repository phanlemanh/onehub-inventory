// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E5: the call state asks before leaving only when something was typed or a
// missing detail answered. Four ways out by eight cases; the picks alone leave at once.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import { SentLog } from "@/components/candidate/late-answer";
import { RecordPanel } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { CallChange, ListingSaveDoor, SaveRequest } from "@/modules/listings/save-door";
import { HISTORY_COPY } from "@/modules/listings/ui/history-copy";
import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import type { InventoryField } from "@/modules/listings/ui/inventory-rows";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import { CALL_COPY as C, callFailed } from "@/modules/listings/ui/record-parts/call-copy";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import {
  enterCallMode,
  leaveCallMode,
  useCallModeOf,
} from "@/modules/listings/ui/record-parts/call-mode-store";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { COMPARE_COPY } from "@/modules/listings/ui/record-parts/compare-copy";
import { RecordHistory, type CallView } from "@/modules/listings/ui/record-parts/history";
import type { LastCalls } from "@/modules/listings/ui/record-parts/last-calls";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { useListingCellEdit } from "@/modules/listings/ui/use-listing-cell-edit";

import { PressBook } from "../mot-lan-luu/press-book";

const page = vi.hoisted(() => ({ refresh: () => {} }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => page.refresh() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.setConfig({ testTimeout: 20_000 });

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const HERE = "l-001";
const NEXT = "l-002";
const LISTING: CallModeListing = {
  id: HERE,
  version: 4,
  listPrice: 3_000_000_000,
  feeInclusion: "Included",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
};

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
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
});

/** Every request that is not a read. */
let sent: string[] = [];
beforeEach(() => {
  sent = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if ((init?.method ?? "GET") !== "GET") sent.push(url);
      if (url.includes("fee-schedule")) return Response.json({ items: defaultFeeSchedule() });
      if (url.includes("/floor-prices")) return Response.json({ items: [] });
      if (url.includes("/comparables")) return new Response("{}", { status: 500 });
      return Response.json({ events: [], calls: [], startedOn: "02/11/2026", truncated: false });
    }),
  );
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

let saves: SaveRequest[] = [];
const door: ListingSaveDoor = {
  save: async (r) => {
    saves.push(r);
    return { kind: "saved", listing: { id: r.id } as Listing };
  },
};

function Body({ id }: { id: string }) {
  const calling = useCallModeOf(id);
  const { Component } = RECORD_CALL_MODE;
  if (!calling) return <p data-testid="reading">{id}</p>;
  return (
    <Component
      listing={{ ...LISTING, id }}
      unitName="[Toà] · A-01"
      w={w}
      many={false}
      door={door}
    />
  );
}

/** The record panel with two units, the first in its call state. */
function Screen() {
  const [open, setOpen] = useState<string | null>(HERE);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <RecordPanel
        ids={[HERE, NEXT]}
        openId={open}
        onNavigate={setOpen}
        render={(id) => ({ title: id, body: <Body id={id} /> })}
      />
    </SessionRoles>
  );
}

// ── The same unit with the write the grid lends its records, over HTTP, and the record's own history ──

const HELD = [{ ...LISTING, standardStatus: "Active" } as Listing];
const NO_ROWS: never[] = [];
const NO_HEADERS = {} as Record<InventoryField, string>;
const HISTORY = {
  view: { id: HERE, unitNumber: "A-01" },
  data: { listings: [{ id: HERE }] },
  listing: { id: HERE, standardStatus: "Active" },
  isNewest: true,
  open: true,
  keeper: null,
  words: Object.fromEntries(
    Object.keys(LABELS).map((code) => [code, w(code as ConceptCode)]),
  ) as RecordPartProps["words"],
} as unknown as RecordPartProps;

/** The record's body as inventory-grid.tsx wires it: the call mode, or the reading record with its history. */
function LentBody({ sheet: opens }: { sheet: boolean }) {
  const [sheet, setSheet] = useState(opens);
  const [tick, setTick] = useState(0);
  const [httpDoor] = useState(() => httpSaveDoor());
  const edit = useListingCellEdit({
    rows: NO_ROWS,
    listings: HELD,
    headers: NO_HEADERS,
    labels: undefined,
    door: httpDoor,
  });
  const api: DetailsEditApi = {
    write: edit.writeListing,
    saved: edit.savedListing,
    refusal: edit.refusalOf,
    changed: () => setTick((n) => n + 1),
    tick,
  };
  const calling = useCallModeOf(HERE);
  const { Component } = RECORD_CALL_MODE;
  return (
    <LostCallMemory>
      <DetailsEditProvider api={api}>
        {calling ? (
          <Component listing={HELD[0]!} unitName="[Toà] · A-01" w={w} many={false} />
        ) : (
          <RecordHistory {...HISTORY} />
        )}
        {sheet ? (
          <CallResultPanel
            listing={HELD[0]!}
            unitName="[Toà] · A-01"
            words={w}
            open
            onClose={() => setSheet(false)}
            onDone={() => {}}
          />
        ) : null}
      </DetailsEditProvider>
    </LostCallMemory>
  );
}

const lent = (sheet = false) =>
  act(
    async () =>
      void render(
        <SessionRoles roles={["ListAgent"]}>
          <RecordPanel
            ids={[HERE]}
            openId={HERE}
            onNavigate={() => {}}
            render={(id) => ({ title: id, body: <LentBody sheet={sheet} /> })}
          />
        </SessionRoles>,
      ),
  );

/** A server that keeps the call when `reply` is called, and answers it with `answer`. */
function keepingServer(answer: () => Response) {
  const kept: CallView[] = [];
  const server = { patches: 0, reads: 0, reply: () => {} };
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (init?.method === "PATCH") {
        server.patches += 1;
        return new Promise<Response>((done, fail) => {
          server.reply = () => {
            let given: Response | null = null;
            let gone: unknown;
            try {
              given = answer();
            } catch (lost) {
              gone = lost;
            }
            // A save the server refused for its version is not kept.
            if (given?.status === 409) return done(given);
            kept.push({
              outcome: (JSON.parse(String(init.body)) as { change: CallChange }).change.outcome,
              note: null,
              actorRoles: ["ListAgent"],
              isMe: true,
              calledAt: "2026-12-25T03:00:00.000Z",
              listingNumber: 1,
            });
            if (given) done(given);
            else fail(gone as Error);
          };
        });
      }
      if (url.includes("/events")) {
        server.reads += 1;
        return Promise.resolve(
          Response.json({ events: [], calls: [...kept], startedOn: null, truncated: false }),
        );
      }
      if (url.includes("fee-schedule"))
        return Promise.resolve(Response.json({ items: defaultFeeSchedule() }));
      return Promise.resolve(Response.json({ items: [] }));
    }),
  );
  return server;
}

/** The history on screen, the record's own or the call mode's tab, shows the call the server kept. */
async function historyShowsTheCall(word: ConceptCode, place = '[data-slot="listing-history"]') {
  try {
    await waitFor(() => expect(q(place).textContent).toContain(HISTORY_COPY.call(w(word))));
  } catch {
    throw new Error("the history on screen was not read again: the call kept is not there");
  }
}
const historyRead = () => waitFor(() => expect(q('[data-history="empty"]')).not.toBeNull());

const q = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const click = (el: Element) => act(async () => void fireEvent.click(el));
const type = (el: Element, value: string) =>
  act(async () => void fireEvent.change(el, { target: { value } }));
const choice = (c: string) => q(`[data-call-choice="${c}"]`);
const deal = (n: number) => document.querySelectorAll("[data-call-deal]")[n - 1]!;
const field = (name: string) => q<HTMLInputElement>(`[data-call-field="${name}"]`);
const tab = (name: string) => click(screen.getByRole("tab", { name: new RegExp(name) }));
const labelled = (code: ConceptCode) => screen.getByLabelText<HTMLInputElement>(w(code));

async function open() {
  saves = [];
  enterCallMode(HERE);
  await act(async () => void render(<Screen />));
  await waitFor(() => expect(field("net")).not.toBeNull());
}

const asking = () => document.querySelector('[data-slot="record-leave"]');
const WAYS: Record<string, { go: () => Promise<void>; left: () => boolean }> = {
  "«Thôi»": {
    go: () => click(q("[data-slot=call-cancel]")),
    left: () => q("[data-testid=reading]")?.textContent === HERE,
  },
  Esc: {
    go: () =>
      act(async () => void fireEvent.keyDown(q("[data-slot=call-result]"), { key: "Escape" })),
    left: () => q("[data-testid=reading]")?.textContent === HERE,
  },
  "×": {
    go: () => click(q('[data-slot="record-panel-close"]')),
    left: () => q('[data-slot="record-panel"]') === null,
  },
  "căn khác": {
    go: () => click(q(`button[aria-label="${GRID_COPY.record.next}"]`)),
    left: () => q("[data-testid=reading]")?.textContent === NEXT,
  },
};

interface Case {
  asks: boolean;
  put: () => Promise<void>;
  /** What «Ở lại» must keep. */
  kept?: () => string;
}
const CASES: Record<string, Case> = {
  "a pick alone": { asks: false, put: () => click(choice("keep")) },
  "a branch of the deal alone": {
    asks: false,
    put: async () => {
      await click(choice("deal"));
      await click(deal(1));
    },
  },
  note: {
    asks: true,
    put: () => type(field("note"), "[Ghi chú]"),
    kept: () => field("note").value,
  },
  price: {
    asks: true,
    put: async () => {
      await click(choice("lower"));
      await type(field("price"), "2,7 tỷ");
    },
    kept: () => field("price").value,
  },
  closePrice: {
    asks: true,
    put: async () => {
      await click(choice("deal"));
      await click(deal(2));
      await type(labelled("ClosePrice"), "2,9 tỷ");
    },
    kept: () => labelled("ClosePrice").value,
  },
  closeDate: {
    asks: true,
    put: async () => {
      await click(choice("deal"));
      await click(deal(2));
      await type(labelled("CloseDate"), "2026-01-05");
    },
    kept: () => labelled("CloseDate").value,
  },
  floor: {
    asks: true,
    put: async () => {
      await tab(COMPARE_COPY.tab);
      await waitFor(() => expect(q("#call-floor-new")).not.toBeNull());
      await type(q("#call-floor-new"), "2,5 tỷ");
    },
    kept: () => q<HTMLInputElement>("#call-floor-new").value,
  },
  answers: {
    asks: true,
    put: async () => {
      await tab(M.tabs.missing);
      await click(q("[data-call-detail=furnished] button"));
    },
    kept: () => q("[data-call-detail=furnished] button").getAttribute("aria-pressed") ?? "",
  },
};

describe("leaving the call state (AC-6)", () => {
  const cells = Object.keys(WAYS).flatMap((way) =>
    Object.keys(CASES).map((name) => ({ way, name })),
  );

  it("32 cells: 8 leave at once, 24 ask", () => {
    expect(cells).toHaveLength(32);
    expect(cells.filter((c) => !CASES[c.name]!.asks)).toHaveLength(8);
  });

  it.each(cells)("$way × $name", async ({ way, name }) => {
    const { asks, put, kept } = CASES[name]!;
    await open();
    await put();
    const before = kept?.();
    await WAYS[way]!.go();
    if (!asks) {
      if (asking()) throw new Error(`asked about ${name}`);
      await waitFor(() => expect(WAYS[way]!.left()).toBe(true));
    } else {
      if (!asking()) throw new Error(`${name} dropped without asking`);
      expect(asking()!.textContent).toContain(FRAME_COPY.discard.title);
      await click(q('[data-slot="record-leave-stay"]'));
      await waitFor(() => expect(asking()).toBeNull());
      expect(kept!(), "«Ở lại» keeps what was put in").toBe(before);
      await WAYS[way]!.go();
      await click(q('[data-slot="record-leave-drop"]'));
      await waitFor(() => expect(WAYS[way]!.left()).toBe(true));
    }
    expect(saves).toHaveLength(0);
    expect(sent).toEqual([]);
  });

  it("a note of blanks alone is nothing typed", async () => {
    await open();
    await type(field("note"), "  ");
    await WAYS["«Thôi»"]!.go();
    if (asking()) throw new Error("asked about a blank note");
    expect(WAYS["«Thôi»"]!.left()).toBe(true);
  });

  it("control: «Lưu» writes once", async () => {
    await open();
    await click(choice("keep"));
    await click(q("[data-slot=call-save]"));
    await waitFor(() => expect(saves).toHaveLength(1));
  });
});

describe("leaving while the call is being saved (AC-6, the late answer)", () => {
  type Answer = Awaited<ReturnType<ListingSaveDoor["save"]>>;
  const told = vi.mocked(notifyResult);
  /** «Lưu» on the first unit with a pick alone; the answer waits until the case gives it. */
  async function saving() {
    let give: (a: Answer) => void = () => {};
    vi.spyOn(door, "save").mockImplementationOnce(() => new Promise((done) => (give = done)));
    told.mockClear();
    await open();
    await click(choice("keep"));
    await click(q("[data-slot=call-save]"));
    return (a: Answer) => act(async () => give(a));
  }
  const SAVED: Answer = { kind: "saved", listing: { id: HERE } as Listing };

  const UNIT = "[Toà] · A-01";
  const LOOK = "Xem «Lịch sử» của căn trước khi ghi lại.";
  /** Every way a save fails, and the one sentence told once the call was left: the unit, why, what to do. */
  const FAILED: Record<string, { out: Answer; says: string }> = {
    offline: {
      out: { kind: "offline" },
      says: `Chưa rõ cuộc gọi của ${UNIT} đã lưu chưa vì mất kết nối mạng. ${LOOK}`,
    },
    fault: {
      out: { kind: "fault" },
      says: `Chưa rõ cuộc gọi của ${UNIT} đã lưu chưa vì máy chủ báo lỗi. ${LOOK}`,
    },
    conflict: {
      out: { kind: "conflict" },
      says: `Chưa lưu được cuộc gọi của ${UNIT}: lần chào này vừa đổi từ chỗ khác. Tải lại trang rồi ghi lại.`,
    },
    refused: {
      out: { kind: "refused" },
      says: `Chưa lưu được cuộc gọi của ${UNIT}: vai hiện tại không được sửa lần chào này.`,
    },
    expired: {
      out: { kind: "expired" },
      says: `Chưa lưu được cuộc gọi của ${UNIT}: phiên đã hết. Đăng nhập lại rồi ghi lại.`,
    },
    invalid: {
      out: { kind: "invalid", why: { rule: "call" } },
      says: `Chưa lưu được cuộc gọi của ${UNIT}: lần chào này không còn chuyển được sang trạng thái ấy.`,
    },
    "not ready": {
      out: { kind: "invalid", why: { rule: "not-ready", missing: ["listPrice"] } },
      says: `Chưa lưu được cuộc gọi của ${UNIT}. ${C.notReady(["listPrice"])}`,
    },
  };

  for (const [name, way] of Object.entries(WAYS))
    it(`${name}: a save that failed is told, with the unit it was for`, async () => {
      const answer = await saving();
      await way.go();
      expect(asking()).toBeNull();
      expect(way.left()).toBe(true);
      await answer(FAILED.fault!.out);
      if (told.mock.calls.length === 0) throw new Error("the failed call was lost in silence");
      expect(told.mock.calls).toEqual([[{ message: FAILED.fault!.says }]]);
    });

  it.each(Object.entries(FAILED))(
    "%s: left from the call mode, says the unit, why and what to do",
    async (_, { out, says }) => {
      const answer = await saving();
      await WAYS["«Thôi»"]!.go();
      await answer(out);
      expect(told.mock.calls).toEqual([[{ message: says }]]);
    },
  );

  it.each(Object.entries(FAILED))(
    "%s: left from the result sheet, says the same sentence",
    async (_, { out, says }) => {
      let give: (a: Answer) => void = () => {};
      told.mockClear();
      const sheet = render(
        <CallResultPanel
          listing={{ id: HERE, version: 4, listPrice: 3_000_000_000 }}
          unitName={UNIT}
          words={w}
          door={{ save: () => new Promise((done) => (give = done)) }}
          open
          onClose={() => {}}
          onDone={() => {}}
        />,
      );
      await click(choice("keep"));
      await click(screen.getByRole("button", { name: C.save }));
      sheet.unmount();
      await act(async () => give(out));
      expect(told.mock.calls).toEqual([[{ message: says }]]);
    },
  );

  /** Answers after which the server may have kept the call: a gateway that gave up, an answer cut short, none at all. */
  const UNSURE: Record<string, { answer: () => Response; why: "fault" | "offline" }> = {
    "502 from the gateway": { answer: () => new Response("<html>", { status: 502 }), why: "fault" },
    "504 from the gateway": { answer: () => new Response("", { status: 504 }), why: "fault" },
    "an answer cut short": {
      answer: () => new Response('{"listing":{"id":"l-0', { status: 200 }),
      why: "fault",
    },
    "the connection lost": {
      answer: () => {
        throw new TypeError("Failed to fetch");
      },
      why: "offline",
    },
  };

  it.each(Object.entries(UNSURE))(
    "%s, through the real write door: never says the call was not saved",
    async (_, { answer: server, why }) => {
      let reply: () => void = () => {};
      const real = httpSaveDoor({
        online: () => true,
        fetch: () =>
          new Promise<Response>((done, fail) => {
            reply = () => {
              try {
                done(server());
              } catch (lost) {
                fail(lost as Error);
              }
            };
          }),
      });
      vi.spyOn(door, "save").mockImplementationOnce((r) => real.save(r));
      told.mockClear();
      await open();
      await click(choice("keep"));
      await click(q("[data-slot=call-save]"));
      await WAYS["«Thôi»"]!.go();
      await act(async () => reply());
      await waitFor(() => expect(told).toHaveBeenCalledTimes(1));
      const { message } = told.mock.calls[0]![0] as { message: string };
      expect(message).toBe(FAILED[why]!.says);
      expect(message).not.toContain("Chưa lưu");
    },
  );

  it.each(Object.entries(UNSURE))(
    "%s, through the grid's own write: the history already on screen is read again",
    async (_, { answer: lost, why }) => {
      const server = keepingServer(lost);
      told.mockClear();
      enterCallMode(HERE);
      await lent();
      await click(choice("keep"));
      await click(q("[data-slot=call-save]"));
      expect(server.patches).toBe(1);
      await click(q("[data-slot=call-cancel]"));
      await historyRead();
      await act(async () => server.reply());
      await historyShowsTheCall("OwnerCallPriceKept");
      expect(told.mock.calls).toEqual([[{ message: FAILED[why]!.says }]]);
    },
  );

  const look = (why: "fault" | "offline") => FAILED[why]!.says.replace(` của ${UNIT}`, "");
  /** Row mot-lan-luu-mot-dong: the same words saved again keep one call, so the lost answer says to press save again. */
  const again = (why: "fault" | "offline", sheet: boolean) =>
    C.pressAgain(why, sheet ? C.save : M.save);

  it.each(Object.entries(UNSURE))(
    "%s, a call only noted, the call mode still open: says press save again, and its history tab shows the call beside the note",
    async (_, { answer: lost, why }) => {
      const server = keepingServer(lost);
      enterCallMode(HERE);
      await lent();
      await click(choice("no-answer"));
      await type(field("note"), "[Ghi chú]");
      await click(q("[data-slot=call-save]"));
      await act(async () => server.reply());
      await waitFor(() => expect(q("[data-slot=call-failed]")).not.toBeNull());
      expect(q("[data-slot=call-failed]").textContent).toBe(again(why, false));
      await tab(w("ListingHistory"));
      await historyShowsTheCall("OwnerCallNoAnswer", '[role="tabpanel"]:not([hidden])');
      expect(field("note").value, "looking at the history dropped the note").toBe("[Ghi chú]");
      expect(choice("no-answer").getAttribute("aria-pressed")).toBe("true");
      expect(asking()).toBeNull();
    },
  );

  it.each(Object.entries(UNSURE))(
    "%s, a call only noted, in the result sheet: says press save again, and leaving shows the call at once",
    async (_, { answer: lost, why }) => {
      const server = keepingServer(lost);
      await lent(true);
      await historyRead();
      await click(choice("no-answer"));
      await click(screen.getByRole("button", { name: C.save }));
      expect(server.patches).toBe(1);
      await act(async () => server.reply());
      expect(await screen.findByText(again(why, true))).toBeTruthy();
      await click(screen.getByRole("button", { name: C.cancel }));
      await waitFor(() => expect(screen.queryByRole("button", { name: C.save })).toBeNull());
      await historyShowsTheCall("OwnerCallNoAnswer");
    },
  );

  it.each(
    Object.entries(UNSURE).flatMap(([name, u]) =>
      [false, true].map((sheet) => ({ name, sheet, ...u })),
    ),
  )(
    "$name, a result that changes the listing (sheet: $sheet): saving again is right, and the history is read again",
    async ({ answer: lost, why, sheet }) => {
      const server = keepingServer(lost);
      if (!sheet) enterCallMode(HERE);
      await lent(sheet);
      await click(choice("keep"));
      await click(
        sheet ? screen.getByRole("button", { name: C.save }) : q("[data-slot=call-save]"),
      );
      const before = server.reads;
      await act(async () => server.reply());
      expect(await screen.findByText(again(why, sheet))).toBeTruthy();
      await waitFor(() => expect(server.reads).toBe(before + 1));
      // The second press carries the version of the first: the server refuses it when it kept the first.
      await click(
        sheet ? screen.getByRole("button", { name: C.save }) : q("[data-slot=call-save]"),
      );
      expect(server.patches).toBe(2);
      const second = vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === "PATCH")[1]!;
      expect((JSON.parse(String(second[1]!.body)) as { version: number }).version).toBe(
        LISTING.version,
      );
    },
  );

  it("saved from the result sheet: the record's history under it shows the call", async () => {
    const server = keepingServer(() => Response.json({ listing: HELD[0] }));
    await lent(true);
    await historyRead();
    await click(choice("keep"));
    await click(screen.getByRole("button", { name: C.save }));
    await act(async () => server.reply());
    await historyShowsTheCall("OwnerCallPriceKept");
  });

  it.each([
    ["call mode", false],
    ["result sheet", true],
  ])(
    "%s, no network at the press: nothing is sent, and saving again is right",
    async (_, sheet) => {
      const server = keepingServer(() => new Response("", { status: 504 }));
      if (!sheet) enterCallMode(HERE);
      await lent(sheet);
      // A result only noted: once sent it says look first, so nothing but the missing network keeps «save again» here.
      await click(choice("no-answer"));
      const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      try {
        await click(
          sheet ? screen.getByRole("button", { name: C.save }) : q("[data-slot=call-save]"),
        );
        expect(await screen.findByText(callFailed("offline", w, false))).toBeTruthy();
        expect(screen.queryByText(look("offline"))).toBeNull();
        expect(server.patches).toBe(0);
      } finally {
        network.mockRestore();
      }
    },
  );

  describe("a save refused right after a lost answer", () => {
    const MOVED = { ...HELD[0]!, version: LISTING.version + 1 };
    const refusal = () => Response.json({ error: "conflict", current: MOVED }, { status: 409 });
    const saveButton = (sheet: boolean) =>
      sheet ? screen.getByRole("button", { name: C.save }) : q("[data-slot=call-save]");

    it.each(
      Object.entries(UNSURE).flatMap(([name, u]) =>
        [false, true].map((sheet) => ({ name, sheet, ...u })),
      ),
    )(
      "$name, then refused (sheet: $sheet): says the unit changed elsewhere, reads the history again, and locks nothing",
      async ({ answer: lost, why, sheet }) => {
        const answers = [lost, refusal, refusal];
        const server = keepingServer(() => answers.shift()!());
        if (!sheet) enterCallMode(HERE);
        await lent(sheet);
        const press = async () => {
          await click(saveButton(sheet));
          await act(async () => server.reply());
        };
        await click(choice("keep"));
        await press();
        expect(await screen.findByText(again(why, sheet))).toBeTruthy();
        const before = server.reads;
        await press();
        // The server looked for this very press and never kept it: nothing is unsure any more.
        expect(await screen.findByText(C.failed("conflict", w))).toBeTruthy();
        await waitFor(() => expect(server.reads).toBe(before + 1));
        await press();
        expect(server.patches).toBe(3);
        expect(await screen.findByText(C.failed("conflict", w))).toBeTruthy();
      },
    );

    it.each(
      (["keep", "no-answer"] as const).flatMap((pick) =>
        [false, true].map((sheet) => ({ pick, sheet })),
      ),
    )(
      "$pick lost, then pressed again with no network (sheet: $sheet): still not sure, never «not saved»",
      async ({ pick, sheet }) => {
        const server = keepingServer(UNSURE["the connection lost"]!.answer);
        if (!sheet) enterCallMode(HERE);
        await lent(sheet);
        await click(choice(pick));
        await click(saveButton(sheet));
        await act(async () => server.reply());
        const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        try {
          await click(saveButton(sheet));
          expect(server.patches).toBe(1);
          expect(
            await screen.findByText(again("offline", sheet)),
            "the first save was forgotten once the network went",
          ).toBeTruthy();
          expect(screen.queryByText(C.failed("offline", w))).toBeNull();
        } finally {
          network.mockRestore();
        }
      },
    );

    it.each([false, true])(
      "control: a colleague changed the unit and no answer was lost (sheet: %s): says so, as before",
      async (sheet) => {
        const server = keepingServer(refusal);
        if (!sheet) enterCallMode(HERE);
        await lent(sheet);
        await click(choice("keep"));
        await click(saveButton(sheet));
        const before = server.reads;
        await act(async () => server.reply());
        expect(await screen.findByText(C.failed("conflict", w))).toBeTruthy();
        expect(screen.queryByText(look("offline"))).toBeNull();
        // The call mode tells the record of every save that failed (row NQ-B), so its history shows the colleague's call.
        if (!sheet)
          await waitFor(() =>
            expect(server.reads, "the record was not told of a refused call").toBe(before + 1),
          );
      },
    );

    /** In the record: opens the unit's call, saves «keeps the price», reads the answer. */
    async function callInRecord(server: ReturnType<typeof keepingServer>) {
      await act(async () => enterCallMode(HERE));
      await click(choice("keep"));
      await click(saveButton(false));
      await act(async () => server.reply());
    }

    it("the record's call closed and opened again on the same unit: a refusal says the unit changed elsewhere", async () => {
      const answers = [UNSURE["the connection lost"]!.answer, refusal];
      const server = keepingServer(() => answers.shift()!());
      await lent();
      await callInRecord(server);
      expect(await screen.findByText(again("offline", false))).toBeTruthy();
      await click(q("[data-slot=call-cancel]"));
      expect(q("[data-slot=call-save]"), "the call is still open").toBeNull();
      await callInRecord(server);
      expect(server.patches).toBe(2);
      expect(
        await screen.findByText(/^Chưa/),
        "the server never kept the first, and the page still says it may have",
      ).toHaveProperty("textContent", C.failed("conflict", w));
    });

    it("the record's call saved after a lost answer: a later refusal says the unit changed elsewhere", async () => {
      const saved = () => Response.json({ listing: HELD[0] });
      const answers = [UNSURE["the connection lost"]!.answer, saved, refusal];
      const server = keepingServer(() => answers.shift()!());
      await lent();
      await callInRecord(server);
      await click(saveButton(false));
      await act(async () => server.reply());
      await waitFor(() => expect(q("[data-slot=call-save]"), "the call is still open").toBeNull());
      await callInRecord(server);
      expect(server.patches).toBe(3);
      expect(
        await screen.findByText(/^Chưa/),
        "a saved call left its mark on the unit",
      ).toHaveProperty("textContent", C.failed("conflict", w));
    });

    /**
     * The record's call opened again while its first save is on its way (row NQ-B): the second waits for the first. It is
     * pressed with no network, which is there again when its turn comes, and its answer is lost.
     */
    it.each([
      ["no-answer", again("offline", false)],
      ["keep", again("offline", false)],
    ] as const)(
      "the record's call pressed with no network, there again when it leaves (%s): it was sent, so it may be saved",
      async (pick, says) => {
        const saved = () => Response.json({ listing: MOVED });
        const answers = [saved, UNSURE["the connection lost"]!.answer, refusal];
        const server = keepingServer(() => answers.shift()!());
        await lent();
        await act(async () => enterCallMode(HERE));
        await click(choice("keep"));
        await click(saveButton(false));
        await click(q("[data-slot=call-cancel]"));
        await act(async () => enterCallMode(HERE));
        await click(choice(pick));
        const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        try {
          await click(saveButton(false));
        } finally {
          network.mockRestore();
        }
        expect(server.patches, "the second did not wait for the first").toBe(1);
        await act(async () => server.reply());
        await waitFor(() => expect(server.patches).toBe(2));
        await act(async () => server.reply());
        expect(
          await screen.findByText(/^Chưa/),
          "the network was asked at the press, not as the call left",
        ).toHaveProperty("textContent", says);
        await click(saveButton(false));
        await act(async () => server.reply());
        expect(server.patches).toBe(3);
        await waitFor(() =>
          expect(
            q("[data-slot=call-failed]")?.textContent,
            "the server never kept it, and the page still says it may have",
          ).toContain(C.failed("conflict", w)),
        );
      },
    );

    it("the record's call pressed with a network, gone when its turn comes: nothing is sent, so saving again is right", async () => {
      const server = keepingServer(() => Response.json({ listing: MOVED }));
      await lent();
      await act(async () => enterCallMode(HERE));
      await click(choice("keep"));
      await click(saveButton(false));
      await click(q("[data-slot=call-cancel]"));
      await act(async () => enterCallMode(HERE));
      await click(choice("no-answer"));
      await click(saveButton(false));
      const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      try {
        await act(async () => server.reply());
        await waitFor(() =>
          expect(
            q("[data-slot=call-failed]")?.textContent,
            "a call that never left is told as one that may be saved",
          ).toBe(C.failed("offline", w)),
        );
        expect(server.patches).toBe(1);
      } finally {
        network.mockRestore();
      }
    });

    it("left before the refusal came: the sentence told names the unit", async () => {
      const answers = [UNSURE["the connection lost"]!.answer, refusal];
      const server = keepingServer(() => answers.shift()!());
      told.mockClear();
      enterCallMode(HERE);
      await lent();
      await click(choice("keep"));
      await click(saveButton(false));
      await act(async () => server.reply());
      await click(saveButton(false));
      await click(q("[data-slot=call-cancel]"));
      await act(async () => server.reply());
      await waitFor(() => expect(told.mock.calls).toEqual([[{ message: FAILED.conflict!.says }]]));
    });

    /** The saves that left the sheets of a case: a press told to look first sends nothing. */
    let sent = 0;
    /** One sheet after another on the same screen, as Today opens them: what each save is told. */
    async function sheets(
      ...steps: { id: string; out: Answer; network?: boolean; pick?: "keep" | "no-answer" }[]
    ) {
      sent = 0;
      const said: (string | undefined)[] = [];
      const at = (step: number | null) => (
        <LostCallMemory>
          {step === null ? null : (
            <CallResultPanel
              listing={{ id: steps[step]!.id, version: 4, listPrice: 3_000_000_000 }}
              unitName={UNIT}
              words={w}
              door={{ save: async () => (sent++, steps[step]!.out) }}
              open
              onClose={() => {}}
              onDone={() => {}}
            />
          )}
        </LostCallMemory>
      );
      const view = render(at(null));
      for (const [i, step] of steps.entries()) {
        await act(async () => view.rerender(at(i)));
        await click(choice(step.pick ?? "keep"));
        const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(step.network ?? true);
        await click(saveButton(true));
        network.mockRestore();
        said.push(document.querySelector("[data-slot=call-problem]")?.textContent ?? undefined);
        await act(async () => view.rerender(at(null)));
      }
      return said.at(-1);
    }
    const LOST: Answer = { kind: "offline" };
    const REFUSED: Answer = { kind: "conflict" };
    /** Another result than the lost one: the same words go under the press they had (row mot-lan-luu-mot-dong). */
    const SENT_ANYWAY = "told to look first, and the call was sent all the same";
    const OTHER = { id: HERE, out: REFUSED, pick: "no-answer" } as const;

    it("closed and opened again on the same unit, with another result: still says look first", async () => {
      expect(await sheets({ id: HERE, out: LOST }, OTHER)).toBe(look("offline"));
      expect(sent, SENT_ANYWAY).toBe(1);
    });
    it("closed and opened again on the same unit, the same words refused: says the unit changed elsewhere", async () => {
      expect(await sheets({ id: HERE, out: LOST }, { id: HERE, out: REFUSED })).toBe(
        C.failed("conflict", w),
      );
    });
    it("lost twice: the second time says that saving again keeps one", async () => {
      expect(await sheets({ id: HERE, out: LOST }, { id: HERE, out: LOST })).toBe(
        again("offline", true),
      );
    });
    it.each<[string, Answer]>([
      ["the session ended", { kind: "expired" }],
      ["the role may not save", { kind: "refused" }],
    ])("%s in between: nothing is known of the lost save, so look first", async (_, between) => {
      expect(
        await sheets({ id: HERE, out: LOST }, { id: HERE, out: between }, OTHER),
        "an answer about something else took the mark",
      ).toBe(look("offline"));
      expect(sent, SENT_ANYWAY).toBe(2);
    });
    it.each<[string, Answer]>([
      ["refused", REFUSED],
      ["saved", SAVED],
      ["lost too", LOST],
    ])(
      "another unit's call in between, %s: the first unit still says look first",
      async (_, between) => {
        expect(
          await sheets({ id: HERE, out: LOST }, { id: NEXT, out: between }, OTHER),
          "one unit's lost answer was forgotten for another's",
        ).toBe(look("offline"));
        expect(sent, SENT_ANYWAY).toBe(2);
      },
    );

    it("a save of another unit that answers late leaves this unit's lost answer alone", async () => {
      let give: (a: Answer) => void = () => {};
      const late = new Promise<Answer>((done) => (give = done));
      const doors: Record<string, () => Promise<Answer>> = {
        [HERE]: () => (sent++, late),
        [NEXT]: async () => (sent++, lostOnce ? REFUSED : ((lostOnce = true), LOST)),
      };
      let lostOnce = false;
      sent = 0;
      const at = (id: string | null) => (
        <LostCallMemory>
          {id === null ? null : (
            <CallResultPanel
              key={id}
              listing={{ id, version: 4, listPrice: 3_000_000_000 }}
              unitName={UNIT}
              words={w}
              door={{ save: doors[id]! }}
              open
              onClose={() => {}}
              onDone={() => {}}
            />
          )}
        </LostCallMemory>
      );
      const view = render(at(HERE));
      await click(choice("keep"));
      await click(saveButton(true));
      await act(async () => view.rerender(at(NEXT)));
      await click(choice("keep"));
      await click(saveButton(true));
      await act(async () => give(SAVED));
      await click(choice("no-answer"));
      await click(saveButton(true));
      expect(
        document.querySelector("[data-slot=call-problem]")?.textContent,
        "another unit's answer took this unit's mark",
      ).toBe(look("offline"));
      expect(sent, SENT_ANYWAY).toBe(2);
    });

    /**
     * The call opened again while its first save is on its way (row NQ-B): the second waits for the first. The first is
     * answered `first`; `back`: the network was gone at the second press and is there again when the second leaves.
     */
    async function behind(first: Answer, second: Answer, back = false) {
      let give: (a: Answer) => void = () => {};
      const out = [new Promise<Answer>((done) => (give = done)), second, REFUSED];
      const calls: LastCalls = new SentLog();
      const asked = vi.fn<ListingSaveDoor["save"]>(async () => out.shift()!);
      const at = (opening: number | null) => (
        <LostCallMemory>
          {opening === null ? null : (
            <CallResultPanel
              key={opening}
              listing={{ id: HERE, version: 4, listPrice: 3_000_000_000 }}
              unitName={UNIT}
              words={w}
              door={{ save: asked }}
              calls={calls}
              open
              onClose={() => {}}
              onDone={() => {}}
            />
          )}
        </LostCallMemory>
      );
      const view = render(at(1));
      await click(choice("keep"));
      await click(saveButton(true));
      await act(async () => view.rerender(at(2)));
      await click(choice("keep"));
      const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(!back);
      try {
        await click(saveButton(true));
        expect(asked, "the second did not wait for the first").toHaveBeenCalledTimes(1);
        network.mockReturnValue(true);
        await act(async () => give(first));
      } finally {
        network.mockRestore();
      }
      expect(asked).toHaveBeenCalledTimes(2);
      return {
        said: () => document.querySelector("[data-slot=call-problem]")?.textContent,
        again: () => click(saveButton(true)),
      };
    }

    it("sent behind a first save that is then lost: the second, refused, says the unit changed elsewhere", async () => {
      const sheet = await behind(LOST, REFUSED);
      expect(sheet.said()).toBe(C.failed("conflict", w));
    });

    it("sent behind a first save that is then lost, and lost too: saving again keeps one", async () => {
      const sheet = await behind(LOST, LOST);
      expect(sheet.said(), "the second did not hear that the first was lost").toBe(
        again("offline", true),
      );
    });

    it("control: sent behind a first save that is refused: says the unit changed elsewhere", async () => {
      const sheet = await behind(REFUSED, REFUSED);
      expect(sheet.said()).toBe(C.failed("conflict", w));
    });

    it("no network at the press, there again when it leaves: lost, saving again keeps one; then refused, says the unit changed elsewhere", async () => {
      const sheet = await behind({ kind: "expired" }, LOST, true);
      expect(sheet.said(), "the network was asked at the press, not as the save left").toBe(
        again("offline", true),
      );
      await sheet.again();
      expect(sheet.said()).toBe(C.failed("conflict", w));
    });

    it.each<[string, Parameters<typeof sheets>]>([
      [
        "another unit",
        [
          { id: HERE, out: LOST },
          { id: NEXT, out: REFUSED },
        ],
      ],
      [
        "a save that went through in between",
        [
          { id: HERE, out: LOST },
          { id: HERE, out: SAVED },
          { id: HERE, out: REFUSED },
        ],
      ],
      [
        "no network at the press: nothing was sent",
        [
          { id: HERE, out: LOST, network: false },
          { id: HERE, out: REFUSED },
        ],
      ],
    ])("%s: says the unit changed elsewhere, as before", async (_, steps) => {
      expect(await sheets(...steps)).toBe(C.failed("conflict", w));
    });
  });

  /**
   * Two units and a server that judges by version, as /api/v1 does. A call that went through reads the page again, so a
   * unit whose answer was lost comes back at the version its lost call left: the server no longer refuses it.
   */
  describe("a unit whose answer was lost, read again at a newer version", () => {
    const PLACES = [
      ["the call mode", false],
      ["the result sheet", true],
    ] as const;
    let sheet = false;
    let show: (id: string) => Promise<void>;
    let server: {
      sent: string[];
      kept: Record<string, number>;
      lose: boolean;
      book: PressBook | null;
    };
    let versions: Record<string, number>;

    async function units(inSheet: boolean) {
      sheet = inSheet;
      versions = { [HERE]: 4, [NEXT]: 4 };
      server = { sent: [], kept: { [HERE]: 0, [NEXT]: 0 }, lose: false, book: null };
      vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input);
          if (init?.method !== "PATCH")
            return Response.json(
              url.includes("fee-schedule")
                ? { items: defaultFeeSchedule() }
                : { events: [], calls: [], startedOn: null, truncated: false, items: [] },
            );
          const id = url.split("/").at(-1)!;
          const sent = JSON.parse(String(init.body)) as { version: number; change: CallChange };
          server.sent.push(id);
          const listing = () => ({ ...LISTING, id, version: versions[id]! });
          const kept = server.book?.again(url, init, listing());
          if (kept) return kept;
          if (sent.version !== versions[id])
            return Response.json({ error: "conflict", current: listing() }, { status: 409 });
          server.kept[id]! += 1;
          server.book?.keep(url, init);
          if (sent.change.outcome !== "NoAnswer") versions[id]! += 1;
          if (server.lose) {
            server.lose = false;
            throw new TypeError("Failed to fetch");
          }
          return Response.json({ listing: listing() });
        }),
      );
      const read = () =>
        [HERE, NEXT].map(
          (l) => ({ ...LISTING, id: l, version: versions[l], standardStatus: "Active" }) as Listing,
        );
      function Units() {
        const [id, setId] = useState<string | null>(null);
        const [tick, setTick] = useState(0);
        const [listings, setListings] = useState(read);
        const [httpDoor] = useState(() => httpSaveDoor());
        useEffect(() => {
          page.refresh = () => setListings(read());
          show = (next) => act(async () => setId(next));
        }, []);
        const edit = useListingCellEdit({
          rows: NO_ROWS,
          listings,
          headers: NO_HEADERS,
          labels: undefined,
          door: httpDoor,
          onServerWork: () => page.refresh(),
        });
        const api: DetailsEditApi = {
          write: edit.writeListing,
          saved: edit.savedListing,
          refusal: edit.refusalOf,
          changed: () => setTick((n) => n + 1),
          tick,
        };
        const calling = useCallModeOf(id ?? "");
        const listing = listings.find((l) => l.id === id);
        const { Component } = RECORD_CALL_MODE;
        return (
          <LostCallMemory>
            <DetailsEditProvider api={api}>
              {listing && calling ? (
                <Component key={id} listing={listing} unitName={UNIT} w={w} many={false} />
              ) : null}
              {listing && sheet ? (
                <CallResultPanel
                  key={id}
                  listing={listing}
                  unitName={UNIT}
                  words={w}
                  open
                  onClose={() => setId(null)}
                  onDone={() => page.refresh()}
                />
              ) : null}
            </DetailsEditProvider>
          </LostCallMemory>
        );
      }
      await act(
        async () =>
          void render(
            <SessionRoles roles={["ListAgent"]}>
              <RecordPanel
                ids={[HERE]}
                openId={HERE}
                onNavigate={() => {}}
                render={(id) => ({ title: id, body: <Units /> })}
              />
            </SessionRoles>,
          ),
      );
    }
    async function call(id: string, pick: string) {
      await show(id);
      if (!sheet) await act(async () => enterCallMode(id));
      await click(choice(pick));
    }
    const save = async () => {
      await click(
        sheet ? screen.getByRole("button", { name: C.save }) : q("[data-slot=call-save]"),
      );
      await act(async () => {});
    };
    const leave = () =>
      click(sheet ? screen.getByRole("button", { name: C.cancel }) : q("[data-slot=call-cancel]"));
    const says = () =>
      q(sheet ? "[data-slot=call-problem]" : "[data-slot=call-failed]")?.textContent ?? null;
    const here = () => server.sent.filter((id) => id === HERE).length;
    /** «Giữ giá» of the first unit kept by the server and never answered, its call left, the second unit's saved. */
    async function lostThenAnother(pick = "keep") {
      await call(HERE, pick);
      server.lose = true;
      await save();
      await leave();
      await call(NEXT, "keep");
      await save();
      expect(server.kept[NEXT], "the other unit's call was not saved").toBe(1);
    }

    it.each(PLACES)(
      "%s: the first press sends nothing and says look first, the next one sends",
      async (_, inSheet) => {
        await units(inSheet);
        await lostThenAnother();
        await call(HERE, "lower");
        const price = sheet
          ? screen.getByRole("textbox")
          : q<HTMLInputElement>('[data-call-field="price"]');
        await type(price, "2,9 tỷ");
        await save();
        expect(here(), "sent again without a word: the call is kept twice").toBe(1);
        expect(says()).toContain(look("offline"));
        expect((price as HTMLInputElement).value, "the price typed is gone").toBe("2,9 tỷ");
        expect(choice("lower").querySelector("svg"), "the pick is gone").not.toBeNull();
        await save();
        expect(here(), "whoever has looked may still save").toBe(2);
        expect(server.kept[HERE]).toBe(2);
      },
    );

    it("the call mode, the unit never left: the same call pressed again is kept once", async () => {
      await units(false);
      server.book = new PressBook();
      await call(HERE, "keep");
      server.lose = true;
      await save();
      expect(server.kept[HERE]).toBe(1);
      await save();
      expect(here(), "the second press never left").toBe(2);
      expect(server.kept[HERE], "one call pressed twice is kept twice").toBe(1);
      await waitFor(() => expect(q("[data-slot=call-save]"), "saved, and still open").toBeNull());
    });

    it.each(PLACES)(
      "%s: a price missing is said first and a price far off is asked last, the look between them",
      async (_, inSheet) => {
        await units(inSheet);
        await lostThenAnother();
        await call(HERE, "lower");
        const price = sheet
          ? screen.getByRole<HTMLInputElement>("textbox")
          : q<HTMLInputElement>('[data-call-field="price"]');
        const looks = () => document.body.textContent!.includes(look("offline"));
        await type(price, "");
        await save();
        expect(looks(), "told to look while the price is missing").toBe(false);
        await type(price, "1,5 tỷ");
        await save();
        expect(looks(), "a missing price took the look away").toBe(true);
        await save();
        await click(screen.getByRole("button", { name: C.confirmPrice }));
        await act(async () => {});
        expect(here()).toBe(2);
      },
    );

    it.each(PLACES)(
      "%s: told once, even when the call is left and opened again",
      async (_, inSheet) => {
        await units(inSheet);
        await lostThenAnother();
        // Another result than the lost one: the same one goes under its press.
        await call(HERE, "no-answer");
        await save();
        expect(here()).toBe(1);
        await leave();
        await call(HERE, "no-answer");
        await save();
        expect(here(), "asked to look a second time").toBe(2);
      },
    );

    it.each(PLACES)(
      "%s, a unit with no lost answer: sent at the first press",
      async (_, inSheet) => {
        await units(inSheet);
        await lostThenAnother();
        await call(NEXT, "keep");
        await save();
        expect(server.kept[NEXT], "a unit with nothing lost was held back").toBe(2);
      },
    );

    it.each(PLACES)(
      "%s, the version is the one it was sent over: sent at the first press, as before",
      async (_, inSheet) => {
        await units(inSheet);
        await lostThenAnother("no-answer");
        await call(HERE, "no-answer");
        await save();
        expect(here(), "held back though the unit did not move").toBe(2);
      },
    );
  });

  it("a note on its way: left at once, nothing is asked, and the failed call is still told", async () => {
    let give: (a: Answer) => void = () => {};
    vi.spyOn(door, "save").mockImplementationOnce(() => new Promise((done) => (give = done)));
    told.mockClear();
    await open();
    await click(choice("keep"));
    await type(field("note"), "[Ghi chú]");
    await click(q("[data-slot=call-save]"));
    await WAYS["«Thôi»"]!.go();
    if (asking()) throw new Error("asked to drop a note that is being saved");
    expect(WAYS["«Thôi»"]!.left()).toBe(true);
    await act(async () => give(FAILED.offline!.out));
    expect(told.mock.calls).toEqual([[{ message: FAILED.offline!.says }]]);
  });

  it("an answer that comes late leaves the next unit's call, its note and its keyboard alone", async () => {
    const answer = await saving();
    await WAYS["căn khác"]!.go();
    await act(async () => enterCallMode(NEXT));
    await type(field("note"), "[Ghi chú]");
    act(() => field("note").focus());
    await answer(SAVED);
    await act(async () => void (await new Promise((r) => requestAnimationFrame(r))));
    if (!field("note")) throw new Error("the late answer closed another unit's call");
    expect(field("note").value).toBe("[Ghi chú]");
    expect(document.activeElement).toBe(field("note"));
    expect(told.mock.calls).toEqual([[{ message: M.saved("[Toà] · A-01") }]]);
  });

  it("the same unit's call opened again is another call: the late answer leaves it open", async () => {
    const answer = await saving();
    await WAYS["«Thôi»"]!.go();
    await act(async () => enterCallMode(HERE));
    await type(field("note"), "[Ghi chú]");
    await answer(SAVED);
    expect(field("note")?.value).toBe("[Ghi chú]");
  });
});
