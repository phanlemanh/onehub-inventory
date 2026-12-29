// @vitest-environment jsdom
// Row ZL-3 (AC-12): the dialog of the call that opens a locked conversation. It says whom to call, on which number, and what to ask;
// it confirms nothing by itself, and what it cannot open it does not offer to open.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { Drafts, InboxDrafts } from "./drafts";
import { askSentence, callSentence, UNLOCK_COPY } from "./lock-copy";
import { askFor } from "./press";
import { Unlock } from "./unlock";
import { FRAME_MS, pressesKeepTime } from "../../../../../tests/event-clock";

pressesKeepTime();

const notifyResult = vi.fn<(said: { message: string }) => void>();
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (said: { message: string }) => notifyResult(said),
}));

const ASK = askFor(new Drafts("g A"), () => {});
const NOW = new Date("2026-12-25T05:00:00.000Z");
const CARD = {
  name: "[Tên] A",
  units: ["SA5 12.08"],
  tail: "001",
  number: "n1",
  wroteAt: "2026-12-25T02:12:00.000Z",
};
const PATH = "/api/v1/messaging/conversations/t/unlock";
type Said = () => Promise<Response>;
const says =
  (body: object, status = 200): Said =>
  async () =>
    Response.json(body, { status });
const refuses = (why: string) => says({ error: "conflict", why }, 409);
const lost: Said = async () => {
  throw new TypeError("offline");
};

