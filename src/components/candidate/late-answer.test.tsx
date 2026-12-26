// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B): the one ledger of what a screen sent, over three saves of one thing. What
// was saved stands until the screen shows it, whatever became of the saves behind it.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSends } from "./late-answer";

type Answer = { ok: boolean; version: number };

/** A screen over rows it reads itself; `answer` gives the oldest save its answer. */
function screen(rows: object = {}, merge?: (under: string, over: string) => string) {
  const waiting: ((a: Answer) => void)[] = [];
  const over: (Answer | undefined)[] = [];
  const hook = renderHook(
    ({ shown }: { shown: object }) =>
      useSends<string, Answer>(shown, { saved: (a) => a.ok, ...(merge && { merge }) }),
    { initialProps: { shown: rows } },
  );
  return {
    over,
    of: () => hook.result.current.of("a"),
    readAgain: () => hook.rerender({ shown: {} }),
    send: (value: string) =>
      act(async () => {
        void hook.result.current.send("a", value, (ahead) => {
          over.push(ahead);
          return new Promise((ok) => waiting.push(ok));
        });
      }),
    answer: (ok: boolean, version = 0) =>
      act(async () => {
        waiting.shift()!({ ok, version });
        await new Promise((done) => setTimeout(done, 0));
      }),
  };
}

describe("what a screen sent", () => {
  it("one saved, the next not: the saved one stands until the rows are read again", async () => {
    const s = screen();
    await s.send("one");
    await s.send("two");
    expect(s.of()).toBe("two");
    await s.answer(true, 2);
    expect(s.of()).toBe("two");
    await s.answer(false);
    expect(s.of(), "a save that went through was forgotten").toBe("one");
    s.readAgain();
    expect(s.of()).toBeUndefined();
  });

  it("one saved, the next not, a third behind them: it goes over the one that was saved", async () => {
    const s = screen();
    for (const value of ["one", "two", "three"]) await s.send(value);
    await s.answer(true, 2);
    await s.answer(false);
    expect(s.over, "sent over a version that is gone").toEqual([
      undefined,
      { ok: true, version: 2 },
      { ok: true, version: 2 },
    ]);
    await s.answer(true, 3);
    expect(s.of()).toBe("three");
  });

  it("the first not saved, the next still on its way: that one stands", async () => {
    const s = screen();
    await s.send("one");
    await s.send("two");
    await s.answer(false);
    expect(s.of()).toBe("two");
    await s.answer(false);
    expect(s.of()).toBeUndefined();
  });

  it("sends that name only what they change: laid over each other, without the one that failed", async () => {
    const s = screen({}, (under, over) => `${under}+${over}`);
    await s.send("one");
    await s.send("two");
    await s.send("three");
    expect(s.of()).toBe("one+two+three");
    await s.answer(true);
    await s.answer(false);
    expect(s.of()).toBe("one+three");
    await s.answer(true);
    expect(s.of(), "the part saved first was forgotten before the rows show it").toBe("one+three");
    s.readAgain();
    expect(s.of()).toBeUndefined();
  });
});
