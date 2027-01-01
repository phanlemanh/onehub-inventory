// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, E2, E3 and E6): the lane «Zalo của sàn» of the send drawer, against the approved state table. Below
// the text stands either the one button or one sentence that says why there is none; what became of a press takes the button's place.
import { readdirSync, readFileSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SecondPress } from "@/components/candidate/second-press";
import { InboxDrafts, useDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { askFor } from "@/modules/messaging/ui/inbox/press";
import { doors, NEVER, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { useUnitsLane } from "@/modules/messaging/ui/send/lane";
import { UnitPresses } from "@/modules/messaging/ui/send/presses";
import type { RelationView, ZaloOffer } from "@/modules/messaging/relation";
import { UNIT_MOVED } from "@/modules/messaging/sent";
import { unitsMessage } from "@/modules/sharing";
import { SendDraftContext, type DraftUnit } from "@/modules/sharing/ui";

import { pressedAt, pressesKeepTime } from "./event-clock";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";

pressesKeepTime();
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const UNITS: DraftUnit[] = [
  { id: "1", code: "S1.03-0703", copyText: "Căn hộ · 2 phòng ngủ" },
  { id: "3", code: "S1.01-1303", copyText: "Căn hộ · 3 phòng ngủ" },
  { id: "2", code: "S1.01-1101", copyText: "Căn hộ · 1 phòng ngủ" },
];
const SEND = "POST /conversations/talk-x/listings";
const FRIEND = { ...view({ relation: "friend" }), buyer: true } as RelationView;

let answers: Answers;
let door: ReturnType<typeof doors>;
let presses: UnitPresses;
let copied: number;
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
  presses = new UnitPresses("k");
  copied = 0;
  answers = {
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
});
const pass = async (ms = 500) => {
  // The digest is made outside the clock of the test.
  for (let n = 0; n < 4; n += 1) {
    await act(async () => {
      await digestsMade();
      await vi.advanceTimersByTimeAsync(ms / 4);
    });
  }
};

function Lane({ sample }: { sample: string }) {
  const drafts = useDrafts();
  const [ask] = useState(() => askFor(drafts, () => {}));
  const lane = useUnitsLane({
    ask,
    presses,
    everybody: false,
    find: async () => ({
      buyers: [
        { contactId: "m", name: "[Tên] M", tails: ["021"] },
        { contactId: "m2", name: "[Tên] M2", tails: ["022"] },
      ],
    }),
    contacts: { add: async () => ({ kind: "refused" }) as never },
  });
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen((now) => !now)}>
        ngăn
      </button>
      {open ? <Drawer lane={lane} sample={sample} /> : null}
    </>
  );
}
let openings = 0;
function Drawer({ lane, sample }: { lane: ReturnType<typeof useUnitsLane>; sample: string }) {
  const [opening] = useState(() => (openings += 1));
  const [units, setUnits] = useState(UNITS_NOW);
  const [words, setWords] = useState<string | null>(null);
  return (
    <SendDraftContext
      value={{
        opening,
        units,
        words: words ?? sample,
        edited: words !== null && words !== sample,
        setWords,
        resetWords: () => setWords(null),
        wordsField: (
          <textarea
            aria-label="Lời"
            value={words ?? sample}
            onChange={(e) => setWords(e.target.value)}
          />
        ),
        drop: (id) => setUnits((now) => now.filter((unit) => unit.id !== id)),
        replaceText: (id, copyText) =>
          setUnits((now) => now.map((unit) => (unit.id === id ? { ...unit, copyText } : unit))),
        toCopy: () => (copied += 1),
      }}
    >
      {lane.body}
      <footer>{lane.foot}</footer>
    </SendDraftContext>
  );
}
let UNITS_NOW = UNITS;
async function show({
  units = UNITS,
  offer = {},
  sample = "Em gửi anh/chị",
}: { units?: DraftUnit[]; offer?: Partial<ZaloOffer>; sample?: string } = {}) {
  UNITS_NOW = units;
  render(
    <InboxDrafts owner="me">
      <ZaloPeople people={{ offer: { ...OFFER, ...offer }, relations: {} }}>
        <Lane sample={sample} />
      </ZaloPeople>
    </InboxDrafts>,
  );
  await pass();
}
const foot = () => document.querySelector("footer")!.textContent ?? "";
const text = () => document.body.textContent ?? "";
const button = (name: string) => screen.getByRole("button", { name });
/** A press of a finger or a mouse. A click alone, with nothing down before it, is what a screen reader makes. */
const tap = (what: HTMLElement, { at = performance.now(), nth = 1 } = {}) => {
  const more = { bubbles: true, cancelable: true, detail: nth };
  fireEvent(what, pressedAt(new MouseEvent("pointerdown", more), at));
  fireEvent(what, pressedAt(new MouseEvent("click", more), at));
};
const press = async (name: string, ms?: number) => {
  tap(button(name));
  await pass(ms);
};
const words = () => screen.getByLabelText<HTMLTextAreaElement>("Lời");
const write = (value: string) => fireEvent.change(words(), { target: { value } });
async function choose(name: string) {
  const input = screen.getByRole<HTMLInputElement>("combobox");
  if (input.value) fireEvent.change(input, { target: { value: "" } });
  fireEvent.mouseDown(input);
  fireEvent.click(input);
  await pass();
  fireEvent.click(screen.getByRole("option", { name: (said) => said.includes(`${name} ·`) }));
  // The button that came up is read before it is pressed.
  await pass(1_000);
}
const GO = "Gửi 3 căn cho [Tên] M";
const sent = () => door.to(SEND).map(({ body }) => body!);

