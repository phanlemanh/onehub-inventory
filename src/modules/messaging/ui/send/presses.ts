// The ids of the presses on «Gửi» for units (row ZL-8). An id belongs to one buyer, the units in their order and the words, and only while
// nobody knows what became of that message: the same press again must stay the same message, also on a page that was loaded again, and a
// message whose end was seen must not swallow the next one. What a press was of stays in the memory of the App Shell and nowhere else.
import { forgetPresses, keepPress, keptPress, pressDigest } from "../inbox/kept-press";
import { ToldEnds } from "./told";

/** What one press sends. */
export type UnitsFor = { contactId: string; listingIds: readonly string[]; words: string };
/** `going`: its answer is still waited for. `kept`: the tab keeps it as well; `at`: when it was pressed, for a tab that may not. */
type Press = {
  id: string;
  what: UnitsFor;
  going: boolean;
  digest: string;
  kept: boolean;
  at: number;
};

const HELD_MS = 30 * 60_000;
/** Whether nobody knows the end of it still: another screen may have seen the message since, and half an hour is the longest. */
const unknown = ({ id, digest, kept, at }: Press) =>
  kept ? keptPress(digest) === id : Date.now() - at < HELD_MS;

const keyOf = ({ contactId, listingIds, words }: UnitsFor) =>
  JSON.stringify([contactId, listingIds, words]);

export class UnitPresses {
  constructor(
    /** The person and the company they are pressed for. */
    readonly owner: string,
  ) {}
  /** What became of them, as the drawer tells it. */
  readonly ends = new ToldEnds();
  /** The one pressed last stands last. */
  private readonly presses = new Map<string, Press>();
  private readonly listeners = new Set<() => void>();
  private changes = 0;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  /** Another number whenever `unsure` may say something else. */
  version = () => this.changes;
  /** Something `unsure` goes by has changed, or time went by. */
  drawAgain = () => {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  };

  /** The id to send `what` with, in the shape `settle` asks for. */
  press(what: UnitsFor) {
    const key = keyOf(what);
    const digest = pressDigest(this.owner, "units", key);
    const held = this.presses.get(key);
    const before = held && (held.going || unknown(held)) ? held.id : keptPress(digest);
    const id = before ?? crypto.randomUUID();
    keepPress(digest, id);
    const kept = keptPress(digest) === id;
    const press: Press = { id, what, going: true, digest, kept, at: Date.now() };
    this.presses.delete(key);
    this.presses.set(key, press);
    /** An answer that comes after somebody else signed in is nobody's. */
    const ours = () => this.presses.get(key)?.id === press.id;
    return {
      id: press.id,
      /** It may be stored already. */
      again: before !== undefined,
      /** It is known what became of it. */
      over: () => {
        if (!ours()) return;
        this.presses.delete(key);
        forgetPresses(new Set([press.id]));
        this.drawAgain();
      },
      /** Nobody can tell what became of it. */
      lost: () => {
        if (!ours()) return;
        this.presses.set(key, { ...press, going: false });
        this.drawAgain();
        // From then on the same press is another message, and the page must not go on saying that it counts once.
        setTimeout(this.drawAgain, press.at + HELD_MS - Date.now());
      },
    };
  }

  /** The id of the last press of exactly this. */
  idOf = (what: UnitsFor) => this.presses.get(keyOf(what))?.id;

  /** The last message to this buyer that nobody knows the end of, for the drawer that opens again. */
  unsure = (contactId: string): UnitsFor | undefined =>
    [...this.presses.values()].findLast(
      (press) => !press.going && press.what.contactId === contactId && unknown(press),
    )?.what;

  /** Somebody else is signed in. What this tab keeps is under the name of the person before, for when they come back. */
  clear() {
    this.presses.clear();
    this.ends.clear();
    this.drawAgain();
  }
}
