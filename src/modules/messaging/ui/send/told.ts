// What became of the messages to each buyer, as the send drawer tells it (row ZL-8). Kept beside the presses by the frame of the app, not
// by the page: whoever leaves Inventory while a message is on its way, or before they know its end, is told when they come back.
import type { MovedUnit, SendEnd } from "./send";

export type Gone = NonNullable<MovedUnit["gone"]>;
/**
 * What became of one message to a buyer; several are kept (`ToldEnds.tell`), and `saidOver` says over which units each is told. In the
 * opening it was told in it takes the place of the button, as long as the drawer shows the same units and words. Everywhere else it
 * stands above the button: one that may have reached the customer in every later opening too, one that did not until it was read.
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
  /** Which telling it is, for the button to know that there is something new to read. */
  nth?: number;
  /** The first opening it stood on the screen in: from then on the person has read it. */
  readIn?: string;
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
export const reached = ({ end }: Told) => REACHED.includes(end.is);
/**
 * Whether what became of a message is said over these units. In the opening it was told in, always. In a later one a message that
 * reached the customer is said as long as one of its units stands there. One that did not is said of its own units only, and only
 * until it was read: what stood in the way may be gone since, and the sentence stands where the button would.
 */
export const saidOver = (told: Told, opening: string, ids: readonly string[]) =>
  (told.opening ?? opening) === opening ||
  (reached(told)
    ? told.listingIds.some((id) => ids.includes(id))
    : (told.readIn ?? opening) === opening && same(told.listingIds, ids));

/** One word for all the messages here that went: how many units the customer got in them, each counted once. */
export function wentOver(about: readonly Told[]): Told | undefined {
  const went = about.filter(({ end }) => end.is === "sent");
  const last = went.at(-1);
  return last && { ...last, units: new Set(went.flatMap(({ listingIds }) => listingIds)).size };
}

export class ToldEnds {
  private count = 0;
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
    // Said by the next one as well: the same units went with it. That it may have gone does not say that one before it did, and
    // that nobody knows of either does not make them one message: the end of the next one may still come, and be that nothing went.
    const covers = (told: Told) =>
      (next.end.is === "sent" ||
        (mayHaveGone(next) && mayHaveGone(told) && next.press === told.press)) &&
      told.listingIds.every((id) => next.listingIds.includes(id));
    const kept = (this.all.get(next.contactId) ?? []).filter(
      (told) => reached(told) && !covers(told),
    );
    this.put(new Map(this.all).set(next.contactId, [...kept, { ...next, nth: (this.count += 1) }]));
  };

  /** It stands on the screen, in this opening. */
  stood = (told: Told, opening: string) =>
    this.put(
      new Map(this.all).set(
        told.contactId,
        (this.all.get(told.contactId) ?? []).map((one) =>
          one === told ? { ...one, readIn: opening } : one,
        ),
      ),
    );

  /** The drawer stands open for these units: that nothing came of other ones is let go, whoever they were for. */
  keepFor = (opening: string, listingIds: readonly string[]) => {
    const stays = (told: Told) => reached(told) || saidOver(told, opening, listingIds);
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
