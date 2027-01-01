// @vitest-environment jsdom
// Row ZL-6 (AC-1, AC-3 to AC-6, AC-11): the suggestion under an owner's message as a person meets it — one case for every
// row of the approved state table, then the presses, what comes late, the focus and the keyboard. The words themselves are
// held by goi-y-tra-loi-chu.test.ts.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { SecondPress } from "@/components/candidate/second-press";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import { ChangeKeeperDialog } from "@/modules/listings/ui";
import type { ConversationView, EntryView } from "@/modules/messaging/conversation";
import type {
  Pressed,
  RecordedLine,
  ReplyAnswer,
  ShownOffer,
  ShownOffers,
} from "@/modules/messaging/reply/view";
import { Drafts, DraftsContext } from "@/modules/messaging/ui/inbox/drafts";
import type { Answer } from "@/modules/messaging/ui/inbox/inbox-api";
import type { Ask } from "@/modules/messaging/ui/inbox/press";
import { ReplyBlock, ReplyPanel } from "@/modules/messaging/ui/reply/reply-block";
import { useReply } from "@/modules/messaging/ui/reply/use-reply";

import { FRAME_MS, pressesKeepTime } from "./event-clock";

pressesKeepTime();
const { told } = vi.hoisted(() => ({ told: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const TY = 1_000_000_000;
const NOW = new Date("2026-12-24T05:00:00.000Z");
const AT = "2026-12-24T03:14:00.000Z";
const CODE = "S1.01-0905";
const KEEPER = { userId: "u9", name: "[Tên] P" };

const came = (seq: number): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "in",
  body: "text",
  text: `tin ${seq}`,
  wroteAt: AT,
});
const unit: ConversationView["keptUnits"][number] = {
  ...{ listingId: "l1", unitCode: CODE, status: "Active", listPrice: 4.2 * TY },
  ...{ lastConfirmedAt: AT, keeper: "me" },
};
const talk = (more: Partial<ConversationView> = {}): ConversationView => ({
  id: "t1",
  contactId: "c1",
  name: "[Tên] B",
  units: [CODE],
  status: "open",
  waiting: true,
  block: null,
  entries: [came(1), came(2)],
  more: false,
  keptUnits: [unit],
  inCharge: [],
  assignedTo: null,
  assignment: null,
  recorded: [],
  unkept: [],
  ...more,
});
const offer = (more: Partial<ShownOffer> = {}): ShownOffer => ({
  listingId: "l1",
  unitCode: CODE,
  transaction: "sale",
  version: 3,
  outcome: "PriceKept",
  from: 4.2 * TY,
  to: null,
  press: "save",
  ...more,
});
const lowered = (to: number, more: Partial<ShownOffer> = {}) =>
  offer({ outcome: "PriceLowered", to, ...more });
const one = (of: ShownOffer = offer()): ShownOffers => ({ kind: "one", offer: of });
const pick = (n: number): ShownOffers => ({
  kind: "pick",
  offers: Array.from({ length: n }, (_, i) =>
    offer({ listingId: `l${i + 1}`, unitCode: `S1.01-090${i + 1}` }),
  ),
});
const suggests = (offers: ShownOffers, id = "s1", under = 2): ReplyAnswer => ({
  suggestion: { id, under, offers },
});
const line = (more: Partial<RecordedLine> = {}): RecordedLine => ({
  listingId: "l1",
  unitCode: CODE,
  transaction: "sale",
  outcome: "PriceKept",
  price: 4.2 * TY,
  by: "[Tên] D",
  at: AT,
  under: 2,
  ...more,
});

type Said<T> = T | "unheard" | "offline" | "error" | "forbidden" | "signed-out" | Promise<T>;
type Call = {
  talk: string;
  door: "open" | "record" | "dismiss";
  body: Record<string, unknown>;
  outlives: boolean;
};
let calls: Call[];
/** What each door says now. */
let opens: Said<ReplyAnswer>;
let records: Said<Pressed>;
let dismisses: Said<object>;
const changed = vi.fn();
/** What this person wrote, which outlives the conversation on the screen. */
let drafts: Drafts;
/** They signed out, or the page is another company's: as InboxDrafts does it. */
let leavesSession: () => void;
/** What is left to copy, wherever it is shown. */
const left = () => drafts.left().map(({ pane, text, unsure }) => [pane, text, unsure]);

const ask: Ask = async <T,>(
  path: string,
  _method?: string,
  body?: object,
  outlives = false,
): Promise<Answer<T>> => {
  const [, , id, , door = "open"] = path.split("/");
  calls.push({ talk: id!, door: door as Call["door"], body: body as Call["body"], outlives });
  const said = await (door === "open" ? opens : door === "record" ? records : dismisses);
  // As ask() says it: our own server names its fault, the page of a proxy or half an answer names nothing.
  if (said === "unheard") return { ok: false, why: "error" };
  if (said === "error")
    return { ok: false, why: "error", ...(door === "record" && { rule: "server-error" }) };
  if (said === "offline" || said === "forbidden" || said === "signed-out")
    return { ok: false, why: said };
  return { ok: true, body: said as T };
};
const to = (door: Call["door"]) => calls.filter((call) => call.door === door);

let visibility: DocumentVisibilityState;
beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  drafts = new Drafts("[Tên] D");
  leavesSession = drafts.hold();
  opens = suggests(one());
  records = { recorded: line() };
  dismisses = {};
  told.mockReset();
  changed.mockReset();
  visibility = "visible";
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
  // A phone: there the sheet takes the call (beside a list: goi-y-tra-loi-ho-so, goi-y-tra-loi-hop-thu).
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

function Talk({ view }: { view: ConversationView }) {
  const reply = useReply({ view, ask, onChanged: changed });
  return (
    <>
      <div role="log" tabIndex={0}>
        {view.entries.map((entry) => (
          <section key={entry.id} aria-label={entry.id}>
            <ReplyBlock reply={reply} under={entry.seq} now={NOW} />
          </section>
        ))}
      </div>
      <ReplyPanel reply={reply} />
    </>
  );
}
/** `here`: the conversation is still on the screen. */
function Screen({ view, here = true }: { view: ConversationView; here?: boolean }) {
  return (
    <DraftsContext value={drafts}>
      {here ? <Talk key={view.id} view={view} /> : null}
      <textarea aria-label="viết" />
    </DraftsContext>
  );
}
let page: ReturnType<typeof render>;
const leaves = async () => {
  page.rerender(<Screen view={talk()} here={false} />);
  await pass();
};
const open = async (view = talk(), roles: Role[] = ["ListAgent"]) => {
  page = render(<Screen view={view} />, {
    wrapper: ({ children }) => <SessionRoles roles={roles}>{children}</SessionRoles>,
  });
  await pass();
};
const showNow = async (view: ConversationView) => {
  page.rerender(<Screen view={view} />);
  await pass();
};
const under = (seq: number) => screen.getByRole("region", { name: `e${seq}` });
const text = () => screen.getByRole("log").textContent ?? "";
const names = () =>
  within(screen.getByRole("log"))
    .queryAllByRole("button")
    .map((button) => button.textContent);
const button = (name: string) => screen.getByRole("button", { name });
/** As the keyboard does it: the button has the focus when it is pressed. */
const press = async (name: string) => {
  const it = button(name);
  it.focus();
  fireEvent.click(it);
  await pass();
};
const panel = () => screen.queryByRole("dialog");
const priceBox = () => within(panel()!).getByRole<HTMLInputElement>("textbox");
const never = <T,>() => new Promise<T>(() => {});

const NEXT = ["Ghi kết quả", "Sửa", "Bỏ qua"];

/** One row of the state table: how to come to it, what is read there, and the buttons in their order. */
const STATES: Record<string, () => Promise<[sentences: string[], buttons: string[]]>> = {
  kept: async () => {
    await open();
    return [["Máy đoán từ tin này · S1.01-0905", "Giữ giá 4,2 tỷ"], NEXT];
  },
  price: async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    return [["Hạ giá: 4,2 tỷ còn 4,1 tỷ"], NEXT];
  },
  review: async () => {
    opens = suggests(one(offer({ outcome: "Deposited", press: "review" })));
    await open();
    return [["Đã cọc"], ["Xem lại rồi ghi", "Sửa", "Bỏ qua"]];
  },
  pick: async () => {
    opens = suggests(pick(2));
    await open();
    return [
      ["Máy đoán từ tin này. Căn nào?", "Giữ giá"],
      ["Ghi cho S1.01-0901 · 4,2 tỷ", "Ghi cho S1.01-0902 · 4,2 tỷ", "Bỏ qua"],
    ];
  },
  saving: async () => {
    records = never();
    await open();
    await press("Ghi kết quả");
    return [["Giữ giá 4,2 tỷ"], ["Đang ghi…"]];
  },
  saved: async () => {
    await open();
    opens = { suggestion: null };
    await press("Ghi kết quả");
    expect(screen.getByRole("link", { name: CODE }).getAttribute("href")).toContain("l1");
    return [["Đã ghi cho S1.01-0905: Giữ giá 4,2 tỷ · [Tên] D, 10:14"], []];
  },
  unsure: async () => {
    records = "offline";
    await open();
    await press("Ghi kết quả");
    await pass(5_000);
    return [["Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần."], ["Ghi lại"]];
  },
  "saved-before": async () => {
    records = { recordedBefore: line() };
    await open();
    opens = { suggestion: null };
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: "Lưu" }));
    await pass(1_000);
    return [["Đã ghi trước đó: Giữ giá 4,2 tỷ. Bản sửa chưa lưu."], []];
  },
  ...Object.fromEntries(
    (
      [
        ["newer", "Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi."],
        [
          "moved",
          "Chưa ghi: cuộc này có tin vừa tới hay vừa được xếp lại, nên gợi ý cũ không còn chắc.",
        ],
        ["changed", "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi."],
        ["not-keeper", "Chưa ghi: bạn không còn giữ căn này."],
        ["locked", "Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà."],
      ] as const
    ).map(([why, sentence]) => [
      why,
      async (): Promise<[string[], string[]]> => {
        // Who does not keep it is refused by the door, with no reason beside the refusal.
        records = why === "not-keeper" ? "forbidden" : { notRecorded: why };
        await open();
        opens = { suggestion: null };
        await press("Ghi kết quả");
        return [[sentence], []];
      },
    ]),
  ),
  unkept: async () => {
    opens = { suggestion: null };
    await open(
      talk({
        unkept: (["claim", "change", "ask-lead", "claim", "claim"] as const).map((way, n) => ({
          listingId: `u${n}`,
          unitCode: `B-0${n}`,
          way,
        })),
      }),
    );
    return [
      [
        "Căn B-00 chưa ai giữ, nên chưa ghi được kết quả từ tin này.",
        "Căn B-02 chưa ai giữ, nên chưa ghi được kết quả từ tin này. Nhờ Trưởng nhóm chọn người giữ.",
        "còn 2 căn nữa",
      ],
      ["Nhận căn", "Đổi người giữ"],
    ];
  },
  failed: async () => {
    records = "error";
    await open();
    await press("Ghi kết quả");
    return [["Chưa ghi: sản phẩm đang lỗi."], ["Ghi lại"]];
  },
  none: async () => {
    opens = { suggestion: null };
    await open();
    expect(text(), "something is said where nothing is sure").toBe("");
    return [[], []];
  },
};

