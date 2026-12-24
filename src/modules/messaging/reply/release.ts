// Whether a reply of an owner may be read at all (row ZL-6, AC-7): the server has a key, this very reading was measured
// and passed, and the file on sending data abroad was reviewed. Asked at every reading, so a mark taken away stops every
// company at once. Pure.
import { READING_HASH } from "./reading-hash";
import { type Measured, MEASURED, TRANSFER_REVIEWED, type TransferReviewed } from "./release-marks";

/** Why nobody may switch reading on, the first true one. */
export type Shut = "no-key" | "not-measured" | "file-not-reviewed";

export interface Marks {
  measured: Measured | null;
  reviewed: TransferReviewed | null;
}

const written = (s: unknown): boolean => typeof s === "string" && s.trim() !== "";

const isDay = (s: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);

/** Null: open. `reading` is the reading this server runs; a mark of any other counts as none. */
export function shutBy(
  of: { hasKey: boolean; model: string } & Marks,
  reading: { words: string; code: string } = READING_HASH,
): Shut | null {
  if (!of.hasKey) return "no-key";
  const { measured, reviewed } = of;
  if (
    !measured ||
    !written(measured.at) ||
    measured.model !== of.model ||
    measured.words !== reading.words ||
    measured.code !== reading.code
  )
    return "not-measured";
  if (!reviewed || !written(reviewed.by) || !written(reviewed.ownersWord) || !isDay(reviewed.on))
    return "file-not-reviewed";
  return null;
}

/**
 * The marks of this server: the committed ones. A browser test hands others through OWNER_REPLY_MARKS, which is read
 * under development and test only: a server that does not say what it runs as is taken for a production one.
 */
export function marksOf(env: Readonly<Record<string, string | undefined>>): Marks {
  const mayHand = env["NODE_ENV"] === "development" || env["NODE_ENV"] === "test";
  const handed = mayHand ? env["OWNER_REPLY_MARKS"] : undefined;
  if (!handed) return { measured: MEASURED, reviewed: TRANSFER_REVIEWED };
  const { measured = null, reviewed = null } = JSON.parse(handed) as Partial<Marks>;
  return { measured, reviewed };
}
