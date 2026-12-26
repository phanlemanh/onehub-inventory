"use client";

// What the drawer of one unit opens on, kept up to date while it is open (row ZL-5), and the one press that sends from it.
import { useEffect, useEffectEvent, useRef, useState } from "react";

import {
  asking,
  PRESSES_ASKED,
  type AskMark,
  type AskSent,
  type AskView,
  type NotOwner,
  type StoredPress,
} from "../../ask";
import type { EntryView } from "../../conversation";
import { useDrafts } from "../inbox/drafts";
import type { Problem } from "../inbox/inbox-api";
import { placeLookup, type Lookup, type Sought } from "../inbox/look-up";
import { nobodyKnows, settle } from "../inbox/press";
import type { Done } from "../inbox/use-inbox";
import { useAskDoor } from "./door";

/** As the inbox does for the conversation that is open. */
const EVERY_MS = 3_000;

export const askBox = (listingId: string, contactId: string) => `${listingId} ${contactId}`;

const MARKS = {
  sending: "sending",
  delivered: "waiting",
  "not-sent": "not-sent",
  unclear: "unclear",
} as const;
/** Without the entry it is stored all the same: its task says how it ends. */
const markOfEntry = (entry: EntryView | null): AskMark =>
  entry?.kind === "out"
    ? { kind: MARKS[entry.delivery], at: entry.at }
    : { kind: "sending", at: new Date().toISOString() };

/** A press for one owner. Without a task nobody knows whether it is stored. */
export type Placed = { requestId: string; contactId: string; taskId?: string };

const wentNot = ({ entry }: AskSent) => entry?.kind === "out" && entry.delivery === "not-sent";

export type Asked = {
  /** Null until the first answer. */
  view: AskView | null;
  problem: Problem | "not-found" | "conflict" | null;
  /** The owner it is with cannot be asked any more: who can, for the person to choose from. Null while they can. */
  others: AskView["owners"] | null;
  /** They own it still, and have no number any more. */
  numberless: boolean;
};
const NOTHING: Asked = { view: null, problem: null, others: null, numberless: false };
const isGone = (rule: string | undefined): rule is NotOwner["refused"] =>
  rule === "not-owner" || rule === "no-number";

export function useAsk(
  listingId: string,
  {
    onSent,
    onHeard,
    onMoved,
    onRefused,
  }: {
    /** The message is stored, with its task; or, without a task, nobody knows whether it is. */
    onSent: (mark: AskMark, press: Placed) => void;
    /** What became of a press whose answer was lost, read later: nobody pressed anything just now. */
    onHeard: (mark: AskMark, press: Placed) => void;
    /** The unit is no longer this person's: nothing was stored of what was pressed for this owner. */
    onMoved: (to: string) => void;
    /** Nothing was stored either, and the box that would say why is not on the screen any more. */
    onRefused: () => void;
  },
) {
  const door = useAskDoor();
  const drafts = useDrafts();
  const [owner, setOwner] = useState<string | null>(null);
  const [asked, setAsked] = useState<Asked>(NOTHING);
  const again = useRef<() => Promise<void>>(async () => {});
  /** The box on the screen, another object each time one opens; null once the drawer is closed. */
  const boxOf = useRef<object | null>(null);
  const contactId = asked.view?.contactId ?? null;
  const unit = askBox(listingId, "");
  /** What went leaves its box; what did not go stays in it, and the next press of it is another message. */
  const hear = useEffectEvent((stored: readonly StoredPress[]) => {
    for (const { id, text, conversationId } of drafts.lost("ask", unit, PRESSES_ASKED)) {
      const heard = stored.find(({ requestId }) => requestId === id);
      if (!heard) continue;
      drafts.learned(id);
      if (!wentNot(heard)) drafts.sent(conversationId, "ask", text);
      const to = conversationId.slice(unit.length);
      onHeard(markOfEntry(heard.entry), { requestId: id, contactId: to, taskId: heard.taskId });
    }
  });
  const lost = useEffectEvent(() => drafts.lost("ask", unit, PRESSES_ASKED).map(({ id }) => id));
  useEffect(() => {
    boxOf.current = { contactId };
    return () => void (boxOf.current = null);
  }, [contactId]);

  useEffect(() => {
    if (!door) return;
    let on = true;
    let ticket = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The owner it opened on is the one it stays with: somebody else may come first in the list while words are being typed.
    let who = owner;
    const read = async () => {
      clearTimeout(timer);
      const mine = (ticket += 1);
      const answer = await door<AskView>(
        `/asks/${listingId}${asking({ owner: who, press: lost() })}`,
      );
      if (!on || mine !== ticket) return;
      if (answer.ok) {
        who = answer.body.contactId;
        // Before the reading is shown: «Gửi lại» must never stand over a press that is still the old one.
        hear(answer.body.stored ?? []);
      }
      setAsked((now) => {
        if (answer.ok) return { ...NOTHING, view: answer.body };
        if (isGone(answer.rule))
          return {
            ...{ ...now, problem: null, numberless: answer.rule === "no-number" },
            others: (answer.said as NotOwner).owners,
          };
        return { ...now, problem: answer.why };
      });
      if (document.visibilityState !== "hidden") timer = setTimeout(() => void read(), EVERY_MS);
    };
    const seen = () => {
      if (document.visibilityState === "hidden") clearTimeout(timer);
      else void read();
    };
    again.current = read;
    void read();
    document.addEventListener("visibilitychange", seen);
    return () => {
      on = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [door, listingId, owner]);

  const send = async (to: string, text: string): Promise<Done> => {
    if (!door) return { ok: false, why: "error" };
    const pressedIn = boxOf.current;
    const press = drafts.press(askBox(listingId, to), "ask", text);
    const placed = { requestId: press.id, contactId: to };
    const answer = await settle(press, () =>
      door<AskSent>(`/asks/${listingId}`, "POST", { requestId: press.id, contactId: to, text }),
    );
    if (answer.ok) {
      const { entry, taskId } = answer.body;
      // The answer that was lost before: that message did not go, and this press sent nothing.
      if (press.again && wentNot(answer.body)) {
        onHeard(markOfEntry(entry), { ...placed, taskId });
        await again.current();
        return { ok: false, why: "not-sent" };
      }
      drafts.sent(askBox(listingId, to), "ask", text);
      onSent(markOfEntry(entry), { ...placed, taskId });
      return { ok: true };
    }
    if (answer.why === "unit-moved") onMoved(to);
    else if (nobodyKnows(answer)) onSent({ kind: "unclear", at: new Date().toISOString() }, placed);
    else if (boxOf.current !== pressedIn) onRefused();
    else await again.current();
    return answer;
  };
  /** One press, one number, for a conversation that was closed; what is read after it says whether it is open again. */
  const seek = async (what: Sought): Promise<Lookup> => {
    if (!door) return "error";
    const { end } = await placeLookup(door, what);
    if (boxOf.current !== null) void again.current();
    return end;
  };
  /** What was read of another owner is not shown under this one's name. */
  const choose = (next: string) => {
    setAsked(NOTHING);
    setOwner(next);
  };
  return { asked, door, send, seek, choose, again: () => again.current() };
}