describe("before a press", () => {
  it("nobody chosen: a sentence stands where the button would, and no button is dimmed", async () => {
    await show();
    expect(foot()).toBe("Chọn khách để gửi.");
    expect(document.querySelector("[disabled], [aria-disabled=true]")).toBeNull();
  });

  it("a friend: the text shown is the message itself, with one button that says how many and to whom", async () => {
    await show();
    await choose("[Tên] M");
    expect(text()).toContain("Đã là bạn với Zalo của sàn.");
    const shown = document.querySelector("[data-slot=units-message]")!.textContent;
    expect(shown).toBe(
      unitsMessage(
        "Em gửi anh/chị",
        UNITS.map((unit) => unit.copyText),
      ),
    );
    expect(foot()).toBe(`Gửi từ Zalo của sàn, khách không thấy tên bạn. Tin này chưa có ảnh.${GO}`);
    expect(text()).toContain("Một tin. Mã căn không gửi đi.");
  });

  it("one who wrote to the brokerage can be written to as they are", async () => {
    answers["GET /relations/m"] = {
      offer: OFFER,
      relation: { ...FRIEND, relation: "none", talked: true },
    };
    await show();
    await choose("[Tên] M");
    expect(text()).toContain("Khách đã nhắn tới Zalo của sàn.");
    button(GO);
  });

  it("nobody looked them up yet: the look comes first", async () => {
    answers["GET /relations/m"] = { offer: OFFER, relation: { ...NEVER, buyer: true } };
    await show();
    await choose("[Tên] M");
    expect(text()).toContain("Chưa tìm [Tên] M trên Zalo.");
    expect(foot()).toBe("Tìm trên Zalo để thấy đúng người trước khi gửi.");
    button("Tìm trên Zalo");
  });

  it("not a friend yet: the block of the relation as it is, and the way to the other lane", async () => {
    answers["GET /relations/m"] = { offer: OFFER, relation: { ...FRIEND, relation: "none" } };
    await show();
    await choose("[Tên] M");
    expect(text()).toContain("Chưa kết bạn với Zalo của sàn.");
    button("Kết bạn");
    expect(foot()).toBe("Chưa nhắn được cho khách này.Sang «Chép hoặc chia sẻ»");
    await press("Sang «Chép hoặc chia sẻ»");
    expect(copied).toBe(1);
  });

  it("eleven units, or a message too long: what to do, and no button", async () => {
    const many = Array.from({ length: 11 }, (_, i) => ({
      ...UNITS[0]!,
      id: String(i),
      code: `C${i}`,
    }));
    await show({ units: many });
    await choose("[Tên] M");
    expect(foot()).toBe("Một tin gửi tối đa 10 căn — bỏ bớt 1 căn.");
    await press("Bỏ căn C10 khỏi lần gửi");
    button("Gửi 10 căn cho [Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "a".repeat(1_990) } });
    await pass();
    expect(foot()).toBe("Tin dài quá 2.000 ký tự. Rút lời nhắn hoặc bỏ bớt căn.");
  });

  it.each([
    ["lost", "Zalo của sàn mất kết nối"],
    ["expired", "Zalo của sàn đã hết phiên."],
  ] as const)(
    "the connection is %s: it says so and points at the other lane",
    async (state, says) => {
      await show({ offer: { state } });
      expect(text()).toContain(says);
      expect(foot()).toBe("Sang «Chép hoặc chia sẻ»");
    },
  );
});

describe("what became of a press", () => {
  it("two presses at once are one message; it went, and a sentence takes the button's place", async () => {
    answers["GET /tasks/t"] = { state: "going" };
    await show();
    await choose("[Tên] M");
    const go = button(GO);
    // Both before the page is drawn again.
    act(() => {
      go.click();
      go.click();
    });
    await pass();
    expect(foot()).toBe("Đang gửi…");
    answers["GET /tasks/t"] = { state: "done" };
    await pass(4_000);
    expect(sent()).toHaveLength(1);
    expect(foot()).toBe("Đã chuyển 3 căn cho [Tên] M.Xem ở Đã gửi");
    expect(screen.getByRole("link", { name: "Xem ở Đã gửi" }).getAttribute("href")).toBe("/sent");
  });

  it("the words go back to the sample once it went, and the next buyer has a button of their own", async () => {
    await show();
    await choose("[Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "Riêng cho M" } });
    await press(GO, 3_000);
    expect(sent()[0]).toMatchObject({ words: "Riêng cho M" });
    expect(screen.getByLabelText<HTMLTextAreaElement>("Lời").value).toBe("Em gửi anh/chị");
    expect(foot()).toContain("Đã chuyển 3 căn");
    await choose("[Tên] M2");
    button("Gửi 3 căn cho [Tên] M2");
  });

  it("words written to one buyer never go on to another", async () => {
    await show();
    await choose("[Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "Riêng cho M" } });
    await choose("[Tên] M2");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Lời").value).toBe("Em gửi anh/chị");
  });

  it("Enter sends nothing", async () => {
    await show();
    await choose("[Tên] M");
    fireEvent.keyDown(screen.getByLabelText("Lời"), { key: "Enter" });
    await pass();
    expect(sent()).toHaveLength(0);
  });

  it("a unit changed: the new text is shown, buyer and words stay, and the next press goes with it", async () => {
    // Our server tells every unit as it is now, the two that stayed among them.
    const units = UNITS.map(({ id, copyText }) => ({
      listingId: id,
      copyText: id === "3" ? "Căn hộ · giá mới" : copyText,
    }));
    answers[SEND] = { httpStatus: 409, why: "units-moved", units };
    await show();
    await choose("[Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "Chị xem" } });
    await press(GO);
    expect(text()).toContain("Căn S1.01-1303 vừa đổi. Xem lại tin rồi bấm «Gửi».");
    expect(document.querySelector("[data-slot=units-message]")!.textContent).toContain("giá mới");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Lời").value).toBe("Chị xem");
    await pass(1_000);
    answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
    await press(GO, 3_000);
    const [first, second] = sent();
    expect(second!.digest).not.toBe(first!.digest);
    expect(second!.requestId).not.toBe(first!.requestId);
    expect(foot()).toContain("Đã chuyển 3 căn");
  });

  it("a unit changed and changed back: it says to look again, never nothing", async () => {
    const units = UNITS.map(({ id, copyText }) => ({ listingId: id, copyText }));
    answers[SEND] = { httpStatus: 409, why: "units-moved", units };
    await show();
    await choose("[Tên] M");
    await press(GO);
    expect(text(), "a press came to nothing in silence").toContain("vừa đổi. Xem lại tin");
  });

  it("a unit no longer offered leaves the message with its reason, the others stay in their order", async () => {
    answers[SEND] = {
      httpStatus: 409,
      why: "units-moved",
      units: [{ listingId: "3", gone: "not-active" }],
    };
    await show();
    await choose("[Tên] M");
    await press(GO);
    expect(text()).toContain("Đã bỏ S1.01-1303 (không còn đang chào) — không gửi được.");
    button("Gửi 2 căn cho [Tên] M");
  });

  it("it did not go: why, and the way to the conversation", async () => {
    answers["GET /tasks/t"] = { state: "not-done", why: "refused" };
    await show();
    await choose("[Tên] M");
    await press(GO, 3_000);
    expect(foot()).toBe("Chưa đi: Zalo từ chối tin này.Mở cuộc trò chuyện");
  });

  it.each(UNIT_MOVED)(
    "it did not go because a unit moved while it waited (%s): which one",
    async (why) => {
      answers["GET /tasks/t"] = { state: "not-done", why };
      answers["GET /sent/e"] = { cards: [{ listingId: "1" }, { listingId: "3", moved: why }] };
      await show();
      await choose("[Tên] M");
      await press(GO, 3_000);
      expect(foot(), "the unit that kept it from going is not named").toBe(
        "Chưa đi: căn S1.01-1303 vừa đổi.Mở cuộc trò chuyện",
      );
    },
  );

  // The words above are the database's own: one it gives that the drawer does not know leaves the person without the name of the unit.
  it.each([
    ["gives", /create (?:or replace )?function app\.unit_buyer_refusal\([\s\S]*?\$\$;/],
    ["writes beside the units", /create (?:or replace )?trigger note_moved_units[\s\S]*?;/],
  ])("knows every reason the database %s", (_, body) => {
    const written = readdirSync("db/migrations")
      .toSorted()
      .map((file) => body.exec(readFileSync(`db/migrations/${file}`, "utf8"))?.[0])
      .findLast(Boolean);
    expect(written, "the scene: no such thing in the migrations").toBeDefined();
    const reasons = [...written!.matchAll(/'(unit-[a-z-]+)'/g)].map((found) => found[1]!);
    expect([...new Set(reasons)].toSorted(), "a reason of the database nobody here knows").toEqual(
      [...UNIT_MOVED].toSorted(),
    );
  });

  it("nobody can tell whether it went", async () => {
    answers["GET /tasks/t"] = { state: "unclear" };
    await show();
    await choose("[Tên] M");
    await press(GO, 3_000);
    expect(foot()).toBe(
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.Mở cuộc trò chuyện",
    );
  });

  it("the answer is lost: said beside the button, still so in a drawer opened again, and pressed again it is one message", async () => {
    answers[SEND] = "broken";
    await show();
    await choose("[Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "Riêng cho M" } });
    await press(GO, 6_000);
    const says = "Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.";
    expect(foot()).toContain(says);
    await press("ngăn");
    await press("ngăn");
    expect(foot(), "the drawer forgot it").toContain(says);
    expect(screen.getByLabelText<HTMLTextAreaElement>("Lời").value).toBe("Riêng cho M");
    await pass(1_000);
    answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
    await press(GO, 3_000);
    expect(new Set(sent().map(({ requestId }) => requestId)).size).toBe(1);
    expect(foot()).toContain("Đã chuyển 3 căn");
  });

  it("the buyer went to somebody else: said, nothing went, the units stay", async () => {
    answers[SEND] = 404;
    await show();
    await choose("[Tên] M");
    answers["GET /relations/m"] = 403;
    await press(GO, 3_000);
    expect(foot()).toBe("Bạn không còn gửi được cho khách này.");
    expect(document.querySelector("[data-slot=units-message]")!.textContent).toContain("3. ");
  });
});

// The drawer stays open while a message is on its way, and everything in it can be changed meanwhile.
describe("what is changed while a message is on its way", () => {
  const SENT = "Đã chuyển 3 căn cho [Tên] M.Xem ở Đã gửi";
  const UNCLEAR =
    "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.Mở cuộc trò chuyện";
  const going = async () => {
    answers["GET /tasks/t"] = { state: "going" };
    await show();
    await choose("[Tên] M");
    write("Chị xem");
    await press(GO);
    expect(foot()).toBe("Đang gửi…");
  };
  const ends = async (state: string, more = {}) => {
    answers["GET /tasks/t"] = { state, ...more };
    await pass(4_000);
  };

  it.each([
    ["it went", "done", {}, SENT],
    ["nobody can tell", "unclear", {}, UNCLEAR],
    [
      "it did not go",
      "not-done",
      { why: "refused" },
      "Chưa đi: Zalo từ chối tin này.Mở cuộc trò chuyện",
    ],
  ])(
    "the words, and %s: said, above the button for the new words",
    async (_, state, more, says) => {
      await going();
      write("Chị xem ạ");
      await ends(state, more);
      expect(foot(), "what became of the message is not said").toContain(says);
      expect(words().value, "what was typed meanwhile is gone").toBe("Chị xem ạ");
      button(GO);
    },
  );

  it("the words, and no answer came: it does not promise that a press counts once", async () => {
    answers[SEND] = "broken";
    await show();
    await choose("[Tên] M");
    write("Chị xem");
    await press(GO, 100);
    write("Chị xem ạ");
    await pass(6_000);
    expect(foot(), "another message is said to be the same one").not.toContain("chỉ tính một lần");
    expect(foot(), "what became of the message is not said").toContain(UNCLEAR);
    write("Chị xem");
    expect(foot()).toContain("Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.");
    expect(foot(), "said twice").not.toContain(UNCLEAR);
  });

  it("the words, and a unit changed: which one", async () => {
    const units = UNITS.map(({ id, copyText }) => ({
      listingId: id,
      copyText: id === "3" ? "Căn hộ · giá mới" : copyText,
    }));
    answers[SEND] = () =>
      new Promise((done) =>
        setTimeout(() => done({ httpStatus: 409, why: "units-moved", units }), 2_000),
      );
    await show();
    await choose("[Tên] M");
    await press(GO);
    write("Chị xem ạ");
    await pass(4_000);
    expect(foot(), "a price changed in silence").toContain("Căn S1.01-1303 vừa đổi.");
  });

  it("a unit taken out: what became of the message with all three is said", async () => {
    await going();
    await press("Bỏ căn S1.01-1303 khỏi lần gửi");
    await ends("unclear");
    expect(foot(), "what became of the message is not said").toContain(UNCLEAR);
    button("Gửi 2 căn cho [Tên] M");
  });

  it("the buyer: the words written to the next one stay, and the end is said where the first one is", async () => {
    await going();
    await choose("[Tên] M2");
    write("Riêng cho M2");
    await ends("done");
    expect(words().value, "the words to another buyer were taken").toBe("Riêng cho M2");
    expect(foot(), "said of the wrong buyer").not.toContain("Đã chuyển");
    await choose("[Tên] M");
    expect(foot(), "what became of the message is not said").toContain(SENT);
  });

  it("the buyer, with the same words: they stay too", async () => {
    await going();
    await choose("[Tên] M2");
    write("Chị xem");
    await ends("done");
    expect(words().value, "the words to another buyer were taken").toBe("Chị xem");
  });

  it("no answer came, and the message is seen on another screen since: nothing is said of it any more", async () => {
    answers[SEND] = "broken";
    await show();
    await choose("[Tên] M");
    await press(GO, 100);
    write("Chị xem ạ");
    await pass(6_000);
    expect(foot()).toContain(UNCLEAR);
    act(() => presses.clear());
    expect(foot(), "a message that was seen is still said to be unknown").not.toContain(UNCLEAR);
  });

  const OTHER = (id: string): DraftUnit => ({ id, code: `S2.0${id}`, copyText: "Căn hộ khác" });
  /** The drawer is closed, and opened again for these. */
  const openFor = async (units: DraftUnit[]) => {
    await press("ngăn");
    UNITS_NOW = units;
    await press("ngăn", 1_000);
  };
  it.each([
    ["two of the three", [UNITS[0]!, UNITS[1]!]],
    ["one of them and another unit", [UNITS[2]!, OTHER("7")]],
  ])(
    "nobody can tell, and the drawer is opened again for %s: still said, above the button",
    async (_, units) => {
      await going();
      await ends("unclear");
      await openFor(units);
      expect(foot(), "the customer may get a unit twice, and nothing says so").toContain(UNCLEAR);
      button("Gửi 2 căn cho [Tên] M");
    },
  );

  it("no answer came, and the drawer is opened again for two of the three: still said, and not as the same press", async () => {
    answers[SEND] = "broken";
    await show();
    await choose("[Tên] M");
    await press(GO, 6_000);
    await openFor(UNITS.slice(0, 2));
    expect(foot(), "the customer may get a unit twice, and nothing says so").toContain(UNCLEAR);
    expect(foot(), "another message is said to be the same one").not.toContain("chỉ tính một lần");
  });

  it("nobody can tell, and the drawer is opened again for other units: nothing is said, until one of the three is back", async () => {
    await going();
    await ends("unclear");
    await openFor([OTHER("7"), OTHER("8")]);
    expect(foot(), "said of units it was not about").not.toContain(UNCLEAR);
    answers["GET /tasks/t"] = { state: "done" };
    await press("Gửi 2 căn cho [Tên] M", 3_000);
    expect(foot()).toContain("Đã chuyển 2 căn");
    await openFor([UNITS[1]!]);
    expect(foot(), "a message in between made it forgotten").toContain(UNCLEAR);
    expect(foot(), "said of units it was not about").not.toContain("Đã chuyển");
  });

  it.each([
    ["is refused", { httpStatus: 409, why: "locked" }],
    [
      "finds a unit changed",
      { httpStatus: 409, why: "units-moved", units: [{ listingId: "1", copyText: "Giá mới" }] },
    ],
  ])(
    "nobody can tell of three, and a message with two of them %s: the first is still said",
    async (_, answer) => {
      await going();
      await ends("unclear");
      await openFor(UNITS.slice(0, 2));
      answers[SEND] = answer;
      await press("Gửi 2 căn cho [Tên] M", 3_000);
      write("Chị xem ạ");
      button("Gửi 2 căn cho [Tên] M");
      expect(foot(), "the message in between hides it").toContain(UNCLEAR);
    },
  );

  it("it is known what became of it, and the drawer is opened again for two of the three: nothing is said", async () => {
    await going();
    await ends("not-done", { why: "refused" });
    await openFor(UNITS.slice(0, 2));
    expect(foot(), "said of another message").not.toContain("Chưa đi");
    button("Gửi 2 căn cho [Tên] M");
  });

  describe("our own server takes no message to them now", () => {
    const NOT_YET = "Chưa nhắn được cho khách này.";
    const TO_COPY = "Sang «Chép hoặc chia sẻ»";
    const times = () => foot().split(NOT_YET).length - 1;
    const refused = async () => {
      answers[SEND] = () =>
        new Promise((done) => setTimeout(() => done({ httpStatus: 409, why: "locked" }), 1_000));
      await show();
      await choose("[Tên] M");
      write("Chị xem");
      await press(GO, 100);
    };

    it("once, with the way to the other lane beside it; new words bring the button back without it", async () => {
      await refused();
      await pass(4_000);
      expect(foot()).toBe(NOT_YET + TO_COPY);
      write("Chị xem ạ");
      expect(times(), "said above a button that works").toBe(0);
      button(GO);
    });

    it("they cannot be written to any more, and the words change: still once", async () => {
      await refused();
      answers["GET /relations/m"] = { offer: OFFER, relation: view({ relation: "none" }) };
      await pass(4_000);
      expect(times()).toBe(1);
      write("Chị xem ạ");
      expect(times(), "said twice").toBe(1);
      expect(foot()).toBe(NOT_YET + TO_COPY);
    });

    it.each([
      ["the words change on the way", async () => write("Chị xem ạ"), async () => {}],
      [
        "a unit is taken out on the way",
        () => press("Bỏ căn S1.01-1303 khỏi lần gửi", 100),
        async () => {},
      ],
      ["the drawer is closed on the way", () => press("ngăn", 100), () => press("ngăn", 1_000)],
      ["another buyer is chosen on the way", () => choose("[Tên] M2"), () => choose("[Tên] M")],
    ])("%s: it is said all the same", async (_, meanwhile, back) => {
      await refused();
      await meanwhile();
      await pass(4_000);
      await back();
      expect(foot(), "nobody hears that nothing went").toBe(NOT_YET + TO_COPY);
    });
  });

  it("nobody can tell of one, and another buyer is written to: the first is still said", async () => {
    await going();
    await ends("unclear");
    await choose("[Tên] M2");
    answers["POST /conversations/talk-y/listings"] = {
      httpStatus: 201,
      taskId: "t2",
      entryId: "e2",
    };
    answers["GET /tasks/t2"] = { state: "done" };
    await press("Gửi 3 căn cho [Tên] M2", 3_000);
    expect(foot()).toContain("Đã chuyển 3 căn cho [Tên] M2.");
    await choose("[Tên] M");
    expect(foot(), "what became of the message is not said").toContain(UNCLEAR);
  });
});

// Two clicks in one breath: the second lands on whatever the first one put under the mouse, or on the same button when what it sends
// has changed by then. The times are those of the measure in a browser at 360: 157 ms between the two (row ZL-7, 2026-12-26).
describe("a double press", () => {
  const BETWEEN_MS = 157;
  /** Long enough for a person to have seen what is there now. */
  const SEEN_MS = 800;
  const click = async (what: HTMLElement, ms: number, nth = 1) => {
    tap(what, { nth });
    await pass(ms);
  };
  const inTheList = async () => {
    const input = screen.getByRole<HTMLInputElement>("combobox");
    fireEvent.mouseDown(input);
    fireEvent.click(input);
    await pass();
    return screen.getByRole("option", { name: /\[Tên\] M ·/ });
  };

  it("on a buyer in the list: the button that comes up in its place sends nothing, and a press of its own does", async () => {
    await show();
    await click(await inTheList(), BETWEEN_MS);
    await click(button(GO), SEEN_MS);
    expect(sent(), "sent by the second half of a press on the list").toHaveLength(0);
    await press(GO, 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
  });

  it("on what opens the drawer, with a buyer chosen before: nothing goes", async () => {
    await show();
    await choose("[Tên] M");
    await press("ngăn");
    await click(button("ngăn"), BETWEEN_MS);
    await click(button(GO), SEEN_MS);
    expect(sent(), "sent by the second half of a press that opened the drawer").toHaveLength(0);
    await press(GO, 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
  });

  it.each([
    ["has a new price", { copyText: "Căn hộ · giá mới" }, GO],
    ["is no longer offered", { copyText: "", gone: "not-active" }, "Gửi 2 căn cho [Tên] M"],
  ])(
    "on the send button, when a unit %s: what goes now waits until it was read",
    async (_, now, next) => {
      await show();
      await choose("[Tên] M");
      const units = UNITS.map(({ id, copyText }) => ({
        listingId: id,
        copyText,
        ...(id === "3" ? now : {}),
      }));
      answers[SEND] = { httpStatus: 409, why: "units-moved", units };
      await click(button(GO), BETWEEN_MS);
      answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
      await click(button(next), SEEN_MS);
      expect(sent(), "a text nobody has read went to the customer").toHaveLength(1);
      await press(next, 3_000);
      expect(sent(), "a press of its own came to nothing").toHaveLength(2);
    },
  );

  it("however late the answer is, the time runs from what came on the screen, not from the press before", async () => {
    await show();
    await choose("[Tên] M");
    const units = UNITS.map(({ id }) => ({ listingId: id, copyText: "Căn hộ · giá mới" }));
    answers[SEND] = () =>
      new Promise((done) =>
        setTimeout(() => done({ httpStatus: 409, why: "units-moved", units }), 2_000),
      );
    await click(button(GO), 1_500);
    // Until the button is back, however busy the machine is: at most 100 ms on the screen when it is pressed.
    for (let n = 0; n < 40 && !screen.queryByRole("button", { name: GO }); n += 1) await pass(100);
    answers[SEND] = { httpStatus: 201, taskId: "t", entryId: "e" };
    await click(button(GO), SEEN_MS);
    expect(sent(), "a text nobody has read went to the customer").toHaveLength(1);
  });

  it("a unit taken out while the button stands: what is left is read first", async () => {
    await show();
    await choose("[Tên] M");
    await click(screen.getByRole("button", { name: /^Bỏ .*S1\.01-1303/ }), BETWEEN_MS);
    await click(button("Gửi 2 căn cho [Tên] M"), SEEN_MS);
    expect(sent(), "sent what changed under the finger").toHaveLength(0);
    await press("Gửi 2 căn cho [Tên] M", 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
  });

  it("the page was busy and hears of the second press late: it counts from when it was made", async () => {
    await show();
    const option = await inTheList();
    const first = performance.now();
    await click(option, 700);
    tap(button(GO), { at: first + BETWEEN_MS, nth: 2 });
    await pass(SEEN_MS);
    expect(sent(), "a press made before anything could be read was sent").toHaveLength(0);
    await press(GO, 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
  });

  // The button has stood there long enough to be read, so only the frame knows whose second half it is (second-press.ts).
  it("beside a question that stood over the button: the second press sends nothing", async () => {
    await show();
    const { container } = render(
      <>
        <SecondPress />
        <div data-slot="dialog-overlay" />
      </>,
    );
    await choose("[Tên] M");
    await pass(3_000);
    await click(container.querySelector<HTMLElement>("[data-slot=dialog-overlay]")!, BETWEEN_MS);
    await click(button(GO), SEEN_MS, 2);
    expect(sent(), "sent by the second half of a press beside a question").toHaveLength(0);
    await press(GO, 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
  });

  // The words are no part of what is asked: they neither start the time again nor cut it short.
  it("the words change between the two presses of one: the second still sends nothing", async () => {
    await show();
    await click(await inTheList(), BETWEEN_MS);
    write("Chị xem");
    await click(button(GO), SEEN_MS, 2);
    expect(sent(), "new words let the second half of a press through").toHaveLength(0);
    await press(GO, 3_000);
    expect(sent(), "a press of its own came to nothing").toHaveLength(1);
    expect(sent()[0]!.words, "not the words on the screen").toBe("Chị xem");
  });

  it("the words are the person's own: a press right after the last letter goes", async () => {
    await show();
    await choose("[Tên] M");
    fireEvent.change(screen.getByLabelText("Lời"), { target: { value: "Chị xem" } });
    await click(button(GO), 3_000);
    expect(sent(), "a press after typing came to nothing").toHaveLength(1);
  });
});
