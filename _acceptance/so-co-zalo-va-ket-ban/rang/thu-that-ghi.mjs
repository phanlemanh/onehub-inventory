// How a trial with the real Zalo ends (thu-that.pw.ts). The invitation went to a real person and cannot be made again with
// the same number, so nothing that fails afterwards may lose what was seen. tests/ket-ban-thu-that.test.ts holds it.
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { WAITING } from "./doc-thu-that.mjs";

export const inOrder = (lines) => [...lines].sort((a, b) => a.at.localeCompare(b.at));

/**
 * Once Zalo's three numbers were read they are kept even when the trial stops there: they say what to correct. The reader
 * refuses such a record, since steps are missing.
 */
function write(file, lines) {
  if (!lines.some((l) => l.step === WAITING)) return;
  mkdirSync(dirname(file), { recursive: true });
  const text = inOrder(lines).map((l) => JSON.stringify(l));
  writeFileSync(`${file}.tmp`, `${text.join("\n")}\n`);
  renameSync(`${file}.tmp`, file);
}

/**
 * Runs the trial, which adds to `lines`; keeps them in `file`; then cleans up. Each is done whatever the ones before came to,
 * and every failure is told, the first one first.
 */
export async function keeping(file, lines, trial, clean) {
  const failed = [];
  for (const step of [trial, () => write(file, lines), clean])
    try {
      await step();
    } catch (error) {
      failed.push(error);
    }
  if (failed.length === 1) throw failed[0];
  if (failed.length > 1) throw new AggregateError(failed, failed.map(String).join("\n"));
}
