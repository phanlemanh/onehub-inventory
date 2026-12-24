"use client";

// The list of the inbox (row ZL-2): the person's conversations on three cards, a search over all of them, and looking up an
// owner who has no conversation yet. One press looks up one number.
import { CheckIcon, LockIcon, SearchIcon, UnplugIcon, UserSearchIcon } from "lucide-react";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { cn } from "cn";

import { foldCode } from "@/components/candidate/grid-view";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { ConversationRow, InboxView } from "../../conversation";
import {
  entryLine,
  gapSentence,
  INBOX_COPY,
  lookupSentence,
  noFindSentence,
  notConnectedSentence,
  phoneTurn,
  rowTime,
  unitsLine,
} from "./copy";
import { Notice } from "./notice";
import type { Lookup } from "./use-inbox";

type Owner = InboxView["owners"][number];
type Card = keyof typeof INBOX_COPY.tabs;
/** Where the lookups of one owner have come to: which of their numbers is next, and how the last one ended. */
type Search = { phone: number; busy: boolean; end?: Lookup };

const ON_CARD: Record<Card, (row: ConversationRow) => boolean> = {
  open: (row) => row.status === "open",
  waiting: (row) => row.waiting,
  done: (row) => row.status === "done",
};

/** Who a search finds, by name or unit code, on every card; an owner is listed only while they have no conversation. */
export function matching(
  { conversations, owners }: InboxView,
  query: string,
): { conversations: ConversationRow[]; owners: Owner[] } {
  const asked = foldCode(query);
  const fits = (of: { name: string; units: string[] }) =>
    [of.name, ...of.units].some((text) => foldCode(text).includes(asked));
  const talking = new Set(conversations.map((row) => row.contactId));
  return {
    conversations: conversations.filter(fits),
    owners: owners.filter((owner) => !talking.has(owner.contactId) && fits(owner)),
  };
}

export function conversationHref(row: ConversationRow, all: ConversationRow[]): string {
  const path = `/inbox/${encodeURIComponent(row.contactId)}`;
  // The address of a contact opens their newest conversation; an older one is named.
  const newest = all.find((other) => other.contactId === row.contactId);
  return newest === undefined || newest.id === row.id ? path : `${path}?conversation=${row.id}`;
}

const initial = (name: string) => name.trim().split(/\s+/).at(-1)?.charAt(0) ?? "";

