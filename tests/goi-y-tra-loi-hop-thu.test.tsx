// @vitest-environment jsdom
// Row ZL-6 (AC-4, AC-5, AC-11) in the inbox, on the shared record frame (decision 0024): beside the conversation «Sửa» opens the
// unit's own record in its call mode, filled in with what the machine understood. The records come with the page, so nothing
// is fetched at the press; a unit the page read no record of opens in the same frame, on what the message says of it. In
// every case the message half written in the conversation stays, and nothing is recorded before «Lưu».
import { use, useEffect, useState, useSyncExternalStore, type ComponentProps } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { notifyResult } from "@/components/templates/notify";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListRecordUnits } from "@/modules/listings/ui";
import type { ConversationView } from "@/modules/messaging/conversation";
import type { ShownOffer } from "@/modules/messaging/reply/view";
import { InboxDrafts, InboxScreen } from "@/modules/messaging/ui";

import type { InventorySource } from "../src/app/(app)/inventory-source";
import { keptUnits, unitsOf } from "../src/app/(app)/list-units";
import { pressesKeepTime } from "./event-clock";
import * as P from "./support/inventory-page";

pressesKeepTime();

const { heard, at, source, page } = vi.hoisted(() => ({
  /** What router.refresh() does: the page is read again. */
  page: { refresh: () => {}, next: (_units: unknown): void => {} },
  heard: new Set<() => void>(),
  /** The address the router knows, which is not always the one the browser shows. */
  at: { href: "http://localhost/inbox" },
  source: { now: null as unknown },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => {
  const read = <T,>(of: (url: URL) => T) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- the two hooks of the router, over one address
    useSyncExternalStore(
      (changed) => {
        heard.add(changed);
        return () => void heard.delete(changed);
      },
      () => of(new URL(at.href)),
    );
  return {
    useRouter: () => ({ refresh: () => page.refresh(), replace: vi.fn(), push: vi.fn() }),
    usePathname: () => read((url) => url.pathname),
    useSearchParams: () => new URLSearchParams(read((url) => url.search)),
  };
});
vi.mock("next/cache", () => ({ refresh: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../src/app/(app)/inventory-source", () => ({ inventorySource: async () => source.now }));

const NOW = new Date("2026-12-25T10:00:00+07:00");
const AT = "2026-12-25T09:30:00+07:00";
const ty = (billions: number) => Math.round(billions * 1_000_000_000);
const [ONE, TWO] = P.DATA.current.map((l) => l.id) as [string, string];
const DATA = {
  ...P.DATA,
  current: P.DATA.current.map((l): Listing => ({ ...l, listPrice: ty(4.3), version: 1 })),
};
const CODE = DATA.current[0]!.unitNumber!;
const CODE_TWO = DATA.current[1]!.unitNumber!;
const GIVEN = {
  ...{ owner: "u co-a", viewer: "la", overrides: {}, fees: null, sent: [] },
  ...{ activate: "own" as const, live: true, now: NOW },
};
const unitsFor = (...ids: string[]): ListRecordUnits =>
  unitsOf(
    DATA,
    DATA.current.filter((l) => ids.includes(l.id)),
    GIVEN,
  );
/** A reading made with ONE in the page's address, which this person can no longer read. */
const withoutOne = (): ListRecordUnits =>
  unitsOf({ ...DATA, current: DATA.current.filter((l) => l.id !== ONE) }, [], {
    ...GIVEN,
    named: ONE,
  });

/** Worked out after the page was read: the unit had moved on from 4,3 to 4,2, and to its version 3. */
const OFFER: ShownOffer = {
  ...{ listingId: ONE, unitCode: CODE, transaction: "sale", version: 3 },
  ...{ outcome: "PriceLowered", from: ty(4.2), to: ty(4.1), press: "save" },
};
const LINE = {
  ...{ listingId: ONE, unitCode: CODE, transaction: "sale", outcome: "PriceLowered" },
  ...{ price: ty(4.15), by: "[Tên] D", at: AT, under: 1 },
};
const ME: ConversationView["inCharge"] = [{ userId: "la", name: "[Tên] LA", how: "unit" }];
const wrote = {
  id: "e1",
  seq: 1,
  kind: "in",
  body: "text",
  text: "Để 4 tỷ 1 nhé em.",
  wroteAt: AT,
};
const talk = (contact: string) => ({
  ...{ id: `t-${contact}`, contactId: contact, name: `[Tên] ${contact}`, units: [CODE] },
  ...{ status: "open", waiting: true, block: null, entries: [wrote], more: false },
  keptUnits: [
    {
      ...{ listingId: ONE, unitCode: CODE, status: "Active", listPrice: ty(4.2) },
      ...{ lastConfirmedAt: AT, keeper: "me" },
    },
  ],
  ...{ recorded: [], unkept: [], inCharge: ME, assignedTo: null, assignment: null },
});
const row = (contact: string) => ({
  ...{ id: `t-${contact}`, contactId: contact, name: `[Tên] ${contact}`, units: [CODE] },
  ...{ status: "open", waiting: true, last: wrote, lastAt: AT, inCharge: ME },
});

type Said = [body: unknown, status?: number] | "broken";
type Answer = Said | Promise<Said>;
let answers: Record<string, Answer>;
let sent: {
  change: Record<string, unknown>;
  as: string;
  version: number;
  requestId: string;
}[];
let asked: string[];
const pass = (ms = 50) => act(() => vi.advanceTimersByTimeAsync(ms));

/** The one rule of Next's router that matters here: an address written with its own mark is not news to it. */
const browser = {
  pushState: window.history.pushState.bind(window.history),
  replaceState: window.history.replaceState.bind(window.history),
};
const tellRouter = () => {
  at.href = window.location.href;
  for (const changed of heard) changed();
};
const wentBack = () => tellRouter();
beforeEach(() => {
  P.pageBrowser();
  vi.useFakeTimers({ now: NOW });
  sent = [];
  asked = [];
  for (const how of ["pushState", "replaceState"] as const)
    window.history[how] = (
      data: { __NA?: true } | null,
      unused: string,
      url?: string | URL | null,
    ) => {
      browser[how]({ ...data, __NA: true }, unused, url);
      if (!data?.__NA) tellRouter();
    };
  window.addEventListener("popstate", wentBack);
  answers = {
    "GET /inbox": [
      {
        ...{ channel: { state: "connected" }, held: false, dayHasRoom: true },
        ...{ conversations: [row("a"), row("b")], owners: [] },
      },
    ],
    "GET /inbox/a": [talk("a")],
    "GET /inbox/b": [talk("b")],
    "POST /conversations/t-a/reply": [
      { suggestion: { id: "s-1", under: 1, offers: { kind: "one", offer: OFFER } } },
    ],
    "POST /conversations/t-b/reply": [{}],
    "POST /conversations/t-a/reply/record": [{ recorded: LINE }],
  };
  const pageServer = globalThis.fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const { pathname } = new URL(String(input), "http://x");
      asked.push(pathname);
      if (!pathname.startsWith("/api/v1/messaging")) return pageServer(input, init);
      const call = `${init?.method ?? "GET"} ${pathname.replace("/api/v1/messaging", "")}`;
      if (call.endsWith("/record")) sent.push(JSON.parse(String(init?.body)));
      const answer = await (answers[call] ?? [{}, 404]);
      if (answer === "broken") throw new TypeError("Failed to fetch");
      const [body, status = 200] = answer;
      return Response.json(body, { status });
    }),
  );
});
afterEach(() => {
  cleanup();
  window.removeEventListener("popstate", wentBack);
  Object.assign(window.history, browser);
  window.history.replaceState(null, "", "/");
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const WRITTEN = "Dạ em cảm ơn anh.";
type Read = ListRecordUnits | null;
/** What the next readings of the page bring, and how many there were. */
let readings: (Read | Promise<Read>)[];
let read: number;
/** The page: read again, it keeps what it shows until the new reading is there, as Next does. */
function Page({ first }: { first: Read }) {
  const [now, setNow] = useState<Read | Promise<Read>>(first);
  useEffect(() => {
    page.refresh = () => {
      read += 1;
      setNow(readings.shift() ?? null);
    };
    page.next = (units) => setNow(units as Read);
  }, []);
  const units = now instanceof Promise ? use(now) : now;
  return <InboxScreen me="la" units={units ?? undefined} />;
}
/** The conversation with `a`, a message half written in it. */
async function open(
  query = "",
  units: Read = unitsFor(ONE, TWO),
  roles: ComponentProps<typeof SessionRoles>["roles"] = ["ListAgent"],
) {
  readings = [];
  read = 0;
  window.history.replaceState(null, "", `/inbox/a${query}`);
  render(
    <InboxDrafts owner="u co-a">
      <SessionRoles roles={roles}>
        <main>
          <Page first={units} />
        </main>
      </SessionRoles>
    </InboxDrafts>,
  );
  await pass(200);
  type(message(), WRITTEN);
}
async function press(name: string | RegExp, inside: HTMLElement = document.body) {
  const button = within(inside).getByRole("button", { name });
  button.focus();
  fireEvent.click(button);
  await pass();
}
const slots = (name: string) => document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`);
const call = () => slots("call-mode")[0] ?? null;
const conversation = () =>
  document.querySelector<HTMLElement>("section[aria-label][tabindex='-1']")!;
const message = () =>
  [...conversation().querySelectorAll("textarea")].find((box) => !box.readOnly)!;
const field = (name: string) =>
  document.querySelector<HTMLInputElement>(`[data-call-field="${name}"]`)!;
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
const copied = () =>
  [...conversation().querySelectorAll("textarea")].map(({ value }) => value).join(" · ");
const save = () => press(/^Lưu/, slots("call-foot")[0]!);
const goBack = async () => {
  await act(async () => {
    window.history.back();
    await vi.advanceTimersByTimeAsync(200);
  });
  await pass(400);
};
/** The one question of the frame, answered. */
const answer = async (name: "Ở lại" | "Bỏ") => {
  await pass();
  await press(new RegExp(`^${name}`), screen.getByRole("alertdialog"));
  await pass(400);
};
const shown = () => `${window.location.pathname}${window.location.search}`;

describe("«Sửa» beside a conversation", () => {
  it("the unit's record takes the call in the one frame, filled in, with nothing fetched for it", async () => {
    await open();
    const before = asked.length;
    await press("Sửa");
    expect(call(), "no call mode").not.toBeNull();
    expect(slots("record-panel"), "a second panel").toHaveLength(1);
    expect(slots("sheet-content"), "a sheet over it").toHaveLength(0);
    expect(call()!.querySelector('[aria-pressed="true"]')?.textContent).toContain("Hạ giá");
    expect(field("price").value).toBe("4,1 tỷ");
    expect(message().value).toBe(WRITTEN);
    expect(document.activeElement?.getAttribute("data-slot"), "the focus").toBe("call-result");
    expect(
      asked.slice(before).filter((path) => /\/listings\/[^/]+$/.test(path)),
      "the record was fetched",
    ).toEqual([]);
    expect(sent).toEqual([]);
  });

  it("pressed twice it is one call, with what was typed in between", async () => {
    await open();
    const button = screen.getByRole("button", { name: "Sửa" });
    fireEvent.click(button);
    fireEvent.click(button);
    await pass();
    type(field("price"), "4,15 tỷ");
    fireEvent.click(button);
    await pass();
    expect(slots("call-mode")).toHaveLength(1);
    expect(field("price").value).toBe("4,15 tỷ");
    // Long after, it is a press of its own: it goes back to the call that is open.
    await pass(1_000);
    await press("Sửa");
    expect(screen.queryByRole("alertdialog"), "asked to drop it").toBeNull();
    expect(field("price").value, "chữ đang gõ mất").toBe("4,15 tỷ");
    expect(document.activeElement?.getAttribute("data-slot"), "the focus").toBe("call-result");
  });

  it.each(["Ghi kết quả", "Bỏ qua"])(
    "«%s» on the suggestion asks before it drops what is typed in the call, and keeps it when they stay",
    async (name) => {
      await open();
      await press("Sửa");
      type(field("price"), "4,15 tỷ");
      await pass(1_000);
      await press(name, conversation());
      expect(sent, "recorded without a question").toEqual([]);
      expect(screen.queryByRole("alertdialog"), "no question").not.toBeNull();
      await pass(1_000);
      fireEvent.click(slots("record-leave-stay")[0]!);
      await pass(400);
      expect(field("price").value, "chữ đang gõ mất").toBe("4,15 tỷ");
      await pass(1_000);
      await press(name, conversation());
      await pass(1_000);
      await press("Bỏ thay đổi", screen.getByRole("alertdialog"));
      await pass(400);
      expect(slots("record-panel"), "the call stays open").toHaveLength(0);
      expect(sent.map(({ as }) => as)).toEqual(name === "Bỏ qua" ? [] : ["offered"]);
      expect(copied(), "dropped words are left to copy").not.toContain("4,15");
      expect(message().value).toBe(WRITTEN);
      expect(document.activeElement, "the focus is lost").not.toBe(document.body);
    },
  );

  it("«Ghi kết quả» takes the call away with the press, not with the answer", async () => {
    let says: (said: Said) => void = () => {};
    answers["POST /conversations/t-a/reply/record"] = new Promise<Said>((done) => (says = done));
    await open();
    await press("Sửa");
    await pass(1_000);
    await press("Ghi kết quả", conversation());
    await pass(400);
    expect(sent.map(({ as }) => as)).toEqual(["offered"]);
    expect(call(), "the call can be saved beside a press on its way").toBeNull();
    await act(async () => says([{ recorded: LINE }]));
    await pass(400);
    expect(slots("record-panel")).toHaveLength(0);
    expect(message().value).toBe(WRITTEN);
  });

  it("the call of another unit asks before it drops what is typed in this one", async () => {
    const other = { ...OFFER, listingId: TWO, unitCode: CODE_TWO };
    const both = [OFFER, other].map((offer) => ({ ...offer, press: "review" as const }));
    answers["POST /conversations/t-a/reply"] = [
      { suggestion: { id: "s-1", under: 1, offers: { kind: "pick", offers: both } } },
    ];
    await open();
    await press(`Xem lại ${CODE}`);
    type(field("price"), "4,15 tỷ");
    await pass(1_000);
    await press(`Xem lại ${CODE_TWO}`);
    await answer("Ở lại");
    expect(slots("record-panel")[0]!.textContent).toContain(CODE);
    expect(field("price").value, "chữ đang gõ mất").toBe("4,15 tỷ");
    await pass(1_000);
    await press(`Xem lại ${CODE_TWO}`);
    await answer("Bỏ");
    expect(slots("record-panel")).toHaveLength(1);
    expect(slots("record-panel")[0]!.textContent, "not the other unit").toContain(CODE_TWO);
    expect(field("price").value, "the words of the first in the second").toBe("4,1 tỷ");
    expect(sent).toEqual([]);
  });

  it.each(["Ghi kết quả", "Bỏ qua"])(
    "«%s» while nothing is typed in the call asks nothing, and takes the call away",
    async (name) => {
      await open();
      await press("Sửa");
      await pass(1_000);
      await press(name, conversation());
      await pass(400);
      expect(screen.queryByRole("alertdialog"), "asked about nothing").toBeNull();
      expect(slots("record-panel"), "a call of what is over").toHaveLength(0);
      expect(sent.map(({ as }) => as)).toEqual(name === "Bỏ qua" ? [] : ["offered"]);
      expect(message().value).toBe(WRITTEN);
    },
  );

  it("«Lưu» records over the unit as the offer knew it, not as the page read it, and the frame closes", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await save();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.version, "the page's version, not the offer's").toBe(3);
    expect(sent[0]).toMatchObject({
      as: "edited",
      change: { outcome: "PriceLowered", listPrice: ty(4.15) },
    });
    await pass(200);
    expect(slots("record-panel"), "the frame stays open").toHaveLength(0);
    expect(shown()).toBe("/inbox/a");
    expect(conversation().textContent).toContain(`Đã ghi cho ${CODE}`);
    expect(message().value).toBe(WRITTEN);
    expect(conversation().contains(document.activeElement), "the focus is lost").toBe(true);
  });

  it("the unit changed after the suggestion: nothing is recorded, it is said, and the words stay to copy", async () => {
    answers["POST /conversations/t-a/reply/record"] = [{ notRecorded: "changed" }];
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await save();
    await pass(400);
    expect(
      sent.map(({ version }) => version),
      "the version of the offer",
    ).toEqual([3]);
    expect(conversation().textContent).toContain("Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.");
    expect(conversation().textContent, "claims it was recorded").not.toContain("Đã ghi");
    expect(copied(), "chữ đang gõ mất").toContain("4,15");
    expect(message().value).toBe(WRITTEN);
  });

  // A call on its way is left at once, with no question (the shared frame): so what was typed has to outlive a save that
  // fails with nobody there. `unsure`: nobody knows whether it is recorded, and the page says so.
  describe.each<[string, Said, { unsure: boolean; again: string | null }]>([
    ["is lost on its way", "broken", { unsure: true, again: "Ghi lại" }],
    [
      "fails on the server",
      [{ error: "server-error", why: "server-error" }, 500],
      { unsure: false, again: "Ghi lại" },
    ],
    [
      "falls as it may be stored",
      [{ error: "server-error" }, 500],
      { unsure: true, again: "Ghi lại" },
    ],
    ["is refused", [{ notRecorded: "changed" }], { unsure: false, again: null }],
  ])("left while it is saved, and the save %s", (_, end, { unsure, again }) => {
    let ends: () => Promise<void>;
    beforeEach(async () => {
      let says: (said: Said) => void = () => {};
      answers["POST /conversations/t-a/reply/record"] = new Promise<Said>((done) => (says = done));
      ends = async () => {
        await act(async () => says(end));
        // Long enough for every time the page asks again by itself.
        await pass(5_000);
      };
      await open();
      await press("Sửa");
      type(field("price"), "4,15 tỷ");
      type(field("note"), "Chủ nhà đổi ý");
      await save();
      expect(sent, "nothing is on its way").toHaveLength(1);
    });
    const isLeft = () => {
      expect(screen.queryByRole("alertdialog"), "asked while it is saved").toBeNull();
      expect(slots("record-panel"), "the call stays open").toHaveLength(0);
    };
    const toCopy = () => {
      expect(copied(), "chữ đang gõ mất").toContain("4,15");
      expect(copied(), "chữ đang gõ mất").toContain("Chủ nhà đổi ý");
      expect(message().value).toBe(WRITTEN);
    };

    it("another conversation: back in the first, every word is there to copy", async () => {
      fireEvent.click(document.querySelector('[data-conversation="t-b"]')!);
      await pass(400);
      isLeft();
      expect(shown()).toBe("/inbox/b?conversation=t-b");
      await ends();
      expect(copied(), "the words of the first in the second").not.toContain("4,15");
      fireEvent.click(document.querySelector('[data-conversation="t-a"]')!);
      await pass(400);
      toCopy();
      expect(conversation().textContent!.includes("Chưa rõ đã ghi chưa"), "what is known").toBe(
        unsure,
      );
      expect(conversation().textContent, "claims it was recorded").not.toContain("Đã ghi");
      expect(new Set(sent.map(({ requestId }) => requestId)).size, "another press").toBe(1);
    });

    it("the browser's Back: the same press can go again, or every word is there to copy", async () => {
      await goBack();
      isLeft();
      expect(shown()).toBe("/inbox/a");
      await ends();
      expect(conversation().textContent, "claims it was recorded").not.toContain("Đã ghi");
      expect(message().value).toBe(WRITTEN);
      if (!again) return toCopy();
      expect(conversation().textContent!.includes("Chưa rõ đã ghi chưa"), "what is known").toBe(
        unsure,
      );
      const before = sent.length;
      answers["POST /conversations/t-a/reply/record"] = [{ recorded: LINE }];
      await pass(1_000);
      await press(again, conversation());
      expect(sent, "nothing goes again").toHaveLength(before + 1);
      expect(sent.at(-1), "not the very same press").toEqual(sent[0]);
      expect(sent[0]!.change).toMatchObject({ listPrice: ty(4.15) });
      expect(JSON.stringify(sent[0]), "the note is not in it").toContain("Chủ nhà đổi ý");
      await pass(400);
      expect(conversation().textContent).toContain(`Đã ghi cho ${CODE}`);
      expect(copied(), "words that are recorded").not.toContain("4,15");
    });
  });

  it("4,25 is a raise over the 4,2 of the offer, though the page read 4,3", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,25 tỷ");
    await save();
    expect(sent[0]?.change, "compared with the page's price, not the offer's").toMatchObject({
      ...{ outcome: "PriceRaised", listPrice: ty(4.25) },
    });
  });

  it("left untouched it asks nothing, closes, and gives the focus back", async () => {
    await open();
    await press("Sửa");
    await press("Thôi");
    await pass(200);
    expect(screen.queryByRole("alertdialog"), "asked about nothing").toBeNull();
    expect(slots("record-panel")).toHaveLength(0);
    expect(document.activeElement?.textContent, "the focus").toBe("Sửa");
    expect(message().value).toBe(WRITTEN);
  });

  it("the browser's Back asks about what is typed: stayed, all is there; let go, the call is gone", async () => {
    await open();
    await press("Sửa");
    expect(shown()).toBe(`/inbox/a?record=${ONE}`);
    type(field("price"), "4,15 tỷ");
    await goBack();
    await answer("Ở lại");
    expect(shown()).toBe(`/inbox/a?record=${ONE}`);
    expect(field("price").value, "chữ đang gõ mất").toBe("4,15 tỷ");
    await goBack();
    await answer("Bỏ");
    expect(call()).toBeNull();
    expect(shown()).toBe("/inbox/a");
    expect(copied(), "what was let go").not.toContain("4,15");
    expect(message().value).toBe(WRITTEN);
    expect(sent).toEqual([]);
  });

  it("the browser's Back on a call left untouched closes it at once", async () => {
    await open();
    await press("Sửa");
    await goBack();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(call()).toBeNull();
    expect(shown()).toBe("/inbox/a");
    expect(message().value).toBe(WRITTEN);
  });

  it("another conversation asks about what is typed: stayed, all is there; let go, it opens with no call beside it", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    const other = () =>
      fireEvent.click(document.querySelector('[data-conversation="t-b"]')!, { button: 0 });
    other();
    await answer("Ở lại");
    expect(shown()).toBe(`/inbox/a?record=${ONE}`);
    expect(field("price").value, "chữ đang gõ mất").toBe("4,15 tỷ");
    other();
    await answer("Bỏ");
    expect(shown(), "taken back to the first").toBe("/inbox/b?conversation=t-b");
    expect(slots("record-panel"), "a call of the first beside the second").toHaveLength(0);
    expect(message().value, "the message of the first in the second").toBe("");
    fireEvent.click(document.querySelector('[data-conversation="t-a"]')!);
    await pass(400);
    expect(message().value).toBe(WRITTEN);
    expect(sent).toEqual([]);
  });

  it("another conversation takes a call left untouched off the screen at once", async () => {
    await open();
    await press("Sửa");
    fireEvent.click(document.querySelector('[data-conversation="t-b"]')!);
    await pass(400);
    expect(shown()).toBe("/inbox/b?conversation=t-b");
    expect(slots("record-panel")).toHaveLength(0);
  });

  it("the session ends: the call goes with the screen, and its words are there to copy before signing in", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    for (const door of Object.keys(answers)) answers[door] = [{ error: "x" }, 401];
    await pass(30_000);
    expect(slots("record-panel"), "a record stays on a screen that is locked").toHaveLength(0);
    const words = [...document.querySelectorAll("textarea")].map(({ value }) => value).join(" · ");
    expect(words, "chữ đang gõ mất").toContain("4,15");
    expect(words).toContain(WRITTEN);
  });

  it("the conversation is no longer theirs: the call goes, and every word is there to copy", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    answers["GET /inbox/a"] = [{ error: "x" }, 404];
    await pass(30_000);
    expect(call(), "a call with no place to go").toBeNull();
    const words = [...document.querySelectorAll("textarea")].map(({ value }) => value).join(" · ");
    expect(words).toContain("4,15");
    expect(words).toContain(WRITTEN);
  });
});

// Photos are drawn together, apart from the words (row ZL-7). What belongs under the owner's last message has to stand
// there all the same, whichever photo of the group it is said of.
describe("the owner's last message is a photo", () => {
  const photo = (seq: number, index: number) => ({
    ...{ id: `p${seq}`, seq, kind: "in", body: "photo", wroteAt: AT },
    photo: { units: [], set: { id: "sent-together", index } },
  });
  // Come in another order than they were picked, so the last one that came is not the last one drawn.
  const PHOTOS = [photo(2, 1), photo(3, 0)];
  const talksOf = (more: object) => {
    answers["GET /inbox/a"] = [{ ...talk("a"), entries: [wrote, ...PHOTOS], ...more }];
  };
  const group = () => document.querySelector('[data-kind="photos"]')!;
  /** Below the photos, not under the words before them. */
  const below = (element: Element) =>
    Boolean(group().compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);

  it("a unit nobody keeps can be taken there", async () => {
    talksOf({ unkept: [{ listingId: TWO, unitCode: CODE_TWO, way: "claim" }] });
    await open();
    const claim = screen.getAllByRole("button", { name: /Nhận căn/ });
    expect(claim, "not once").toHaveLength(1);
    expect(below(claim[0]!), "not under the photos").toBe(true);
  });

  it("what was typed and not recorded is there to copy", async () => {
    talksOf({});
    answers["POST /conversations/t-a/reply/record"] = [{ notRecorded: "changed" }];
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await save();
    await pass(400);
    expect(copied(), "chữ đang gõ mất").toContain("4,15");
    const left = slots("reply-left");
    expect(left, "not once").toHaveLength(1);
    expect(below(left[0]!), "not under the photos").toBe(true);
  });

  it.each([2, 3])("what was recorded under photo %i stands there, once", async (under) => {
    talksOf({ recorded: [{ ...LINE, under }] });
    await open();
    const said = [...slots("reply-block")].filter((one) => one.textContent!.includes("Đã ghi"));
    expect(said, "not once").toHaveLength(1);
    expect(below(said[0]!), "not under the photos").toBe(true);
  });
});

// Two places can draw the keeper's box beside a conversation: the unit's record, and what stands under the owner's words.
describe("«Đổi người giữ» under a message while a call is open beside it", () => {
  it.each([
    ["its record stands there", () => unitsFor(ONE, TWO), 0],
    ["the page has no record of it, so the frame has no box of its own", () => unitsFor(TWO), 1],
  ])("%s: one box comes up", async (_why, units, unread) => {
    const pageServer = globalThis.fetch;
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      if (path.endsWith("/list-agent")) return Response.json({ keeper: null });
      if (path.endsWith("/imports/list-agents")) return Response.json([]);
      return pageServer(input, init);
    });
    const unkept = [{ listingId: TWO, unitCode: CODE_TWO, way: "change" }];
    answers["GET /inbox/a"] = [{ ...talk("a"), unkept }];
    await open("", units(), ["ListAgent", "TeamLead"]);
    await press("Sửa");
    expect(slots("record-unread"), "the frame is not the one this is about").toHaveLength(unread);
    await press("Đổi người giữ", conversation());
    expect(slots("keeper-change"), "not one box").toHaveLength(1);
    expect(slots("keeper-change")[0]!.textContent).toContain(CODE_TWO);
  });
});

/** Another tab of this browser moved the session to another company, or ended it. */
async function sessionLeaves(): Promise<void> {
  const other = new BroadcastChannel("session-changed");
  const ear = new BroadcastChannel("session-changed");
  const told = new Promise((done) => ear.addEventListener("message", done));
  other.postMessage(null);
  await act(async () => void (await told));
  other.close();
  ear.close();
}

describe("what became of a change of keeper, while the record beside the conversation draws the box", () => {
  it.each([
    ["the button under the message", "still there", 1],
    ["the button under the message", "in another company by then", 0],
    ["«…» of the record", "still there", 1],
    ["«…» of the record", "in another company by then", 0],
  ] as const)("opened from %s: told to whoever sent it, %s", async (from, who, times) => {
    let come = (_: Response) => {};
    const pageServer = globalThis.fetch;
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      if (path.endsWith("/imports/list-agents")) return Response.json([]);
      if (!path.endsWith("/list-agent")) return pageServer(input, init);
      if (init?.method === "PATCH") return new Promise<Response>((done) => (come = done));
      return Response.json({ keeper: { userId: "p", name: "[Tên] P" } });
    });
    vi.mocked(notifyResult).mockClear();
    const unkept = [{ listingId: TWO, unitCode: CODE_TWO, way: "change" }];
    answers["GET /inbox/a"] = [{ ...talk("a"), unkept }];
    await open("", unitsFor(ONE, TWO), ["ListAgent", "TeamLead"]);
    await press("Sửa");
    if (from === "«…» of the record") {
      await press(/./, slots("record-more")[0]!);
      await pass(400);
      fireEvent.click(screen.getByRole("menuitem", { name: /^Đổi người giữ/ }));
      await pass(400);
    } else await press("Đổi người giữ", conversation());
    expect(slots("keeper-change"), "not one box").toHaveLength(1);
    const box = within(slots("keeper-change")[0]!);
    // Nobody is the one other choice there is.
    fireEvent.click(box.getByRole("combobox"));
    await pass(1_000);
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    await pass(100);
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    await pass(1_000);
    fireEvent.click(box.getByRole("button", { name: "Đổi người giữ" }));
    await pass();
    if (who === "in another company by then") await sessionLeaves();
    await act(async () => come(Response.json({})));
    await pass();
    expect(notifyResult, "a unit of the company before is named").toHaveBeenCalledTimes(times);
  });
});

describe("a unit the page has no record of", () => {
  const UNREAD = "Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.";
  const unread = () => slots("record-unread")[0] ?? null;
  const again = () => press("Thử lại", slots("record-panel")[0]!);

  it.each([
    ["it came to them since", () => unitsFor(TWO)],
    ["the inventory could not be read", () => unitsOf(null, [], GIVEN)],
    // The sample company of a development machine, which is never read again (tests/e2e/goi-y-tra-loi.spec.ts).
    ["the page shows the sample company", () => unitsOf(DATA, [], { ...GIVEN, live: false })],
  ])("%s: the call opens all the same, filled in, and nothing is read", async (_why, units) => {
    await open("", units());
    await press("Sửa");
    expect(call(), "no call mode").not.toBeNull();
    expect(slots("record-panel")).toHaveLength(1);
    expect(slots("sheet-content"), "a sheet of its own").toHaveLength(0);
    expect(slots("record-panel")[0]!.textContent).toContain(CODE);
    expect(call()!.querySelector('[aria-pressed="true"]')?.textContent).toContain("Hạ giá");
    expect(field("price").value).toBe("4,1 tỷ");
    expect(unread()?.textContent).toContain(UNREAD);
    expect(document.activeElement?.getAttribute("data-slot"), "the focus").toBe("call-result");
    expect(message().value).toBe(WRITTEN);
    expect([read, sent.length], "read again, or recorded").toEqual([0, 0]);
  });

  it("«Lưu» records over the unit as the offer knew it", async () => {
    await open("", unitsFor(TWO));
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await save();
    await pass(400);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      ...{ as: "edited", version: 3, listingId: ONE },
      change: { outcome: "PriceLowered", listPrice: ty(4.15) },
    });
    expect(slots("record-panel"), "the frame stays").toHaveLength(0);
    expect(message().value).toBe(WRITTEN);
  });

  it("pressed twice it is one call, with what was typed in between", async () => {
    await open("", unitsFor(TWO));
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await press("Sửa");
    expect(slots("call-mode")).toHaveLength(1);
    expect(field("price").value).toBe("4,15 tỷ");
  });

  it("«Thử lại» reads the page once: the record comes under what is typed, and the message stays", async () => {
    await open("", unitsFor(TWO));
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    readings = [unitsFor(ONE, TWO)];
    await again();
    await pass(400);
    expect(read).toBe(1);
    expect(unread()).toBeNull();
    expect(slots("call-mode")).toHaveLength(1);
    expect(field("price").value).toBe("4,15 tỷ");
    expect(message().value).toBe(WRITTEN);
    await save();
    await pass(400);
    expect(sent[0]).toMatchObject({ version: 3, change: { listPrice: ty(4.15) } });
  });

  it("«Thử lại» brings nothing of it: the call stays as it is", async () => {
    await open("", unitsFor(TWO));
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    readings = [unitsFor(TWO)];
    await again();
    await pass(400);
    expect(unread()?.textContent).toContain(UNREAD);
    expect(field("price").value).toBe("4,15 tỷ");
  });

  it.each([
    ["on the page before", () => unitsFor(ONE, TWO)],
    ["not on the page", () => unitsFor(TWO)],
  ])(
    "they may no longer see it, %s: it is said in the frame, and the words are there to copy",
    async (_where, units) => {
      await open("", units());
      await press("Sửa");
      type(field("price"), "4,15 tỷ");
      await act(async () => page.next(withoutOne()));
      await pass(400);
      const gone = slots("record-gone")[0];
      expect(gone?.textContent, "nothing is said").toContain("hoặc bạn không còn quyền xem");
      expect(gone!.querySelector("textarea")?.value).toContain("4,15");
      expect(call()).toBeNull();
      expect(message().value).toBe(WRITTEN);
      // Closed there, the words are asked about, and let go with the frame.
      await press("Đóng", slots("record-panel")[0]!);
      await answer("Bỏ");
      expect(slots("record-panel")).toHaveLength(0);
      expect(copied()).not.toContain("4,15");
    },
  );

  it("the browser's Back asks there too, and closes on what is said", async () => {
    await open("", unitsFor(TWO));
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await act(async () => page.next(withoutOne()));
    await pass(400);
    await goBack();
    await answer("Bỏ");
    expect(slots("record-gone")).toHaveLength(0);
    expect(shown()).toBe("/inbox/a");
    expect(message().value).toBe(WRITTEN);
  });

  it("on a phone the sheet takes it, whatever the page read", async () => {
    P.phone();
    await open();
    await press("Sửa");
    expect(slots("record-panel")).toHaveLength(0);
    expect(screen.getByRole("dialog", { name: /Kết quả cuộc gọi/ })).toBeTruthy();
  });

  it("an address that names a record opens none, and the press opens its call", async () => {
    await open(`?record=${ONE}`);
    expect(slots("record-panel"), "a record to read in the inbox").toHaveLength(0);
    await press("Sửa");
    expect(call()).not.toBeNull();
    expect(document.activeElement?.getAttribute("data-slot"), "the focus").toBe("call-result");
  });
});

describe("what the page gives the inbox", () => {
  const read = async (now: InventorySource) => {
    source.now = now;
    return keptUnits(undefined, {}, ["ListAgent"]);
  };
  const ready = (keepers: Record<string, unknown>): InventorySource =>
    ({ kind: "ready", live: true, data: { ...DATA, keepers } }) as InventorySource;

  it("the records of the units this person keeps, and of no other", async () => {
    const units = await read(
      ready({ [ONE]: { kind: "viewer" }, [TWO]: { kind: "other", name: "[Tên]" } }),
    );
    expect(units.rows.map(({ id }) => id)).toEqual([ONE]);
    expect(Object.keys(units.fullRecord.records)).toEqual([ONE]);
    expect(units.listings.map(({ id }) => id)).toEqual([ONE]);
  });

  it("a unit that is sold or taken off is not among them: no reply is offered of it", async () => {
    const current = DATA.current.map((l) =>
      l.id === TWO ? { ...l, standardStatus: "Closed" } : l,
    );
    const both = { [ONE]: { kind: "viewer" }, [TWO]: { kind: "viewer" } };
    const units = await read({
      ...{ kind: "ready", live: true },
      data: { ...DATA, current, keepers: both },
    } as InventorySource);
    expect(units.rows.map(({ id }) => id)).toEqual([ONE]);
  });

  it("no number of an owner goes with them", async () => {
    const units = await read(ready({ [ONE]: { kind: "viewer" } }));
    const text = JSON.stringify(units).replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "");
    expect(text.match(/(?<!\d)(\+?84|0)[\s.]?\d([\s.]?\d){7,9}(?!\d)/g)).toBeNull();
  });

  it.each([
    ["who keeps none", ready({ [ONE]: { kind: "nobody" } })],
    ["who may not see the inventory", { kind: "forbidden" } as InventorySource],
    ["when it cannot be read", { kind: "unreadable" } as InventorySource],
  ])("nothing for one %s", async (_who, now) => {
    const units = await read(now);
    expect([units.rows, units.listings, units.fullRecord.records]).toEqual([[], [], {}]);
  });
});
