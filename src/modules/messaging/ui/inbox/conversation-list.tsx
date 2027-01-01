"use client";

// The list of the inbox (row ZL-2): the person's conversations on three cards, a search over all of them, and looking up an
// owner who has no conversation yet. One press looks up one number.
import {
  LockIcon,
  MessagesSquareIcon,
  SearchIcon,
  TriangleAlertIcon,
  UnplugIcon,
  UserSearchIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { cn } from "cn";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import { foldCode } from "@/components/candidate/grid-view";
import { PaneState, PaneWaiting, Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Badge } from "@/components/reui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { BUYER_COPY } from "../../buyer-copy";
import type { ConversationRow, InboxView } from "../../conversation";
import { hasKeeper, isOnlyBuyer, type Place } from "../../places";
import { ASSIGN_COPY, claimLine, personName } from "./assign-copy";
import {
  BUYER_INBOX,
  entryLine,
  gapSentence,
  INBOX_COPY,
  noFindFor,
  notConnectedSentence,
  rowTime,
  TASK_FILTER,
  unitsLine,
  whoWrites,
} from "./copy";
import { Face } from "./face";
import { givenTo, inChargeNames } from "./in-charge";
import { InviteRow, useIsPerson, useKnownSentence, useLooksAgain } from "./invite";
import { FindButton, FindStatus, type Lookups, type Search } from "./lookup";
import { Notice } from "./notice";
import { NextTask, taskOf, type Task, type TaskKind, type Tasks } from "./next-task";
import { conversationHref, emptyPlace, inPlace, withPlace, withTask, type Named } from "./places";
import { TaskFilter } from "./task-filter";

type Owner = InboxView["owners"][number];
type Card = keyof typeof INBOX_COPY.tabs;

const ON_CARD: Record<Card, (row: ConversationRow) => boolean> = {
  open: (row) => row.status === "open",
  waiting: (row) => row.waiting,
  done: (row) => row.status === "done",
};

/** Someone wrote whom nobody recognised yet, and this owner has more numbers than the one they were found by. */
const mayBeHeld = (inbox: InboxView, owner: Owner) => inbox.held && owner.phones > 1;

/**
 * Who a search finds, by name or unit code, on every card. An owner is listed while they have no conversation; one who has is
 * listed apart, while a message that is held may have come from another of their numbers.
 */
export function matching(
  inbox: InboxView,
  query: string,
): { conversations: ConversationRow[]; owners: Owner[]; talking: Owner[] } {
  const { conversations, owners } = inbox;
  const asked = foldCode(query);
  const fits = (of: { name: string | null; units: string[] }) =>
    [personName(of), ...of.units].some((text) => foldCode(text).includes(asked));
  const talks = new Set(conversations.map((row) => row.contactId));
  const asWell = (owner: Owner) => talks.has(owner.contactId);
  return {
    conversations: conversations.filter(fits),
    owners: owners.filter((owner) => !asWell(owner) && fits(owner)),
    talking: owners.filter((owner) => asWell(owner) && fits(owner) && mayBeHeld(inbox, owner)),
  };
}

export function ConversationList({
  inbox,
  now,
  active,
  place,
  me,
  onOpen,
  lookups,
  onSearch,
  todo,
  onRetry,
}: {
  inbox: InboxView;
  now: Date;
  /** The conversation that is open. */
  active: string | null;
  /** Which place of the inbox this is, for whoever gives conversations; everybody else has one list, their own. */
  place: Place | null;
  me: string;
  onOpen: (row: Named) => void;
  lookups: Lookups;
  /** A search began, or is over. */
  onSearch?: (on: boolean) => void;
  /** Of whoever has a Today (row ZL-5); with a `kind`, only the conversations with that task are listed. */
  todo?: { tasks: Tasks; kind: TaskKind | null; onKind: (kind: TaskKind | null) => void } | null;
  /** Reads the list again, now. */
  onRetry?: () => void;
}) {
  const { tasks = null, kind = null } = todo ?? {};
  const [card, setCard] = useState<Card>("open");
  const [query, setQuery] = useState("");
  const { channel } = inbox;
  const conversations = place ? inPlace(inbox.conversations, place, me) : inbox.conversations;
  const searching = query.trim() !== "";
  useEffect(() => {
    if (!searching) return;
    onSearch?.(true);
    return () => onSearch?.(false);
  }, [searching, onSearch]);
  // A search goes over every place too: whom one looks for may stand in another.
  const found = searching ? matching(inbox, query) : null;
  // So does a filter: a task is not over because its conversation was marked done.
  const everyCard = searching || kind !== null;
  const rows = (
    found?.conversations ?? (kind ? inbox.conversations : conversations.filter(ON_CARD[card]))
  ).filter((row) => kind === null || taskOf(tasks, row.contactId, kind));
  const noFind = noFindFor(inbox, false);
  const { mine } = inbox.buyers ?? {};
  const onlyBuyers = mine === "only";
  const search = onlyBuyers ? BUYER_INBOX.search : INBOX_COPY.search;
  const isBuyer = (owner: Owner) => owner.buyer === true;
  const isOwner = (owner: Owner) => !isBuyer(owner);
  const silent = found?.owners ?? [];
  const groups = [
    { title: INBOX_COPY.others, people: silent.filter(isOwner), talking: false, noFind },
    {
      title: INBOX_COPY.otherNumbers,
      people: (found?.talking ?? []).filter(isOwner),
      talking: true,
      noFind,
    },
    {
      title: BUYER_INBOX.others,
      people: silent.filter(isBuyer),
      talking: false,
      noFind: noFindFor(inbox, true),
    },
  ].filter((group) => kind === null && group.people.length > 0);
  // What was found stands, and is not all there may be.
  const isUnread = searching && !kind && inbox.everyOwner === "unread";
  const canLookUp = inbox.owners.length > 0 || inbox.everyOwner !== undefined;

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
            aria-label={search}
            placeholder={search}
          />
        </InputGroup>
        {mine && !place ? (
          <p className="text-xs text-muted-foreground">{BUYER_COPY["lead-sees-first"]}</p>
        ) : null}
        {channel.state === "not-connected" ? (
          <Notice icon={UnplugIcon}>
            {INBOX_COPY.notConnected}. {notConnectedSentence(channel)}
          </Notice>
        ) : null}
        {inbox.gap ? <Notice icon={UnplugIcon}>{gapSentence(inbox.gap, now)}</Notice> : null}
        {/* Every list agent, also one who keeps no unit (ZL-2); of those with places, whoever has an owner to look up. */}
        {inbox.held && !noFind && !onlyBuyers && (canLookUp || !place) ? (
          <Notice icon={UserSearchIcon}>
            {INBOX_COPY.held}
            {place ? null : ` ${BUYER_COPY["not-my-owner"]}`}
          </Notice>
        ) : null}
        {/* A search and a filter run over every card, so no card is the chosen one meanwhile. */}
        {/* Once it is known that they keep a unit; or when that cannot be read, which is no reason to take it away. */}
        {todo && (todo.tasks.of || todo.tasks.failed) ? (
          <TaskFilter kind={todo.kind} onChange={todo.onKind} />
        ) : null}
        {everyCard ? null : (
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
                href={withTask(withPlace(conversationHref(row), place), kind)}
                now={now}
                active={row.id === active}
                everyCard={everyCard}
                charge={place !== null}
                task={taskOf(tasks, row.contactId, kind)}
                onOpen={() => onOpen(row)}
              />
            ))}
          </ul>
        ) : tasks && kind && !tasks.of ? (
          <TasksUnread tasks={tasks} />
        ) : todo && kind && !searching ? (
          <NoTask onClear={() => todo.onKind(null)} />
        ) : searching && !kind && groups.length === 0 && inbox.everyOwner === false ? (
          <p role="status" className="px-3 py-2 text-xs text-muted-foreground">
            <Working>{INBOX_COPY.finding}</Working>
          </p>
        ) : groups.length === 0 && !isUnread ? (
          <Nobody
            searching={searching}
            atAll={conversations.length === 0}
            place={place}
            onlyBuyers={onlyBuyers}
          />
        ) : null}
        {groups.map((group, n) => (
          <Found
            key={group.title}
            {...group}
            // Once for everybody it is so for.
            says={group.noFind === groups[n - 1]?.noFind ? null : group.noFind}
            inbox={inbox}
            lookups={lookups}
            onOpen={onOpen}
          />
        ))}
        {isUnread ? <Unread onRetry={onRetry} /> : null}
      </div>
    </div>
  );
}

