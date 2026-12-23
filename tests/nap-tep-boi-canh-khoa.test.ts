// Row NT-D (nap-tep-boi-canh-va-bo-sung), AC-10: how a pass takes the units of a company, over a client that only answers
// the lock. What it does between two companies on a real database is in tests/db/nap-tep-boi-canh.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

import { holdMatches, MatchesBusyError, pressAgain } from "@/modules/company-config/match-hold";
import type { DbClient } from "@/modules/identity/server";

const client = (rows: unknown[]) => {
  const asked: string[] = [];
  const query = async (text: string) => {
    asked.push(text);
    return { rows, rowCount: rows.length };
  };
  return { asked, c: { query, release: () => {} } as DbClient };
};

afterEach(() => void vi.useRealTimers());

describe("AC-10 · taking the units of a company", () => {
  it("a press has them only when the database says so: no answer is not a yes", async () => {
    await expect(holdMatches(client([{ held: true }]).c, "press")).resolves.toBeUndefined();
    for (const rows of [[], [{}], [{ held: null }], [{ held: false }]])
      await expect(
        holdMatches(client(rows).c, "press"),
        `the units were taken on ${JSON.stringify(rows)}`,
      ).rejects.toBeInstanceOf(MatchesBusyError);
  });

  it("of the presses of one company two wait, with a limit, and three on the server at most", async () => {
    let free!: () => void;
    const turn = new Promise<void>((r) => (free = r));
    const press = (company: string) => {
      const asked: string[] = [];
      const query = async (text: string) => {
        asked.push(text);
        if (text.includes("pg_try_")) return { rows: [{ held: false, company }], rowCount: 1 };
        await turn;
        return { rows: [], rowCount: 0 };
      };
      return { asked, done: holdMatches({ query, release: () => {} } as DbClient, "press") };
    };
    /** What a press is told at once; one that waits has no answer, and says so here and not by a test out of time. */
    const told = (p: { done: Promise<void> }) =>
      Promise.race([
        p.done.then(
          () => "let in",
          (err: unknown) => err,
        ),
        new Promise((r) => setTimeout(() => r("it waits"), 500)),
      ]);
    const first = press("a");
    await vi.waitFor(() => expect(first.asked).toHaveLength(2));
    expect(first.asked[1]).toMatch(/lock_timeout = \d+; select pg_advisory_xact_lock/);
    const second = press("a");
    await vi.waitFor(() => expect(second.asked).toHaveLength(2));
    expect(await told(press("a")), "a third press waits too").toBeInstanceOf(MatchesBusyError);
    const other = press("b");
    await vi.waitFor(() => expect(other.asked).toHaveLength(2));
    expect(await told(press("c")), "a fourth press of the server waits").toBeInstanceOf(
      MatchesBusyError,
    );
    free();
    await Promise.all([first.done, second.done, other.done]);
    // The place is given back: the next press may wait.
    const next = press("a");
    await next.done;
    expect(next.asked, "the place was kept").toHaveLength(2);
  });

  it("who pressed first goes first, and nobody is left asleep when the units turn out to be free", async () => {
    let busy = true;
    const turns: (() => void)[] = [];
    const order: number[] = [];
    const press = (n: number) =>
      pressAgain(async () => {
        const query = async (text: string) => {
          if (text.includes("pg_try_"))
            return { rows: [{ held: !busy, company: "a" }], rowCount: 1 };
          await new Promise<void>((r) => turns.push(r));
          return { rows: [], rowCount: 0 };
        };
        await holdMatches({ query, release: () => {} } as DbClient, "press");
        order.push(n);
      });
    const all = [1, 2, 3, 4, 5].map(press);
    const from = Date.now();
    // Two wait inside at a time: each turn lets the next one in.
    for (const n of [1, 2, 3]) {
      await vi.waitFor(() => expect(turns).toHaveLength(n + 1));
      if (n === 3) busy = false;
      turns[n - 1]!();
    }
    turns[3]!();
    await Promise.all(all);
    expect(order, "a later press went first").toEqual([1, 2, 3, 4, 5]);
    expect(Date.now() - from, "a press slept on with the units free").toBeLessThan(900);
  });

  it("a second place of a company is for when no company without one wants it", async () => {
    const inside: { who: string; go: () => void }[] = [];
    const press = (who: string, company = who[0]!) =>
      pressAgain(async () => {
        const query = async (text: string) => {
          if (text.includes("pg_try_")) return { rows: [{ held: false, company }], rowCount: 1 };
          await new Promise<void>((go) => inside.push({ who, go }));
          return { rows: [], rowCount: 0 };
        };
        await holdMatches({ query, release: () => {} } as DbClient, "press");
      });
    const seen = () => inside.map((i) => i.who).join(" ");
    const go = (who: string) => inside.find((i) => i.who === who)!.go();
    const all: Promise<void>[] = [];
    // Three companies have a place each; then a second press of the first, and only after it the first press of a fourth.
    for (const who of ["a1", "b1", "c1", "a2", "d1"]) {
      all.push(press(who));
      await new Promise((r) => setTimeout(r, 5));
    }
    expect(seen()).toBe("a1 b1 c1");
    go("c1");
    await vi.waitFor(() => expect(seen(), "the second place went first").toBe("a1 b1 c1 d1"));
    // Everyone who waits has a place already: the two do not wait for each other.
    all.push(press("b2"));
    go("d1");
    await vi.waitFor(() => expect(seen(), "a place stayed empty").toBe("a1 b1 c1 d1 a2"));
    go("a1");
    await vi.waitFor(() => expect(seen()).toBe("a1 b1 c1 d1 a2 b2"));
    for (const who of ["b1", "a2", "b2"]) go(who);
    await Promise.all(all);
  });

  it("an import's wait has a limit, a command's has none", async () => {
    const asks = async (waits: "import" | "command") => {
      const { asked, c } = client([]);
      await holdMatches(c, waits);
      return asked.join(";");
    };
    expect(await asks("import")).toMatch(/lock_timeout = \d+; select pg_advisory_xact_lock/);
    expect(await asks("command")).toMatch(/^select pg_advisory_xact_lock/);
  });

  it("a press comes again for twenty seconds, then the refusal gets out; another error is not tried again", async () => {
    vi.useFakeTimers();
    let tries = 0;
    const press = pressAgain(async () => {
      tries += 1;
      throw new MatchesBusyError();
    });
    const refused = expect(press).rejects.toBeInstanceOf(MatchesBusyError);
    await vi.advanceTimersByTimeAsync(19_500);
    const before = tries;
    await vi.advanceTimersByTimeAsync(1_000);
    await refused;
    expect(before).toBeGreaterThan(5);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(tries - before, "it still tried after twenty seconds").toBeLessThan(3);

    let other = 0;
    const fault = pressAgain(async () => {
      other += 1;
      throw new Error("x");
    });
    await expect(fault).rejects.toThrow("x");
    expect(other).toBe(1);
  });
});

