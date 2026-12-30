// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, E3, E6 and E8): the send drawer of Inventory with a second lane in it, as the page joins the two. Who may
// not send this way gets the drawer of row 16a, element for element. Both lanes speak of one message and the same units.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion } from "@/components/candidate/data-region";
import { useRowPick } from "@/components/candidate/row-pick";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";
import { ROLES } from "@/modules/identity";
import { SessionRoles } from "@/modules/identity/ui";
import type { RelationView, ZaloPeople as Read } from "@/modules/messaging/relation";
import { SendToCustomers } from "@/modules/messaging/ui";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { doors, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { ComposeAgain } from "@/modules/messaging/ui/sent/card-lines";
import { messageDigest } from "@/modules/sharing";
import { InventorySend, SEND_COPY } from "@/modules/sharing/ui";

import { pressesKeepTime } from "./event-clock";
import { pageSend, ruleText, sendListing } from "./support/send-units";
import { tallGridViewport } from "./virtual-viewport";

pressesKeepTime();
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));
/** The address the router of Next.js holds, which is not always the one of the browser. Null: a page without that router. */
const router = vi.hoisted(() => ({
  search: null as string | null,
  hear: new Set<() => void>(),
}));
vi.mock("next/navigation", async (actual) => ({
  ...(await actual<object>()),
  useSearchParams: () => {
    const search = useSyncExternalStore(
      (change) => {
        router.hear.add(change);
        return () => void router.hear.delete(change);
      },
      () => router.search,
    );
    return search === null ? null : new URLSearchParams(search);
  },
}));

const LISTINGS = [
  sendListing("u1", "0703", "[Tòa A]", { bedroomsTotal: 2, livingArea: 70 }),
  sendListing("u2", "1304", "[Tòa B]", { bedroomsTotal: 1, livingArea: 48 }),
  sendListing("u3", "0601", "[Tòa A]", { bedroomsTotal: 3, livingArea: 98 }),
  sendListing("x1", "0905", "[Tòa A]", { standardStatus: "Pending" }),
];
const PAGE = { ...pageSend(LISTINGS), unitWord: "căn", live: false };
const textOf = (n: number) => ruleText(LISTINGS[n]!);
const SEND = "POST /conversations/talk-x/listings";
const FRIEND = { ...view({ relation: "friend" }), buyer: true } as RelationView;
const CONNECTED: Read = { offer: OFFER, relations: {} };

let answers: Answers;
let door: ReturnType<typeof doors>;
let copied: string[];
beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  copied = [];
  vi.stubGlobal("navigator", {
    ...navigator,
    clipboard: { writeText: async (text: string) => void copied.push(text) },
    share: undefined,
    canShare: undefined,
  });
  answers = {
    "POST /buyers": {
      buyers: [
        { contactId: "m", name: "[Tên] M", tails: ["021"] },
        { contactId: "m2", name: "[Tên] M2", tails: ["022"] },
      ],
    },
    "GET /relations/m": { offer: OFFER, relation: FRIEND },
    "GET /relations/m2": { offer: OFFER, relation: { ...FRIEND, conversationId: "talk-y" } },
    [SEND]: { httpStatus: 201, taskId: "t", entryId: "e" },
    "GET /tasks/t": { state: "done" },
  };
  door = doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  router.search = null;
  window.history.replaceState(null, "", "/");
});

function Grid() {
  const pick = useRowPick();
  if (!pick) return <p>không tích được</p>;
  return (
    <>
      {Object.values(PAGE.units).map(({ id, code }) => (
        <input
          key={id}
          type="checkbox"
          aria-label={pick.label(code)}
          checked={pick.ticked(id)}
          onChange={() => pick.toggle(id)}
        />
      ))}
      {pick.strip}
      {pick.draft ? (
        <section data-slot="panel">
          <h2>{pick.draft.title}</h2>
          {pick.draft.body}
          <footer>{pick.draft.footer}</footer>
        </section>
      ) : null}
    </>
  );
}