describe("every row of the state table", () => {
  it.each(Object.keys(STATES))("%s", async (name) => {
    const [sentences, buttons] = await STATES[name]!();
    for (const sentence of sentences) expect(text(), "state sentence differs").toContain(sentence);
    expect(names(), "the buttons, in the order of the keyboard").toEqual(buttons);
    expect(document.querySelector("[disabled],[data-disabled]"), "a dimmed control").toBeNull();
    if (["kept", "price", "review", "pick", "saving", "unsure", "failed"].includes(name))
      expect(screen.getByRole("group", { name: "Gợi ý từ tin này" })).toBeTruthy();
  });

  it("stands under the last message of what was read, whatever the company wrote after it", async () => {
    opens = suggests(one(), "s1", 1);
    await open();
    expect(under(1).textContent).toContain("Máy đoán từ tin này");
    expect(under(2).textContent).toBe("");
  });

  it("says nothing and shows no sign while it is being read, nor when reading fails", async () => {
    opens = never();
    await open();
    expect(text()).toBe("");
    for (const why of ["offline", "error", "forbidden"] as const) {
      cleanup();
      opens = why;
      await open();
      expect(text(), why).toBe("");
    }
    expect(told).not.toHaveBeenCalled();
  });
});

describe("when it asks", () => {
  it("does not ask of a conversation in which the owner wrote nothing", async () => {
    await open(talk({ entries: [] }));
    expect(calls).toEqual([]);
  });

  it("asks once, again when told to, and when the owner writes", async () => {
    opens = { suggestion: null, again: 1_000 };
    await open();
    expect(to("open")).toHaveLength(1);
    opens = suggests(one());
    await pass(1_000);
    expect(to("open")).toHaveLength(2);
    expect(names()).toEqual(NEXT);
    await pass(60_000);
    // Read again by its page every three seconds: with no new words of the owner there is nothing to ask.
    await showNow(talk({ waiting: false }));
    expect(to("open")).toHaveLength(2);
    await showNow(talk({ entries: [came(1), came(2), came(3)] }));
    expect(to("open")).toHaveLength(3);
  });

  it("does not ask from a hidden tab, and asks when it is looked at again", async () => {
    opens = { suggestion: null, again: 1_000 };
    await open();
    visibility = "hidden";
    await pass(10_000);
    expect(to("open")).toHaveLength(1);
    visibility = "visible";
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    await pass();
    expect(to("open")).toHaveLength(2);
  });
});