/** Whom a search found beside the conversations: each can be looked up while the day has room. */
function Found({
  title,
  people,
  talking,
  noFind,
  says,
  inbox,
  lookups,
  onOpen,
}: {
  title: string;
  people: Owner[];
  /** They have a conversation already. */
  talking: boolean;
  /** Why nobody of them can be looked up now. */
  noFind: string | null;
  /** The same, where it was not said above already. */
  says: string | null;
  inbox: InboxView;
  lookups: Lookups;
  onOpen: (row: Named) => void;
}) {
  return (
    <section className="flex flex-col gap-1">
      <h2 className="px-3 text-xs font-medium text-muted-foreground">{title}</h2>
      {says ? (
        <div className="px-3">
          <Notice icon={LockIcon}>{says}</Notice>
        </div>
      ) : null}
      <ul className="flex flex-col">
        {people.map((owner) => (
          <OwnerRow
            key={owner.contactId}
            owner={owner}
            search={lookups.of(owner.contactId, owner.version)}
            canFind={!noFind}
            talking={talking}
            more={mayBeHeld(inbox, owner)}
            onFind={() =>
              void lookups.lookUp(owner.contactId, owner.phones, owner.version, owner.buyer)
            }
            onInvite={(id) => onOpen({ contactId: owner.contactId, id })}
          />
        ))}
      </ul>
    </section>
  );
}

