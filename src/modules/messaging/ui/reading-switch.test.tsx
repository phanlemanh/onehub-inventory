// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { ReadingView } from "../reply/view";
import { TAB_OWNER } from "../tab-owner";
import { READING_COPY } from "./copy";
import { InboxDrafts } from "./inbox/drafts";
import { ReadingSwitch } from "./reading-switch";

const { told } = vi.hoisted(() => ({ told: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const OFF: ReadingView = { on: false, shut: null, spent: false, perDay: 200 };
const ON: ReadingView = { ...OFF, on: true, by: "[Tên] Q", since: "2026-12-24T03:00:00.000Z" };

const READING_API = "/api/v1/messaging/reading";

type Call = { method: string; body?: unknown };
let calls: Call[];
/** For whom each call says its page was drawn. */
let owners: (string | null)[];
/** What the door answers to a press; a number is a refusal with that status. */
let answer: ReadingView | number | "lost" | "another-owner" | Promise<ReadingView | number>;
/** What it says when it is only read, once the page stands. */
let now: ReadingView | "lost" | Promise<ReadingView>;
/** What it says to the page as that comes up: what the page came with, unless a case says otherwise. */
let first: typeof now | null;

beforeEach(() => {
  calls = [];
  owners = [];
  answer = ON;
  now = OFF;
  first = null;
  told.mockReset();
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    expect(path).toBe(READING_API);
    const method = init.method ?? "GET";
    owners.push(new Headers(init.headers).get(TAB_OWNER));
    calls.push({ method, ...(init.body ? { body: JSON.parse(String(init.body)) } : {}) });
    const said = method === "GET" ? await (first ?? now) : await answer;
    if (said === "lost") throw new TypeError("Failed to fetch");
    if (said === "another-owner")
      return Response.json({ error: "conflict", why: said }, { status: 409 });
    return typeof said === "number"
      ? Response.json({ error: "x" }, { status: said })
      : Response.json(said);
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const page = (initial: ReadingView, owner = "u co-a") => (
  <InboxDrafts owner={owner}>
    <ReadingSwitch key={owner} initial={initial} />
  </InboxDrafts>
);
const open = async (initial: ReadingView) => {
  first ??= initial;
  const shown = render(page(initial));
  await act(async () => {});
  first = null;
  calls = [];
  owners = [];
  return shown;
};
const knob = () => screen.queryByRole("switch", { name: READING_COPY.name });
const isOn = () => knob()?.getAttribute("aria-checked");
const press = async () => {
  await act(async () => void fireEvent.click(knob()!));
};
const text = () => document.body.textContent ?? "";
const state = () =>
  document.querySelector("[data-slot=reading-switch]")?.getAttribute("data-state");

describe("what the switch says", () => {
  it.each([
    ["off", OFF, "false", null],
    ["on", ON, "true", "[Tên] Q bật ngày 24/12/2026."],
    [
      "spent",
      { ...ON, spent: true },
      "true",
      `${LABELS.Today.pref} sàn đã hết 200 lượt đọc tin. Mai máy đọc tiếp.`,
    ],
    ["unavailable", { ...OFF, shut: "no-key" }, undefined, READING_COPY.shut["no-key"]],
    ["unavailable", { ...OFF, shut: "not-measured" }, undefined, READING_COPY.shut["not-measured"]],
    [
      "unavailable",
      { ...OFF, shut: "file-not-reviewed" },
      undefined,
      READING_COPY.shut["file-not-reviewed"],
    ],
    // On from before: turning it off must still work, so the switch stays.
    ["unavailable", { ...ON, shut: "not-measured" }, "true", READING_COPY.shut["not-measured"]],
  ] as [string, ReadingView, string | undefined, string | null][])(
    "%s %o",
    async (name, view, checked, sentence) => {
      await open(view);
      expect(state()).toBe(name);
      expect(isOn()).toBe(checked);
      if (sentence) expect(text(), "state sentence differs").toContain(sentence);
      for (const fact of READING_COPY.facts) expect(text(), "a fact is missing").toContain(fact);
      expect(document.querySelector("[disabled],[data-disabled]"), "a dimmed control").toBeNull();
    },
  );
});

describe("a press", () => {
  it("turns it on, and says who did", async () => {
    await open(OFF);
    await press();
    expect(calls).toEqual([{ method: "PUT", body: { on: true } }]);
    expect(isOn()).toBe("true");
    expect(text()).toContain("[Tên] Q bật ngày 24/12/2026.");
    expect(told).not.toHaveBeenCalled();
  });

  it("turns it off, though nothing may be read now", async () => {
    answer = { ...OFF, shut: "not-measured" };
    await open({ ...ON, shut: "not-measured" });
    await press();
    expect(calls).toEqual([{ method: "PUT", body: { on: false } }]);
    // Off, and it could not be turned on again: no switch that would do nothing.
    expect(knob()).toBeNull();
  });

  it("is one press, however often it is pressed before the answer", async () => {
    let come = (_: ReadingView) => {};
    answer = new Promise((done) => (come = done));
    await open(OFF);
    await press();
    expect(isOn()).toBe("true");
    await press();
    expect(calls).toHaveLength(1);
    await act(async () => come(ON));
    expect(isOn()).toBe("true");
  });

  it.each([
    ["lost", READING_COPY.failed(true)],
    [500, READING_COPY.failed(true)],
    [403, FRAME_COPY.refusedAction],
  ] as const)("goes back and says so: %s", async (said, sentence) => {
    answer = said;
    await open(OFF);
    await press();
    expect(isOn()).toBe("false");
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: sentence });
  });

  it.each(["lost", 500] as const)(
    "on all the same, though the answer was %s: it is shown on",
    async (said) => {
      answer = said;
      now = ON;
      await open(OFF);
      await press();
      expect(isOn(), "says off while it is on").toBe("true");
      expect(told).not.toHaveBeenCalled();
    },
  );

  it("does not claim to know when nobody answers", async () => {
    answer = "lost";
    now = "lost";
    await open(OFF);
    await press();
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: READING_COPY.unsure(true) });
    expect(knob(), "says off while nobody knows").toBeNull();
  });

  it("shows why, when the server was shut after the page was read", async () => {
    answer = 409;
    now = { ...OFF, shut: "no-key" };
    await open(OFF);
    await press();
    expect(calls.map((c) => c.method)).toEqual(["PUT", "GET"]);
    expect(knob()).toBeNull();
    expect(text()).toContain(READING_COPY.shut["no-key"]);
  });
});

describe("the side it says", () => {
  const looksAgain = () =>
    act(async () => void document.dispatchEvent(new Event("visibilitychange")));

  it("is read again as it comes up: somebody else turned it on meanwhile", async () => {
    first = ON;
    await open(OFF);
    expect(isOn(), "says off while it is on").toBe("true");
  });

  it("is not the one the page came with, when that page was drawn before", async () => {
    await open(OFF);
    cleanup();
    let come = (_: ReadingView) => {};
    first = new Promise((done) => (come = done));
    render(page(OFF));
    await act(async () => {});
    expect(knob(), "says off while nobody has looked").toBeNull();
    expect(state()).toBe("asking");
    await act(async () => come(ON));
    expect(isOn()).toBe("true");
  });

  it.each([
    ["the tab is looked at again", looksAgain],
    ["the network is back", () => act(async () => void window.dispatchEvent(new Event("online")))],
  ])("is read again when %s", async (_when, happens) => {
    await open(OFF);
    now = ON;
    await happens();
    expect(isOn(), "says off while it is on").toBe("true");
  });

  it("is none while nobody can say, and comes back with the answer", async () => {
    await open(OFF);
    now = "lost";
    await looksAgain();
    expect(knob(), "says off while nobody knows").toBeNull();
    expect(state()).toBe("unknown");
    expect(text()).toContain("Chưa rõ đang bật hay tắt. Tải lại trang để xem.");
    now = ON;
    await looksAgain();
    expect(isOn()).toBe("true");
    expect(text()).not.toContain("Chưa rõ");
  });

  it("is what the last press made it: an answer asked for before that says nothing", async () => {
    await open(OFF);
    let come = (_: ReadingView) => {};
    now = new Promise((done) => (come = done));
    await looksAgain();
    await press();
    expect(isOn()).toBe("true");
    await act(async () => come(OFF));
    expect(isOn(), "says off while it is on").toBe("true");
  });

  it("is not asked for while a press is on its way", async () => {
    answer = new Promise(() => {});
    await open(OFF);
    await press();
    await looksAgain();
    expect(calls.map((c) => c.method)).toEqual(["PUT"]);
  });
});

describe("a person of two brokerages", () => {
  it("every call says for whom the page was drawn", async () => {
    answer = 500;
    await open(OFF);
    await press();
    expect(calls.map((c) => c.method)).toEqual(["PUT", "GET"]);
    expect(owners, "the door cannot tell whose switch was pressed").toEqual(["u co-a", "u co-a"]);
  });

  it("the session went to the other one in another tab: the page is read anew, and nothing is said of the press", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    answer = "another-owner";
    await open(OFF);
    await press();
    expect(reload, "the page of the brokerage before stays").toHaveBeenCalledOnce();
    expect(calls.map((c) => c.method)).toEqual(["PUT"]);
    expect(told, "told about the switch of another brokerage").not.toHaveBeenCalled();
  });

  it("an answer that comes once the page is the other one's says nothing there", async () => {
    let come = (_: number) => {};
    answer = new Promise<number>((done) => (come = done));
    const shown = await open(OFF);
    await press();
    now = ON;
    await act(async () => shown.rerender(page(ON, "u co-b")));
    expect(isOn()).toBe("true");
    now = OFF;
    await act(async () => come(500));
    expect(told, "told in another brokerage").not.toHaveBeenCalled();
    expect(isOn(), "the switch of the brokerage before").toBe("true");
  });
});
