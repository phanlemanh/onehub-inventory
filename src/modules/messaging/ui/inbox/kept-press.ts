// The id of a press nobody knows the end of, kept by this browser tab alone (row ZL-7): the page may be loaded again, or the person
// signs in again, before they press once more, and the same words must stay the same message. What it was a press of is kept as a
// digest: no word, name, number or unit (AGENTS.md: no copy of company data on the device). Kept for too long it would swallow a
// message somebody means to send again, so it goes once it is known what became of it, and half an hour after the last press at the
// latest. A tab that keeps nothing has the memory of the page.
const KEY = "messaging:presses";
const HELD_MS = 30 * 60_000;

type Kept = { of: string; id: string; at: number };
const isHeld = (one: Partial<Kept> | null): one is Kept =>
  typeof one?.of === "string" &&
  typeof one.id === "string" &&
  typeof one.at === "number" &&
  Math.abs(Date.now() - one.at) < HELD_MS;

function read(): Kept[] {
  try {
    const kept: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(kept) ? kept.filter(isHeld) : [];
  } catch {
    return [];
  }
}
function write(kept: Kept[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // The browser may refuse to keep anything; what stood there must not outlive what is known now.
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      // Nothing stood there either.
    }
  }
}

/** Two 53-bit halves (cyrb53). Made at once, so nothing can come between a press and what is kept of it. */
function half(text: string, seed: number): string {
  let a = 0xdeadbeef ^ seed;
  let b = 0x41c6ce57 ^ seed;
  for (let n = 0; n < text.length; n += 1) {
    const unit = text.charCodeAt(n);
    a = Math.imul(a ^ unit, 2654435761);
    b = Math.imul(b ^ unit, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0");
}
/** Everything that makes two presses the same message: the person and the company, where it was pressed, and what it says. */
export function pressDigest(...what: string[]): string {
  const text = JSON.stringify(what);
  return half(text, 1) + half(text, 2);
}

export const keptPress = (of: string): string | undefined =>
  read().find((one) => one.of === of)?.id;
/** Before the message goes: the page may be gone before any answer comes. */
export const keepPress = (of: string, id: string): void =>
  write([...read().filter((one) => one.of !== of), { of, id, at: Date.now() }]);
/** Known in this page load. What is kept for half an hour cannot tell a press that was seen from one that was held too long. */
const known = new Set<string>();
export const isKnownPress = (id: string): boolean => known.has(id);
/** It is known what became of these. */
export function forgetPresses(ids: ReadonlySet<string>): void {
  for (const id of ids) known.add(id);
  const kept = read();
  const left = kept.filter((one) => !ids.has(one.id));
  if (left.length < kept.length) write(left);
}
