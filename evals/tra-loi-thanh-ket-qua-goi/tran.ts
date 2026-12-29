/**
 * The ceiling of the paid measure (row ZL-6): what the owner allowed, and what was spent, over every run. A call is
 * written down before it is sent, at the most it could cost, and set right when the answer says what it did cost; a call
 * that never answers keeps the most.
 */
import { appendFileSync, closeSync, existsSync, openSync, readFileSync, rmSync } from "node:fs";

import { REPLY_MAX_TOKENS } from "../../src/ai/owner-reply";

/** USD for a million tokens, at the standard rate: platform.claude.com/docs/en/about-claude/pricing, read on 2026-12-26. */
const PRICE: Readonly<Record<string, { in: number; out: number }>> = {
  "claude-opus-5-5": { in: 4, out: 20 },
};

export interface Ceiling {
  usd: number;
  calls: number;
}

export function costOf(model: string, inputTokens: number, outputTokens: number): number {
  const price = PRICE[model];
  if (!price) throw new Error(`no price known for ${model}: add it before measuring`);
  return (inputTokens * price.in + outputTokens * price.out) / 1_000_000;
}

/** No text has more tokens than bytes; the rest is for the shape of the answer, which the SDK sends beside the words. */
export const mostOf = (model: string, sent: string): number =>
  costOf(model, Buffer.byteLength(sent, "utf8") + 2_000, REPLY_MAX_TOKENS);

/** The owner's leave to spend, out of the ledger of decisions: his own line, still standing, with both limits. */
export function ceilingFrom(ledger: string, id: string, owner: string): Ceiling {
  const lines = ledger
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Record<string, unknown>);
  const line = lines.find((l) => l["id"] === id);
  if (!line) throw new Error(`refused: no line ${id} in the ledger`);
  if (!owner || line["decided_by"] !== owner)
    throw new Error(`refused: line ${id} is not the owner's`);
  if (lines.some((l) => l["supersedes"] === id))
    throw new Error(`refused: line ${id} was replaced`);
  const most = line["tran"] as { usd?: unknown; goi?: unknown } | undefined;
  if (!(Number(most?.usd) > 0) || !(Number(most?.goi) > 0))
    throw new Error(`refused: line ${id} allows no spending`);
  return { usd: Number(most!.usd), calls: Number(most!.goi) };
}

/** One at a time over every process: what is read here is still so when the call is written down. */
function alone<T>(file: string, work: () => T): T {
  const lock = `${file}.khoa`;
  const until = Date.now() + 10_000;
  for (;;)
    try {
      closeSync(openSync(lock, "wx"));
      break;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      // Not taken over: whoever left it may have been cut off in the middle of a line.
      if (Date.now() > until)
        throw new Error(`refused: ${lock} is held; look why, then remove it`, { cause: err });
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5);
    }
  try {
    return work();
  } finally {
    rmSync(lock);
  }
}

type Entry = { call: string; most: number; at: string } | { call: string; cost: number };

export class Purse {
  constructor(
    private readonly file: string,
    private readonly ceiling: Ceiling,
  ) {}

  /** Read from the file every time: another run may have written to it. */
  spent(): { usd: number; calls: number } {
    const of = new Map<string, number>();
    const text = existsSync(this.file) ? readFileSync(this.file, "utf8") : "";
    for (const line of text.split("\n").filter(Boolean)) {
      const e = JSON.parse(line) as Entry;
      of.set(e.call, "most" in e ? e.most : e.cost);
    }
    return { usd: [...of.values()].reduce((a, b) => a + b, 0), calls: of.size };
  }

  /** Writes the call down, or says false: the ceiling would be passed, and nothing may be sent. */
  take(call: string, most: number): boolean {
    return alone(this.file, () => {
      const spent = this.spent();
      if (spent.calls + 1 > this.ceiling.calls || spent.usd + most > this.ceiling.usd) return false;
      this.write({ call, most, at: new Date().toISOString() });
      return true;
    });
  }

  settle(call: string, cost: number): void {
    alone(this.file, () => this.write({ call, cost }));
  }

  private write(e: Entry): void {
    appendFileSync(this.file, `${JSON.stringify(e)}\n`);
  }
}
