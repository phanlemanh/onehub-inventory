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
  /** Reads again, and says whether the box is open; nothing once a newer reading has begun. */
  const again = useRef<() => Promise<boolean | undefined>>(async () => undefined);
  /**
   * The conversation of each owner the box was open on, until the drawer closes: an owner may be two people on the network, and the one
   * who writes meanwhile must not take the place of the one the words are for.
   */
  const shown = useRef(new Map<string, string>());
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
        `/asks/${listingId}${asking({ owner: who, talk: shown.current.get(who ?? ""), press: lost() })}`,
      );
      if (!on || mine !== ticket) return undefined;
      const opens =
        answer.ok && (answer.body.talk.block === null || answer.body.talk.waits === true);
      if (answer.ok) {
        who = answer.body.contactId;
        const { conversationId } = answer.body.talk;
        if (opens && conversationId) shown.current.set(who, conversationId);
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
      return opens;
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

  /** `talk`: the conversation that stood over the box when it was pressed. */
  const send = async (to: string, talk: string | null, text: string): Promise<Done> => {
    if (!door || talk === null) return { ok: false, why: "error" };
    const pressedIn = boxOf.current;
    const press = drafts.press(askBox(listingId, to), "ask", text);
    const placed = { requestId: press.id, contactId: to };
    const answer = await settle(press, () =>
      door<AskSent>(`/asks/${listingId}`, "POST", {
        requestId: press.id,
        contactId: to,
        conversationId: talk,
        text,
      }),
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
      // It stands with the owner's other person: the drawer stays, and says that nothing went to the one it shows.
      if (answer.body.elsewhere) {
        onHeard(markOfEntry(entry), { ...placed, taskId });
        return { ok: false, why: "elsewhere" };
      }
      onSent(markOfEntry(entry), { ...placed, taskId });
      return { ok: true };
    }
    if (answer.why === "unit-moved") onMoved(to);
    else if (nobodyKnows(answer)) onSent({ kind: "unclear", at: new Date().toISOString() }, placed);
    else if (boxOf.current !== pressedIn) onRefused();
    else await again.current();
    return answer;
  };
  /** Whoever was found may stand in another conversation, as on the brokerage's new account: then the drawer goes where they are. */
  const lookedUp = async (end: Lookup) => {
    const opens = await again.current();
    if (opens !== false || end !== "found" || contactId === null) return;
    if (shown.current.delete(contactId)) await again.current();
  };
  /** One press, one number, for a conversation that was closed; what is read after it says whether it is open again. */
  const seek = async (what: Sought): Promise<Lookup> => {
    if (!door) return "error";
    const { end } = await placeLookup(door, what);
    if (boxOf.current !== null) void lookedUp(end);
    return end;
  };
  /** What was read of another owner is not shown under this one's name. */
  const choose = (next: string) => {
    setAsked(NOTHING);
    setOwner(next);
  };
  return { asked, door, send, seek, choose, again: () => again.current() };
}
