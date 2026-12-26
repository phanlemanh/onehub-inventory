"use client";

// Looking an owner up on the chat app (row ZL-2): one press, one number, and a sentence for how it ended. The list offers it for
// an owner without a conversation, and a conversation offers it when the owner's number changed.
import { useState } from "react";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";

import type { InboxView } from "../../conversation";
import { INBOX_COPY, lookupSentence, phoneTurn } from "./copy";
import type { Lookup } from "./use-inbox";

/** Where the lookups of one owner have come to: which of their numbers is next, and how the last one ended. */
export type Search = { phone: number; busy: boolean; end?: Lookup };
const NOT_ASKED: Search = { phone: 0, busy: false };
/** The owner may have fewer numbers than when the place was remembered. */
const placeOf = (phone: number, phones: number) => (phone < phones ? phone : 0);

export function useLookups(
  find: (contactId: string, phone: number) => Promise<Lookup>,
  owners?: InboxView["owners"],
) {
  const [searches, setSearches] = useState<Record<string, Search>>({});
  // What a lookup came to is of the number it asked about. Our own server knew an answer and knows none now: that number is
  // gone, and its sentence with it (row ZL-4, AC-2).
  const [read, setRead] = useState(owners);
  if (owners && owners !== read) {
    setRead(owners);
    const was = new Map(read?.map((o) => [o.contactId, o.relation?.known]));
    const gone = owners.filter(({ contactId, relation }) => {
      const before = was.get(contactId);
      return (
        before && before !== "never" && relation?.known === "never" && !searches[contactId]?.busy
      );
    });
    if (gone.some((o) => searches[o.contactId])) {
      const ids = new Set(gone.map((o) => o.contactId));
      setSearches(Object.fromEntries(Object.entries(searches).filter(([id]) => !ids.has(id))));
    }
  }
  const of = (contactId: string) => searches[contactId] ?? NOT_ASKED;
  const lookUp = async (contactId: string, phones: number) => {
    const { phone: next, busy } = of(contactId);
    if (busy) return;
    const phone = placeOf(next, phones);
    const put = (search: Search) => setSearches((all) => ({ ...all, [contactId]: search }));
    put({ phone, busy: true });
    const end = await find(contactId, phone);
    // This number has nothing more to say: the next press tries the next one.
    const told = end === "not-found" || end === "attached" || end === "found";
    put({ phone: told ? (phone + 1) % phones : phone, busy: false, end });
  };
  return { of, lookUp };
}
export type Lookups = ReturnType<typeof useLookups>;

export function FindButton({ search, onFind }: { search: Search; onFind: () => void }) {
  if (search.busy) return null;
  return (
    <TouchTarget phoneOnly>
      <Button size="sm" variant="outline" onClick={onFind}>
        {INBOX_COPY.find}
      </Button>
    </TouchTarget>
  );
}

export function FindStatus({
  search,
  phones,
  offered,
  instead,
}: {
  search: Search;
  phones: number;
  /** The button stands beside this. */
  offered: boolean;
  /** What to say whatever the last lookup came to. */
  instead?: string | undefined;
}) {
  return (
    <>
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {search.busy ? (
          <Working>{INBOX_COPY.finding}</Working>
        ) : (
          (instead ?? (search.end && lookupSentence(search.end)))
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
