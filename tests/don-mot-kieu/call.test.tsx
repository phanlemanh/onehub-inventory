// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E5: the call state asks before leaving only when something was typed or a
// missing detail answered. Four ways out by eight cases; the picks alone leave at once.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import { RecordPanel } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, SaveRequest } from "@/modules/listings/save-door";
import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import {
  enterCallMode,
  leaveCallMode,
  useCallModeOf,
} from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { COMPARE_COPY } from "@/modules/listings/ui/record-parts/compare-copy";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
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

  it("a note on its way: leaving asks first, and once dropped the failed call is still told", async () => {
    let give: (a: Answer) => void = () => {};
    vi.spyOn(door, "save").mockImplementationOnce(() => new Promise((done) => (give = done)));
    told.mockClear();
    await open();
    await click(choice("keep"));
    await type(field("note"), "[Ghi chú]");
    await click(q("[data-slot=call-save]"));
    await WAYS["«Thôi»"]!.go();
    if (!asking()) throw new Error("a note on its way was dropped without asking");
    await click(q('[data-slot="record-leave-drop"]'));
    await waitFor(() => expect(WAYS["«Thôi»"]!.left()).toBe(true));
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
