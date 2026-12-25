/**
 * What a paid run was answered so far (row ZL-6), a line for each answer as it comes, so a run cut off in the middle goes
 * on where it stopped. It goes on only with the same messages, model, words and code; for others it starts afresh.
 */
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

import type { Result, Version } from "./cham";

/** Silence of the service says nothing of the reading: such a message is asked again. */
export const isAnswered = (r: Result): boolean => r.call !== "timeout" && r.call !== "error";

interface Head extends Version {
  kind: string;
}
interface Spent {
  usd: number;
  calls: number;
}

export class Progress {
  constructor(
    private readonly file: string,
    private readonly head: Head,
  ) {}

  /** @param spent what the ledger holds now: where the cost of this run is counted from, if it is a new one */
  open(spent: Spent): { before: Spent; done: Result[]; again: number } {
    const old = this.read();
    if (old && JSON.stringify(old.head) === JSON.stringify(this.head)) return old;
    if (old) this.close();
    writeFileSync(this.file, `${JSON.stringify({ head: this.head, before: spent })}\n`);
    return { before: spent, done: [], again: 0 };
  }

  add(result: Result): void {
    appendFileSync(this.file, `${JSON.stringify(result)}\n`);
  }

  /** The run is over: its lines are kept under another name, and the next one starts afresh. */
  close(): void {
    const at = new Date().toISOString().replace(/[^0-9TZ]/g, "");
    renameSync(this.file, this.file.replace(/dang-do-/, `da-do-${at}-`));
  }

  private read(): { head: Head; before: Spent; done: Result[]; again: number } | null {
    if (!existsSync(this.file)) return null;
    const text = readFileSync(this.file, "utf8");
    // A run killed while it wrote leaves half a line, which would run into the next one: that answer is asked again.
    const whole = text.slice(0, text.lastIndexOf("\n") + 1);
    if (whole !== text) writeFileSync(this.file, whole);
    const [first, ...rest] = whole.split("\n").filter(Boolean);
    if (first === undefined) return null;
    const all = rest.map((line) => JSON.parse(line) as Result);
    const done = new Map<string, Result>();
    for (const r of all)
      if (isAnswered(r) && !done.has(`${r.round} ${r.id}`)) done.set(`${r.round} ${r.id}`, r);
    const { head, before } = JSON.parse(first) as { head: Head; before: Spent };
    return { head, before, done: [...done.values()], again: all.length - done.size };
  }
}
