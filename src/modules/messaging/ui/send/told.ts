// What became of the messages to each buyer, as the send drawer tells it (row ZL-8). Kept beside the presses by the frame of the app, not
// by the page: whoever leaves Inventory while a message is on its way, or before they know its end, is told when they come back.
import type { MovedUnit, SendEnd } from "./send";

export type Gone = NonNullable<MovedUnit["gone"]>;
/**
 * What became of the last message to a buyer. While the drawer shows the same units and words it takes the place of the button; once
 * they changed, on the way or since, it stands above the button of the next message, until that one is pressed.
 */
export type Told = {
  contactId: string;
  listingIds: readonly string[];
  /** Null: the words the drawer opens with, whatever they say of the number of units. */
  words: string | null;
  /** Refused while the lane was out of sight, so nobody has read it yet. */
  unseen?: boolean;
  /** The opening of the drawer it was told in. Null: the one that comes next. */
  opening: string | null;
  /** The id of a press that nobody answered: the message may be seen on another screen since. */
  press?: string;
  units: number;
  conversationId: string;
  end: SendEnd;
  /** The codes of the units that changed. */
  changed: readonly string[];
  gone: readonly { code: string; gone: Gone }[];
};

export const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);
/** The customer may have got it, so a unit of it that is sent again may come twice. */
export const mayHaveGone = ({ end }: Told) => end.is === "unsure" || end.is === "unclear";
/** It went, or may have: a customer who gets a unit of it again gets it twice. */
const REACHED = ["sent", "unsure", "unclear"];
/**
 * Whether what became of a message is said over these units. In the opening it was told in, always. In a later one a message that
 * reached the customer is said as long as one of its units stands there, and one that did not, of its own units only.
 */
export const saidOver = (told: Told, opening: string, ids: readonly string[]) =>
  (told.opening ?? opening) === opening ||
  (REACHED.includes(told.end.is)
    ? told.listingIds.some((id) => ids.includes(id))
    : same(told.listingIds, ids));

export class ToldEnds {
  /** By buyer: a message to the next one says nothing of the one before. The last one told stands last. */
  private all: ReadonlyMap<string, readonly Told[]> = new Map();
  private readonly listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  read = () => this.all;
  private put(all: ReadonlyMap<string, readonly Told[]>) {
    this.all = all;
    for (const listener of this.listeners) listener();
  }

  tell = (next: Told) => {
    const covers = REACHED.includes(next.end.is);
    const kept = (this.all.get(next.contactId) ?? []).filter(
      (told) =>
        mayHaveGone(told) &&
        !(covers && told.listingIds.every((id) => next.listingIds.includes(id))),
    );
    this.put(new Map(this.all).set(next.contactId, [...kept, next]));
  };

  /** The drawer stands open for these units: what is known to have become of other ones is let go, whoever they went to. */
  keepFor = (opening: string, listingIds: readonly string[]) => {
    const stays = (told: Told) => mayHaveGone(told) || saidOver(told, opening, listingIds);
    if ([...this.all.values()].flat().every((told) => told.opening !== null && stays(told))) return;
    this.put(
      new Map(
        [...this.all].map(([contactId, some]) => [
          contactId,
          some.filter(stays).map((told) => ({ ...told, opening: told.opening ?? opening })),
        ]),
      ),
    );
  };

  clear = () => this.put(new Map());
}
