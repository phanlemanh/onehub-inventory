"use client";

// What a person has begun to write in the inbox (row ZL-2): kept in the memory of the App Shell while they look at other
// screens, and nowhere else. It goes with the person and the company it was written for. The id of a press whose answer was lost
// outlives the page (`kept-press.ts`): the same words sent again must stay the same message.
import {
  createContext,
  use,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { notifyResult } from "@/components/templates/notify";
import { onSessionChanged } from "@/modules/identity";
import { SetAside } from "./set-aside";

import type { EntryView } from "../../conversation";
import { UnitPresses } from "../send/presses";
import { forgetPresses, keepPress, keptPress, pressDigest } from "./kept-press";
import type { ChosenCard } from "./unit-card";

/** The two panes of a conversation. */
export type Pane = "reply" | "note";
/** The boxes of the panel that changes a suggestion before it is recorded (row ZL-6). */
export const RESULT_BOXES = [
  "result-price",
  "result-close-price",
  "result-close-date",
  "result-note",
  "result-floor",
] as const;
type ResultBox = (typeof RESULT_BOXES)[number];
/**
 * What a person may be writing: the greeting of an invitation stands beside the panes (row ZL-4), and so do the name and the
 * number of somebody they keep as a contact (row ZL-3), a question asked from Today (row ZL-5), and what they change in a
 * suggestion before it is recorded (row ZL-6).
 */
export type Place = "ask" | Pane | "greeting" | "sender-name" | "sender-phone" | ResultBox;
type Change = string | ((now: string) => string);

const boxOf = (conversationId: string, pane: Place) => `${pane} ${conversationId}`;
/** What makes two presses of a box the same message: the words, and the card that goes with them (row ZL-7). */
const saidWith = (text: string, card: ChosenCard | undefined) =>
  card ? `${text}\0${card.listingId} ${card.digest}` : text;
const wordsOf = (said: string) => said.split("\0")[0];

/**
 * `going`: its answer is still waited for. `card`: the unit whose card it carried. `read`: the person was told that nobody knows
 * what became of it, or it comes from the page before. `there`: it stands in the conversation.
 */
type Press = {
  id: string;
  going: boolean;
  card: string | undefined;
  read?: boolean;
  there?: boolean;
};

type Coming = { listingId: string };

/** What went out leaves the box; words added while it was being stored stay. */
export const withoutSent = (sent: string) => (now: string) => {
  const [went, words] = [sent.trim(), now.trimStart()];
  return words.startsWith(went) ? words.slice(went.length).trimStart() : now;
};

let made = 0;
export class Drafts {
  /** Another one whenever the drafts start empty again. */
  readonly id = ++made;
  constructor(
    /** The person and the company they are written for. */
    readonly owner: string,
  ) {
    this.units = new UnitPresses(owner);
  }
  /** The presses on «Gửi» for units (row ZL-8): they outlive the drawer and the page they were made on. */
  readonly units: UnitPresses;
  private readonly texts = new Map<string, string>();
  /** The card a person chose beside the words of a box. */
  private readonly cards = new Map<string, ChosenCard>();
  /** The unit whose card is on its way to a box: until it is there, nobody saw what would go. */
  private readonly coming = new Map<string, Coming>();
  /** The words a box opened with, which nobody wrote. */
  private readonly opened = new Map<string, string>();
  /** The presses of each box, and of each «Gửi lại», that nobody knows to be stored or not, by their words. */
  private readonly presses = new Map<string, Map<string, Press>>();
  /** The greetings begun beside the question about each unit (row ZL-5), each with its owner: a drawer opened anew has them too. */
  private readonly beside = new Map<string, ReadonlyMap<string, string>>();
  readonly aside = new SetAside();
  /** The words of a result panel that were sent, by their box, while nobody knows what became of them. */
  private readonly doubted = new Map<string, string>();
  private readonly listeners = new Set<() => void>();
  private changes = 0;
  /** The person they are written for is still the one in front of the page. */
  held = false;
  hold = () => {
    this.held = true;
    return () => void (this.held = false);
  };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  read = (key: string) => this.texts.get(key) ?? "";
  write = (key: string, change: Change) => this.put(key, change);
  // Its own name: `write` is what sends in use-inbox.ts, and tests/gui-ra-ngoai-co-dau.test.ts follows names to the doors that send.
  private put(key: string, change: Change) {
    const text = typeof change === "string" ? change : change(this.read(key));
    if (text) this.texts.set(key, text);
    else this.texts.delete(key);
    // An emptied box begins another message, even with the same words. Until then the same words are the same message.
    if (!text && !this.cards.has(key)) this.forget(key);
    this.boxChanged(key);
    this.changed();
  }
  cardOf = (conversationId: string) => this.cards.get(boxOf(conversationId, "reply")) ?? null;
  choose(conversationId: string, card: ChosenCard | null) {
    const key = boxOf(conversationId, "reply");
    if (card) this.cards.set(key, card);
    else this.cards.delete(key);
    if (!card && !this.texts.has(key)) this.forget(key);
    this.boxChanged(key);
    this.changed();
  }
  comingTo = (conversationId: string) =>
    this.coming.get(boxOf(conversationId, "reply"))?.listingId ?? null;
  /**
   * The card of a unit is asked for. `here`: it is known what became of it; false when nobody waits for it any more, since another
   * was picked, the person dropped it or the session ended, wherever they were meanwhile.
   */
  awaitCard(conversationId: string, listingId: string) {
    const key = boxOf(conversationId, "reply");
    const mine: Coming = { listingId };
    this.coming.set(key, mine);
    this.changed();
    return {
      here: () => {
        if (this.coming.get(key) !== mine) return false;
        this.coming.delete(key);
        this.changed();
        return true;
      },
    };
  }
  /** The person wants no card beside the words, nor the one on its way. */
  dropCard(conversationId: string) {
    this.coming.delete(boxOf(conversationId, "reply"));
    this.choose(conversationId, null);
  }
  /** What was read may not stay; the words beside it do. */
  dropCards() {
    this.coming.clear();
    const keys = [...this.cards.keys()];
    for (const key of keys) if (!this.texts.has(key)) this.forget(key);
    this.cards.clear();
    keys.forEach((key) => this.boxChanged(key));
    this.changed();
  }
  /**
   * A press that carried a card is not forgotten with the box: the person drops the card, or the end of the session does, and the
   * same card chosen again would go to the owner a second time (row ZL-7).
   */
  private forget(key: string) {
    const presses = this.presses.get(key);
    presses?.forEach((press, said) => press.going || press.card || this.over(presses, said));
  }
  /** It is known what became of a press, or the person began another message. */
  private over(presses: Map<string, Press>, said: string) {
    const press = presses.get(said);
    presses.delete(said);
    if (press) forgetPresses(new Set([press.id]));
  }
  /**
   * Whether the box still holds the message of this press, for one that stands in the conversation: words are the same message until
   * the box is empty, however they are changed (row ZL-2), and with a card until that card is dropped or another is chosen. The
   * table is in _acceptance/the-can-va-anh-chu-gui/design.md, and `press-rule.test.ts` has a case for each line.
   */
  private stays(key: string, press: Press) {
    const card = this.cards.get(key);
    return press.card ? card?.listingId === press.card : this.texts.has(key) || !!card;
  }
  private boxChanged(key: string) {
    const presses = this.presses.get(key);
    presses?.forEach(
      (press, said) =>
        press.there && !press.going && !this.stays(key, press) && this.over(presses, said),
    );
    // Written again after the page was loaded again: the press of the page before is the press of this box.
    const said = this.holds(key);
    const id = said && !presses?.has(said) && keptPress(this.digest(key, said));
    if (!id) return;
    const card = this.cards.get(key)?.listingId;
    this.presses.set(
      key,
      (presses ?? new Map<string, Press>()).set(said, { id, going: false, card, read: true }),
    );
  }
  /** What nobody knows of, and the person was not told yet. */
  private untold = (key: string) =>
    [...(this.presses.get(key) ?? [])].filter(
      ([, press]) => !press.going && !press.read && !press.there,
    );
  /** What a press is kept as beyond this page. */
  private digest = (key: string, said: string) => pressDigest(this.owner, key, said);
  /** What the box holds, as a press of it would say it. */
  private holds = (key: string) => saidWith(this.read(key).trim(), this.cards.get(key));
  /**
   * An answer was pressed in this conversation, and nobody knows what became of it. «same»: it is what the box holds, so pressing
   * again is safe; «other»: the box holds something else, and it carried a card; «words»: it was words alone, and a card stands
   * beside what the box holds now. Words changed into other words say nothing, as in row ZL-2.
   */
  lostPress = (conversationId: string): "same" | "other" | "words" | null => {
    const key = boxOf(conversationId, "reply");
    const lost = this.untold(key);
    if (lost.some(([said]) => said === this.holds(key))) return "same";
    if (lost.some(([, press]) => press.card)) return "other";
    return lost.length > 0 && this.cards.has(key) ? "words" : null;
  };
  /** The same of any conversation whose words do not say it themselves. */
  anyLostCard = () =>
    [...this.presses.keys()].some(
      (key) =>
        !(this.texts.has(key) && this.unsure(key)) &&
        this.untold(key).some(([, press]) => press.card),
    );
  /** Another message went from this box: the person read what was said of the one before. */
  readLost(conversationId: string) {
    for (const [, press] of this.untold(boxOf(conversationId, "reply"))) press.read = true;
    this.changed();
  }
  /**
   * What was read of a conversation: a press that was lost is there after all, and the same again is another message, unless its box
   * holds it since before it was seen.
   */
  seen(entries: readonly EntryView[]) {
    const there = new Set(entries.flatMap((entry) => ("press" in entry && entry.press) || []));
    if (there.size === 0) return;
    let changed = false;
    for (const [key, presses] of this.presses)
      for (const [said, press] of presses) {
        if (!there.has(press.id)) continue;
        if (press.going || this.stays(key, press)) {
          there.delete(press.id);
          if (press.going || press.there) continue;
          press.there = true;
          changed = true;
        } else {
          presses.delete(said);
          changed = true;
        }
      }
    forgetPresses(there);
    if (changed) this.changed();
  }
  /** The presses that nobody knows to be stored, of the boxes whose conversations begin so: the ones pressed last. */
  lost(pane: Place, start: string, most: number) {
    const boxes = [...this.presses].filter(([key]) => key.startsWith(boxOf(start, pane)));
    return boxes
      .flatMap(([key, presses]) =>
        [...presses]
          .filter(([, press]) => !press.going)
          .map(([text, { id }]) => ({ id, text, conversationId: key.slice(pane.length + 1) })),
      )
      .slice(-most);
  }
  /** It is known by now what became of a press that was lost: the same words are another message from here on. */
  learned(id: string) {
    for (const presses of this.presses.values())
      for (const [text, press] of presses) if (press.id === id) this.over(presses, text);
    this.changed();
  }
  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
  /** Someone else is signed in. */
  clear() {
    this.held = false;
    this.units.clear();
    this.texts.clear();
    this.cards.clear();
    this.coming.clear();
    this.opened.clear();
    this.presses.clear();
    this.beside.clear();
    this.aside.clear();
    this.doubted.clear();
    this.changed();
  }
  greetingsOf = (unit: string) => this.beside.get(unit) ?? new Map<string, string>();
  greeted(unit: string, conversationId: string, contactId: string) {
    this.beside.set(unit, new Map(this.beside.get(unit)).set(conversationId, contactId));
  }
  /** Another number whenever `left` may say something else. */
  version = () => this.changes;
  /** What a person wrote in every box. `unsure`: it was sent, and nobody knows whether it is stored. */
  left = () =>
    [...this.texts]
      .map(([key, text]) => ({
        key,
        pane: key.split(" ")[0] as Place,
        text,
        unsure: this.unsure(key),
      }))
      .filter(({ key, text, unsure }) => unsure || this.opened.get(key) !== text);

  /** The words a box opens with, unless something is written there already: those stay, and so does the id of their press. */
  begin(conversationId: string, pane: Place, text: string) {
    const key = boxOf(conversationId, pane);
    if (this.texts.has(key)) return;
    this.opened.set(key, text);
    this.put(key, text);
  }
  /**
   * The words a box opens with became others: a box nobody wrote in follows them, also one that was emptied for good.
   * What a person wrote stays, and so does what went out while nobody knows whether it is stored.
   */
  renew(conversationId: string, pane: Place, text: string) {
    const key = boxOf(conversationId, pane);
    if (!this.opened.has(key)) return this.begin(conversationId, pane, text);
    if (this.touched(conversationId, pane) || this.unsure(key)) return;
    this.opened.set(key, text);
    this.put(key, text);
  }
  /** These words went out, and nobody knows whether they are stored. */
  isUnsure = (conversationId: string, pane: Place) => this.unsure(boxOf(conversationId, pane));
  /** With the card or without it: it is the words that may be there already. */
  private unsure = (key: string) => {
    const now = this.read(key);
    // What was sent from a result panel (row ZL-6) is kept by its own boxes, which no press of a message uses.
    if (this.doubted.get(key) === now) return true;
    return [...(this.presses.get(key) ?? [])].some(
      ([said, press]) => !press.there && [now, now.trim()].includes(wordsOf(said)!),
    );
  };
  /** A person wrote here and the words are still there: they would be lost with the box. One that was emptied has nothing to lose. */
  loses = (conversationId: string, pane: Place) =>
    this.touched(conversationId, pane) && this.read(boxOf(conversationId, pane)).trim() !== "";
  /** A person changed what stands here; words that went out while nobody knows are kept, and are no change. */
  touched(conversationId: string, pane: Place) {
    const key = boxOf(conversationId, pane);
    return this.opened.has(key) && this.opened.get(key) !== this.read(key) && !this.unsure(key);
  }
  /** The box is put away: only words that went out while nobody knows stay for the next time. */
  close(conversationId: string, pane: Place) {
    const key = boxOf(conversationId, pane);
    if (this.unsure(key)) return;
    this.put(key, "");
    this.opened.delete(key);
  }
  /** These words are stored: they leave the box, and what was typed after them or instead of them stays. */
  sent = (conversationId: string, pane: Place, text: string) =>
    this.put(boxOf(conversationId, pane), withoutSent(text));
  /** These very words are on their way, or were lost there. Other words in the box since are not. */
  doubt(key: string, text: string) {
    this.doubted.set(key, text);
    this.changed();
  }
  /** It is known what became of these very words. */
  known(key: string, text: string) {
    if (this.doubted.get(key) === text) this.doubted.delete(key);
    this.changed();
  }
  /** The words went, or were dropped. */
  drop = (conversationId: string, pane: Place) => this.put(boxOf(conversationId, pane), "");

  /** The id to send `text` with. `instead` is the message it stands for, when it does not come from the box. */
  press(conversationId: string, pane: Place, text: string, instead?: string, card?: ChosenCard) {
    const said = saidWith(text, card);
    const key = instead ? `again ${instead}` : boxOf(conversationId, pane);
    const presses = this.presses.get(key) ?? new Map<string, Press>();
    const digest = this.digest(key, said);
    const before = presses.get(said)?.id ?? keptPress(digest);
    const press: Press = presses.get(said) ?? {
      id: before ?? crypto.randomUUID(),
      going: true,
      card: card?.listingId,
    };
    press.going = true;
    this.presses.set(key, presses.set(said, press));
    keepPress(digest, press.id);
    return {
      id: press.id,
      /** An answer to this very id was lost before: it may be stored already. */
      again: before !== undefined,
      /** It is known what became of it. */
      over: () => {
        this.over(presses, said);
        this.changed();
      },
      /** Nobody can tell what became of it. */
      lost: () => {
        press.going = false;
        press.read = false;
        this.changed();
      },
    };
  }
}

/** The unit a result panel is about. */
type Unit = { listingId: string; unitCode: string };
/** The words left of a result: whose they are is told by their box, which names the unit too. */
export const unitOf = (key: string): Unit => {
  const [, , listingId = "", ...code] = key.split(" ");
  return { listingId, unitCode: code.join(" ") };
};

/** What a person writes in one opening of the result panel of one unit. It answers for no other words than these. */
export class ResultWords {
  private readonly wrote = new Map<string, string>();
  constructor(
    private readonly drafts: Drafts,
    private readonly conversationId: string,
    private readonly unit: Unit,
  ) {}

  /** Until something is written in a box here, what stands to be copied from before stays. */
  type(now: Record<ResultBox, string>) {
    for (const box of RESULT_BOXES) {
      const key = `${boxOf(this.conversationId, box)} ${this.unit.listingId} ${this.unit.unitCode}`;
      const text = now[box];
      if (!text && !this.wrote.has(key)) continue;
      this.wrote.set(key, text);
      this.drafts.write(key, text);
    }
  }
  /** They were let go, or are recorded. What was written in the same box since stays. */
  letGo() {
    for (const [key, text] of this.wrote)
      if (this.drafts.read(key) === text) this.drafts.write(key, "");
  }
  /** As they stand now, for one press to carry: its answer is about these, whatever is written since. */
  taken() {
    const words = new ResultWords(this.drafts, this.conversationId, this.unit);
    for (const [key, text] of this.wrote) if (text) words.wrote.set(key, text);
    return words;
  }
  /** On their way. */
  sent() {
    for (const [key, text] of this.wrote) this.drafts.doubt(key, text);
  }
  /** The answer came. */
  over(recorded: boolean) {
    for (const [key, text] of this.wrote) this.drafts.known(key, text);
    if (recorded) this.letGo();
  }
}

export const DraftsContext = createContext<Drafts | null>(null);

/**
 * Stands around the App Shell's screens. `owner` names the person and the company; with another one it starts empty, and so it
 * does when the person signs out or moves to another company in another tab.
 */
export function InboxDrafts({ owner, children }: { owner: string; children: ReactNode }) {
  const [held, setHeld] = useState(() => new Drafts(owner));
  if (held.owner !== owner) setHeld(new Drafts(owner));
  useEffect(() => onSessionChanged(() => setHeld((now) => new Drafts(now.owner))), []);
  useEffect(() => held.hold(), [held]);
  return <DraftsContext value={held}>{children}</DraftsContext>;
}

export function useDrafts(): Drafts {
  const drafts = use(DraftsContext);
  if (!drafts) throw new Error("the inbox needs InboxDrafts around it");
  return drafts;
}

/**
 * Says in the corner of the page what became of a press, to whoever pressed. The answer may come when they have signed out or
 * the page is another company's: whoever is in front of it by then hears nothing, and no name of the company before.
 */
export function useTell(): typeof notifyResult {
  const drafts = useDrafts();
  return (said) => {
    if (drafts.held) notifyResult(said);
  };
}

/** Everything the person has begun to write in the inbox, for a screen that has none of its conversations any more. */
export function useLeftDrafts() {
  const drafts = useDrafts();
  useSyncExternalStore(drafts.subscribe, drafts.version, drafts.version);
  return drafts.left();
}

/** Whether an answer was lost here, for the box; and one with a card in any conversation, for the screen that has none any more. */
export function useLostPress(conversationId: string) {
  const drafts = useDrafts();
  const read = () => drafts.lostPress(conversationId);
  return useSyncExternalStore(drafts.subscribe, read, read);
}
export function useAnyLostCard() {
  const drafts = useDrafts();
  return useSyncExternalStore(drafts.subscribe, drafts.anyLostCard, drafts.anyLostCard);
}
/** Whether what stands in this box went out and nobody knows whether it is stored. */
export function useUnsure(conversationId: string, pane: Place): boolean {
  const drafts = useDrafts();
  const read = () => drafts.isUnsure(conversationId, pane);
  return useSyncExternalStore(drafts.subscribe, read, read);
}

export function useDraft(
  conversationId: string,
  pane: Place,
): [text: string, write: (change: Change) => void] {
  const drafts = useDrafts();
  const key = boxOf(conversationId, pane);
  const read = () => drafts.read(key);
  return [
    useSyncExternalStore(drafts.subscribe, read, read),
    (change) => drafts.write(key, change),
  ];
}

/** The card chosen beside the answer that is being written. */
export function useCard(
  conversationId: string,
): [card: ChosenCard | null, choose: (card: ChosenCard | null) => void] {
  const drafts = useDrafts();
  const read = () => drafts.cardOf(conversationId);
  return [
    useSyncExternalStore(drafts.subscribe, read, read),
    (card) => drafts.choose(conversationId, card),
  ];
}

/** The unit whose card is on its way to this conversation's box. */
export function useComingCard(conversationId: string): string | null {
  const drafts = useDrafts();
  const read = () => drafts.comingTo(conversationId);
  return useSyncExternalStore(drafts.subscribe, read, read);
}
