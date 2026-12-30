"use client";

// Who looks after a conversation (row ZL-3, AC-4). For whoever may give it, the names are a box: choosing somebody is giving it to
// them at once. The database decides who is in charge; this shows its answer and never guesses one ahead of it.
import { CheckIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { foldText } from "@/components/candidate/grid-view";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { BUYER_COPY } from "../../buyer-copy";
import type { InCharge } from "../../places";
import { ASSIGN_COPY, changedSentence } from "./assign-copy";
import { BUYER_INBOX } from "./copy";
import { useTell } from "./drafts";
import type { Answer } from "./inbox-api";
import type { Ask } from "./press";

const NOBODY = "nobody";
const REPEATS = 2;

type Person = { userId: string; name: string };
type Given = { assignment: string | null };
export type Assignable = {
  id: string;
  inCharge: readonly InCharge[];
  /** Whom it was given to by hand. That person may keep a unit of the owner too, which `inCharge` alone would hide. */
  assignedTo: string | null;
  /** The last time it was given or taken back; what an undo is about. */
  assignment: string | null;
  /** They buy: whoever looks after them is changed at their contact, not given here (row ZL-8a). */
  isBuyer?: true;
};

const keepersFirst = (people: readonly InCharge[]) => [
  ...people.filter((person) => person.how === "unit"),
  ...people.filter((person) => person.how !== "unit"),
];

export const inChargeNames = (people: readonly InCharge[]): string =>
  keepersFirst(people)
    .map((person) => person.name)
    .join(", ") || ASSIGN_COPY.places.unassigned;

/** In the list of whoever it was given to, until they open it. */
export const givenTo = (by: string) => `${by} giao cho bạn`;

/** Nobody lit is nothing to hide: Enter then gives to nobody anyway. */
function isLitInSight(names: HTMLElement | null): boolean {
  const lit = names?.querySelector("[data-highlighted]")?.getBoundingClientRect();
  if (!names || !lit) return true;
  const { top, bottom } = names.getBoundingClientRect();
  const middle = (lit.top + lit.bottom) / 2;
  return middle >= top && middle <= bottom;
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** One press: asked again with the same id while the answer gets lost, so it can never count twice. */
async function give(
  ask: Ask,
  id: string,
  to: string | null,
  seen: string | null,
): Promise<Answer<Given>> {
  const body = { requestId: crypto.randomUUID(), to, seen };
  const press = () => ask<Given>(`/conversations/${id}/assignment`, "POST", body);
  let answer = await press();
  for (let n = 1; n <= REPEATS && !answer.ok && answer.why === "offline"; n += 1) {
    await wait(1_000);
    answer = await press();
  }
  return answer;
}

function notGiven(answer: Exclude<Answer<Given>, { ok: true }>, to: Person | null): string {
  if (answer.rule === "changed") {
    const { by = null, to: now = null } = (answer.said ?? {}) as Partial<
      Record<"by" | "to", string | null>
    >;
    return changedSentence(by, now);
  }
  if (answer.rule === "buyer") return BUYER_COPY["buyer-not-assigned"];
  if (answer.rule === "not-a-member" && to) return ASSIGN_COPY.notAMember(to.name);
  switch (answer.why) {
    case "forbidden":
    case "not-found":
      return ASSIGN_COPY.notAllowed;
    case "signed-out":
      return ASSIGN_COPY.signedOut;
    case "conflict":
      return ASSIGN_COPY.notGiven;
    case "offline":
    case "error":
      return ASSIGN_COPY.unsure;
  }
}

export function InChargeBox({
  talk,
  ask,
  onChanged,
}: {
  talk: Assignable;
  ask: Ask;
  /** Reads the conversation and the list again; the box stays locked until that is done. */
  onChanged: () => Promise<void>;
}) {
  const mayAssign = usePermitted()("assignConversation");
  if (!mayAssign)
    return (
      <span className="truncate text-xs text-muted-foreground">{inChargeNames(talk.inCharge)}</span>
    );
  return (
    <PermittedAction action="assignConversation">
      {talk.isBuyer ? <LookedAfter talk={talk} /> : null}
      {/* An assignment made before they were known as a buyer stands still, and can be taken back. */}
      {talk.isBuyer && talk.assignedTo === null ? null : (
        <Chooser key={talk.id} talk={talk} ask={ask} onChanged={onChanged} />
      )}
    </PermittedAction>
  );
}

function LookedAfter({ talk }: { talk: Assignable }) {
  const seesContacts = usePermitted()("viewContacts");
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      <span className="truncate">{inChargeNames(talk.inCharge)}</span>
      <span>{BUYER_COPY["buyer-not-assigned"]}</span>
      {/* The admin gives conversations and may not open the contacts: no way that ends in a refusal. */}
      {seesContacts ? (
        <TouchTarget phoneOnly>
          <Link href="/contacts" className={buttonVariants({ variant: "outline", size: "xs" })}>
            {BUYER_INBOX.openContacts}
          </Link>
        </TouchTarget>
      ) : null}
    </span>
  );
}

function Chooser({
  talk,
  ask,
  onChanged,
}: {
  talk: Assignable;
  ask: Ask;
  onChanged: () => Promise<void>;
}) {
  const [people, setPeople] = useState<readonly Person[] | "not-yet" | "unread">("not-yet");
  const [busy, setBusy] = useState(false);
  /**
   * The conversation as it was when the list opened. The kit remembers a row by its number, so a list on the screen never changes: what is
   * read meanwhile, of the conversation or of the names, is for the next opening.
   */
  const [shot, setShot] = useState<Assignable | null>(null);
  const latest = useRef<readonly Person[] | null>(null);
  const [typed, setTyped] = useState("");
  /** Letters were typed, and no row is lit for them yet. */
  const [isAsked, setAsked] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  /** The names went under the mouse because somebody turned its wheel, and not because there are fewer of them. */
  const rolled = useRef(false);
  const mounted = useRef(true);
  const tell = useTell();
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);

  const read = async () => {
    const answer = await ask<{ people: Person[] }>("/conversations/assignees");
    if (!mounted.current) return;
    if (answer.ok) latest.current = answer.body.people;
    const read = answer.ok ? answer.body.people : "unread";
    setPeople((now) => (now === "not-yet" ? read : now));
  };

  const { inCharge, assignedTo, assignment } = shot ?? talk;
  const before = inCharge.find((person) => person.userId === assignedTo) ?? null;
  const keepers = new Set(inCharge.filter((p) => p.how === "unit").map((p) => p.userId));
  const known = typeof people === "string" ? [] : people;
  // The one it is given to stands in the list also when that person may not be chosen any more, or when nobody could be read.
  const all = before && !known.some((p) => p.userId === before.userId) ? [before, ...known] : known;
  const items = [
    ...all.filter((person) => keepers.has(person.userId)),
    ...all.filter((person) => !keepers.has(person.userId)),
  ];

  const assign = async (
    to: Person | null,
    seen: string | null,
    back: Person | null | undefined,
  ) => {
    setBusy(true);
    const answer = await give(ask, talk.id, to?.userId ?? null, seen);
    if (answer.ok) {
      const { assignment: given } = answer.body;
      tell({
        message: ASSIGN_COPY.given(to?.name ?? null),
        // An undo is one more assignment, over this one only; it carries no undo of its own.
        ...(back !== undefined && { undo: () => void assign(back, given, undefined) }),
      });
    } else {
      tell({ message: notGiven(answer, to) });
      if (answer.rule === "not-a-member" && mounted.current) {
        latest.current = null;
        setPeople("not-yet");
      }
    }
    await onChanged();
    if (mounted.current) setBusy(false);
  };

  const nameOf = (id: string) => items.find((person) => person.userId === id)?.name ?? "";
  // Whoever types looks for a person: taking the conversation back is never what a name finds.
  const isFound = (id: string, by: string) =>
    by.trim() === "" || (id !== NOBODY && foldText(nameOf(id)).includes(foldText(by)));
  const isOnlyOne = items.filter((person) => isFound(person.userId, typed)).length === 1;
  return (
    <Combobox
      // Nobody is listed before all are, for the same reason.
      items={people === "not-yet" ? [] : [...items.map((person) => person.userId), NOBODY]}
      // Nothing is chosen beforehand: a chosen row is lit as the list opens, and Enter would take it. Who has it now carries a check.
      value={null}
      itemToStringLabel={nameOf}
      filter={isFound}
      // Letters light a row only when they leave one person. Said once for each letter: the kit then puts the light out at the next.
      autoHighlight={isAsked && (isOnlyOne || people === "not-yet")}
      onInputValueChange={(text) => {
        rolled.current = false;
        setTyped(text);
        setAsked(text.trim() !== "");
      }}
      onItemHighlighted={(id) => void (id !== undefined && setAsked(false))}
      // Not `disabled`: the keyboard would lose its place each time a conversation is given.
      readOnly={busy}
      open={shot !== null}
      onOpenChange={(next) => {
        if (next && busy) return;
        rolled.current = false;
        setShot(next ? talk : null);
        if (!next) return;
        setPeople(latest.current ?? "not-yet");
        void read();
      }}
      // Choosing is giving, so only a row somebody took counts. The kit also chooses by a letter typed on the closed box, by what the
      // browser fills in, and by an Escape that empties it.
      onValueChange={(next, { reason }) => {
        const to = items.find((person) => person.userId === next) ?? null;
        if (reason !== "item-press" || (!to && next !== NOBODY)) return;
        // Whoever it was given to may be in charge no more: locked, it can be taken from them; back after a removal, given anew.
        if (to ? to.userId === before?.userId : assignedTo === null) return;
        void assign(to, assignment, assignedTo && !before ? undefined : before);
      }}
    >
      {/* One width whoever is in charge: the list is as wide as the box, and a name with «đang giữ căn» has to fit. */}
      <div ref={box} className="flex w-full min-w-0 md:w-48">
        <ComboboxTrigger
          render={<Button variant="outline" size="sm" />}
          className="w-full"
          aria-label={ASSIGN_COPY.inCharge}
          aria-busy={busy || undefined}
          // Before it opens, so that whoever types a name at once finds the names there.
          onFocus={() => void (people === "not-yet" && read())}
        >
          <UserPlusIcon aria-hidden />
          <span data-slot="combobox-value" className="min-w-0 flex-1 truncate text-left">
            {inChargeNames(talk.inCharge)}
          </span>
        </ComboboxTrigger>
      </div>
      {/* With an anchor the list is as wide as its box; without one it is wider, and on a phone it leaves the screen. */}
      <ComboboxContent anchor={box}>
        {/* A box of its own for the letters: an input method puts them together in the last box written in, wherever the focus is. */}
        <ComboboxInput
          showTrigger={false}
          aria-label={ASSIGN_COPY.findPerson}
          placeholder={ASSIGN_COPY.findPerson}
          // Enter gives to whoever is lit, so that name has to be one the person sees.
          onKeyDown={(event) => {
            // From here on the names move for the keys, and a mouse lying still has no say in it.
            rolled.current = false;
            if (event.key === "Enter" && !isLitInSight(names.current)) event.preventBaseUIHandler();
          }}
        />
        {typeof people === "string" ? null : (
          <ComboboxEmpty>{ASSIGN_COPY.noSuchPerson}</ComboboxEmpty>
        )}
        <ComboboxList ref={names} onWheel={() => void (rolled.current = true)}>
          {(id: string) => (
            <ComboboxItem
              key={id}
              value={id}
              aria-selected={id === before?.userId}
              // The mouse let go here after it was pressed elsewhere, as when letters are marked: the kit would take the row.
              onMouseUp={(event) => event.preventBaseUIHandler()}
              // The wheel went and not the mouse: some browsers then say only that it came over a name, and the kit lights one for a move.
              onMouseEnter={({ currentTarget }) => {
                if (rolled.current)
                  currentTarget.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
              }}
              // Names that are fewer move under a mouse lying still, and that is no going there: the kit knows it of Safari alone.
              onMouseMove={(event) => {
                const isStill = event.movementX === 0 && event.movementY === 0;
                if (isStill && !rolled.current) event.preventBaseUIHandler();
              }}
            >
              {id === NOBODY
                ? ASSIGN_COPY.nobody
                : keepers.has(id)
                  ? `${nameOf(id)} (${ASSIGN_COPY.keeps})`
                  : nameOf(id)}
              {id === before?.userId ? (
                <CheckIcon aria-hidden className="absolute right-2" />
              ) : null}
            </ComboboxItem>
          )}
        </ComboboxList>
        {people === "unread" ? (
          <p role="status" className="px-2 py-1.5 text-sm text-muted-foreground">
            {ASSIGN_COPY.noPeople}
          </p>
        ) : null}
      </ComboboxContent>
    </Combobox>
  );
}
