// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { ReadingView } from "../reply/view";
import { READING_COPY } from "./copy";
import { READING_API, ReadingSwitch } from "./reading-switch";

const { told } = vi.hoisted(() => ({ told: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const OFF: ReadingView = { on: false, shut: null, spent: false, perDay: 200 };
const ON: ReadingView = { ...OFF, on: true, by: "[Tên] Q", since: "2026-12-24T03:00:00.000Z" };

type Call = { method: string; body?: unknown };
let calls: Call[];
/** What the door answers to a press; a number is a refusal with that status. */
let answer: ReadingView | number | "lost" | Promise<ReadingView>;
/** What it says when it is only read. */
let now: ReadingView | "lost";

beforeEach(() => {
  calls = [];
  answer = ON;
  now = OFF;
  told.mockReset();
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    expect(path).toBe(READING_API);
    const method = init.method ?? "GET";
    calls.push({ method, ...(init.body ? { body: JSON.parse(String(init.body)) } : {}) });
    const said = method === "GET" ? now : await answer;
    if (said === "lost") throw new TypeError("Failed to fetch");
    return typeof said === "number"
      ? Response.json({ error: "x" }, { status: said })
      : Response.json(said);
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = (initial: ReadingView) => render(<ReadingSwitch initial={initial} />);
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
    (name, view, checked, sentence) => {
      open(view);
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
    open(OFF);
    await press();
    expect(calls).toEqual([{ method: "PUT", body: { on: true } }]);
    expect(isOn()).toBe("true");
    expect(text()).toContain("[Tên] Q bật ngày 24/12/2026.");
    expect(told).not.toHaveBeenCalled();
  });

  it("turns it off, though nothing may be read now", async () => {
    answer = { ...OFF, shut: "not-measured" };
    open({ ...ON, shut: "not-measured" });
    await press();
    expect(calls).toEqual([{ method: "PUT", body: { on: false } }]);
    // Off, and it could not be turned on again: no switch that would do nothing.
    expect(knob()).toBeNull();
  });

  it("is one press, however often it is pressed before the answer", async () => {
    let come = (_: ReadingView) => {};
    answer = new Promise((done) => (come = done));
    open(OFF);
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
    open(OFF);
    await press();
    expect(isOn()).toBe("false");
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: sentence });
  });

  it.each(["lost", 500] as const)(
    "on all the same, though the answer was %s: it is shown on",
    async (said) => {
      answer = said;
      now = ON;
      open(OFF);
      await press();
      expect(isOn(), "says off while it is on").toBe("true");
      expect(told).not.toHaveBeenCalled();
    },
  );

  it("does not claim to know when nobody answers", async () => {
    answer = "lost";
    now = "lost";
    open(OFF);
    await press();
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: READING_COPY.unsure(true) });
  });

  it("shows why, when the server was shut after the page was read", async () => {
    answer = 409;
    now = { ...OFF, shut: "no-key" };
    open(OFF);
    await press();
    expect(calls.map((c) => c.method)).toEqual(["PUT", "GET"]);
    expect(knob()).toBeNull();
    expect(text()).toContain(READING_COPY.shut["no-key"]);
  });
});
