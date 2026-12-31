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
import type { SendEnd } from "@/modules/messaging/ui/send/send";
import type { CardStop, NotSentReason } from "@/modules/messaging/conversation";
import type { RelationView, ZaloPeople as Read } from "@/modules/messaging/relation";
import type { PlaceRefusal } from "@/modules/messaging/tasks";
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

  /** Two units on their way to M; one of them is taken out on the other lane before the answer comes. */
  const oneTakenOut = async (answer: Answers[string]) => {
    let come = (_: Awaited<Answers[string]>) => {};
    const later = new Promise((done) => (come = done));
    answers[SEND] = (() => later) as unknown as Answers[string];
    await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
    await choose("[Tên] M");
    await click(button("Gửi 2 căn cho [Tên] M"));
    expect(foot(), "the scene: it is not on its way").toBe("Đang gửi…");
    await click(tab(COPY));
    await tick("0703");
    come(answer as Awaited<Answers[string]>);
    await pass(4_000);
    await click(tab("Zalo của sàn"));
  };
  it.each([
    ["sent", "done", "Đã chuyển 2 căn cho [Tên] M."],
    ["not sent", "not-done", "Chưa đi: Zalo từ chối tin này."],
  ])("%s, and a unit was taken out there: what became of both is said", async (_, state, said) => {
    answers["GET /tasks/t"] = { state, ...(state === "not-done" && { why: "refused" }) };
    await oneTakenOut({ httpStatus: 201, taskId: "t", entryId: "e" });
    expect(
      foot(),
      "the next message is offered, and nobody says what became of this one",
    ).toContain(said);
    button(GO);
  });
  it("refused, and a unit was taken out there: that is said on coming back", async () => {
    await oneTakenOut({ httpStatus: 409, why: "locked" });
    expect(foot(), "nothing went, and nobody says so").toBe(
      "Chưa nhắn được cho khách này." + "Sang «Chép hoặc chia sẻ»",
    );
  });

  it.each([
    ["sent", { httpStatus: 201, taskId: "t", entryId: "e" }],
    ["refused after the drawer was closed", { httpStatus: 409, why: "locked" }],
  ])(
    "%s, and the drawer opens for other units: nothing is said of the ones before",
    async (_, answer) => {
      let come = (_: Awaited<Answers[string]>) => {};
      const later = new Promise((done) => (come = done));
      answers[SEND] = (() => later) as unknown as Answers[string];
      await page("BuyerAgent", CONNECTED, ["0703"]);
      await choose("[Tên] M");
      await click(button(GO));
      act(() => window.history.back());
      await pass();
      expect(panel(), "the scene: the drawer did not close").toBeNull();
      come(answer as Awaited<Answers[string]>);
      await pass(4_000);
      await tick("0703");
      await tick("1304");
      await openDrawer(1);
      button(GO);
      expect(foot(), "it speaks of units that are not here").not.toMatch(
        /Đã chuyển|Chưa nhắn được/,
      );
    },
  );

  it("the same words, by now to another buyer: they stay", async () => {
    await going("Chị xem");
    await choose("[Tên] M2");
    write("Chị xem");
    await click(tab(COPY));
    await goes();
    expect(words().value, "the words to another buyer were taken").toBe("Chị xem");
  });
});