describe("a press", () => {
  it("records exactly what is read, and the conversation is read again", async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    await press("Ghi kết quả");
    expect(to("record").map((call) => call.body)).toEqual([
      {
        requestId: expect.stringMatching(/^[0-9a-f-]{36}$/),
        suggestionId: "s1",
        listingId: "l1",
        version: 3,
        as: "offered",
        outcome: "PriceLowered",
        price: 4.1 * TY,
      },
    ]);
    expect(changed).toHaveBeenCalledOnce();
  });

  it("pressed twice is one press", async () => {
    records = never();
    await open();
    const it = button("Ghi kết quả");
    // Both before the screen is drawn again, as a double click is.
    act(() => {
      it.click();
      it.click();
    });
    await pass();
    await press("Đang ghi…");
    expect(to("record")).toHaveLength(1);
  });

  it("sent again after a lost answer is the very same one", async () => {
    records = "offline";
    await open();
    await press("Ghi kết quả");
    await pass(5_000);
    // The owner wrote meanwhile: nothing about that takes this press away.
    opens = suggests(one(lowered(4 * TY)), "s2", 3);
    await showNow(talk({ entries: [came(1), came(2), came(3)] }));
    expect(names()).toEqual(["Ghi lại"]);
    records = { recorded: line() };
    await press("Ghi lại");
    const bodies = to("record").map((call) => call.body);
    expect(new Set(bodies.map((body) => JSON.stringify(body))).size, "another press").toBe(1);
    expect(under(2).textContent).toContain("Đã ghi cho S1.01-0905");
    expect(under(3).textContent).toContain("Hạ giá: 4,2 tỷ còn 4 tỷ");
  });

  it("never says «not recorded» once an answer was lost, whatever fails after it", async () => {
    records = "offline";
    await open();
    await press("Ghi kết quả");
    records = "error";
    await pass(5_000);
    expect(text(), "claims what nobody knows").toContain("Chưa rõ đã ghi chưa");
    await press("Ghi lại");
    expect(text(), "claims what nobody knows").toContain("Chưa rõ đã ghi chưa");
  });

  it.each(["unheard", "offline"] as const)(
    "%s: not known to be recorded, so not said either way",
    async (said) => {
      records = said;
      await open();
      await press("Ghi kết quả");
      await pass(5_000);
      expect(text(), "claims what nobody knows").toContain("Chưa rõ đã ghi chưa");
    },
  );

  it("once signed out says nothing of its own, and has the conversation read again, which says so", async () => {
    records = "signed-out";
    await open();
    changed.mockClear();
    await press("Ghi kết quả");
    await pass(5_000);
    expect(to("record")).toHaveLength(1);
    expect(text(), "claims what did not happen").not.toMatch(/Đã ghi|Chưa ghi|Chưa rõ/);
    expect(changed, "nobody tells the person that they are signed out").toHaveBeenCalledOnce();
  });

  it("asks again once a unit of the owner became theirs", async () => {
    opens = { suggestion: null };
    vi.stubGlobal("fetch", async () => Response.json({}));
    const free = { listingId: "l1", unitCode: CODE, way: "claim" as const };
    await open(talk({ keptUnits: [{ ...unit, keeper: "none" }], unkept: [free] }));
    await press("Nhận căn");
    expect(changed, "the conversation is not read again").toHaveBeenCalledOnce();
    opens = suggests(one());
    await showNow(talk());
    expect(names(), "nothing suggested after the claim").toEqual(NEXT);
  });

  it.each([
    ["still there", false, 1],
    ["in another company by then", true, 0],
  ] as const)("says how a claim ended to whoever pressed: %s", async (_who, gone, times) => {
    let come = (_: Response) => {};
    vi.stubGlobal("fetch", () => new Promise<Response>((done) => (come = done)));
    const free = { listingId: "l1", unitCode: CODE, way: "claim" as const };
    await open(talk({ keptUnits: [{ ...unit, keeper: "none" }], unkept: [free] }));
    await press("Nhận căn");
    if (gone) leavesSession();
    await act(async () => come(Response.json({})));
    expect(told, "a unit of the company before is named").toHaveBeenCalledTimes(times);
  });

  it.each([
    ["still there", false, 1],
    ["in another company by then", true, 0],
  ] as const)(
    "says how a change of keeper ended to whoever sent it: %s",
    async (_who, gone, times) => {
      let come = (_: Response) => {};
      vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
        if (init?.method === "PATCH") return new Promise<Response>((done) => (come = done));
        return Response.json(path.endsWith("/imports/list-agents") ? [] : { keeper: KEEPER });
      });
      opens = { suggestion: null };
      const kept = { listingId: "l1", unitCode: CODE, way: "change" as const };
      await open(talk({ keptUnits: [], unkept: [kept] }), ["TeamLead"]);
      await press("Đổi người giữ");
      const box = within(screen.getByRole("dialog"));
      // Nobody is the one other choice there is.
      fireEvent.click(box.getByRole("combobox"));
      await pass(1_000);
      fireEvent.keyDown(document.activeElement!, { key: "End" });
      await pass(100);
      fireEvent.keyDown(document.activeElement!, { key: "Enter" });
      await pass(1_000);
      fireEvent.click(box.getByRole("button", { name: "Đổi người giữ" }));
      await pass();
      if (gone) leavesSession();
      await act(async () => come(Response.json({})));
      expect(told, "a unit of the company before is named").toHaveBeenCalledTimes(times);
    },
  );

  describe("the box that changes the keeper", () => {
    const kept = { listingId: "l1", unitCode: CODE, way: "change" as const };
    const opensIt = async () => {
      vi.stubGlobal("fetch", async (path: string) =>
        Response.json(path.endsWith("/imports/list-agents") ? [] : { keeper: KEEPER }),
      );
      opens = { suggestion: null };
      await open(talk({ keptUnits: [], unkept: [kept] }), ["TeamLead"]);
      await press("Đổi người giữ");
      expect(panel(), "no box came up").not.toBeNull();
    };

    it.each([
      ["the owner writes again", { entries: [came(1), came(2), came(3)], unkept: [kept] }],
      ["somebody else took the unit", { unkept: [] }],
    ])("stands as it was opened: %s", async (_why, change) => {
      await opensIt();
      const box = panel();
      await showNow(talk({ keptUnits: [], ...change }));
      expect(panel(), "the box went, or began anew").toBe(box);
    });

    it("is over with the conversation: no other screen opens it again", async () => {
      await opensIt();
      await leaves();
      page.unmount();
      render(<ChangeKeeperDialog />, {
        wrapper: ({ children }) => <SessionRoles roles={["TeamLead"]}>{children}</SessionRoles>,
      });
      await pass();
      expect(panel(), "the box of the conversation before came up").toBeNull();
    });
  });

  it.each([
    // «Nhắn» of a row opens the drawer, and «Bỏ qua» comes up under the finger within the time of a double click.
    ["what has just come up", 0],
    // It stood there long before: what the first press put away uncovered it, and nothing of its own changed.
    ["what stood there all along", OWN_PRESS_MS + FRAME_MS],
  ])("a press that still belongs to the one before it presses nothing, on %s", async (_, stood) => {
    const at = (on: Element, x: number) => {
      fireEvent.pointerDown(on, { clientX: x, clientY: 100 });
      fireEvent.click(on, { detail: 1 });
    };
    render(
      <>
        <SecondPress />
        <button type="button">Nhắn</button>
      </>,
    );
    await open();
    screen.getByRole("log").setAttribute("data-sends-out", "");
    await pass(stood);
    at(button("Nhắn"), 100);
    await pass(230);
    at(button("Bỏ qua"), 120);
    await pass();
    expect(names(), "gone though nothing was pressed").toEqual(NEXT);
    expect(to("dismiss"), "sent").toHaveLength(0);
    await pass(OWN_PRESS_MS);
    at(button("Bỏ qua"), 120);
    await pass();
    expect(names(), "the next press was lost too").toEqual([]);
    expect(to("dismiss")).toHaveLength(1);
  });

  it("asks for nothing while the person keeps no unit of the owner, and still shows what was recorded", async () => {
    opens = suggests(one());
    const line = {
      listingId: "l1",
      unitCode: CODE,
      transaction: "sale",
      outcome: "PriceKept",
      price: 4.2 * TY,
    } as const;
    const recorded = [{ ...line, by: "[Tên] D", at: AT, under: 2 }];
    await open(talk({ keptUnits: [{ ...unit, keeper: "other" }], recorded }));
    await pass(1_000);
    expect(to("open"), "asked for a unit of somebody else").toEqual([]);
    expect(names()).toEqual([]);
    expect(text(), "the record is not shown").toContain("Đã ghi");
  });

  it("takes the suggestion back once the unit is somebody else's", async () => {
    opens = suggests(one());
    await open();
    expect(names()).toEqual(NEXT);
    await showNow(talk({ keptUnits: [{ ...unit, keeper: "other" }] }));
    expect(names(), "still offered to who keeps it no more").toEqual([]);
  });

  it("sends the person to the unit when its change is not possible any more", async () => {
    records = { invalid: true } as unknown as Pressed;
    await open();
    await press("Ghi kết quả");
    expect(text()).toContain("Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.");
  });

  it("on one unit leaves the others to be recorded", async () => {
    opens = suggests(pick(2));
    records = { recorded: line({ unitCode: "S1.01-0901" }) };
    await open();
    opens = never();
    await press("Ghi cho S1.01-0901 · 4,2 tỷ");
    expect(names()).toEqual(["Ghi cho S1.01-0902 · 4,2 tỷ", "Bỏ qua"]);
    expect(text()).toContain("Đã ghi cho S1.01-0901");
  });

  it("a unit that was removed has no name and no record to open: the line says so and leads nowhere", async () => {
    await open(
      talk({ keptUnits: [], recorded: [line({ unitCode: "" }), line({ listingId: "l2" })] }),
    );
    expect(text(), "the removed unit is not said").toContain(
      "Đã ghi cho một căn đã xoá: Giữ giá 4,2 tỷ · [Tên] D, 10:14",
    );
    const ways = screen
      .getAllByRole("link")
      .map((way) => [way.textContent, way.getAttribute("href")]);
    expect(ways, "a way to a record nobody can open").toEqual([
      [CODE, expect.stringContaining("l2")],
    ]);
  });

  it("shows what was recorded once, though the conversation says it too", async () => {
    await open();
    opens = { suggestion: null };
    await press("Ghi kết quả");
    await showNow(talk({ recorded: [line()] }));
    expect(text().match(/Đã ghi cho/g)).toHaveLength(1);
  });

  it("shows three units of four, then the others", async () => {
    opens = suggests(pick(4));
    await open();
    expect(names()).toEqual([
      "Ghi cho S1.01-0901 · 4,2 tỷ",
      "Ghi cho S1.01-0902 · 4,2 tỷ",
      "Ghi cho S1.01-0903 · 4,2 tỷ",
      "Căn khác",
      "Bỏ qua",
    ]);
    await press("Căn khác");
    expect(names()).toHaveLength(5);
    expect(document.activeElement).toBe(button("Ghi cho S1.01-0904 · 4,2 tỷ"));
  });

  describe("the button that comes up where another one was pressed", () => {
    /** Slower than a double click: by then only the button itself can tell. */
    const SLOW_MS = OWN_PRESS_MS + 200;
    const finger = async (name: string) => {
      const on = button(name);
      fireEvent.pointerDown(on);
      fireEvent.click(on, { detail: 1 });
      await pass();
    };
    /** A browser presses the button as Enter goes down, unless somebody prevents it: jsdom does not press it. */
    const enter = async (repeat = false) => {
      const on = document.activeElement!;
      if (fireEvent.keyDown(on, { key: "Enter", repeat })) fireEvent.click(on);
      await pass();
    };
    const units = () => to("record").map(({ body }) => body.listingId);
    const SECOND = "Ghi cho S1.01-0902 · 4,2 tỷ";

    it("of the next unit, after a slow answer: a tap meant for the first one records nothing", async () => {
      opens = suggests(pick(2));
      let answer = (_: Pressed) => {};
      records = new Promise((done) => (answer = done));
      await open();
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger("Ghi cho S1.01-0901 · 4,2 tỷ");
      opens = never();
      await pass(SLOW_MS);
      await act(async () => answer({ recorded: line({ unitCode: "S1.01-0901" }) }));
      await pass(FRAME_MS);
      await finger(SECOND);
      expect(units(), "recorded for a unit nobody chose").toEqual(["l1"]);
      await pass(OWN_PRESS_MS);
      await finger(SECOND);
      expect(units(), "the next press was lost too").toEqual(["l1", "l2"]);
    });

    it("of the fourth unit, by keyboard: Enter held down, or pressed again at once, records nothing", async () => {
      opens = suggests(pick(4));
      await open();
      await pass(OWN_PRESS_MS + FRAME_MS);
      button("Căn khác").focus();
      await enter();
      const fourth = button("Ghi cho S1.01-0904 · 4,2 tỷ");
      expect(document.activeElement, "the scene: the focus is elsewhere").toBe(fourth);
      await pass(FRAME_MS);
      await enter();
      await pass(SLOW_MS);
      await enter(true);
      expect(units(), "recorded for a unit nobody chose").toEqual([]);
      await enter();
      expect(units(), "the next press was lost too").toEqual(["l4"]);
    });

    /** Pressed too soon nothing is recorded; the next press is. */
    const heldThenPressed = async (name: string, then: string[]) => {
      await finger(name);
      expect(units(), "recorded though nobody read it").toEqual([]);
      await pass(OWN_PRESS_MS);
      await finger(name);
      expect(units(), "the next press was lost too").toEqual(then);
    };

    it("of the first thing suggested: a tap meant for what the conversation showed before records nothing", async () => {
      opens = { suggestion: null, again: 1_000 };
      await open();
      opens = suggests(one());
      await pass(1_000 + FRAME_MS);
      await heldThenPressed("Ghi kết quả", ["l1"]);
    });

    it("of a unit just taken: a second tap on «Nhận căn» records nothing", async () => {
      opens = { suggestion: null };
      vi.stubGlobal("fetch", async () => Response.json({}));
      const free = { listingId: "l1", unitCode: CODE, way: "claim" as const };
      await open(talk({ keptUnits: [{ ...unit, keeper: "none" }], unkept: [free] }));
      await pass(1_000);
      await finger("Nhận căn");
      opens = suggests(one());
      await showNow(talk());
      await pass(FRAME_MS);
      await heldThenPressed("Ghi kết quả", ["l1"]);
    });

    it("of the unit that is left, once the other went to somebody: a tap meant for that one records nothing", async () => {
      opens = { ...suggests(pick(2)), again: 1_000 };
      await open();
      opens = suggests(one(offer({ listingId: "l2", unitCode: "S1.01-0902" })));
      await pass(1_000 + FRAME_MS);
      await heldThenPressed("Ghi kết quả", ["l2"]);
    });

    it("under the panel, once it is closed: a second tap on «Thôi» records nothing", async () => {
      await open();
      await pass(1_000);
      await finger("Sửa");
      await pass(1_000);
      fireEvent.click(within(panel()!).getByRole("button", { name: "Thôi" }));
      await pass(FRAME_MS);
      const on = screen.getByText("Ghi kết quả").closest("button")!;
      fireEvent.pointerDown(on);
      fireEvent.click(on, { detail: 1 });
      await pass(OWN_PRESS_MS);
      expect(units(), "recorded though nobody read it").toEqual([]);
      await pass(1_000);
      await finger("Ghi kết quả");
      expect(units(), "the next press was lost too").toEqual(["l1"]);
    });

    it("of the next unit that nobody keeps: a second tap on «Nhận căn» takes one unit", async () => {
      opens = { suggestion: null };
      const taken: string[] = [];
      vi.stubGlobal("fetch", async (path: string) => {
        taken.push(path);
        return Response.json({});
      });
      const free = (n: number) =>
        ({ listingId: `u${n}`, unitCode: `B-0${n}`, way: "claim" }) as const;
      await open(talk({ keptUnits: [], unkept: [free(1), free(2)] }));
      await pass(1_000);
      const first = async () => {
        const on = screen.getAllByRole("button", { name: "Nhận căn" })[0]!;
        fireEvent.pointerDown(on);
        fireEvent.click(on, { detail: 1 });
        await pass();
      };
      await first();
      const once = taken.length;
      expect(once, "the scene: nothing was taken").toBeGreaterThan(0);
      await showNow(talk({ keptUnits: [], unkept: [free(2)] }));
      await pass(FRAME_MS);
      await first();
      expect(taken, "took a unit nobody chose").toHaveLength(once);
      await pass(OWN_PRESS_MS);
      await first();
      expect(taken.length, "the next press was lost too").toBeGreaterThan(once);
    });

    it("of something newer, in the place of what was suggested: a tap on its way records nothing", async () => {
      await open();
      await pass(1_000);
      opens = suggests(one(lowered(4.1 * TY)), "s2", 3);
      await showNow(talk({ entries: [came(1), came(2), came(3)] }));
      await pass(FRAME_MS);
      expect(text(), "the scene: nothing newer came").toContain("Hạ giá");
      await heldThenPressed("Ghi kết quả", ["l1"]);
    });
  });

  it("sets the suggestion aside for good, and brings it back when that did not go through", async () => {
    await open();
    await press("Bỏ qua");
    expect(to("dismiss").map((call) => call.body)).toEqual([{ suggestionId: "s1" }]);
    expect(to("dismiss")[0]!.outlives, "lost with the page").toBe(true);
    expect(text()).toBe("");
    // An answer that was asked for before it still has the suggestion.
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    await pass();
    expect(text()).toBe("");
    expect(told).not.toHaveBeenCalled();

    cleanup();
    dismisses = "error";
    // Another one: the server never offers again what it was told to set aside.
    opens = suggests(one(), "s2");
    await open();
    await press("Bỏ qua");
    expect(names()).toEqual(NEXT);
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: "Chưa bỏ qua được. Bạn thử lại." });
  });

  it("set aside, and opened again before the server has written it: it stays away", async () => {
    let written = (_: object) => {};
    dismisses = new Promise<object>((done) => (written = done));
    await open();
    await press("Bỏ qua");
    await leaves();
    await showNow(talk());
    expect(to("open").length, "opened again, and nothing was asked").toBeGreaterThan(1);
    expect(text(), "what was set aside came back").toBe("");
    await act(async () => written({}));
    expect(text(), "what was set aside came back").toBe("");
  });

  it.each([
    ["before it was opened again", false],
    ["after it was opened again", true],
  ])(
    "not set aside, and that is known only %s: it is said, and offered again",
    async (_when, back) => {
      let fails = (_: "error") => {};
      dismisses = new Promise<never>((done) => (fails = done as never));
      await open();
      await press("Bỏ qua");
      await leaves();
      if (back) await showNow(talk());
      await act(async () => fails("error"));
      if (!back) await showNow(talk());
      await pass();
      expect(names(), "hidden though the server never wrote it").toEqual(NEXT);
      expect(told, "lost without a word").toHaveBeenCalledExactlyOnceWith({
        message: "Chưa bỏ qua được. Bạn thử lại.",
      });
    },
  );

  it("not set aside, and they are in another company by then: nobody is told", async () => {
    let fails = (_: "error") => {};
    dismisses = new Promise<never>((done) => (fails = done as never));
    await open();
    await press("Bỏ qua");
    leavesSession();
    await act(async () => fails("error"));
    expect(told, "told in another company").not.toHaveBeenCalled();
  });
});

