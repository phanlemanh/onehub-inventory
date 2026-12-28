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

import { notifyResult } from "@/components/templates/notify";
import { onSessionChanged } from "@/modules/identity";

/** The two panes of a conversation. */
export type Pane = "reply" | "note";
/**
 * What a person may be writing: the greeting of an invitation stands beside the panes (row ZL-4), and so do the name and the
 * number of somebody they keep as a contact (row ZL-3), and a question asked from Today (row ZL-5).
 */
export type Place = "ask" | Pane | "greeting" | "sender-name" | "sender-phone";
type Change = string | ((now: string) => string);

const boxOf = (conversationId: string, pane: Place) => `${pane} ${conversationId}`;

/** `going`: its answer is still waited for. */
type Press = { id: string; going: boolean };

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
  ) {}
  private readonly texts = new Map<string, string>();
  /** The words a box opened with, which nobody wrote. */
  private readonly opened = new Map<string, string>();
  /** The presses of each box, and of each «Gửi lại», that nobody knows to be stored or not, by their words. */
  private readonly presses = new Map<string, Map<string, Press>>();
  /** The greetings begun beside the question about each unit (row ZL-5), each with its owner: a drawer opened anew has them too. */
  private readonly beside = new Map<string, ReadonlyMap<string, string>>();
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
    if (!text) this.forget(key);
    this.changed();
  }
  private forget(key: string) {
    const presses = this.presses.get(key);
    presses?.forEach((press, words) => press.going || presses.delete(words));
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
      for (const [text, press] of presses) if (press.id === id) presses.delete(text);
    this.changed();
  }
  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
  /** Someone else is signed in. */
  clear() {
    this.held = false;
    this.texts.clear();
    this.opened.clear();
    this.presses.clear();
    this.beside.clear();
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
  private unsure = (key: string) =>
    [this.read(key), this.read(key).trim()].some((sent) => this.presses.get(key)?.has(sent));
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
  /** The words went, or were dropped. */
  drop = (conversationId: string, pane: Place) => this.put(boxOf(conversationId, pane), "");

  /** The id to send `text` with. `instead` is the message it stands for, when it does not come from the box. */
  press(conversationId: string, pane: Place, text: string, instead?: string) {
    const key = instead ? `again ${instead}` : boxOf(conversationId, pane);
    const presses = this.presses.get(key) ?? new Map<string, Press>();
    const before = presses.get(text);
    const press = before ?? { id: crypto.randomUUID(), going: true };
    press.going = true;
    this.presses.set(key, presses.set(text, press));
    return {
      id: press.id,
      /** An answer to this very id was lost before: it may be stored already. */
      again: before !== undefined,
      /** It is known what became of it. */
      over: () => {
        presses.delete(text);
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
