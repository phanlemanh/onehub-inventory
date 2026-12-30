"use client";

// Looking an owner up on the chat app (row ZL-2): one press, one number, and a sentence for how it ended. The list offers it for
// an owner without a conversation, and a conversation offers it when the owner's number changed.
import { cn } from "cn";
import { useCallback, useState } from "react";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import { usePermitted } from "@/modules/identity/ui";

import type { InboxView } from "../../conversation";
import { isGone } from "../person/use-people";
import { findingNumber, INBOX_COPY, lookupSentence, phoneTurn } from "./copy";
import type { Lookup } from "./use-inbox";

/** Where the lookups of one owner have come to: which of their numbers is next, and how the last one ended. */
export type Search = {
  phone: number;
  busy: boolean;
  /** The last three digits of the number being looked up, once the server took the press. */
  tail?: string;
  end?: Lookup;
  /** The version of the owner whose number it was. */
  version?: number | undefined;
};
type Named = (tail: string) => void;
/** The number answered, and not with somebody to write to. */
const isSpoken = (end: Lookup) => end === "not-found" || end === "attached" || end === "held";
const NOT_ASKED: Search = { phone: 0, busy: false };
/** The owner may have fewer numbers than when the place was remembered. */
const placeOf = (phone: number, phones: number) => (phone < phones ? phone : 0);

export function useLookups(
  find: (contactId: string, phone: number, named?: Named) => Promise<Lookup>,
  /** The one number a locked conversation still has to be checked by (row ZL-3); its place is under the conversation's id. */
  findHere: (conversationId: string, named?: Named) => Promise<Lookup>,
  owners?: InboxView["owners"],
) {
  const [searches, setSearches] = useState<Record<string, Search>>({});
  // What a lookup came to is of the number it asked about. Our own server knew an answer and knows none now: that number is
  // gone, and its sentence with it (row ZL-4, AC-2). The version below catches every edit, also of an owner no list spoke of;
  // this catches the brokerage connecting another account, where nobody edited anything (row ZL-3).
  const [read, setRead] = useState(owners);
  if (owners && owners !== read) {
    setRead(owners);
    const was = new Map(read?.map((o) => [o.contactId, o.relation]));
    const gone = owners.filter(
      ({ contactId, relation }) =>
        isGone(was.get(contactId), relation) && !searches[contactId]?.busy,
    );
    if (gone.some((o) => searches[o.contactId])) {
      const ids = new Set(gone.map((o) => o.contactId));
      setSearches(Object.fromEntries(Object.entries(searches).filter(([id]) => !ids.has(id))));
    }
  }
  /** With the version the owner has now: of an earlier one nothing is said, however it ended. */
  const of = (key: string, version?: number): Search => {
    const kept = searches[key] ?? NOT_ASKED;
    if (version === undefined || kept.version === version || kept.busy) return kept;
    return { phone: kept.phone, busy: false };
  };
  /** `ofBuyer`: while it runs, the number is named by its last three digits. */
  const lookUp = async (
    contactId: string,
    phones: number,
    version: number | undefined,
    ofBuyer = false,
  ) => {
    const { phone: next, busy } = of(contactId);
    if (busy) return;
    const phone = placeOf(next, phones);
    const put = (search: Search) => setSearches((all) => ({ ...all, [contactId]: search }));
    put({ phone, busy: true, version });
    const named = (tail: string) => put({ phone, busy: true, tail, version });
    const end = await (ofBuyer ? find(contactId, phone, named) : find(contactId, phone));
    // This number has nothing more to say: the next press tries the next one.
    const told = end === "found" || isSpoken(end);
    put({ phone: told ? (phone + 1) % phones : phone, busy: false, end, version });
  };
  const lookUpHere = async (conversationId: string, ofBuyer = false) => {
    if (of(conversationId).busy) return;
    const put = (search: Search) => setSearches((all) => ({ ...all, [conversationId]: search }));
    put({ phone: 0, busy: true });
    const named = (tail: string) => put({ phone: 0, busy: true, tail });
    const end = await (ofBuyer ? findHere(conversationId, named) : findHere(conversationId));
    put({ phone: 0, busy: false, end });
  };
  /** Another number is to be looked up under `key`: what the last one came to is not about it. */
  const outdated = useCallback(
    (key: string) =>
      setSearches((all) => {
        const { end, ...search } = all[key] ?? NOT_ASKED;
        return end && isSpoken(end) ? { ...all, [key]: search } : all;
      }),
    [],
  );
  return { of, lookUp, lookUpHere, outdated };
}
export type Lookups = ReturnType<typeof useLookups>;

export function FindButton({ search, onFind }: { search: Search; onFind: () => void }) {
  return (
    // It keeps its place while it looks: another button would come under the finger, and the keyboard would lose its own.
    <span className={cn("inline-flex", search.busy && "opacity-50")}>
      <TouchTarget phoneOnly>
        <Button
          size="sm"
          variant="outline"
          disabled={search.busy}
          focusableWhenDisabled
          onClick={onFind}
        >
          {INBOX_COPY.find}
        </Button>
      </TouchTarget>
    </span>
  );
}

export function FindStatus({
  search,
  phones,
  offered,
  instead,
  ofBuyer = false,
}: {
  search: Search;
  phones: number;
  /** They buy, and own nothing (row ZL-8a). */
  ofBuyer?: boolean;
  /** The button stands beside this. */
  offered: boolean;
  /** What to say whatever the last lookup came to. */
  instead?: string | undefined;
}) {
  const mayMerge = usePermitted()("mergeContacts");
  return (
    <>
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {search.busy ? (
          <Working>{findingNumber(search.tail)}</Working>
        ) : (
          (instead ?? (search.end && lookupSentence(search.end, { mayMerge, ofBuyer })))
        )}
      </p>
      {offered && !search.busy && phones > 1 ? (
        <p className="text-xs text-muted-foreground">
          {phoneTurn(phones, placeOf(search.phone, phones) + 1)}
        </p>
      ) : null}
    </>
  );
}
