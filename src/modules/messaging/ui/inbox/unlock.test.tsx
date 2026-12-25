// @vitest-environment jsdom
// Row ZL-3 (AC-12): the dialog of the call that opens a locked conversation. It says whom to call, on which number, and what to ask;
// it confirms nothing by itself, and what it cannot open it does not offer to open.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { Drafts } from "./drafts";
import { askSentence, callSentence, UNLOCK_COPY } from "./lock-copy";
import { askFor } from "./press";
import { Unlock } from "./unlock";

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

const show = (role: Role = "TeamLead") =>
  render(
    <SessionRoles roles={[role]}>
      <Unlock conversationId="t" ask={ASK} now={NOW} onChanged={onChanged} />
    </SessionRoles>,
  );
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
const press = async () => {
  await act(async () => void fireEvent.submit(screen.getByRole("dialog").querySelector("form")!));
  await pass();
};
const open = async () => {
  show();
  await click(UNLOCK_COPY.open);
};
const text = () => screen.getByRole("dialog").textContent ?? "";
const buttons = () => footer().map((button) => button.textContent);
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
    await press();
    expect(posts()).toEqual([]);
    await act(async () => come(Response.json(CARD)));
    await pass();
    expect(buttons()).toEqual([UNLOCK_COPY.unsure, UNLOCK_COPY.yes]);
  });

  it("reads its card anew each time it opens", async () => {
    await open();
    await click(UNLOCK_COPY.unsure);
    card = says({ ...CARD, tail: "003", number: "n3" });
    await click(UNLOCK_COPY.open);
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