const NO_BUYER = {
  says: BUYER_COPY.empty,
  next: { title: BUYER_INBOX.openContacts, href: "/contacts" },
};
/** Not read yet, or not at all: nobody can say that there is none. */
function TasksUnread({ tasks }: { tasks: Tasks }) {
  if (!tasks.failed) return <PaneWaiting />;
  return (
    <PaneState
      icon={UnplugIcon}
      title={INBOX_COPY.notFresh.title}
      action={
        <TouchTarget phoneOnly>
          <Button variant="outline" size="sm" onClick={tasks.again}>
            {FRAME_COPY.retry}
          </Button>
        </TouchTarget>
      }
    />
  );
}

function NoTask({ onClear }: { onClear: () => void }) {
  return (
    <PaneState
      icon={MessagesSquareIcon}
      title={TASK_FILTER.none}
      action={
        <TouchTarget phoneOnly>
          <Button variant="outline" size="sm" onClick={onClear}>
            {TASK_FILTER.clear}
          </Button>
        </TouchTarget>
      }
    />
  );
}

/** Everybody could not be read: said in the words every region has for it, under whoever was found. */
function Unread({ onRetry }: { onRetry?: () => void }) {
  const { title, why, next, nextNoRetry } = GRID_COPY.error;
  return (
    <PaneState
      icon={TriangleAlertIcon}
      title={title}
      action={onRetry ? <Button onClick={onRetry}>{GRID_COPY.retry}</Button> : null}
    >
      {why} {onRetry ? next : nextNoRetry}
    </PaneState>
  );
}

function Nobody({
  searching,
  atAll,
  place,
  onlyBuyers,
}: {
  searching: boolean;
  atAll: boolean;
  place: Place | null;
  /** The inbox of somebody who looks after buyers and keeps no unit. */
  onlyBuyers: boolean;
}) {
  const empty = searching || !atAll ? null : onlyBuyers ? NO_BUYER : place && emptyPlace(place);
  if (empty)
    return (
      <PaneState
        icon={MessagesSquareIcon}
        title={empty.says}
        action={
          <TouchTarget phoneOnly>
            <Link
              href={empty.next.href}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {empty.next.title}
            </Link>
          </TouchTarget>
        }
      />
    );
  const [title, why] = searching
    ? [INBOX_COPY.noMatch, onlyBuyers ? BUYER_INBOX.noMatchWhy : INBOX_COPY.noMatchWhy]
    : atAll
      ? [INBOX_COPY.none, place ? INBOX_COPY.nothingHereWhy : INBOX_COPY.noneWhy]
      : [INBOX_COPY.nothingHere, onlyBuyers ? null : INBOX_COPY.nothingHereWhy];
  return (
    <PaneState icon={searching ? SearchIcon : MessagesSquareIcon} title={title}>
      {why}
    </PaneState>
  );
}

