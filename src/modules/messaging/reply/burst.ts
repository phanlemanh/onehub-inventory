// Row ZL-6 (tra-loi-thanh-ket-qua-goi): which lines of a conversation are one answer of the owner. An answer runs from
// the company's last words before it to the owner's last line that says something. A word of courtesy after it changes
// nothing, so everybody who opens the conversation finds the same answer. Pure and browser-safe.

import { hasUnreadPrice } from "@/modules/listings";

/** One line of a conversation. The company's own notes, and its messages that did not leave, are left out by the caller. */
export interface Line {
  seq: number;
  kind: "in" | "out";
  body: "text" | "photo" | "file" | "voice" | "sticker" | "other" | "unreadable";
  text: string | null;
  /** The channel gave only part of the words. */
  cut: boolean;
  wroteAt: Date;
  arrivedAt: Date;
}

export interface Burst {
  from: number;
  to: number;
  /** The company's last words before the answer. */
  asked: Line | null;
  /** Everything the company wrote since the owner's words before: a price offered there may be what a polite word accepts. */
  before: Line[];
  /** The lines above the answer, on either side, recorded or not; `before` is among them. */
  above: Line[];
  said: Line[];
  /** When the owner wrote the first of it: a unit touched since then is ahead of these words. */
  wroteAt: Date;
}

/**
 * What the reading needs of an answer: the words as written, and when. Only `asked` and `said` may leave, masked; `above`
 * is there to know what a number in them may be.
 */
export interface BurstWords {
  asked: string | null;
  above: readonly string[];
  before: readonly string[];
  said: readonly string[];
  wroteAt: Date;
}

export type NoBurst = { none: "nothing" | "not-words" | "too-old" } | { none: "wait"; ms: number };

/** An owner who is still typing is not read: this long without a new line, and the answer is whole. */
export const SETTLED_MS = 20_000;
/** An older answer says nothing sure of today's price. */
export const TOO_OLD_MS = 3 * 24 * 60 * 60 * 1000;
/**
 * Lines this far apart are two answers: «để 4 tỷ nhé» of last week is not said again by «alo em ơi» today.
 * Migration 086 says the same in app.reply_all_owners.
 */
export const APART_MS = 24 * 60 * 60 * 1000;
/** How far above an answer a word may still say what its numbers are. */
const ABOVE = 20;

// The closed list of courtesy. Words are compared as typed: without marks «đã bán» would read as «dạ» and «bạn».
const COURTESY = new Set(
  (
    "ok oke okay okie oki okey dạ da vâng vang ừ ừm uh uhm um cảm cám cam ơn on camon thank thanks thankyou tks you " +
    "hi hihi haha hehe"
  ).split(" "),
);
const BESIDE_COURTESY = new Set(
  "em e anh a chị chi c cô chú chu bác bac cháu chau bạn nhé nhe nha nhen ạ à nhiều nhieu lắm lam".split(
    " ",
  ),
);

/** Signs that agree, thank or smile. Any other, as «👎», may be an answer and is read as words are. */
const KIND_SIGN =
  /[\s\p{P}]|\p{M}|\p{Cf}|\p{Emoji_Modifier}|[👍👌🙏🤝👏💪✌🎉❤♥💕🌹🌸😀-😊😍😘🙂☺🤗🥰😁]/gu;

/** A yes, a thank you, a smile, a sticker: polite, and says nothing of the unit. */
export function isCourtesy(line: Line): boolean {
  if (line.body === "sticker") return true;
  if (line.body !== "text" || line.text === null || line.cut) return false;
  if (/[?\p{N}]/u.test(line.text)) return false;
  const words =
    line.text
      .normalize("NFC")
      .toLocaleLowerCase("vi")
      .match(/\p{L}+/gu) ?? [];
  if (words.length === 0) return line.text.replace(KIND_SIGN, "") === "";
  return (
    words.every((w) => COURTESY.has(w) || BESIDE_COURTESY.has(w)) &&
    words.some((w) => COURTESY.has(w))
  );
}