const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];
/** The grid of the page with its record beside it: what the drawer really stands in on a wide screen. */
function WideGrid() {
  const pick = useRowPick()!;
  return (
    <>
      <button onClick={() => pick.toggle("u1")}>tích 0703</button>
      {pick.strip}
      <DataRegion
        title="Vùng"
        columns={COLUMNS}
        rows={LISTINGS.map(({ id }) => ({ id, "Listing.unitNumber": PAGE.units[id]?.code ?? id }))}
        status="ready"
        record={{
          render: (row) => ({ title: row.id, body: <p data-testid="record">{row.id}</p> }),
          draft: () => pick.draft ?? { title: "", body: null },
        }}
      />
    </>
  );
}

const pass = async (ms = 500) => {
  // The digest is made outside the clock of the test.
  for (let n = 0; n < 4; n += 1) {
    await act(async () => {
      await new Promise((done) => setImmediate(done));
      await vi.advanceTimersByTimeAsync(ms / 4);
    });
  }
};
const click = async (what: HTMLElement, ms = 1_000) => {
  fireEvent.pointerDown(what);
  fireEvent.click(what);
  await pass(ms);
};
const tick = (code: string) =>
  click(screen.getByRole("checkbox", { name: SEND_COPY.pickLabel(code, "căn") }));
const openDrawer = async (n: number) => {
  const strip = within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
  await click(strip.getByRole("button", { name: SEND_COPY.sendToCustomer(n) }));
};
const panel = () => document.querySelector<HTMLElement>('[data-slot="panel"]')!;
const foot = () => panel().querySelector("footer")!.textContent ?? "";
const tab = (name: string) => screen.getByRole("tab", { name });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const words = () => screen.getByLabelText<HTMLTextAreaElement>(/^Lời nhắn/);
const write = (value: string) => fireEvent.change(words(), { target: { value } });
const willGet = () => panel().querySelector('[data-slot="units-message"]')!.textContent;
const sent = () => door.to(SEND).map(({ body }) => body!);

async function page(
  role: Role,
  people: Read | null,
  codes: string[],
  plain = false,
  grid = <Grid />,
) {
  const Send = plain ? InventorySend : SendToCustomers;
  const shown = render(
    <InboxDrafts owner="me">
      <SessionRoles roles={[role]}>
        <ZaloPeople people={people}>
          <Send {...PAGE}>{grid}</Send>
        </ZaloPeople>
      </SessionRoles>
    </InboxDrafts>,
  );
  await pass();
  for (const code of codes) await tick(code);
  if (codes.length > 0) await openDrawer(codes.filter((code) => code !== "0905").length);
  return shown;
}
async function choose(name: string) {
  const input = screen.getByRole<HTMLInputElement>("combobox");
  if (input.value) fireEvent.change(input, { target: { value: "" } });
  fireEvent.mouseDown(input);
  fireEvent.click(input);
  await pass();
  const option = screen.getByRole("option", {
    name: new RegExp(`${name.replace(/[[\]]/g, "\\$&")} ·`),
  });
  await click(option);
}
/** Ids are made anew for each drawing. */
const treeOf = (of: HTMLElement) =>
  of.innerHTML.replace(/(id|for|aria-[a-z]+)="[^"]*«?_?r_?[^"]*"/g, "");

describe("who has no second lane", () => {
  it.each([
    ["an owner's agent, though the brokerage is connected", "ListAgent", CONNECTED],
    ["a buyer's agent of a brokerage that is not connected", "BuyerAgent", null],
  ] as const)("%s: the drawer of row 16a, element for element", async (_, role, people) => {
    const before = await page(role, null, ["0703", "0905"], true);
    const was = treeOf(panel());
    expect(was, "the scene: no drawer").toContain("Chép tất cả");
    before.unmount();
    window.history.replaceState(null, "", "/");
    await page(role, people, ["0703", "0905"]);
    expect(treeOf(panel())).toBe(was);
    expect(screen.queryByRole("tab")).toBeNull();
    expect(door.calls, "somebody was asked about").toEqual([]);
  });
});

