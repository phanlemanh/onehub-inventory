// The log of a trial with the real Zalo (rows ZL-8a and ZL-8): its lines, and when it is written. It stands apart from
// thu-that-san.ts, which needs a browser, so that a unit test can hold it.
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type Line = {
  step: string;
  at: string;
  result: "đạt" | "không đạt";
  /** How many the phone got, at the two steps where the person counts. */
  received?: number;
  adapter: string;
  commit: string;
};

/** Whole or not at all: a reader never finds half a line. */
export function keep(file: string, lines: readonly Line[]): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.tmp`, `${lines.map((line) => JSON.stringify(line)).join("\n")}\n`);
  renameSync(`${file}.tmp`, file);
}

/**
 * The end of a trial, whether it went through or stopped: `went` says that something reached the phone. The log first, since that number
 * can never be tried again; then `stop`, always, since the scratch database holds the number.
 */
export async function keepThenStop(
  file: string,
  lines: readonly Line[],
  went: boolean,
  stop: () => Promise<unknown>,
): Promise<void> {
  try {
    if (went) keep(file, lines);
  } finally {
    await stop();
  }
}