// A number, a question mark, a request, or a line that ends in «… không ạ»: «Dạ được ạ», «Dạ không sao ạ» ask nothing.
const ASKS =
  /[?\p{N}]|(?<!\p{L})(?:giúp|giup|bớt|giảm|giam|hạ|đồng ý)(?!\p{L})|(?<!\p{L})(?:không|khong|ko|chưa|chua|nhỉ|hả)(?: (?:ạ|a|anh|chị|chi|cô|chú|bác|em|vậy|c))*[\s.!)]*$/imu;

/** A line of the company that asks or offers something: the owner's next polite word answers it, and is no courtesy. */
const asks = (line: Line): boolean =>
  line.kind === "out" && (line.text === null || ASKS.test(line.text) || hasUnreadPrice(line.text));

/**
 * The answer to read now, or why there is none.
 * @param lines the conversation's lines, in any order
 * @param recordedTo the last line there was when anyone recorded a unit of this owner. What the owner adds later is a
 *   new answer of its own; recording alone starts nothing, so the units still open keep the answer they were read from
 */
export function burstOf(
  lines: readonly Line[],
  now: Date,
  recordedTo: number | null,
): Burst | NoBurst {
  const rows = [...lines].sort((a, b) => a.seq - b.seq);

  // The last owner's line that says something: a courtesy is passed over, unless it answers a question.
  let last = rows.length - 1;
  for (; last >= 0; last -= 1) {
    const line = rows[last]!;
    if (line.kind === "out") continue;
    if (!isCourtesy(line)) break;
    let above = last - 1;
    let asked = false;
    while (above >= 0 && rows[above]!.kind === "out") {
      asked ||= asks(rows[above]!);
      above -= 1;
    }
    if (asked) break;
  }
  if (last < 0) return { none: "nothing" };

  let first = last;
  while (
    first > 0 &&
    rows[first - 1]!.kind === "in" &&
    rows[first]!.wroteAt.getTime() - rows[first - 1]!.wroteAt.getTime() < APART_MS
  )
    first -= 1;
  const newest = rows[last]!;
  if (recordedTo !== null && newest.seq > recordedTo)
    while (rows[first]!.seq <= recordedTo) first += 1;
  const said = rows.slice(first, last + 1);

  if (said.some((l) => l.body !== "text" || l.text === null || l.cut)) return { none: "not-words" };
  const wroteAt = new Date(Math.min(...said.map((l) => l.wroteAt.getTime())));
  if (now.getTime() - wroteAt.getTime() > TOO_OLD_MS) return { none: "too-old" };
  const quiet = now.getTime() - Math.max(...said.map((l) => l.arrivedAt.getTime()));
  if (quiet < SETTLED_MS) return { none: "wait", ms: SETTLED_MS - quiet };

  let end = first;
  while (end > 0 && rows[end - 1]!.kind === "in") end -= 1;
  let start = end;
  while (start > 0 && rows[start - 1]!.kind === "out") start -= 1;
  const before = rows.slice(start, end);
  return {
    from: said[0]!.seq,
    to: newest.seq,
    asked: before.at(-1) ?? null,
    before,
    above: rows.slice(Math.max(0, Math.min(start, first - ABOVE)), first),
    said,
    wroteAt,
  };
}

const textOf = (line: Line): string => line.text ?? "";

export const wordsOf = (burst: Burst): BurstWords => ({
  asked: burst.asked?.text ?? null,
  above: burst.above.map(textOf).filter(Boolean),
  before: burst.before.map(textOf).filter(Boolean),
  said: burst.said.map(textOf),
  wroteAt: burst.wroteAt,
});

/**
 * The reply as it stands, by what was recorded before it. A unit recorded from this very reply starts nothing: the units
 * still open keep the words they were read from. So the last row's own mark counts only once a newer reply is there.
 */
export function currentBurst(
  lines: readonly Line[],
  rows: readonly { toSeq: number; recordedToSeq: number | null }[],
  now: Date,
): Burst | NoBurst {
  const newest = Math.max(...rows.map((row) => row.toSeq));
  const upTo = (some: readonly { recordedToSeq: number | null }[]): number | null =>
    some.reduce<number | null>(
      (top, { recordedToSeq: at }) => (at === null ? top : Math.max(top ?? at, at)),
      null,
    );
  const same = burstOf(lines, now, upTo(rows.filter((row) => row.toSeq !== newest)));
  return "to" in same && same.to === newest ? same : burstOf(lines, now, upTo(rows));
}