describe("two lanes, one message", () => {
  it("a connected brokerage opens on its own account; the unit that may not go is told once, above both", async () => {
    await page("BuyerAgent", CONNECTED, ["0601", "0905", "0703"]);
    expect(tab("Zalo của sàn").getAttribute("aria-selected")).toBe("true");
    expect(foot()).toBe("Chọn khách để gửi.");
    for (const lane of ["Zalo của sàn", "Chép hoặc chia sẻ"]) {
      await click(tab(lane));
      expect(panel().querySelectorAll('[data-slot="send-excluded"]'), lane).toHaveLength(1);
    }
    expect(foot()).toContain("Chép tất cả");
  });

  it.each(["lost", "expired"] as const)("%s: it opens on the copy", async (state) => {
    await page("BuyerAgent", { offer: { ...OFFER, state }, relations: {} }, ["0703"]);
    expect(tab("Chép hoặc chia sẻ").getAttribute("aria-selected")).toBe("true");
  });

  it("what is chosen stays until the drawer closes", async () => {
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await click(tab("Chép hoặc chia sẻ"));
    await tick("1304");
    expect(tab("Chép hoặc chia sẻ").getAttribute("aria-selected")).toBe("true");
    await openDrawer(2);
    expect(tab("Zalo của sàn").getAttribute("aria-selected")).toBe("true");
  });

  it("shown, copied and sent are one text, in the order ticked, also with half an emoji in the words", async () => {
    await page("BuyerAgent", CONNECTED, ["0601", "0703", "1304"]);
    await choose("[Tên] M");
    write("Chào chị \ud83d");
    const shown = willGet()!;
    expect(shown).toBe(`Chào chị \ufffd\n\n1. ${textOf(2)}\n\n2. ${textOf(0)}\n\n3. ${textOf(1)}`);
    await click(tab("Chép hoặc chia sẻ"));
    expect(words().value, "the words did not come along").toBe("Chào chị \ud83d");
    await click(button("Chép tất cả"));
    expect(copied).toEqual([shown]);
    await click(tab("Zalo của sàn"));
    await click(button("Gửi 3 căn cho [Tên] M"), 3_000);
    expect(sent()).toHaveLength(1);
    expect(sent()[0]).toMatchObject({
      listingIds: ["u3", "u1", "u2"],
      digest: await messageDigest(shown),
    });
  });

  it("the words were written over another number of units: it says so, and the ready sentence is one press away", async () => {
    await page("BuyerAgent", CONNECTED, ["0601", "0703", "1304"]);
    await choose("[Tên] M");
    await click(button(/^Bỏ căn 0703/));
    expect(words().value, "the ready sentence counts by itself").toContain("2 căn");
    expect(panel().textContent).not.toContain("Xem lại lời nhắn");
    write("Ba căn này hợp với chị");
    await click(button(/^Bỏ căn 1304/));
    expect(panel().textContent).toContain("Tin còn 1 căn. Xem lại lời nhắn.");
    await click(button("Dùng câu có sẵn"));
    expect(words().value).toBe("Em gửi anh/chị 1 căn phù hợp:");
    expect(panel().textContent).not.toContain("Xem lại lời nhắn");
  });

  it("words written before anybody was chosen are for whoever is chosen first, and for nobody after", async () => {
    await page("BuyerAgent", CONNECTED, ["0703"]);
    write("Chào anh chị");
    await choose("[Tên] M");
    expect(words().value, "the words were lost as a buyer was chosen").toBe("Chào anh chị");
    await choose("[Tên] M2");
    expect(words().value).toBe("Em gửi anh/chị 1 căn phù hợp:");
  });

  it("words for one buyer do not go on to the next, and can be taken back", async () => {
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await choose("[Tên] M");
    write("Chào chị [Tên] M");
    await choose("[Tên] M2");
    expect(words().value).toBe("Em gửi anh/chị 1 căn phù hợp:");
    await click(button("Lấy lại lời vừa viết"));
    expect(words().value).toBe("Chào chị [Tên] M");
  });

  it("a unit changed before the press: its new text stands in both lanes, and the next press sends it", async () => {
    await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
    await choose("[Tên] M");
    answers[SEND] = {
      httpStatus: 409,
      error: "conflict",
      why: "units-moved",
      units: [
        { listingId: "u1", copyText: "Căn hộ giá mới" },
        { listingId: "u2", copyText: textOf(1) },
      ],
    };
    await click(button("Gửi 2 căn cho [Tên] M"), 3_000);
    expect(foot()).toContain("Căn 0703 vừa đổi. Xem lại tin rồi bấm «Gửi».");
    expect(willGet()).toContain("1. Căn hộ giá mới");
    await click(tab("Chép hoặc chia sẻ"));
    expect(panel().querySelector('[data-slot="copy-unit-text"]')!.textContent).toBe(
      "Căn hộ giá mới",
    );
    await click(tab("Zalo của sàn"));
    answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
    await click(button("Gửi 2 căn cho [Tên] M"), 3_000);
    expect(foot()).toContain("Đã chuyển 2 căn cho [Tên] M.");
  });

  it("not to be written to: the way to the copy keeps the words and takes the keyboard along", async () => {
    answers["GET /relations/m"] = { offer: OFFER, relation: { ...view(), buyer: true } };
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await choose("[Tên] M");
    write("Chị xem giúp em");
    await click(button("Sang «Chép hoặc chia sẻ»"));
    expect(document.activeElement).toBe(tab("Chép hoặc chia sẻ"));
    expect(words().value).toBe("Chị xem giúp em");
  });

  it("nobody knows the end, the drawer is closed and opened again: the same press is the same message", async () => {
    answers[SEND] = "broken";
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await choose("[Tên] M");
    await click(button("Gửi 1 căn cho [Tên] M"), 60_000);
    expect(foot()).toContain("Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.");
    act(() => window.history.back());
    await pass(1_000);
    await openDrawer(1);
    answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
    await click(button("Gửi 1 căn cho [Tên] M"), 3_000);
    expect(
      new Set(sent().map(({ requestId }) => requestId)).size,
      "it became another message",
    ).toBe(1);
  });
});