let calls: { path: string; method: string; body?: Record<string, unknown> }[] = [];
let card: Said;
let confirm: Said;
const onChanged = vi.fn();

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  card = says(CARD);
  confirm = says({ confirmed: true });
  onChanged.mockReset();
  notifyResult.mockReset();
  vi.stubGlobal("fetch", (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    calls.push({ path, method, ...(init.body && { body: JSON.parse(String(init.body)) }) });
    return method === "GET" ? card() : confirm();
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const onOpen = vi.fn();
/** `owner`: the person and the company the page is drawn for; without `dialog` they are on another screen of theirs. */
const drawn = (role: Role = "TeamLead", offered = true, { owner = "g A", dialog = true } = {}) => (
  <SessionRoles roles={[role]}>
    <InboxDrafts owner={owner}>
      {dialog ? (
        <Unlock
          conversationId="t"
          name="[Tên] A"
          ask={ASK}
          now={NOW}
          offered={offered}
          onOpen={onOpen}
          onChanged={onChanged}
        />
      ) : null}
    </InboxDrafts>
  </SessionRoles>
);
const show = (role?: Role) => render(drawn(role));
const pass = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const footer = () => [...document.querySelectorAll("[data-slot=dialog-footer] button")];
const click = async (name: string) => {
  // The × of the corner has a name of its own to screen readers, and it may be the same word.
  const [inWords = screen.getByRole("button", { name })] = footer().filter(
    (button) => button.textContent === name,
  );
  await act(async () => void fireEvent.click(inWords));
  await pass();
};
/** Submits it also where no button does. */
const press = async () => {
  const yes = footer().find((button) => button.textContent === UNLOCK_COPY.yes);
  await act(async () => {
    if (yes) fireEvent.click(yes);
    else fireEvent.submit(screen.getByRole("dialog").querySelector("form")!);
  });
  await pass();
};
/** Whoever reads the question has let the press that opened the dialog go. */
const open = async () => {
  const page = show();
  await click(UNLOCK_COPY.open);
  await pass(OWN_PRESS_MS + FRAME_MS);
  return page;
};
const text = () => screen.getByRole("dialog").textContent ?? "";
const kept = (button: Element) => button.closest("[aria-hidden]") !== null;
/** What stands in the foot for somebody to press. */
const buttons = () =>
  footer()
    .filter((button) => !kept(button))
    .map((button) => button.textContent);
/** The room kept there for a button that has not come yet. */
const room = () =>
  footer()
    .filter(kept)
    .map((button) => button.textContent);
const posts = () => calls.filter((call) => call.method === "POST");

describe("the dialog", () => {
  it.each<Role>(["ListAgent", "CompanyAdmin"])("is not there for %s", (role) => {
    show(role);
    expect(screen.queryByRole("button")).toBeNull();
    expect(calls).toEqual([]);
  });

  it("says whom to call on which number, and asks both halves; opening it settles nothing", async () => {
    await open();
    expect(text()).toContain(callSentence("[Tên] A", "001"));
    expect(text(), "dialog does not ask who is on the phone").toContain(
      `có phải chủ nhà căn SA5 12.08 không`,
    );
    expect(
      text(),
      `dialog does not ask about this ${LABELS.LeadSourceSocialZalo.pref} account`,
    ).toContain(`có nhắn cho sàn qua ${LABELS.LeadSourceSocialZalo.pref} lúc 09:12 không?`);
    expect(text()).toContain(askSentence(CARD.units, CARD.wroteAt, NOW));
    expect(buttons()).toEqual(["Chưa chắc", "Đúng là họ nhắn"]);
    expect(calls).toEqual([{ path: PATH, method: "GET" }]);
  });

  it("«Chưa chắc» closes it and calls nothing", async () => {
    await open();
    await click(UNLOCK_COPY.unsure);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(posts()).toEqual([]);
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("«Đúng là họ nhắn» names the number of the card, and the conversation is read again", async () => {
    await open();
    await press();
    expect(posts()).toEqual([
      { path: PATH, method: "POST", body: { requestId: expect.any(String), number: "n1" } },
    ]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(notifyResult).toHaveBeenCalledWith({ message: UNLOCK_COPY.unlocked });
    expect(onChanged).toHaveBeenCalledOnce();
  });

  it("nothing can be confirmed while the card is on its way", async () => {
    let come = (_: Response) => {};
    card = () => new Promise((done) => (come = done));
    await open();
    expect(buttons()).toEqual([UNLOCK_COPY.close]);
    expect(room(), "«Đóng» moves as the number comes").toEqual([UNLOCK_COPY.yes]);
    await press();
    expect(posts()).toEqual([]);
    await act(async () => come(Response.json(CARD)));
    await pass();
    expect(buttons()).toEqual([UNLOCK_COPY.unsure, UNLOCK_COPY.yes]);
    expect(room()).toEqual([]);
  });

  // «Đúng là họ nhắn» comes up where «Đóng» stood, over the finger that was on its way there.
  describe("a press begun before the number was there to read is no answer", () => {
    let come: (card: Response) => void;
    const arrives = async () => {
      await act(async () => come(Response.json(CARD)));
      await pass();
    };
    const yes = () => footer().find((button) => button.textContent === UNLOCK_COPY.yes)!;
    const down = (on: Element) => act(async () => void fireEvent.pointerDown(on));
    const up = async () => {
      await act(async () => {
        fireEvent.pointerUp(yes());
        fireEvent.click(yes(), { detail: 1 });
      });
      await pass();
    };
    beforeEach(async () => {
      card = () => new Promise((done) => (come = done));
      await open();
    });
    const thenPressed = async () => {
      expect(posts(), "confirmed by a press meant for another button").toEqual([]);
      expect(text(), "the question went with that press").toContain(callSentence("[Tên] A", "001"));
      await pass(OWN_PRESS_MS + FRAME_MS);
      await down(yes());
      await up();
      expect(posts(), "pressed again, and nothing went").toHaveLength(1);
    };

    it("pressed as it comes up", async () => {
      await arrives();
      await down(yes());
      await up();
      await thenPressed();
    });
    it("held down as it comes up, and let go long after", async () => {
      await arrives();
      await down(yes());
      await pass(OWN_PRESS_MS * 2);
      await up();
      await thenPressed();
    });
    it("Space held down as it comes up, and let go long after", async () => {
      await arrives();
      await act(async () => void fireEvent.keyDown(yes(), { key: " " }));
      await pass(OWN_PRESS_MS * 2);
      await act(async () => {
        fireEvent.keyDown(yes(), { key: " ", repeat: true });
        fireEvent.click(yes(), { detail: 0 });
      });
      await pass();
      await thenPressed();
    });
    it("Enter still held from the button that opened it", async () => {
      await arrives();
      let goesOn = true;
      await act(async () => {
        goesOn = fireEvent.keyDown(yes(), { key: "Enter", repeat: true });
      });
      expect(goesOn, "confirmed by a press meant for another button").toBe(false);
      await thenPressed();
    });
    it("a screen reader presses it for the person: that is a press of its own", async () => {
      await arrives();
      await act(async () => void fireEvent.click(yes(), { detail: 0 }));
      await pass();
      expect(posts()).toHaveLength(1);
    });
    it("«Chưa chắc» closes it at any moment", async () => {
      await arrives();
      await click(UNLOCK_COPY.unsure);
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(posts()).toEqual([]);
    });
  });

  it("reads its card anew each time it opens", async () => {
    await open();
    await click(UNLOCK_COPY.unsure);
    card = says({ ...CARD, tail: "003", number: "n3" });
    await click(UNLOCK_COPY.open);
    await pass(OWN_PRESS_MS + FRAME_MS);
    expect(text()).toContain(callSentence("[Tên] A", "003"));
    await press();
    expect(posts()[0]!.body).toMatchObject({ number: "n3" });
  });
});

describe("no call settles it", () => {
  const none = () => {
    expect(text(), "locked dialog without a next step").toContain(UNLOCK_COPY.noSureNumberNext);
    expect(text()).toContain(UNLOCK_COPY.noSureNumber);
    expect(text()).not.toContain(CARD.name);
    expect(buttons()).toEqual(["Đóng"]);
  };

  it("without a sure number: two sentences and «Đóng»", async () => {
    card = refuses("no-sure-number");
    await open();
    none();
  });

  it("the sure number went while the dialog was open: it turns into that one", async () => {
    await open();
    confirm = refuses("no-sure-number");
    await press();
    none();
    await click(UNLOCK_COPY.close);
    expect(onChanged).toHaveBeenCalledOnce();
  });

  it.each(["changed", "look-first", "another-person"])(
    "%s at the press: the call that was made settles nothing",
    async (why) => {
      await open();
      confirm = refuses(why);
      await press();
      expect(text()).toContain(UNLOCK_COPY.changed);
      expect(text()).not.toContain(CARD.name);
      expect(buttons()).toEqual([UNLOCK_COPY.close]);
      expect(notifyResult).not.toHaveBeenCalled();
      await click(UNLOCK_COPY.close);
      expect(onChanged).toHaveBeenCalledOnce();
    },
  );

  it.each<[string, Said, string]>([
    ["403", says({ error: "forbidden" }, 403), UNLOCK_COPY.notAllowed],
    ["404", says({ error: "not-found" }, 404), UNLOCK_COPY.notAllowed],
    ["401", says({ error: "unauthorized" }, 401), UNLOCK_COPY.signedOut],
    ["500", says({ error: "server-error" }, 500), UNLOCK_COPY.unread],
    ["no line", lost, UNLOCK_COPY.unread],
  ])("the card answers %s", async (_, answer, sentence) => {
    card = answer;
    await open();
    expect(text()).toContain(sentence);
    expect(buttons()).toEqual([UNLOCK_COPY.close]);
    expect(room(), "room kept for a button that will not come").toEqual([]);
  });
});

describe("a colleague opens the conversation while the dialog is up", () => {
  it("it stays, says so, and confirms nothing", async () => {
    const page = await open();
    expect(onOpen).toHaveBeenLastCalledWith(true);
    page.rerender(drawn("TeamLead", false));
    expect(screen.queryByRole("dialog"), "gone without a word").not.toBeNull();
    expect(text()).toContain(UNLOCK_COPY.changed);
    expect(buttons()).toEqual([UNLOCK_COPY.close]);
    await press();
    expect(posts()).toEqual([]);
    await click(UNLOCK_COPY.close);
    expect(onOpen).toHaveBeenLastCalledWith(false);
  });
  it.each([
    ["the number had come", false],
    ["the number was still on its way", true],
  ])("locked once more meanwhile, %s: nothing to confirm comes back", async (_, late) => {
    let come = (_: Response) => {};
    if (late) card = () => new Promise((done) => (come = done));
    const page = await open();
    page.rerender(drawn("TeamLead", false));
    page.rerender(drawn("TeamLead", true));
    await act(async () => come(Response.json(CARD)));
    await pass();
    expect(buttons(), "the button that confirms came up over «Đóng»").toEqual([UNLOCK_COPY.close]);
    expect(text()).toContain(UNLOCK_COPY.changed);
    await click(UNLOCK_COPY.close);
    card = says(CARD);
    await click(UNLOCK_COPY.open);
    expect(buttons(), "the next opening does not read again").toEqual([
      UNLOCK_COPY.unsure,
      UNLOCK_COPY.yes,
    ]);
  });
  it("said of no press of one's own that is on its way", async () => {
    const page = await open();
    let come = (_: Response) => {};
    confirm = () => new Promise((done) => (come = done));
    await press();
    page.rerender(drawn("TeamLead", false));
    expect(text(), "own press said to be a colleague's").not.toContain(UNLOCK_COPY.changed);
    await act(async () => come(Response.json({ confirmed: true })));
    await pass();
    expect(notifyResult).toHaveBeenCalledWith({ message: UNLOCK_COPY.unlocked });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("closed while the press is on its way", () => {
  const LATER = "Vừa có thay đổi nên lần gọi của bạn chưa được ghi. Mở lại để xem.";
  const UNSURE = "Chưa rõ đã mở khoá chưa. Mở lại để xem.";
  /** They may look at another conversation by now: it says which one it is about. */
  const about = (said: string) => `${LABELS.Conversation.pref} với [Tên] A: ${said}`;
  /** Pressed, closed or left some other way, and the answer still to come. */
  const leave = async (go?: (page: ReturnType<typeof show>) => void) => {
    const page = await open();
    let come = () => {};
    let answer: Said = lost;
    confirm = () => new Promise((done, no) => (come = () => void answer().then(done, no)));
    await press();
    if (go) go(page);
    else await click(UNLOCK_COPY.unsure);
    expect(screen.queryByRole("dialog"), "it does not close").toBeNull();
    onChanged.mockReset();
    return async (said: Said) => {
      answer = said;
      confirm = said;
      come();
      await pass(3_000);
    };
  };
  const told = () => notifyResult.mock.calls.map(([said]) => said.message);

  it.each<[string, Said, string]>([
    ["changed", refuses("changed"), LATER],
    ["look-first", refuses("look-first"), LATER],
    ["another-person", refuses("another-person"), LATER],
    ["no-sure-number", refuses("no-sure-number"), UNLOCK_COPY.noSureNumber],
    ["403", says({ error: "forbidden" }, 403), UNLOCK_COPY.notAllowed],
    ["401", says({ error: "signed-out" }, 401), UNLOCK_COPY.signedOut],
    ["500", says({ error: "server-error" }, 500), UNSURE],
    ["no line", lost, UNSURE],
  ])("%s: told once, and the conversation is read again", async (_, said, sentence) => {
    const come = await leave();
    await come(said);
    expect(told(), "failed without a word").toEqual([about(sentence)]);
    expect(onChanged).toHaveBeenCalledOnce();
  });

  it("the page is left with the dialog open: told as well", async () => {
    const come = await leave((page) => page.rerender(drawn("TeamLead", true, { dialog: false })));
    await come(refuses("changed"));
    expect(told(), "failed without a word").toEqual([about(LATER)]);
  });

  it.each<[string, (page: ReturnType<typeof show>) => void]>([
    [
      "another company's",
      (page) => page.rerender(drawn("TeamLead", true, { owner: "g B", dialog: false })),
    ],
    [
      "another person's",
      (page) => page.rerender(drawn("TeamLead", true, { owner: "h A", dialog: false })),
    ],
    ["the sign-in page", (page) => page.unmount()],
  ])("the page is %s by then: nothing is told, and nobody is named", async (_, go) => {
    for (const said of [refuses("changed"), lost, says({ confirmed: true })]) {
      const come = await leave(go);
      await come(said);
      expect(told(), "the owner of the company before is named").toEqual([]);
      cleanup();
    }
  });

  it("opened again before it is refused: the question there stays, and can be answered", async () => {
    const come = await leave();
    await click(UNLOCK_COPY.open);
    await pass(OWN_PRESS_MS + FRAME_MS);
    await come(refuses("changed"));
    expect(told()).toEqual([about(LATER)]);
    expect(text(), "the answer to another opening").toContain(callSentence("[Tên] A", "001"));
    expect(buttons()).toContain(UNLOCK_COPY.yes);
  });
});

describe("the answer of the press gets lost", () => {
  it("asks again with the same id, and says it once somebody answers", async () => {
    await open();
    confirm = lost;
    await press();
    confirm = says({ confirmed: true });
    await pass(1_000);
    expect(new Set(posts().map((call) => call.body!["requestId"])).size).toBe(1);
    expect(posts()).toHaveLength(2);
    expect(notifyResult).toHaveBeenCalledWith({ message: UNLOCK_COPY.unlocked });
  });

  it.each<[string, Said]>([
    ["no line", lost],
    ["500", says({ error: "server-error" }, 500)],
  ])("%s to the end: nobody says it was not opened", async (_, answer) => {
    await open();
    confirm = answer;
    await press();
    await pass(3_000);
    expect(text()).toContain(UNLOCK_COPY.unsureStored);
    expect(buttons()).toEqual([UNLOCK_COPY.close]);
    await click(UNLOCK_COPY.close);
    expect(onChanged).toHaveBeenCalledOnce();
  });
});