export function ConversationList({
  inbox,
  now,
  active,
  onOpen,
  find,
}: {
  inbox: InboxView;
  now: Date;
  /** The conversation that is open. */
  active: string | null;
  onOpen: (row: ConversationRow) => void;
  find: (contactId: string, phone: number) => Promise<Lookup>;
}) {
  const [card, setCard] = useState<Card>("open");
  const [query, setQuery] = useState("");
  const [searches, setSearches] = useState<Record<string, Search>>({});
  const { channel, conversations } = inbox;
  const searching = query.trim() !== "";
  const found = searching ? matching(inbox, query) : null;
  const rows = found?.conversations ?? conversations.filter(ON_CARD[card]);
  const owners = found?.owners ?? [];
  const noFind = noFindSentence(channel, inbox.dayHasRoom);

  const lookUp = async ({ contactId, phones }: Owner) => {
    const { phone = 0, busy = false } = searches[contactId] ?? {};
    if (busy) return;
    const put = (search: Search) => setSearches((all) => ({ ...all, [contactId]: search }));
    put({ phone, busy: true });
    const end = await find(contactId, phone);
    put({ phone: end === "not-found" ? (phone + 1) % phones : phone, busy: false, end });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 px-3">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={INBOX_COPY.search}
            placeholder={INBOX_COPY.search}
          />
        </InputGroup>
        {channel.state === "not-connected" ? (
          <Notice icon={UnplugIcon}>
            {INBOX_COPY.notConnected}. {notConnectedSentence(channel)}
          </Notice>
        ) : null}
        {inbox.gap ? <Notice icon={UnplugIcon}>{gapSentence(inbox.gap, now)}</Notice> : null}
        {inbox.held && !noFind ? <Notice icon={UserSearchIcon}>{INBOX_COPY.held}</Notice> : null}
        {/* A search runs over every card, so no card is the chosen one meanwhile. */}
        {searching ? null : (
          <Tabs value={card} onValueChange={(value) => setCard(value as Card)}>
            <TabsList variant="line">
              {(Object.keys(INBOX_COPY.tabs) as Card[]).map((key) => (
                <TabsTrigger key={key} value={key}>
                  {INBOX_COPY.tabs[key]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}
      </div>
      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto border-t p-2">
        {rows.length > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {rows.map((row) => (
              <Row
                key={row.id}
                row={row}
                href={conversationHref(row, conversations)}
                now={now}
                active={row.id === active}
                everyCard={searching}
                onOpen={() => onOpen(row)}
              />
            ))}
          </ul>
        ) : owners.length === 0 ? (
          <Nobody searching={searching} atAll={conversations.length === 0} />
        ) : null}
        {owners.length > 0 ? (
          <section className="flex flex-col gap-1">
            <h2 className="px-3 text-xs font-medium text-muted-foreground">{INBOX_COPY.others}</h2>
            {noFind ? (
              <div className="px-3">
                <Notice icon={LockIcon}>{noFind}</Notice>
              </div>
            ) : null}
            <ul className="flex flex-col">
              {owners.map((owner) => (
                <OwnerRow
                  key={owner.contactId}
                  owner={owner}
                  search={searches[owner.contactId] ?? { phone: 0, busy: false }}
                  canFind={!noFind}
                  onFind={() => void lookUp(owner)}
                />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function Nobody({ searching, atAll }: { searching: boolean; atAll: boolean }) {
  const [title, why] = searching
    ? [INBOX_COPY.noMatch, INBOX_COPY.noMatchWhy]
    : atAll
      ? [INBOX_COPY.none, INBOX_COPY.noneWhy]
      : [INBOX_COPY.nothingHere, INBOX_COPY.nothingHereWhy];
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">{searching ? <SearchIcon /> : <CheckIcon />}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{why}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function Row({
  row,
  href,
  now,
  active,
  everyCard,
  onOpen,
}: {
  row: ConversationRow;
  href: string;
  now: Date;
  active: boolean;
  everyCard: boolean;
  onOpen: () => void;
}) {
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen();
  };
  return (
    <li>
      <Link
        href={href}
        prefetch={false}
        data-contact={row.contactId}
        onClick={open}
        aria-current={active || undefined}
        className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:aria-[current=true]:bg-accent"
      >
        <Avatar aria-hidden>
          <AvatarFallback>{initial(row.name)}</AvatarFallback>
        </Avatar>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span
              title={row.name}
              className={cn(
                "min-w-0 flex-1 truncate",
                row.waiting ? "font-semibold" : "font-medium",
              )}
            >
              {row.name}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {rowTime(row.lastAt, now)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                row.waiting ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {entryLine(row.last)}
            </span>
            {row.waiting ? (
              <span className="flex shrink-0 items-center">
                <span className="size-2 rounded-full bg-primary" aria-hidden />
                <span className="sr-only">{INBOX_COPY.tabs.waiting}</span>
              </span>
            ) : null}
          </span>
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground tabular-nums">
              {unitsLine(row.units)}
            </span>
            {everyCard && row.status === "done" ? (
              <Badge variant="outline">{INBOX_COPY.tabs.done}</Badge>
            ) : null}
          </span>
        </span>
      </Link>
    </li>
  );
}

function OwnerRow({
  owner,
  search,
  canFind,
  onFind,
}: {
  owner: Owner;
  search: Search;
  canFind: boolean;
  onFind: () => void;
}) {
  const found = owner.found || search.end === "found";
  const offered = canFind && !found && owner.phones > 0;
  const said = found
    ? INBOX_COPY.foundSilent
    : owner.phones === 0
      ? INBOX_COPY.noPhone
      : search.end && lookupSentence(search.end);
  return (
    <li className="flex flex-col gap-1 px-3 py-2 text-sm">
      <div className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium" title={owner.name}>
            {owner.name}
          </span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {unitsLine(owner.units)}
          </span>
        </span>
        {offered && !search.busy ? (
          <TouchTarget phoneOnly>
            <Button size="sm" variant="outline" onClick={onFind}>
              {INBOX_COPY.find}
            </Button>
          </TouchTarget>
        ) : null}
      </div>
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {search.busy ? (
          <span className="flex items-center gap-1.5">
            <Spinner role="presentation" aria-hidden />
            {INBOX_COPY.finding}
          </span>
        ) : (
          said
        )}
      </p>
      {offered && !search.busy && owner.phones > 1 ? (
        <p className="text-xs text-muted-foreground">{phoneTurn(owner.phones, search.phone + 1)}</p>
      ) : null}
    </li>
  );
}