describe("the other lane is opened while a message is on its way (E2)", () => {
  const COPY = "Chép hoặc chia sẻ";
  const GO = "Gửi 1 căn cho [Tên] M";
  const going = async (typed?: string) => {
    answers["GET /tasks/t"] = { state: "going" };
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await choose("[Tên] M");
    const sample = words().value;
    if (typed) write(typed);
    await click(button(GO));
    expect(foot(), "the scene: it is not on its way").toBe("Đang gửi…");
    return sample;
  };
  const goes = async (state = "done") => {
    answers["GET /tasks/t"] = { state, ...(state === "not-done" && { why: "refused" }) };
    await pass(4_000);
  };

  it.each([
    ["the words the drawer opened with", undefined],
    ["words of their own", "Chị xem"],
  ])("sent with %s: what is typed there since stays", async (_, typed) => {
    await going(typed);
    await click(tab(COPY));
    write("Riêng cho nhóm");
    await goes();
    expect(words().value, "what was typed meanwhile is gone").toBe("Riêng cho nhóm");
    await click(tab("Zalo của sàn"));
    expect(words().value, "what was typed meanwhile is gone").toBe("Riêng cho nhóm");
    expect(foot(), "what became of the message is not said").toContain("Đã chuyển 1 căn");
  });

  it("nothing typed there: the words that went are put away, and can be taken back", async () => {
    const sample = await going("Chị xem");
    await click(tab(COPY));
    await goes();
    expect(words().value, "the words of a message that went are still there").toBe(sample);
    await click(tab("Zalo của sàn"));
    await click(button("Lấy lại lời vừa viết"));
    expect(words().value, "the words put away cannot be taken back").toBe("Chị xem");
  });

  it("nothing typed there, and it did not go: its words stay", async () => {
    await going("Chị xem");
    await click(tab(COPY));
    await goes("not-done");
    expect(words().value, "the words of a message that did not go are gone").toBe("Chị xem");
  });

  it("the same words, by now to nobody: they stay", async () => {
    await going("Chị xem");
    await act(
      async () =>
        void fireEvent.change(screen.getByRole<HTMLInputElement>("combobox"), {
          target: { value: "" },
        }),
    );
    write("Chị xem");
    await click(tab(COPY));
    await goes();
    expect(words().value, "words written to nobody yet were taken").toBe("Chị xem");
  });

  it.each([
    ["the words the drawer opened with", undefined, undefined],
    ["words of their own", "Chị xem", undefined],
    ["words changed there since", "Chị xem", "Riêng cho nhóm"],
    ["the first words, changed there since", undefined, "Riêng cho nhóm"],
  ])("refused with %s: that is said on coming back", async (_, typed, since) => {
    let answer = (_: Awaited<Answers[string]>) => {};
    const later = new Promise((done) => (answer = done));
    answers[SEND] = (() => later) as unknown as Answers[string];
    await page("BuyerAgent", CONNECTED, ["0703"]);
    await choose("[Tên] M");
    if (typed) write(typed);
    await click(button(GO));
    expect(foot(), "the scene: it is not on its way").toBe("Đang gửi…");
    await click(tab(COPY));
    if (since) write(since);
    answer({ httpStatus: 409, why: "locked" });
    await pass(4_000);
    await click(tab("Zalo của sàn"));
    const said = "Chưa nhắn được cho khách này." + "Sang «Chép hoặc chia sẻ»";
    expect(foot(), "nothing went, and nobody says so").toBe(said);
    write("Chị xem ạ");
    expect(foot(), "said above a button that works").not.toContain("Chưa nhắn được");
    button(GO);
  });

  it("the same words, by now to another buyer: they stay", async () => {
    await going("Chị xem");
    await choose("[Tên] M2");
    write("Chị xem");
    await click(tab(COPY));
    await goes();
    expect(words().value, "the words to another buyer were taken").toBe("Chị xem");
  });
});