/**
 * The company locks of one database, served in the order they are asked for as Postgres serves them, on a made-up clock.
 * Two imports of a company take turns, step after step; its people press again two seconds after each answer.
 */
describe("AC-10 · people pressing while imports of a real length run", () => {
  type Ask = { go: () => void };
  const STEP_MS = 5_500;
  const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  async function office(
    companies: Record<string, { imports: number; people: number }>,
    ms: number,
  ) {
    vi.useFakeTimers();
    const locks: Record<string, { held: boolean; asks: Ask[] }> = {};
    let inside = 0;
    let most = 0;
    const transaction = async (company: string, waits: "press" | "import", work: number) => {
      const lock = (locks[company] ??= { held: false, asks: [] });
      let mine = false;
      const take = async (limit?: number) => {
        if (lock.held)
          await new Promise<void>((go, refuse) => {
            const me: Ask = { go: () => (clearTimeout(timer), go()) };
            const timer = setTimeout(() => {
              lock.asks = lock.asks.filter((a) => a !== me);
              refuse(Object.assign(new Error("lock timeout"), { code: "55P03" }));
            }, limit ?? 1e9);
            lock.asks.push(me);
          });
        lock.held = mine = true;
      };
      const query = async (text: string) => {
        await pause(2);
        if (text.includes("pg_try_")) {
          const held = !lock.held;
          if (held) lock.held = mine = true;
          return { rows: [{ held, company }], rowCount: 1 };
        }
        inside += waits === "press" ? 1 : 0;
        most = Math.max(most, inside);
        await take(Number(/lock_timeout = (\d+)/.exec(text)?.[1] ?? 1e9)).finally(
          () => void (inside -= waits === "press" ? 1 : 0),
        );
        return { rows: [], rowCount: 0 };
      };
      try {
        await holdMatches({ query, release: () => {} } as DbClient, waits);
        await pause(work);
      } finally {
        if (mine) {
          const next = lock.asks.shift();
          if (next) next.go();
          else lock.held = false;
        }
      }
    };
    let going = true;
    const took: Record<string, number[]> = {};
    const refused: string[] = [];
    const all = Object.entries(companies).flatMap(([company, { imports, people }]) => [
      ...Array.from({ length: imports }, async () => {
        while (going) {
          await transaction(company, "import", STEP_MS);
          await pause(20);
        }
      }),
      ...Array.from({ length: people }, async (_, k) => {
        await pause(300 * (k + 1));
        while (going) {
          const at = Date.now();
          try {
            await pressAgain(() => transaction(company, "press", 30));
            (took[company] ??= []).push(Date.now() - at);
          } catch {
            refused.push(`${company} after ${Date.now() - at} ms`);
          }
          await pause(2_000);
        }
      }),
    ]);
    const done = Promise.all(all);
    await vi.advanceTimersByTimeAsync(ms);
    going = false;
    await vi.advanceTimersByTimeAsync(120_000);
    await done;
    return { refused, took, most };
  }

  it("two imports, five people: nobody is refused", async () => {
    const { refused, took, most } = await office({ a: { imports: 2, people: 5 } }, 600_000);
    expect(refused, "a person was refused").toEqual([]);
    expect(took["a"]!.length).toBeGreaterThan(30);
    expect(most, "more presses than two waited inside the database").toBe(2);
  });

  it("two companies importing, two people in each: neither takes the other's place", async () => {
    const { refused, took, most } = await office(
      { a: { imports: 2, people: 2 }, b: { imports: 2, people: 2 } },
      600_000,
    );
    expect(refused, "a person was refused").toEqual([]);
    for (const company of ["a", "b"]) expect(took[company]!.length).toBeGreaterThan(30);
    expect(most, "more presses than three waited inside the database").toBeLessThanOrEqual(3);
  });
});