describe("the result panel", () => {
  const save = async () => {
    fireEvent.click(within(panel()!).getByRole("button", { name: "Lưu" }));
    await pass();
  };
  const edited = () => to("record").map((call) => [call.body.as, call.body.change]);

  it("opens filled in, and nothing is recorded before it is saved", async () => {
    opens = suggests(one(offer({ outcome: "PriceRaised", to: 4.4 * TY })));
    await open();
    await press("Sửa");
    expect(priceBox().value).toBe("4,4 tỷ");
    expect(
      within(panel()!)
        .getAllByRole("button", { pressed: true })
        .map((it) => it.textContent),
    ).toEqual([expect.stringContaining("Tăng giá")]);
    expect(to("record")).toEqual([]);
    fireEvent.change(priceBox(), { target: { value: "4,45 tỷ" } });
    await save();
    expect(edited()).toEqual([
      ["edited", { field: "call", outcome: "PriceRaised", listPrice: 4.45 * TY }],
    ]);
  });

  it("lost on its way, the card says what goes again, not what was offered", async () => {
    records = "offline";
    await open();
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Hạ giá/ }));
    fireEvent.change(priceBox(), { target: { value: "4 tỷ" } });
    await save();
    await pass(5_000);
    expect(text(), "says one thing and sends another").toContain("Hạ giá: 4,2 tỷ còn 4 tỷ");
    expect(text()).not.toContain("Giữ giá");
    records = { recorded: line({ outcome: "PriceLowered", price: 4 * TY }) };
    await press("Ghi lại");
    expect(new Set(to("record").map((call) => JSON.stringify(call.body))).size).toBe(1);
  });

  it("goes by the price when it was turned round", async () => {
    opens = suggests(one(offer({ outcome: "PriceRaised", to: 4.4 * TY })));
    await open();
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "4,1 tỷ" } });
    await save();
    expect(edited()).toEqual([
      ["edited", { field: "call", outcome: "PriceLowered", listPrice: 4_100_000_000 }],
    ]);
  });

  it("opens for what moves the unit, instead of recording it", async () => {
    opens = suggests(one(offer({ outcome: "Deposited", press: "review" })));
    await open();
    await press("Xem lại rồi ghi");
    expect(to("record")).toEqual([]);
    await save();
    expect(edited()).toEqual([["edited", { field: "call", outcome: "Deposited" }]]);
  });

  it("a unit to let has its own word everywhere: the card, the panel, the press that goes again, what was recorded", async () => {
    const word = "Cho thuê nơi khác";
    const wrong = "the word of another kind of unit";
    opens = suggests(
      one(offer({ outcome: "SoldElsewhere", press: "review", transaction: "lease" })),
    );
    records = "offline";
    await open();
    expect(text(), wrong).toContain(word);
    await press("Xem lại rồi ghi");
    expect(
      within(panel()!)
        .getAllByRole("button", { pressed: true })
        .map((it) => it.textContent),
      wrong,
    ).toContainEqual(expect.stringContaining(word));
    await save();
    await pass(5_000);
    expect(text(), wrong).toContain(word);
    records = {
      recorded: line({ outcome: "SoldElsewhere", price: null, transaction: "lease" }),
    };
    await press("Ghi lại");
    expect(text(), wrong).toContain(`Đã ghi cho ${CODE}: ${word}`);
    expect(document.body.textContent, wrong).not.toContain("Chủ bán nơi khác");
  });

  it("asks once more past twenty percent", async () => {
    opens = suggests(one(lowered(3 * TY, { press: "review" })));
    await open();
    await press("Xem lại rồi ghi");
    await save();
    expect(to("record")).toEqual([]);
    expect(panel()!.textContent).toContain("quá 20%");
  });

  it("closes without a question when nothing was typed over what it opened with", async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: "Thôi" }));
    await pass(1_000);
    expect(panel()).toBeNull();
    expect(names()).toEqual(NEXT);
  });

  it("keeps what was typed when the unit is not ready, and says what is missing", async () => {
    records = { notReady: ["listPrice"] } as unknown as Pressed;
    opens = suggests(one(offer({ outcome: "OwnerResumed", press: "review" })));
    await open(talk({ keptUnits: [{ ...unit, status: "Hold" }] }));
    await press("Xem lại rồi ghi");
    await save();
    expect(within(panel()!).getByRole("alert").textContent).not.toBe("");
    // The page behind an open panel is hidden from who listens to it, not gone.
    expect(document.body.textContent).toContain("Máy đoán từ tin này");
  });

  it("stays as it is when the owner writes meanwhile", async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "4,15 tỷ" } });
    opens = suggests(one(), "s2", 3);
    await showNow(talk({ entries: [came(1), came(2), came(3)] }));
    expect(priceBox().value).toBe("4,15 tỷ");
    records = { notRecorded: "newer" };
    await save();
    await pass(1_000);
    expect(to("record")[0]!.body).toMatchObject({ suggestionId: "s1" });
    expect(panel()).toBeNull();
  });
});