function Row({
  row,
  href,
  now,
  active,
  everyCard,
  charge,
  task,
  onOpen,
}: {
  row: ConversationRow;
  href: string;
  now: Date;
  active: boolean;
  everyCard: boolean;
  /** Says who looks after it. */
  charge: boolean;
  /** What is still to be done for this owner. */
  task: Task | undefined;
  onOpen: () => void;
}) {
  const name = personName(row);
  const about = row.givenBy ? givenTo(row.givenBy) : charge ? inChargeNames(row.inCharge) : null;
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
        data-contact={row.contactId ?? undefined}
        data-conversation={row.id}
        onClick={open}
        aria-current={active || undefined}
        className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:aria-[current=true]:bg-accent"
      >
        <Face name={row.name} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span
              title={name}
              className={cn(
                "min-w-0 flex-1 truncate",
                row.waiting ? "font-semibold" : "font-medium",
              )}
            >
              {name}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {row.lastAt ? rowTime(row.lastAt, now) : null}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                row.waiting ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {row.beingRead || !row.last
                ? BUYER_COPY["side-waits"]
                : entryLine(row.last, whoWrites(row))}
            </span>
            {row.waiting ? (
              <span className="flex shrink-0 items-center">
                <span className="size-2 rounded-full bg-primary" aria-hidden />
                <span className="sr-only">{INBOX_COPY.tabs.waiting}</span>
              </span>
            ) : null}
          </span>
          {task ? <NextTask task={task} /> : null}
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground tabular-nums">
              {row.sender
                ? claimLine(row.sender)
                : row.units.length === 0 && !hasKeeper(row)
                  ? !isOnlyBuyer(row) && ASSIGN_COPY.noKeeper
                  : unitsLine(row.units)}
            </span>
            {everyCard && row.status === "done" ? (
              <Badge variant="outline">{INBOX_COPY.tabs.done}</Badge>
            ) : null}
          </span>
          {about ? <span className="truncate text-xs text-muted-foreground">{about}</span> : null}
        </span>
      </Link>
    </li>
  );
}

function OwnerRow({
  owner,
  search,
  canFind,
  talking,
  more,
  onFind,
  onInvite,
}: {
  owner: Owner;
  search: Search;
  canFind: boolean;
  /** They have a conversation already. */
  talking: boolean;
  /** Another number is worth a lookup though they were found. */
  more: boolean;
  onFind: () => void;
  /** To the conversation where their invitation is written. */
  onInvite: (conversationId: string) => void;
}) {
  const known = useKnownSentence(owner.contactId);
  const invitable = useIsPerson(owner.contactId) && !talking;
  const looksAgain = useLooksAgain(owner.contactId) && invitable;
  const found = owner.found || search.end === "found";
  const offered = canFind && (!found || more) && owner.phones > 0 && !looksAgain;
  // What a press came to is said before what was known already: it may be about another of their numbers.
  const told = search.end !== undefined && search.end !== "found";
  const instead =
    found && !talking && !told
      ? invitable
        ? undefined
        : (owner.buyer ? BUYER_INBOX : INBOX_COPY).foundSilent
      : owner.phones === 0
        ? INBOX_COPY.noPhone
        : search.end
          ? undefined
          : known;
  return (
    <li data-owner={owner.contactId} className="flex flex-col gap-1 px-3 py-2 text-sm">
      <div className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium" title={owner.name}>
            {owner.name}
          </span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {owner.buyer ? null : unitsLine(owner.units)}
          </span>
        </span>
        {offered ? <FindButton search={search} onFind={onFind} /> : null}
      </div>
      {invitable ? <InviteRow owner={owner} onInvite={onInvite} /> : null}
      <FindStatus
        search={search}
        phones={owner.phones}
        offered={offered}
        instead={instead}
        ofBuyer={owner.buyer === true}
      />
    </li>
  );
}