describe("a customer never gets a unit twice without the person knowing (E6)", () => {
  const SENT = { httpStatus: 201, taskId: "t", entryId: "e" };
  const TWO = "Gửi 2 căn cho [Tên] M";
  const UNSURE = "Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.";
  const MAYBE = "Chưa rõ tin đã đi chưa.";
  const WENT = "Đã chuyển 2 căn cho [Tên] M.";
  const offers = (name: string | RegExp) => screen.queryByRole("button", { name }) !== null;
  const ids = () => new Set(sent().map(({ requestId }) => requestId)).size;
  const reopen = async (n: number, ...codes: string[]) => {
    act(() => window.history.back());
    await pass(1_000);
    expect(panel(), "the scene: the drawer did not close").toBeNull();
    for (const code of codes) await tick(code);
    await openDrawer(n);
  };
  /** Two units to M, by one press that ends in `answer`. */
  const pressed = async (answer: Answers[string]) => {
    answers[SEND] = answer;
    await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
    await choose("[Tên] M");
    await click(button(TWO), answer === "broken" ? 60_000 : 4_000);
    expect(foot(), "the scene: another end").toContain(answer === "broken" ? UNSURE : WENT);
    answers[SEND] = SENT;
  };
  const again = async (name = TWO) => click(button(name), 4_000);

  /** Ways that come back to the same units, words and buyer. */
  const SAME: [string, () => Promise<unknown>][] = [
    [
      "the other lane and back",
      async () => {
        await click(tab("Chép hoặc chia sẻ"));
        await click(tab("Zalo của sàn"));
      },
    ],
    [
      "another buyer and back",
      async () => {
        await choose("[Tên] M2");
        await choose("[Tên] M");
      },
    ],
    ["closed and opened again", () => reopen(2)],
    [
      "a unit taken out on the other lane and ticked again",
      async () => {
        await click(tab("Chép hoặc chia sẻ"));
        await tick("1304");
        await reopen(2, "1304");
      },
    ],
  ];
  it.each(SAME)("nobody knows the end, %s: a press is still the same message", async (_, way) => {
    await pressed("broken");
    const before = sent().length;
    await way();
    expect(foot(), "it is not said that the end is unknown").toContain(UNSURE);
    await again();
    expect(sent().length, "the scene: nothing was pressed").toBeGreaterThan(before);
    expect(ids(), "it became another message").toBe(1);
    expect(foot()).toContain(WENT);
  });
  it.each(SAME.slice(0, 2))(
    "sent, %s: it is said, and the same message is not offered",
    async (_, way) => {
      await pressed(SENT);
      await way();
      expect(foot(), "nobody says that it went").toContain(WENT);
      expect(offers(/^Gửi \d/), "the same message is offered again").toBe(false);
      expect(sent()).toHaveLength(1);
    },
  );

  /** AC-6: once its end was seen, the next press is a new message, though the units, the words and the buyer are the same. */
  const LATER: [string, () => Promise<unknown>][] = [
    ...SAME.slice(2),
    [
      "closed, opened for another unit, and opened for the same ones again",
      async () => {
        await click(tab("Chép hoặc chia sẻ"));
        await tick("0703");
        await tick("1304");
        await reopen(1, "0601");
        await click(tab("Chép hoặc chia sẻ"));
        await tick("0601");
        await reopen(2, "0703", "1304");
      },
    ],
  ];
  it.each(
    LATER.flatMap(([name, way]) => [
      ["sent", name, way, { state: "done" }, WENT] as const,
      ["nobody can tell", name, way, { state: "unclear" }, MAYBE] as const,
    ]),
  )(
    "%s, %s: it is said above the button, and a press is a new message",
    async (_, _name, way, end, said) => {
      answers["GET /tasks/t"] = end;
      answers[SEND] = SENT;
      await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
      await choose("[Tên] M");
      await click(button(TWO), 4_000);
      expect(foot(), "the scene: another end").toContain(said);
      expect(offers(TWO), "the button stands there though the drawer never closed").toBe(false);
      await way();
      expect(foot(), "nobody says what became of the one before").toContain(said);
      expect(offers(TWO), "what was read once keeps the button away").toBe(true);
      const before = ids();
      await again();
      expect(ids(), "the press is still the message before").toBe(before + 1);
      expect(sent(), "one press became two messages").toHaveLength(before + 1);
    },
  );

  /** Every end after which the customer has nothing: the answer to the press, what the task says, the sentence. */
  const NOTHING_WENT: [string, Answers[string], object | null, string][] = [
    ["refused", { httpStatus: 409, why: "locked" }, null, "Chưa nhắn được cho khách này."],
    ["not sent", SENT, { state: "not-done", why: "refused" }, "Chưa đi: Zalo từ chối tin này."],
    [
      "no longer theirs to write to",
      { httpStatus: 404, why: "not-found" },
      null,
      "Bạn không còn gửi được cho khách này.",
    ],
    [
      "about a unit that changed",
      {
        httpStatus: 409,
        why: "units-moved",
        units: [{ listingId: "u1", copyText: "Căn hộ giá mới" }],
      },
      null,
      "Căn 0703 vừa đổi.",
    ],
  ];
  it.each(NOTHING_WENT)(
    "%s: it stands there until the drawer closes, and the next opening offers the same message",
    async (_, answer, end, said) => {
      if (end) answers["GET /tasks/t"] = end as Answers[string];
      answers[SEND] = answer;
      await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
      await choose("[Tên] M");
      await click(button(TWO), 4_000);
      for (const way of ["the other lane and back", "another buyer and back"]) {
        await SAME.find(([name]) => name === way)![1]();
        expect(foot(), `${way}: nobody says that nothing went`).toContain(said);
      }
      await reopen(2);
      expect(foot(), "an answer they have read is said again").not.toContain(said);
      expect(offers(TWO), "what was read once keeps the button away").toBe(true);
      const before = ids();
      await again();
      expect(ids(), "the scene: nothing was sent again").toBe(before + 1);
    },
  );

  it.each(
    NOTHING_WENT.flatMap(([name, ...rest]) =>
      ([[], ["1304"]] as const).map((left) => [name, left.length, left, ...rest] as const),
    ),
  )(
    "two presses with other words nobody answered, then the second is %s; %i unit left out: the first is not forgotten",
    async (_, fewer, left, answer, end) => {
      answers[SEND] = "broken";
      await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
      await choose("[Tên] M");
      write("Lời một");
      await click(button(TWO), 60_000);
      write("Lời hai");
      await pass();
      await click(button(TWO), 60_000);
      expect(ids(), "the scene: they are not two messages").toBe(2);
      if (end) answers["GET /tasks/t"] = end as Answers[string];
      answers[SEND] = answer;
      await click(button(TWO), 4_000);
      if (fewer > 0) await reopen(2 - fewer, ...left);
      else {
        write("Lời ba");
        await pass();
      }
      expect(offers(/^Gửi \d+ căn cho/), "the scene: nothing is offered").toBe(true);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
    },
  );

  it.each(NOTHING_WENT)(
    "nobody can tell of the first, nobody answered the second, which is then %s: the first is not forgotten",
    async (_, answer, end) => {
      answers["GET /tasks/t"] = { state: "unclear" };
      answers[SEND] = SENT;
      await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
      await choose("[Tên] M");
      write("Lời một");
      await click(button(TWO), 4_000);
      expect(foot(), "the scene: somebody can tell").toContain(MAYBE);
      answers[SEND] = "broken";
      write("Lời hai");
      await pass(1_000);
      await click(button(TWO), 60_000);
      expect(ids(), "the scene: they are not two messages").toBe(2);
      if (end) answers["GET /tasks/t"] = end as Answers[string];
      answers[SEND] = answer;
      await click(button(TWO), 4_000);
      write("Lời ba");
      await pass();
      expect(offers(/^Gửi \d+ căn cho/), "the scene: nothing is offered").toBe(true);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
    },
  );

  describe("a message went, and what comes after it does not make that forgotten", () => {
    const THREE = "Gửi 3 căn cho [Tên] M";
    const NO = { httpStatus: 409, why: "locked" };
    it.each(NOTHING_WENT)("the next one, with a unit more: %s", async (_, answer, end, said) => {
      await pressed(SENT);
      await reopen(3, "0601");
      if (end) answers["GET /tasks/t"] = end as Answers[string];
      answers[SEND] = answer;
      await again(THREE);
      expect(foot(), "the scene: another end").toContain(said);
      await reopen(3);
      expect(offers(THREE), "the scene: nothing is offered").toBe(true);
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });
    it("the same units with other words, refused", async () => {
      await pressed(SENT);
      write("Chị xem thêm");
      await pass(1_000);
      answers[SEND] = NO;
      await again();
      expect(foot(), "the scene: it was not refused").toContain("Chưa nhắn được");
      await reopen(2);
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });
    it("the drawer opened for other units meanwhile", async () => {
      await pressed(SENT);
      await click(tab("Chép hoặc chia sẻ"));
      await tick("0703");
      await tick("1304");
      await reopen(1, "0601");
      expect(foot(), "it speaks of units that are not here").not.toContain("Đã chuyển");
      await reopen(3, "0703", "1304");
      expect(offers(THREE), "the scene: nothing is offered").toBe(true);
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });
    it("another unit went by itself: both are said to have gone", async () => {
      await pressed(SENT);
      await click(tab("Chép hoặc chia sẻ"));
      await tick("0703");
      await tick("1304");
      await reopen(1, "0601");
      await again("Gửi 1 căn cho [Tên] M");
      await click(tab("Chép hoặc chia sẻ"));
      await tick("0601");
      await reopen(2, "0703", "1304");
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });
    it("one before it that nobody knows the end of is still said beside it", async () => {
      await pressed("broken");
      await click(tab("Chép hoặc chia sẻ"));
      await tick("0703");
      await tick("1304");
      await reopen(1, "0601");
      await again("Gửi 1 căn cho [Tên] M");
      await reopen(3, "0703", "1304");
      expect(foot(), "that the last one went hides the one before").toContain(MAYBE);
      expect(foot(), "a unit comes twice, and nobody says so").toContain("Đã chuyển 1 căn");
    });
    it("the next one with the same units, and nobody knows its end until another screen shows it", async () => {
      await pressed(SENT);
      write("Chị xem thêm");
      await pass(1_000);
      answers[SEND] = "broken";
      await click(button(TWO), 60_000);
      await reopen(3, "0601");
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
    });
  });

  it("it did not go, while the drawer spoke of another message: it is read only once it was on the screen", async () => {
    answers["GET /tasks/t"] = { state: "not-done", why: "refused" };
    await pressed("broken");
    write("Chị xem thêm");
    await pass(1_000);
    let come = (_: Awaited<Answers[string]>) => {};
    const later = new Promise((done) => (come = done));
    answers[SEND] = (() => later) as unknown as Answers[string];
    await click(button(TWO));
    await click(tab("Chép hoặc chia sẻ"));
    come(SENT as Awaited<Answers[string]>);
    await pass(4_000);
    await reopen(2);
    expect(foot(), "the scene: the message before is not the one spoken of").toContain(UNSURE);
    await reopen(2);
    write("Chị xem nữa");
    expect(foot(), "it did not go, and nobody ever said so").toContain("Chưa đi");
  });

  /** Ways to another message with a unit of the one before in it. */
  const OTHER: [string, string, () => Promise<unknown>][] = [
    ["a unit is taken out", "Gửi 1 căn cho [Tên] M", () => click(button(/^Bỏ căn 1304/))],
    [
      "a unit is taken out on the other lane",
      "Gửi 1 căn cho [Tên] M",
      async () => {
        await click(tab("Chép hoặc chia sẻ"));
        await tick("1304");
        await click(tab("Zalo của sàn"));
      },
    ],
    ["a unit is added", "Gửi 3 căn cho [Tên] M", () => reopen(3, "0601")],
    ["closed, and opened without one of them", "Gửi 1 căn cho [Tên] M", () => reopen(1, "1304")],
  ];
  it.each(OTHER)(
    "nobody knows the end, and %s: the warning stands above the button",
    async (_, name, way) => {
      await pressed("broken");
      const before = ids();
      await way();
      expect(offers(name), "the scene: the other message is not offered").toBe(true);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
      expect(foot(), "another message is said to count once").not.toContain(UNSURE);
      await again(name);
      expect(ids(), "another message under the id of the one before").toBe(before + 1);
    },
  );
  it.each(OTHER)("sent, and %s: that it went stands above the button", async (_, name, way) => {
    await pressed(SENT);
    await way();
    expect(offers(name), "the scene: the other message is not offered").toBe(true);
    expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
  });
  it("sent after the drawer was closed, and a unit is added: that it went stands above the button", async () => {
    let come = (_: Awaited<Answers[string]>) => {};
    const later = new Promise((done) => (come = done));
    answers[SEND] = (() => later) as unknown as Answers[string];
    await page("BuyerAgent", CONNECTED, ["0703", "1304"]);
    await choose("[Tên] M");
    await click(button(TWO));
    act(() => window.history.back());
    await pass();
    come(SENT as Awaited<Answers[string]>);
    await pass(4_000);
    await tick("0601");
    await openDrawer(3);
    expect(offers("Gửi 3 căn cho [Tên] M"), "the scene: nothing is offered").toBe(true);
    expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
  });
  it.each([
    ["nobody knows the end", "broken"],
    ["sent", SENT],
  ] as const)(
    "%s, and another buyer is chosen: nothing of it is said to them",
    async (_, answer) => {
      await pressed(answer as Answers[string]);
      await choose("[Tên] M2");
      expect(foot(), "said of a buyer who was sent nothing").not.toMatch(/Đã chuyển|Chưa rõ/);
      expect(offers("Gửi 2 căn cho [Tên] M2")).toBe(true);
    },
  );

  const late = async (...codes: string[]) => {
    let come = (_: Awaited<Answers[string]>) => {};
    const later = new Promise((done) => (come = done));
    answers[SEND] = (() => later) as unknown as Answers[string];
    await page("BuyerAgent", CONNECTED, codes);
    await choose("[Tên] M");
    await click(button(`Gửi ${codes.length} căn cho [Tên] M`));
    expect(foot(), "the scene: it is not on its way").toBe("Đang gửi…");
    return async (answer: object) => {
      come(answer as Awaited<Answers[string]>);
      await pass(4_000);
    };
  };
  const NO = { httpStatus: 409, why: "locked" };
  const ONE = "Gửi 1 căn cho [Tên] M";
  it("refused while another buyer was chosen and the drawer closed: it says nothing of other units in the next one", async () => {
    const come = await late("0703");
    await choose("[Tên] M2");
    act(() => window.history.back());
    await pass();
    await come(NO);
    await tick("0703");
    await tick("1304");
    await openDrawer(1);
    await choose("[Tên] M");
    expect(offers(ONE), "a refusal of other units took the place of the button").toBe(true);
    expect(foot()).not.toContain("Chưa nhắn được");
  });
  it("sent to one buyer, then the drawer opens for other units on another: nothing is said of the ones before", async () => {
    await (
      await late("0703")
    )(SENT);
    await choose("[Tên] M2");
    act(() => window.history.back());
    await pass();
    await tick("0703");
    await tick("1304");
    await openDrawer(1);
    await choose("[Tên] M");
    expect(offers(ONE), "the scene: nothing is offered").toBe(true);
    expect(foot(), "it speaks of units that are not here").not.toContain("Đã chuyển");
  });
  it("the browser's way forward brings the drawer back on other units: it is another opening", async () => {
    const come = await late("0703");
    act(() => window.history.back());
    await pass();
    await come(NO);
    await tick("0703");
    await tick("1304");
    act(() => window.history.forward());
    await pass(1_000);
    expect(panel(), "the scene: the drawer did not come back").not.toBeNull();
    expect(offers(ONE), "a refusal of other units took the place of the button").toBe(true);
  });
  it.each([
    ["sent", { state: "done" }, "Đã chuyển 1 căn"],
    ["nobody can tell", { state: "unclear" }, MAYBE],
  ])(
    "%s, and every unit is changed for another on the other lane: it is said all the same",
    async (_, end, said) => {
      answers["GET /tasks/t"] = end;
      const come = await late("0703");
      await click(tab("Chép hoặc chia sẻ"));
      await tick("1304");
      await tick("0703");
      await come(SENT);
      await click(tab("Zalo của sàn"));
      expect(foot(), "nobody says what became of the message").toContain(said);
    },
  );

  it("its end comes on the other lane of a drawer opened since, and a unit was taken out there: it is said", async () => {
    const come = await late("0703", "1304");
    await reopen(2);
    expect(foot(), "the scene: it is not on its way").toBe("Đang gửi…");
    await click(tab("Chép hoặc chia sẻ"));
    await tick("1304");
    answers["GET /tasks/t"] = { state: "not-done", why: "refused" };
    await come(SENT);
    await click(tab("Zalo của sàn"));
    expect(foot(), "nobody says what became of the message").toContain("Chưa đi");
  });

  describe("half an hour after a press nobody knows the end of", () => {
    /** `asleep`: the page did not run meanwhile, so nothing on it was drawn again. */
    const halfAnHour = async (asleep = false) => {
      const now = Date.now();
      vi.spyOn(Date, "now").mockImplementation(() => now + 31 * 60_000);
      if (!asleep) await pass(31 * 60_000);
    };
    it("a press would be another message: the drawer no longer says that it counts once, and warns", async () => {
      await pressed("broken");
      await halfAnHour();
      expect(foot(), "it promises what the page no longer keeps").not.toContain(UNSURE);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
    });
    it("the words are touched, or the drawer opens again: the warning stays", async () => {
      await pressed("broken");
      await halfAnHour();
      const before = words().value;
      write("Chị xem ạ");
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
      write(before);
      act(() => window.history.back());
      await pass(1_000);
      await openDrawer(2);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
    });
    it("the finger is on the button as the half hour ends: that press sends nothing, the next one is a new message", async () => {
      await pressed("broken");
      const [now, minute] = [Date.now(), 60_000];
      const clock = vi.spyOn(Date, "now");
      clock.mockImplementation(() => now + 29 * minute);
      await pass(29 * minute);
      expect(foot(), "the scene: the half hour is over too soon").toContain(UNSURE);
      const [under, before] = [button(TWO), ids()];
      fireEvent.pointerDown(under);
      clock.mockImplementation(() => now + 31 * minute);
      await pass(2 * minute);
      expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
      expect(button(TWO), "the scene: it is another button by now").toBe(under);
      fireEvent.click(under);
      await pass(4_000);
      expect(ids(), "a press under the promise of the one before became another message").toBe(
        before,
      );
      await click(button(TWO), 4_000);
      expect(ids(), "once the warning is read, the next press is no new message").toBe(before + 1);
    });
    it("the page slept through it: the first press sends nothing, it takes the promise back", async () => {
      await pressed("broken");
      const before = sent().length;
      await halfAnHour(true);
      expect(foot(), "the scene: the page did not sleep").toContain(UNSURE);
      await click(button(TWO), 100);
      expect(sent(), "another message went under the promise of the one before").toHaveLength(
        before,
      );
      expect(foot()).toContain(MAYBE);
      // The warning has only just come up: a press at once is not one of somebody who read it, and is not taken (own-press.ts).
      await pass(1_000);
      await again();
      expect(ids(), "the scene: it is still the same message").toBe(2);
    });
  });

  describe("the person leaves Inventory and comes back", () => {
    /** The frame of the app stays, and with it what was pressed; the page is another one. */
    function App({ here }: { here: boolean }) {
      return (
        <InboxDrafts owner="me">
          <SessionRoles roles={["BuyerAgent"]}>
            {here ? (
              <ZaloPeople people={CONNECTED}>
                <SendToCustomers {...PAGE}>
                  <Grid />
                </SendToCustomers>
              </ZaloPeople>
            ) : (
              <p>màn khác</p>
            )}
          </SessionRoles>
        </InboxDrafts>
      );
    }
    const start = async (answer: Answers[string]) => {
      answers[SEND] = answer;
      const app = render(<App here />);
      await pass();
      for (const code of ["0703", "1304"]) await tick(code);
      await openDrawer(2);
      await choose("[Tên] M");
      await click(button(TWO), 100);
      return app;
    };
    const comeBack = async (app: ReturnType<typeof render>, ...codes: string[]) => {
      await pass(60_000);
      app.rerender(<App here={false} />);
      await pass();
      window.history.replaceState(null, "", "/");
      app.rerender(<App here />);
      await pass();
      for (const code of codes) await tick(code);
      await openDrawer(codes.length);
      await choose("[Tên] M");
    };
    it.each([
      ["one unit fewer", ["0703"]],
      ["the same units in another order", ["1304", "0703"]],
    ])(
      "nobody knows the end, and they tick %s: the warning stands above the button",
      async (_, codes) => {
        await comeBack(await start("broken"), ...codes);
        expect(offers(`Gửi ${codes.length} căn cho [Tên] M`), "the scene: nothing is offered").toBe(
          true,
        );
        expect(foot(), "a unit may come twice, and nobody says so").toContain(MAYBE);
      },
    );
    it("the same units: a press is still the same message, and that is said", async () => {
      await comeBack(await start("broken"), "0703", "1304");
      expect(foot()).toContain(UNSURE);
      answers[SEND] = SENT;
      await again();
      expect(ids(), "it became another message").toBe(1);
    });
    it("it went while they were away, and they tick one unit fewer: that it went stands above the button", async () => {
      let come = (_: Awaited<Answers[string]>) => {};
      const later = new Promise((done) => (come = done));
      const app = await start((() => later) as unknown as Answers[string]);
      app.rerender(<App here={false} />);
      await pass();
      come(SENT as Awaited<Answers[string]>);
      await comeBack(app, "0703");
      expect(offers("Gửi 1 căn cho [Tên] M"), "the scene: nothing is offered").toBe(true);
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });
    it.each(NOTHING_WENT)(
      "%s, and they read it: the same units may be sent again",
      async (_, answer, end, said) => {
        if (end) answers["GET /tasks/t"] = end as Answers[string];
        const app = await start(answer);
        await pass(4_000);
        expect(foot(), "the scene: it was not said").toContain(said);
        await comeBack(app, "0703", "1304");
        expect(foot(), "an answer they have read is said again").not.toContain(said);
        expect(offers(TWO), "what was read once keeps the button away").toBe(true);
      },
    );
    it.each(NOTHING_WENT)(
      "%s while they were away: it is said once, and not in the opening after that",
      async (_, answer, end, said) => {
        if (end) answers["GET /tasks/t"] = end as Answers[string];
        let come = (_: Awaited<Answers[string]>) => {};
        const later = new Promise((done) => (come = done));
        const app = await start((() => later) as unknown as Answers[string]);
        app.rerender(<App here={false} />);
        await pass();
        come(answer as Awaited<Answers[string]>);
        await comeBack(app, "0703", "1304");
        expect(foot(), "nothing went, and nobody says so").toContain(said);
        await reopen(2);
        expect(foot(), "an answer they have read is said again").not.toContain(said);
        expect(offers(TWO), "what was read once keeps the button away").toBe(true);
      },
    );
    /** Every end a message can have, by its type: one that is added and not written here does not compile. */
    const ENDS: Record<SendEnd["is"], { answer: Answers[string]; end?: Answers[string] }> = {
      sent: { answer: SENT },
      "not-sent": { answer: SENT, end: { state: "not-done", why: "refused" } },
      unclear: { answer: SENT, end: { state: "unclear" } },
      unsure: { answer: "broken" },
      moved: {
        answer: {
          httpStatus: 409,
          why: "units-moved",
          units: [{ listingId: "u3", gone: "removed" }],
        },
      },
      "customer-moved": { answer: { httpStatus: 404, why: "not-found" } },
      refused: { answer: { httpStatus: 409, why: "locked" } },
    };
    const WAYS: [string, (app: ReturnType<typeof render>, ...codes: string[]) => Promise<void>][] =
      [
        ["stays", async () => {}],
        [
          "goes to the other lane and back",
          async () => {
            await click(tab("Chép hoặc chia sẻ"));
            await click(tab("Zalo của sàn"));
          },
        ],
        [
          "goes to another buyer and back",
          async () => {
            await choose("[Tên] M2");
            await choose("[Tên] M");
          },
        ],
        [
          "closes the drawer and opens it",
          async () => {
            act(() => window.history.back());
            await pass(1_000);
            const strip = document.querySelector<HTMLElement>('[data-place="strip"]')!;
            // A unit that is gone left the selection: the button counts what is left.
            await click(within(strip).getByRole("button", { name: /^Gửi cho khách/ }));
          },
        ],
        ["leaves the screen and comes back", (app, ...codes) => comeBack(app, ...codes)],
      ];
    /** The law: whenever a press is offered over a unit the customer has, the drawer says that it went. */
    const isSaid = (how: string) => {
      if (offers(/^Gửi \d+ căn cho/))
        expect(foot(), `${how}: a unit comes twice, and nobody says so`).toContain("Đã chuyển");
    };
    it.each(
      (Object.keys(ENDS) as SendEnd["is"][]).flatMap((is) =>
        WAYS.map(([way, go]) => [is, way, go] as const),
      ),
    )(
      "two units went, the next message with one more ends in «%s», and the person %s: that they went is said",
      async (is, way, go) => {
        const app = await start(SENT);
        await pass(4_000);
        await comeBack(app, "0703", "1304", "0601");
        isSaid("the scene");
        const { answer, end } = ENDS[is];
        if (end) answers["GET /tasks/t"] = end;
        answers[SEND] = answer;
        await click(button("Gửi 3 căn cho [Tên] M"), is === "unsure" ? 60_000 : 4_000);
        isSaid("right after it");
        await go(app, "0703", "1304", "0601");
        isSaid(way);
        // A word more makes it another message, whatever stood in place of the button.
        write("Chị xem thêm");
        await pass(1_000);
        expect(offers(/^Gửi \d+ căn cho/), "the scene: nothing is offered").toBe(true);
        isSaid(`${way}, with other words`);
        await comeBack(app, "1304");
        isSaid("one of them alone, later");
        expect(foot(), "one of them alone, later: nobody says so").toContain("Đã chuyển");
      },
    );
    const ids = () => new Set(sent().map(({ requestId }) => requestId)).size;
    /** The finger is on the button while the end of the message comes in. Once they have read it, a press is a new message (AC-6). */
    const pressWhile = async (come: () => Promise<void>, said: string) => {
      const before = ids();
      const under = button(TWO);
      fireEvent.pointerDown(under);
      await come();
      expect(foot(), "nobody says what became of the message").toContain(said);
      if (under.isConnected) fireEvent.click(under);
      await pass(4_000);
      expect(ids(), "the press meant for the message before became a second one").toBe(before);
      expect(foot(), "it is not said any more").toContain(said);
      await click(button(TWO), 4_000);
      expect(ids(), "once it is read, the next press is no new message").toBe(before + 1);
    };
    /** They leave the screen before the answer to the press is there, and open the drawer again on the way back. */
    const leftOnItsWay = async (...codes: string[]) => {
      let come = (_: Awaited<Answers[string]>) => {};
      const later = new Promise((done) => (come = done));
      const app = await start((() => later) as unknown as Answers[string]);
      app.rerender(<App here={false} />);
      await pass();
      window.history.replaceState(null, "", "/");
      app.rerender(<App here />);
      await pass();
      for (const code of codes) await tick(code);
      await openDrawer(codes.length);
      await choose("[Tên] M");
      return async () => {
        answers[SEND] = SENT;
        come(SENT as Awaited<Answers[string]>);
        await pass(4_000);
      };
    };
    it.each([
      ["it went", { state: "done" }, WENT],
      ["nobody can tell", { state: "unclear" }, MAYBE],
    ])(
      "%s, and they learn it in a drawer opened since on the same units: the press on its way down is not a second message, the next one is",
      async (_, end, said) => {
        answers["GET /tasks/t"] = end;
        const come = await leftOnItsWay("0703", "1304");
        await pressWhile(come, said);
      },
    );
    it("words of their own, written again on the way back while the message is on its way: the press meant for it makes no second one", async () => {
      let come = (_: Awaited<Answers[string]>) => {};
      const later = new Promise((done) => (come = done));
      answers[SEND] = (() => later) as unknown as Answers[string];
      const app = render(<App here />);
      await pass();
      for (const code of ["0703", "1304"]) await tick(code);
      await openDrawer(2);
      await choose("[Tên] M");
      write("Chị xem ạ");
      await click(button(TWO));
      app.rerender(<App here={false} />);
      await pass();
      window.history.replaceState(null, "", "/");
      app.rerender(<App here />);
      await pass();
      for (const code of ["0703", "1304"]) await tick(code);
      await openDrawer(2);
      await choose("[Tên] M");
      write("Chị xem ạ");
      await pass();
      await pressWhile(async () => {
        answers[SEND] = SENT;
        come(SENT as Awaited<Answers[string]>);
        await pass(4_000);
      }, WENT);
    });
    /** Two messages to one buyer on their way at once, each answered by itself; then the drawer stands open for one of them again. */
    const twoOnTheirWay = async (
      of: readonly { codes: readonly string[]; words: string | null }[],
      back: { codes: readonly string[]; words: string | null },
    ) => {
      const ways: { id: string; come: () => void }[] = [];
      answers[SEND] = (() => {
        const id = sent().at(-1)!.requestId as string;
        return new Promise((done) =>
          ways.push({ id, come: () => done({ httpStatus: 201, taskId: id, entryId: "e" }) }),
        );
      }) as unknown as Answers[string];
      const app = render(<App here />);
      await pass();
      const compose = async ({ codes, words: own }: typeof back) => {
        for (const code of codes) await tick(code);
        await openDrawer(codes.length);
        await choose("[Tên] M");
        if (own === null) return;
        write(own);
        await pass(1_000);
      };
      for (const one of of) {
        await compose(one);
        await click(button(/^Gửi \d+ căn cho/));
        app.rerender(<App here={false} />);
        await pass();
        window.history.replaceState(null, "", "/");
        app.rerender(<App here />);
        await pass();
      }
      await compose(back);
      return ways;
    };
    const BOTH = ["0703", "1304"];
    const OWN = "Chị xem ạ";
    const PAIRS = [
      ["other words, back on the second", BOTH, null, BOTH, OWN, 1],
      ["other words, back on the first", BOTH, OWN, BOTH, null, 0],
      ["then one unit fewer, back on that one", BOTH, null, ["0703"], null, 1],
      ["then one unit more, back on the first", ["0703"], null, BOTH, null, 0],
    ] as const;
    it.each(
      PAIRS.flatMap((pair) =>
        [
          [0, 1],
          [1, 0],
        ].flatMap((order) =>
          [
            ["done", "done"],
            ["unclear", "done"],
            ["done", "unclear"],
          ].flatMap((ends) =>
            [0, 100].map((apart) => [pair[0], order, ends, apart, pair] as const),
          ),
        ),
      ),
    )(
      "two on their way, %s: they end in the order %j as %j, %i ms apart, and the press on its way down is no third one",
      async (_name, order, ends, apart, [, codes, own, nextCodes, nextOwn, at]) => {
        const both = [
          { codes, words: own },
          { codes: nextCodes, words: nextOwn },
        ];
        const ways = await twoOnTheirWay(both, both[at]!);
        expect(ways, "the scene: both are on their way").toHaveLength(2);
        ways.forEach(({ id }, n) => (answers[`GET /tasks/${id}`] = { state: ends[n] }));
        const under = button(/^Gửi \d+ căn cho/);
        fireEvent.pointerDown(under);
        if (apart === 0)
          await act(async () => {
            for (const n of order) ways[n]!.come();
            await new Promise((done) => setImmediate(done));
          });
        else
          for (const n of order) {
            ways[n]!.come();
            await pass(apart);
          }
        // Let go on whatever stands there by now.
        const now = screen.queryByRole("button", { name: /^Gửi \d+ căn cho/ });
        if (now) fireEvent.click(now);
        // And at once again: nobody has read what came up by then.
        if (now?.isConnected) await click(now, 4_000);
        await pass(4_000);
        expect(ids(), "the press on its way down became a third message").toBe(2);
        expect(foot(), "nobody says what became of them").toMatch(/Đã chuyển|Chưa rõ/);
      },
    );
    it.each([
      ["it went", { state: "done" }],
      ["it did not go", { state: "not-done", why: "refused" }],
    ])(
      "%s, and the drawer opened since is for another unit: it is not said of that one",
      async (_, end) => {
        answers["GET /tasks/t"] = end;
        const come = await leftOnItsWay("0601");
        await come();
        expect(offers("Gửi 1 căn cho [Tên] M"), "another message keeps the button away").toBe(true);
        expect(foot(), "said of a unit that was not in it").not.toMatch(/Đã chuyển|Chưa đi/);
      },
    );
    /** One sentence counts the units of every message that has a unit of these in it, each unit once. */
    it.each([
      ["another unit by itself, then all three", ["0601"], ["0703", "1304", "0601"], 3],
      ["another unit by itself, then one of each", ["0601"], ["0703", "0601"], 3],
      [
        "one of them again with another unit, then all three",
        ["1304", "0601"],
        ["0703", "1304", "0601"],
        3,
      ],
      ["another unit by itself, then one of the two alone", ["0601"], ["1304"], 2],
    ] as const)(
      "two units went, %s: every unit that went is counted once",
      async (_, next, all, n) => {
        const app = await start(SENT);
        await pass(4_000);
        await comeBack(app, ...next);
        await click(button(`Gửi ${next.length} căn cho [Tên] M`), 4_000);
        await comeBack(app, ...all);
        expect(offers(`Gửi ${all.length} căn cho [Tên] M`), "the scene: nothing is offered").toBe(
          true,
        );
        const said = foot().match(/Đã chuyển \d+ căn/g);
        expect(said, "a unit that went is not counted, or is counted twice").toEqual([
          `Đã chuyển ${n} căn`,
        ]);
      },
    );
    it("two went, and with other words nobody knows the end: beside the promise of the same press it is said that they went", async () => {
      const app = await start(SENT);
      await pass(4_000);
      write("Chị xem thêm");
      await pass(1_000);
      answers[SEND] = "broken";
      await click(button(TWO), 60_000);
      expect(foot()).toContain(UNSURE);
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
      await comeBack(app, "0703", "1304");
      expect(foot(), "a unit comes twice, and nobody says so").toContain(WENT);
    });

    // Every reason there is, by its type: one that is added and not written here does not compile.
    const REFUSALS: Record<PlaceRefusal, true> = {
      "day-full": true,
      "buyer-day-full": true,
      "not-allowed": true,
      "never-wrote": true,
      "number-changed": true,
      "old-account": true,
      asked: true,
      "look-first": true,
      friend: true,
      locked: true,
      "nothing-to-look-up": true,
      "has-units": true,
      "unit-moved": true,
    };
    it.each(Object.keys(REFUSALS))(
      "refused for «%s», and the way is free again: the same units go, by a new press",
      async (why) => {
        const app = await start({ httpStatus: 409, why });
        expect(foot(), "the scene: it was not refused").toContain("Chưa nhắn được cho khách này.");
        const before = ids();
        answers[SEND] = SENT;
        await comeBack(app, "0703", "1304");
        expect(offers(TWO), "what was read once keeps the button away").toBe(true);
        await again();
        expect(ids(), "the press of the refusal was used again").toBe(before + 1);
        expect(foot()).toContain(WENT);
      },
    );
    const NOT_SENT: Record<NotSentReason | CardStop, true> = {
      refused: true,
      offline: true,
      waited: true,
      "wrong-account": true,
      "not-allowed": true,
      unsupported: true,
      "number-changed": true,
      locked: true,
      "unit-moved": true,
      "unit-changed": true,
      "unit-not-active": true,
      "unit-not-ready": true,
      "unit-not-kept": true,
      "unit-not-theirs": true,
    };
    it.each(Object.keys(NOT_SENT) as (keyof typeof NOT_SENT)[])(
      "not sent for «%s», and they read it: it is not said again, and the same units may go",
      async (why) => {
        answers["GET /tasks/t"] = { state: "not-done", why };
        const app = await start(SENT);
        await pass(4_000);
        expect(foot(), "the scene: it was not said").toContain("Chưa đi");
        await comeBack(app, "0703", "1304");
        expect(foot(), "an answer they have read is said again").not.toContain("Chưa đi");
        expect(offers(TWO), "what was read once keeps the button away").toBe(true);
      },
    );
    it("refused, and still not theirs to write to: that is said in place of the button, until it is", async () => {
      const app = await start({ httpStatus: 409, why: "locked" });
      answers["GET /relations/m"] = { offer: OFFER, relation: view() };
      await comeBack(app, "0703", "1304");
      expect(offers(TWO), "a button that cannot work").toBe(false);
      answers["GET /relations/m"] = { offer: OFFER, relation: FRIEND };
      await comeBack(app, "0703", "1304");
      expect(offers(TWO), "they may write again, and there is no button").toBe(true);
    });
    it("not sent, and it went from the conversation since: nobody says that it did not go", async () => {
      answers["GET /tasks/t"] = { state: "not-done", why: "refused" };
      const app = await start(SENT);
      await pass(4_000);
      expect(
        within(panel()).getByRole("link", { name: "Mở cuộc trò chuyện" }),
        "the scene: no way to the conversation",
      ).toBeTruthy();
      answers["GET /tasks/t"] = { state: "done" };
      await comeBack(app, "0703", "1304");
      expect(foot(), "it went, and is said not to have gone").not.toContain("Chưa đi");
    });
    it("other units: nothing is said of the ones before", async () => {
      await comeBack(await start(SENT), "0601");
      expect(foot(), "it speaks of units that are not here").not.toMatch(/Đã chuyển|Chưa rõ/);
    });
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