describe("what was written in the panel, when the conversation closes or moves under it", () => {
  const PRICE = "4,15 tỷ";
  const write = async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: PRICE } });
    await pass();
  };
  const save = async () => {
    fireEvent.click(within(panel()!).getByRole("button", { name: "Lưu" }));
    await pass();
  };
  /** What stands under the message to copy. */
  const copies = () =>
    within(screen.getByRole("log", { hidden: true }))
      .queryAllByRole<HTMLTextAreaElement>("textbox", { hidden: true })
      .map((box) => [box.getAttribute("aria-label"), box.value, box.readOnly]);
  const KEPT = [["result-price", PRICE, false]];

  it("the conversation goes: what they wrote is left, as nobody's doubt", async () => {
    await write();
    await leaves();
    expect(left(), "typed words lost").toEqual(KEPT);
  });

  it("what the panel was filled in with is nobody's words", async () => {
    opens = suggests(one(lowered(4.1 * TY)));
    await open();
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Giữ giá/ }));
    await leaves();
    expect(left(), "kept what nobody wrote").toEqual([]);
  });

  it("the price and the day of a sale are left too, the day as people write it", async () => {
    await open();
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Đã cọc \/ bán/ }));
    fireEvent.click(within(panel()!).getByRole("button", { name: /mình bán/ }));
    fireEvent.change(within(panel()!).getByLabelText("Giá chốt"), { target: { value: "4 tỷ" } });
    fireEvent.change(within(panel()!).getByLabelText("Ngày bán"), {
      target: { value: "2026-12-20" },
    });
    await leaves();
    expect(left(), "typed words lost").toEqual([
      ["result-close-price", "4 tỷ", false],
      ["result-close-date", "20/12/2026", false],
    ]);
  });

  it("the session ends before it is saved: nothing is claimed, the panel keeps it, and so does what comes after", async () => {
    records = "signed-out";
    await write();
    changed.mockClear();
    await save();
    expect(panel(), "the panel closed on what was written").not.toBeNull();
    expect(priceBox().value, "typed words lost").toBe(PRICE);
    expect(document.body.textContent, "claims what did not happen").not.toMatch(
      /Đã ghi|Chưa ghi|Chưa rõ/,
    );
    expect(changed, "nobody tells the person that they are signed out").toHaveBeenCalledOnce();
    await leaves();
    expect(left(), "typed words lost").toEqual(KEPT);
  });

  it("the session ends while it is saved: nobody knows, until the answer comes after all", async () => {
    let come = (_: Pressed) => {};
    records = new Promise<Pressed>((done) => (come = done));
    await write();
    await save();
    await leaves();
    expect(left(), "claims what nobody knows").toEqual([["result-price", PRICE, true]]);
    await act(async () => come({ notRecorded: "newer" }));
    expect(left(), "still in doubt once it is known").toEqual(KEPT);
  });

  it("recorded after the conversation went: nothing is left to copy", async () => {
    let come = (_: Pressed) => {};
    records = new Promise<Pressed>((done) => (come = done));
    await write();
    await save();
    await leaves();
    await act(async () => come({ recorded: line() }));
    expect(left(), "asks to copy what was recorded").toEqual([]);
  });

  it("the answer is lost, then the session ends: nobody knows", async () => {
    records = "unheard";
    await write();
    await save();
    records = "signed-out";
    await press("Ghi lại");
    await leaves();
    expect(left(), "claims what nobody knows").toEqual([["result-price", PRICE, true]]);
  });

  it.each([
    ["newer", { notRecorded: "newer" }],
    ["changed", { notRecorded: "changed" }],
    ["not-keeper", "forbidden"],
    ["locked", { notRecorded: "locked" }],
    ["recorded before", { recordedBefore: line() }],
  ] as [string, Said<Pressed>][])(
    "not recorded, %s: it stands under the reason to copy",
    async (_, end) => {
      records = end;
      await write();
      opens = { suggestion: null };
      await save();
      expect(panel()).toBeNull();
      expect(copies(), "typed words lost").toEqual([[`Giá mới · ${CODE}`, PRICE, true]]);
    },
  );

  /** «Sàn mình bán» in the panel, with its price and its day. */
  const sell = async () => {
    await open();
    await press("Sửa");
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Đã cọc \/ bán/ }));
    fireEvent.click(within(panel()!).getByRole("button", { name: /mình bán/ }));
    fireEvent.change(within(panel()!).getByLabelText("Giá chốt"), { target: { value: "4 tỷ" } });
    fireEvent.change(within(panel()!).getByLabelText("Ngày bán"), {
      target: { value: "2026-12-20" },
    });
    await pass();
  };
  const day = () => within(panel()!).getByLabelText<HTMLInputElement>("Ngày bán").value;

  it("the day of a sale stands under the reason too, beside its price", async () => {
    records = { notRecorded: "newer" };
    await sell();
    opens = { suggestion: null };
    await save();
    expect(copies(), "typed words lost").toEqual([
      [`Giá chốt · ${CODE}`, "4 tỷ", true],
      [`Ngày bán · ${CODE}`, "20/12/2026", true],
    ]);
  });

  it("the day of a sale stays in the panel when the session ends, the unit goes, or something new is read", async () => {
    records = "signed-out";
    await sell();
    opens = suggests(one(), "s2", 3);
    await showNow(talk({ entries: [came(1), came(2), came(3)] }));
    expect(day(), "typed words lost").toBe("2026-12-20");
    await showNow(talk({ keptUnits: [{ ...unit, keeper: "other" }] }));
    expect(day(), "typed words lost").toBe("2026-12-20");
    await save();
    expect(day(), "typed words lost").toBe("2026-12-20");
    await leaves();
    expect(left(), "typed words lost").toEqual([
      ["result-close-price", "4 tỷ", false],
      ["result-close-date", "20/12/2026", false],
    ]);
  });

  it("the unit goes to somebody else, or the machine reads something new: the open panel keeps it", async () => {
    await write();
    opens = suggests(one(), "s2", 3);
    await showNow(talk({ entries: [came(1), came(2), came(3)] }));
    expect(priceBox().value, "typed words lost").toBe(PRICE);
    await showNow(talk({ keptUnits: [{ ...unit, keeper: "other" }] }));
    expect(priceBox().value, "typed words lost").toBe(PRICE);
    expect(copies(), "shown twice").toEqual([]);
  });

  const discard = async () => {
    fireEvent.click(within(panel()!).getByRole("button", { name: "Thôi" }));
    await pass();
    const asked = screen.queryByRole("button", { name: "Bỏ thay đổi" });
    if (asked) fireEvent.click(asked);
    await pass();
  };

  it("stays when the panel is opened again, and goes once it is let go there", async () => {
    records = { notRecorded: "newer" };
    await write();
    await save();
    expect(copies()).toHaveLength(1);
    await press("Sửa");
    expect(left(), "opening the panel again loses the words before").toEqual(KEPT);
    await discard();
    expect(copies(), "closing a panel nobody wrote in loses the words before").toHaveLength(1);
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: PRICE } });
    await discard();
    expect(left(), "kept what was let go").toEqual([]);
  });

  it("the unit is not ready, then it is let go: nothing is left", async () => {
    records = { notReady: ["listPrice"] } as unknown as Pressed;
    await write();
    await save();
    expect(panel()).not.toBeNull();
    await discard();
    expect(panel()).toBeNull();
    expect(left(), "kept what was let go").toEqual([]);
  });

  it("a button lets it go, and the keyboard goes on from the conversation", async () => {
    records = { notRecorded: "newer" };
    await write();
    opens = { suggestion: null };
    await save();
    await press(`Bỏ thay đổi · ${CODE}`);
    expect(left(), "no way to let it go").toEqual([]);
    expect(copies()).toEqual([]);
    expect(document.activeElement, "the keyboard starts over").not.toBe(document.body);
  });

  it("two units: each says which it is of, and recording the other takes nothing away", async () => {
    const [first, second] = ["S1.01-0901", "S1.01-0902"];
    const two = { ...pick(2) } as Extract<ShownOffers, { kind: "pick" }>;
    two.offers = two.offers.map((of) => ({
      ...of,
      outcome: "PriceLowered",
      to: 4.1 * TY,
      press: "review",
    }));
    opens = suggests(two);
    records = { notRecorded: "changed" };
    await open();
    await press(`Xem lại ${first}`);
    fireEvent.change(priceBox(), { target: { value: PRICE } });
    await save();
    const kept = [[`Giá mới · ${first}`, PRICE, true]];
    expect(copies(), "nobody can tell of which unit").toEqual(kept);
    records = { recorded: line({ listingId: "l2", unitCode: second }) };
    await press(`Xem lại ${second}`);
    expect(copies(), "hidden under the panel of another unit").toEqual(kept);
    fireEvent.change(priceBox(), { target: { value: "4,05 tỷ" } });
    await save();
    expect(text()).toContain(`Đã ghi cho ${second}`);
    expect(copies(), "recording one unit loses the words of another").toEqual(kept);
  });

  it("left while it is saved, then back: it says that nobody knows; the late answer takes only what it carried", async () => {
    let come = (_: Pressed) => {};
    records = new Promise<Pressed>((done) => (come = done));
    await write();
    await save();
    await leaves();
    await showNow(talk());
    expect(copies()).toHaveLength(1);
    expect(text(), "does not say that nobody knows").toContain("Chưa rõ đã ghi chưa.");
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "4,05 tỷ" } });
    await act(async () => come({ recorded: line({ outcome: "PriceLowered", price: 4.15 * TY }) }));
    expect(left(), "a late answer took what was written since").toEqual([
      ["result-price", "4,05 tỷ", false],
    ]);
  });

  it("saved anew before the first answer comes: that answer leaves the new words, and refused they stand there to copy", async () => {
    let first = (_: Pressed) => {};
    let second = (_: Pressed) => {};
    records = new Promise<Pressed>((done) => (first = done));
    await write();
    await save();
    await leaves();
    await showNow(talk());
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "3,9 tỷ" } });
    records = new Promise<Pressed>((done) => (second = done));
    await save();
    const recorded = line({ outcome: "PriceLowered", price: 4.15 * TY });
    await act(async () => first({ recorded }));
    expect(left(), "the answer to another press took these words").toEqual([
      ["result-price", "3,9 tỷ", true],
    ]);
    opens = { suggestion: null };
    await act(async () => second({ recordedBefore: recorded }));
    await pass();
    expect(text()).toContain("Bản sửa chưa lưu.");
    expect(copies(), "the answer to another press took these words").toEqual([
      [`Giá mới · ${CODE}`, "3,9 tỷ", true],
    ]);
  });

  // Since row NQ-B nothing of a call changes once it is sent; what is written in a panel opened anew is the case above.
  it("written on while it is saved: what was sent stands there, and nothing is left once it is recorded", async () => {
    let come = (_: Pressed) => {};
    records = new Promise<Pressed>((done) => (come = done));
    await write();
    await save();
    const sent = priceBox().value;
    fireEvent.change(priceBox(), { target: { value: "3,9 tỷ" } });
    expect(priceBox().value, "changed after it was sent").toBe(sent);
    await act(async () => come({ recorded: line({ outcome: "PriceLowered", price: 4.15 * TY }) }));
    expect(left(), "asks to copy what was recorded").toEqual([]);
  });

  it("the browser is asked to remember nothing of it", async () => {
    records = { notRecorded: "newer" };
    await write();
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Đã cọc \/ bán/ }));
    fireEvent.click(within(panel()!).getByRole("button", { name: /mình bán/ }));
    for (const box of panel()!.querySelectorAll("input:not([type=hidden]), textarea"))
      expect(box.getAttribute("autocomplete"), `kept by the browser: ${box.outerHTML}`).toBe("off");
    fireEvent.click(within(panel()!).getByRole("button", { name: /^Hạ giá/ }));
    fireEvent.change(priceBox(), { target: { value: PRICE } });
    await save();
    const box = screen.getByRole("textbox", { name: `Giá mới · ${CODE}`, hidden: true });
    expect(box.getAttribute("autocomplete"), "kept by the browser").toBe("off");
  });

  it("a save that failed says itself what goes again: the words do not stand there twice", async () => {
    records = "error";
    await write();
    await save();
    expect(text()).toContain("Hạ giá: 4,2 tỷ còn 4,15 tỷ");
    expect(copies()).toEqual([]);
    records = { recorded: line({ outcome: "PriceLowered", price: 4.15 * TY }) };
    await press("Ghi lại");
    expect(left(), "asks to copy what was recorded").toEqual([]);
  });
});

