"use client";

// What a person has begun to write in the inbox (row ZL-2): kept in the memory of the App Shell while they look at other
// screens, and nowhere else. It goes with the person and the company it was written for.
import { createContext, use, useState, useSyncExternalStore, type ReactNode } from "react";

export type Pane = "reply" | "note";
type Change = string | ((now: string) => string);

class Drafts {
  private readonly texts = new Map<string, string>();
  private readonly listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  read = (key: string) => this.texts.get(key) ?? "";
  write = (key: string, change: Change) => {
    const text = typeof change === "string" ? change : change(this.read(key));
    if (text) this.texts.set(key, text);
    else this.texts.delete(key);
    for (const listener of this.listeners) listener();
  };
}

const DraftsContext = createContext<Drafts | null>(null);

/** Stands around the App Shell's screens. `owner` names the person and the company; with another one it starts empty. */
export function InboxDrafts({ owner, children }: { owner: string; children: ReactNode }) {
  const [held, setHeld] = useState(() => ({ owner, drafts: new Drafts() }));
  if (held.owner !== owner) setHeld({ owner, drafts: new Drafts() });
  return <DraftsContext value={held.drafts}>{children}</DraftsContext>;
}

export function useDraft(
  conversationId: string,
  pane: Pane,
): [text: string, write: (change: Change) => void] {
  const drafts = use(DraftsContext);
  if (!drafts) throw new Error("useDraft needs InboxDrafts around it");
  const key = `${pane} ${conversationId}`;
  const read = () => drafts.read(key);
  return [
    useSyncExternalStore(drafts.subscribe, read, read),
    (change) => drafts.write(key, change),
  ];
}
