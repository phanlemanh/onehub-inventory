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

import { onSessionChanged } from "@/modules/identity";

import type { EntryView } from "../../conversation";
import { forgetPresses, keepPress, keptPress, pressDigest } from "./kept-press";
import type { ChosenCard } from "./unit-card";

/** The two panes of a conversation. */
export type Pane = "reply" | "note";
/**
 * What a person may be writing: the greeting of an invitation stands beside the panes (row ZL-4), and so do the name and the
 * number of somebody they keep as a contact (row ZL-3).
 */
export type Place = Pane | "greeting" | "sender-name" | "sender-phone";
type Change = string | ((now: string) => string);

const boxOf = (conversationId: string, pane: Place) => `${pane} ${conversationId}`;
/** What makes two presses of a box the same message: the words, and the card that goes with them (row ZL-7). */
const saidWith = (text: string, card: ChosenCard | undefined) =>
  card ? `${text}\0${card.listingId} ${card.digest}` : text;
const wordsOf = (said: string) => said.split("\0")[0];

/**
 * `going`: its answer is still waited for. `card`: it carried the card of a unit. `read`: the person was told that nobody knows
 * what became of it. `there`: it stands in the conversation.
 */
type Press = { id: string; going: boolean; card: boolean; read?: boolean; there?: boolean };

let made = 0;
export class Drafts {
  /** Another one whenever the drafts start empty again. */
  readonly id = ++made;
  constructor(
    /** The person and the company they are written for. */
    readonly owner: string,
  ) {}
  private readonly texts = new Map<string, string>();
  /** The card a person chose beside the words of a box. */
  private readonly cards = new Map<string, ChosenCard>();
  /** The words a box opened with, which nobody wrote. */
  private readonly opened = new Map<string, string>();
  /** The presses of each box, and of each «Gửi lại», that nobody knows to be stored or not, by their words. */
  private readonly presses = new Map<string, Map<string, Press>>();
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
  write = (key: string, change: Change) => {
    const text = typeof change === "string" ? change : change(this.read(key));
    if (text) this.texts.set(key, text);
    else this.texts.delete(key);
    // An emptied box begins another message, even with the same words. Until then the same words are the same message.
    if (!text && !this.cards.has(key)) this.forget(key);
    this.letGo(key);
    this.changed();
  };
  cardOf = (conversationId: string) => this.cards.get(boxOf(conversationId, "reply")) ?? null;
  choose(conversationId: string, card: ChosenCard | null) {
    const key = boxOf(conversationId, "reply");
    if (card) this.cards.set(key, card);
    else this.cards.delete(key);
    if (!card && !this.texts.has(key)) this.forget(key);
    this.letGo(key);
    this.changed();
  }
  /** What was read may not stay; the words beside it do. */
  dropCards() {
    const keys = [...this.cards.keys()];
    for (const key of keys) if (!this.texts.has(key)) this.forget(key);
    this.cards.clear();
    keys.forEach((key) => this.letGo(key));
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
  /** The box changed: what stood in it is in the conversation already, so the same again is another message. */
  private letGo(key: string) {
    const presses = this.presses.get(key);
    presses?.forEach(
      (press, said) =>
        press.there && !press.going && said !== this.holds(key) && this.over(presses, said),
    );
  }
  /** What nobody knows of, and the person was not told yet. */
  private lost = (key: string) =>
    [...(this.presses.get(key) ?? [])].filter(
      ([, press]) => !press.going && !press.read && !press.there,
    );
  /** What the box holds, as a press of it would say it. */
  private holds = (key: string) => saidWith(this.read(key).trim(), this.cards.get(key));
  /**
   * An answer was pressed in this conversation, and nobody knows what became of it. «same»: it is what the box holds, so pressing
   * again is safe; «other»: the box holds something else, and it carried a card.
   */
  lostPress = (conversationId: string): "same" | "other" | null => {
    const key = boxOf(conversationId, "reply");
    const lost = this.lost(key);
    if (lost.some(([said]) => said === this.holds(key))) return "same";
    return lost.some(([, press]) => press.card) ? "other" : null;
  };
  /** The same of any conversation whose words do not say it themselves. */
  anyLostCard = () =>
    [...this.presses.keys()].some(
      (key) =>
        !(this.texts.has(key) && this.unsure(key)) &&
        this.lost(key).some(([, press]) => press.card),
    );
  /** Another message went from this box: the person read what was said of the one before. */
  readLost(conversationId: string) {
    for (const [, press] of this.lost(boxOf(conversationId, "reply"))) press.read = true;
    this.changed();
  }
  /**
   * What was read of a conversation: a press that was lost is there after all, and the same again is another message. While its box
   * still holds it, pressing again stays the same one; `letGo` ends that as soon as the box changes.
   */
  seen(entries: readonly EntryView[]) {
    const there = new Set(entries.flatMap((entry) => ("press" in entry && entry.press) || []));
    if (there.size === 0) return;
    let changed = false;
    for (const [key, presses] of this.presses)
      for (const [said, press] of presses) {
        if (!there.has(press.id)) continue;
        if (press.going || said === this.holds(key)) {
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
  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
  /** Someone else is signed in. */
  clear() {
    this.held = false;
    this.texts.clear();
    this.cards.clear();
    this.opened.clear();
    this.presses.clear();
    this.changed();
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
    this.write(key, text);
  }
  /** With the card or without it: it is the words that may be there already. */
  private unsure = (key: string) => {
    const now = this.read(key);
    return [...(this.presses.get(key) ?? [])].some(
      ([said, press]) => !press.there && [now, now.trim()].includes(wordsOf(said)!),
    );
  };
  /** The words went, or were dropped. */
  drop = (conversationId: string, pane: Place) => this.write(boxOf(conversationId, pane), "");

  /** The id to send `text` with. `instead` is the message it stands for, when it does not come from the box. */
  press(conversationId: string, pane: Place, text: string, instead?: string, card?: ChosenCard) {
    const said = saidWith(text, card);
    const key = instead ? `again ${instead}` : boxOf(conversationId, pane);
    const presses = this.presses.get(key) ?? new Map<string, Press>();
    const digest = pressDigest(this.owner, key, said);
    const before = presses.get(said)?.id ?? keptPress(digest);
    const press: Press = presses.get(said) ?? {
      id: before ?? crypto.randomUUID(),
      going: true,
      card: card !== undefined,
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
