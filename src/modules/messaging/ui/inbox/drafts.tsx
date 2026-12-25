"use client";

// What a person has begun to write in the inbox (row ZL-2): kept in the memory of the App Shell while they look at other
// screens, and nowhere else. It goes with the person and the company it was written for, and so does the id of a press whose
// answer was lost: the same words sent again must stay the same message.
import { createContext, use, useState, useSyncExternalStore, type ReactNode } from "react";

/** The two panes of a conversation. */
export type Pane = "reply" | "note";
/**
 * What a person may be writing: the greeting of an invitation stands beside the panes (row ZL-4), and so do the name and the
 * number of somebody they keep as a contact (row ZL-3).
 */
export type Place = Pane | "greeting" | "sender-name" | "sender-phone";
type Change = string | ((now: string) => string);

const boxOf = (conversationId: string, pane: Place) => `${pane} ${conversationId}`;

export class Drafts {
  private readonly texts = new Map<string, string>();
  /** The last press of each box, and of each «Gửi lại», while nobody knows whether it was stored. */
  private readonly presses = new Map<string, { text: string; id: string }>();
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
    // What is in the box from now on is another message, even with the same words.
    this.presses.delete(key);
    this.changed();
  };
  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
  /** Another number whenever `left` may say something else. */
  version = () => this.changes;
  /** What is in every box now. `unsure`: it was sent, and nobody knows whether it is stored. */
  left = () =>
    [...this.texts].map(([key, text]) => ({
      key,
      pane: key.split(" ")[0] as Place,
      text,
      unsure: this.presses.has(key),
    }));

  /** The words a box opens with, unless something is written there already: those stay, and so does the id of their press. */
  begin(conversationId: string, pane: Place, text: string) {
    const key = boxOf(conversationId, pane);
    if (!this.texts.has(key)) this.write(key, text);
  }
  /** The words went, or were dropped. */
  forget = (conversationId: string, pane: Place) => this.write(boxOf(conversationId, pane), "");

  /** The id to send `text` with. `instead` is the message it stands for, when it does not come from the box. */
  press(conversationId: string, pane: Place, text: string, instead?: string) {
    const key = instead ? `again ${instead}` : boxOf(conversationId, pane);
    const before = this.presses.get(key);
    const again = before?.text === text;
    const press = again ? before : { text, id: crypto.randomUUID() };
    this.presses.set(key, press);
    return {
      id: press.id,
      /** An answer to this very id was lost before: it may be stored already. */
      again,
      /** It is known what became of it. */
      over: () => {
        if (this.presses.get(key) !== press) return;
        this.presses.delete(key);
        this.changed();
      },
    };
  }
}

const DraftsContext = createContext<Drafts | null>(null);

/** Stands around the App Shell's screens. `owner` names the person and the company; with another one it starts empty. */
export function InboxDrafts({ owner, children }: { owner: string; children: ReactNode }) {
  const [held, setHeld] = useState(() => ({ owner, drafts: new Drafts() }));
  if (held.owner !== owner) setHeld({ owner, drafts: new Drafts() });
  return <DraftsContext value={held.drafts}>{children}</DraftsContext>;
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