describe("what comes late", () => {
  it.each(["open", "record"] as const)(
    "changes nothing in the next conversation: %s",
    async (door) => {
      let come = (_: never) => {};
      const late = new Promise<never>((done) => (come = done as typeof come));
      if (door === "open") opens = late;
      else records = late;
      await open();
      if (door === "record") await press("Ghi kết quả");
      opens = { suggestion: null };
      await showNow(talk({ id: "t2", contactId: "c2" }));
      const box = screen.getByRole("textbox", { name: "viết" });
      box.focus();
      await pass(3_000);
      await act(async () =>
        come((door === "open" ? suggests(one()) : { recorded: line() }) as never),
      );
      await pass();
      expect(text(), "a late answer changed the conversation").toBe("");
      expect(document.activeElement, "focus stolen").toBe(box);
      expect(changed).not.toHaveBeenCalled();
    },
  );
});

describe("the focus", () => {
  it("goes to what was recorded, once its button is gone", async () => {
    await open();
    opens = { suggestion: null };
    await press("Ghi kết quả");
    expect(document.activeElement?.textContent).toContain("Đã ghi cho S1.01-0905");
  });

  it("stays with a person who writes meanwhile", async () => {
    let come = (_: Pressed) => {};
    records = new Promise((done) => (come = done));
    await open();
    await press("Ghi kết quả");
    const box = screen.getByRole("textbox", { name: "viết" });
    box.focus();
    await act(async () => come({ recorded: line() }));
    await pass();
    expect(text()).toContain("Đã ghi cho");
    expect(document.activeElement, "focus stolen").toBe(box);
  });

  it("is not taken by a suggestion that comes", async () => {
    opens = { suggestion: null, again: 1_000 };
    await open();
    const box = screen.getByRole("textbox", { name: "viết" });
    box.focus();
    opens = suggests(one());
    await pass(1_000);
    expect(names()).toEqual(NEXT);
    expect(document.activeElement, "focus stolen").toBe(box);
  });

  it("goes on from the conversation when a suggestion is set aside", async () => {
    await open();
    await press("Bỏ qua");
    expect(document.activeElement).toBe(screen.getByRole("log"));
  });
});
