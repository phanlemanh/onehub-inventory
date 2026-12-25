"use client";

// What a person has begun to write in the inbox (row ZL-2): kept in the memory of the App Shell while they look at other
// screens, and nowhere else. It goes with the person and the company it was written for, and so does the id of a press whose
// answer was lost: the same words sent again must stay the same message.
import {
  createContext,
  use,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { onSessionChanged } from "@/modules/identity";

import type { ChosenCard } from "./unit-card";

/** The two panes of a conversation. */
export type Pane = "reply" | "note";
/**
 * What a person may be writing: the greeting of an invitation stands beside the panes (row ZL-4), and so do the name and the
 * number of somebody they keep as a contact (row ZL-3), and a question asked from Today (row ZL-5).
 */
export type Place = "ask" | Pane | "greeting" | "sender-name" | "sender-phone";
type Change = string | ((now: string) => string);

const boxOf = (conversationId: string, pane: Place) => `${pane} ${conversationId}`;
/** What makes two presses of a box the same message: the words, and the card that goes with them (row ZL-7). */
const saidWith = (text: string, card: ChosenCard | undefined) =>
  card ? `${text}\0${card.listingId} ${card.digest}` : text;
const wordsOf = (said: string) => said.split("\0")[0];

/** `going`: its answer is still waited for. */
type Press = { id: string; going: boolean };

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
    this.changed();
  };
  cardOf = (conversationId: string) => this.cards.get(boxOf(conversationId, "reply")) ?? null;
  choose(conversationId: string, card: ChosenCard | null) {
    const key = boxOf(conversationId, "reply");
    if (card) this.cards.set(key, card);
    else this.cards.delete(key);
    if (!card && !this.texts.has(key)) this.forget(key);
    this.changed();
  }
  /** What was read may not stay; the words beside it do. */
  dropCards() {
    for (const key of this.cards.keys()) if (!this.texts.has(key)) this.forget(key);
    this.cards.clear();
    this.changed();
  }
  private forget(key: string) {
    const presses = this.presses.get(key);
    presses?.forEach((press, words) => press.going || presses.delete(words));
  }
  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
  /** Someone else is signed in. */
  clear() {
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
  /**
   * The words a box opens with became others: a box nobody wrote in follows them, also one that was emptied for good.
   * What a person wrote stays, and so does what went out while nobody knows whether it is stored.
   */
  renew(conversationId: string, pane: Place, text: string) {
    const key = boxOf(conversationId, pane);
    if (!this.opened.has(key)) return this.begin(conversationId, pane, text);
    if (this.touched(conversationId, pane) || this.unsure(key)) return;
    this.opened.set(key, text);
    this.write(key, text);
  }
  /** With the card or without it: it is the words that may be there already. */
  private unsure = (key: string) => {
    const now = this.read(key);
    return [...(this.presses.get(key)?.keys() ?? [])].some((said) =>
      [now, now.trim()].includes(wordsOf(said)!),
    );
  };
  /** A person wrote here, and would lose it: words that went out while nobody knows are kept. */
  touched(conversationId: string, pane: Place) {
    const key = boxOf(conversationId, pane);
    return this.opened.has(key) && this.opened.get(key) !== this.read(key) && !this.unsure(key);
  }
  /** The box is put away: only words that went out while nobody knows stay for the next time. */
  close(conversationId: string, pane: Place) {
    const key = boxOf(conversationId, pane);
    if (this.unsure(key)) return;
    this.write(key, "");
    this.opened.delete(key);
  }
  /** The words went, or were dropped. */
  drop = (conversationId: string, pane: Place) => this.write(boxOf(conversationId, pane), "");

  /** The id to send `text` with. `instead` is the message it stands for, when it does not come from the box. */
  press(conversationId: string, pane: Place, text: string, instead?: string, card?: ChosenCard) {
    const said = saidWith(text, card);
    const key = instead ? `again ${instead}` : boxOf(conversationId, pane);
    const presses = this.presses.get(key) ?? new Map<string, Press>();
    const before = presses.get(said);
    const press = before ?? { id: crypto.randomUUID(), going: true };
    press.going = true;
    this.presses.set(key, presses.set(said, press));
    return {
      id: press.id,
      /** An answer to this very id was lost before: it may be stored already. */
      again: before !== undefined,
      /** It is known what became of it. */
      over: () => {
        presses.delete(said);
        this.changed();
      },
      /** Nobody can tell what became of it. */
      lost: () => {
        press.going = false;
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