describe("a message composed again (E3)", () => {
  const card = (position: number, listingId: string, code: string, moved?: string) => ({
    ...{ position, listingId, code },
    ...(moved && { moved }),
  });
  const ONE = "GET /sent/e%201";
  const message = (...cards: ReturnType<typeof card>[]) => ({
    ...{ entryId: "e 1", conversationId: "talk-x", contactId: "m", buyer: "[Tên] M" },
    ...{
      units: cards.length,
      outcome: "not-sent",
      why: "unit-changed",
      text: "x",
      words: "x",
      cards,
    },
  });
  const asked = () => door.to(ONE).length;
  /** The way the person comes: the address of the button itself, never one written by hand. */
  const come = async (
    role: Role = "BuyerAgent",
    people: Read | null = CONNECTED,
    ready = () => {},
  ) => {
    const button = render(
      <SessionRoles roles={["BuyerAgent"]}>
        <ComposeAgain entryId="e 1" size="sm" />
      </SessionRoles>,
    );
    const href = screen.getByRole("link", { name: "Soạn lại" }).getAttribute("href")!;
    button.unmount();
    window.history.replaceState(null, "", href);
    ready();
    return page(role, people, []);
  };
  /**
   * What the router of Next.js 16.4 does with the address (app-router.js): a write with its own state in it is one it does not hear of;
   * any other it takes over a moment later, here late enough for a drawer that does not wait to be open by then; and each time it takes one over, or reads the page again, it writes the address it holds.
   */
  const withRouter = () => {
    const write = window.history.replaceState.bind(window.history);
    const OWN = { __NA: true };
    const writeOwn = () => write(OWN, "", `/inventory${router.search}`);
    router.search = window.location.search;
    writeOwn();
    vi.spyOn(window.history, "replaceState").mockImplementation((state, unused, url) => {
      write(state?.__NA ? state : OWN, unused, url);
      if (state?.__NA) return;
      const { search } = window.location;
      setTimeout(() => {
        router.search = search;
        writeOwn();
        for (const change of router.hear) change();
      }, 200);
    });
    return { readAgain: writeOwn };
  };
  const ticked = () =>
    screen
      .getAllByRole<HTMLInputElement>("checkbox")
      .filter(({ checked }) => checked)
      .map((box) => box.getAttribute("aria-label"));
  const buyer = () => screen.getByRole<HTMLInputElement>("combobox").value;

  it("opens the drawer on its buyer and its units as they are now, and sends nothing", async () => {
    answers[ONE] = message(
      card(1, "u3", "0601"),
      card(2, "x1", "0905", "unit-not-active"),
      card(3, "u1", "0703", "unit-changed"),
    );
    await come();
    expect(panel(), "composing again opened nothing").not.toBeNull();
    expect(buyer(), "not on the buyer of the message").toBe("[Tên] M");
    expect(willGet()).toContain(`1. ${textOf(2)}\n\n2. ${textOf(0)}`);
    expect(panel().querySelector('[data-slot="send-excluded"]')!.textContent).toContain("0905");
    expect(button("Gửi 2 căn cho [Tên] M")).toBeTruthy();
    expect(sent()).toEqual([]);
  });

  it("opens once: neither a reload nor coming back opens it again", async () => {
    answers[ONE] = message(card(1, "u1", "0703"));
    const first = await come();
    expect(panel(), "composing again opened nothing").not.toBeNull();
    first.unmount();
    await page("BuyerAgent", CONNECTED, []);
    expect(panel(), "opened again by itself").toBeNull();
    expect(asked()).toBe(1);
    expect(window.location.search).not.toContain("compose");
  });

  it("the router forgets the message too: it neither closes the drawer nor brings the message back when the page is read again", async () => {
    answers[ONE] = message(card(1, "u1", "0703"));
    let next!: ReturnType<typeof withRouter>;
    await come("BuyerAgent", CONNECTED, () => (next = withRouter()));
    await pass(1_000);
    expect(
      panel(),
      "the drawer is not open once the router has written its address",
    ).not.toBeNull();
    expect(window.location.search).toContain("gui=1");
    next.readAgain();
    expect(window.location.search, "the router brought the message back").not.toContain("compose");
  });

  it("none of its units may go: the drawer says why of each, and has nothing to send", async () => {
    answers[ONE] = message(card(1, "x1", "0905", "unit-not-active"));
    await come();
    expect(panel(), "composing again opened nothing").not.toBeNull();
    expect(buyer()).toBe("[Tên] M");
    expect(panel().querySelector('[data-slot="send-excluded"]')!.textContent).toContain("0905");
    expect(screen.queryByRole("button", { name: /^Gửi \d/ })).toBeNull();
  });

  it.each([
    ["one of them", [card(1, "gone", ""), card(2, "u1", "0703")], 1],
    ["all of them", [card(1, "gone", "")], 0],
  ] as const)("%s was removed from the brokerage: said by its number", async (_, cards, left) => {
    answers[ONE] = message(...cards);
    await come();
    expect(panel(), "composing again opened nothing").not.toBeNull();
    expect(foot()).toContain("Đã bỏ số 1 (đã xoá khỏi sàn) — không gửi được.");
    expect(screen.queryAllByRole("button", { name: /^Gửi \d/ })).toHaveLength(left);
  });

  it("one is offered no more under its old listing: said by its code, and not that it was removed", async () => {
    answers[ONE] = message(card(1, "earlier", "0812"), card(2, "u1", "0703"));
    await come();
    expect(foot()).toContain("Đã bỏ 0812 (không còn đang chào) — không gửi được.");
    expect(button("Gửi 1 căn cho [Tên] M")).toBeTruthy();
  });

  it("answered after they began to tick: what they ticked stays, and its buyer is not chosen for it", async () => {
    let answer!: (message: object) => void;
    answers[ONE] = () => new Promise<object>((done) => (answer = done));
    await come();
    await tick("1304");
    answer(message(card(1, "u1", "0703")));
    await pass();
    expect(ticked(), "their own pick was taken away").toEqual([SEND_COPY.pickLabel("1304", "căn")]);
    expect(panel()).toBeNull();
    await openDrawer(1);
    expect(buyer(), "the buyer of another message").toBe("");
  });

  it.each([404, 403, 500, "broken"] as const)(
    "not to be read (%s): the page as ever",
    async (no) => {
      answers[ONE] = no;
      await come();
      await pass(5_000);
      expect(asked(), "the scene: nobody asked for the message").toBeGreaterThan(0);
      expect(panel()).toBeNull();
      expect(ticked()).toEqual([]);
      expect(window.location.search).toBe("");
    },
  );

  it.each(ROLES)(
    "%s: the button stands exactly for whoever it opens the drawer for",
    async (role) => {
      answers[ONE] = message(card(1, "u1", "0703"));
      const drawn = render(
        <SessionRoles roles={[role]}>
          <ComposeAgain entryId="e 1" size="sm" />
        </SessionRoles>,
      );
      const stands = screen.queryByRole("link", { name: "Soạn lại" }) !== null;
      drawn.unmount();
      await come(role);
      expect(stands, "a button that leads nowhere, or no way to a drawer that opens").toBe(
        panel() !== null,
      );
    },
  );

  it.each(["ListAgent", "CompanyAdmin"] as const)(
    "%s, who may not send: not even asked for",
    async (role) => {
      answers[ONE] = message(card(1, "u1", "0703"));
      await come(role);
      expect(asked(), "asked for by somebody who may not send").toBe(0);
      expect(panel()).toBeNull();
    },
  );
});

describe("the keyboard goes out of the drawer, into the grid beside it", () => {
  const TYPED = "Căn này hợp với anh chị.";
  const question = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
  const record = () => screen.queryByTestId("record")?.textContent;
  beforeEach(() => {
    tallGridViewport();
    Element.prototype.scrollIntoView ??= () => {};
    vi.stubGlobal("innerWidth", 1440);
    vi.stubGlobal("matchMedia", (query: string) => ({
      ...{ matches: false, media: query, onchange: null, dispatchEvent: () => false },
      ...{ addEventListener: () => {}, removeEventListener: () => {} },
    }));
  });
  const open = async () => {
    await page("BuyerAgent", CONNECTED, [], false, <WideGrid />);
    await click(screen.getByText("tích 0703"));
    await openDrawer(1);
    await choose("[Tên] M");
  };
  /** `Tab` past the last button of the drawer comes to the grid, which takes the next one as a step to a unit. */
  const tabIntoTheGrid = async () => {
    const grid = screen.getByRole("grid", { name: "Vùng" });
    act(() => grid.focus());
    await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Tab" }));
    // A question is read first: its answer that drops something takes no press made as it comes up.
    await pass(1_000);
  };

  it("words nobody has sent: it asks; who stays has the drawer and the words as they were", async () => {
    await open();
    write(TYPED);
    for (const time of ["the first time", "after staying once"]) {
      await tabIntoTheGrid();
      expect(question(), `the words were dropped without asking, ${time}`).not.toBeNull();
      expect(record(), "the record took the place of the drawer before the answer").toBeUndefined();
      await click(button(FRAME_COPY.discard.stay));
      expect(question()).toBeNull();
      expect(words().value, "staying lost the words").toBe(TYPED);
      expect(
        screen.queryByRole("button", { name: "Gửi 1 căn cho [Tên] M" }),
        "staying lost the buyer",
      ).not.toBeNull();
    }
    await tabIntoTheGrid();
    await click(button(FRAME_COPY.discard.discard));
    expect(record(), "leaving did not go on to the unit").toBeDefined();
    expect(sent(), "a message went by itself").toEqual([]);
  });

  it("words nobody has touched: the record of the unit comes at once", async () => {
    await open();
    await tabIntoTheGrid();
    expect(question(), "asked though nothing would be lost").toBeNull();
    expect(record(), "the grid did not take the step").toBeDefined();
  });
});
