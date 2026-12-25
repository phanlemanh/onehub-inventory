"use client";

// Who looks after a conversation (row ZL-3, AC-4). For whoever may give it, the names are a box: choosing somebody is giving it to
// them at once. The database decides who is in charge; this shows its answer and never guesses one ahead of it.
import { UserPlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { foldText } from "@/components/candidate/grid-view";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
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

import type { InCharge } from "../../places";
import { ASSIGN_COPY, changedSentence } from "./assign-copy";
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
      <Chooser key={talk.id} talk={talk} ask={ask} onChanged={onChanged} />
    </PermittedAction>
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
  const [open, setOpen] = useState(false);
  /**
   * The names as last read. A list that is on the screen never changes under the keyboard: the kit remembers a place by its number,
   * and a name that comes in above would move the one Enter takes to somebody else. They are shown at the next opening.
   */
  const latest = useRef<readonly Person[] | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);

  const read = async () => {
    const answer = await ask<{ people: Person[] }>("/conversations/assignees");
    if (!mounted.current) return;
    if (answer.ok) latest.current = answer.body.people;
    const read = answer.ok ? answer.body.people : "unread";
    setPeople((now) => (typeof now === "string" ? read : now));
  };

  const { inCharge } = talk;
  const before = inCharge.find((person) => person.userId === talk.assignedTo) ?? null;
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
      const { assignment } = answer.body;
      notifyResult({
        message: ASSIGN_COPY.given(to?.name ?? null),
        // An undo is one more assignment, over this one only; it carries no undo of its own.
        ...(back !== undefined && { undo: () => void assign(back, assignment, undefined) }),
      });
    } else {
      notifyResult({ message: notGiven(answer, to) });
      if (answer.rule === "not-a-member" && mounted.current) {
        latest.current = null;
        setPeople("not-yet");
      }
    }
    await onChanged();
    if (mounted.current) setBusy(false);
  };

  const nameOf = (id: string) => items.find((person) => person.userId === id)?.name ?? "";
  return (
    <Combobox
      // Nobody is listed before all are, for the same reason.
      items={people === "not-yet" ? [] : [...items.map((person) => person.userId), NOBODY]}
      value={before?.userId ?? NOBODY}
      itemToStringLabel={nameOf}
      // Whoever types looks for a person: taking the conversation back is never what a name finds.
      filter={(id, typed) =>
        typed.trim() === "" || (id !== NOBODY && foldText(nameOf(id)).includes(foldText(typed)))
      }
      autoHighlight
      // Not `disabled`: the keyboard would lose its place each time a conversation is given.
      readOnly={busy}
      open={open}
      onOpenChange={(next) => {
        if (next && busy) return;
        setOpen(next);
        if (!next) return;
        setPeople((now) => (now === "unread" ? "not-yet" : (latest.current ?? now)));
        void read();
      }}
      onValueChange={(next) => {
        const to = items.find((person) => person.userId === next) ?? null;
        if (to?.userId === before?.userId) return;
        void assign(to, talk.assignment, before);
      }}
    >
      {/* One width whoever is in charge: the list is as wide as the box, and a name with «đang giữ căn» has to fit. */}
      <div className="flex w-full min-w-0 md:w-48">
        <ComboboxTrigger
          render={<Button variant="outline" size="sm" />}
          className="w-full"
          aria-label={ASSIGN_COPY.inCharge}
          aria-busy={busy || undefined}
          // Before it opens, so that whoever types a name at once finds the names there.
          onFocus={() => void (people === "not-yet" && read())}
          // The kit chooses by a letter typed on a closed box, as a plain select does. Here choosing is giving: only an open list may.
          onKeyDown={(event) => {
            if (!open && event.key.length === 1 && event.key !== " ") event.preventBaseUIHandler();
          }}
        >
          <UserPlusIcon aria-hidden />
          <span data-slot="combobox-value" className="min-w-0 flex-1 truncate text-left">
            {inChargeNames(inCharge)}
          </span>
        </ComboboxTrigger>
      </div>
      <ComboboxContent>
        {/* A box of its own for the letters: an input method puts them together in the last box written in, wherever the focus is. */}
        <ComboboxInput
          showTrigger={false}
          aria-label={ASSIGN_COPY.findPerson}
          placeholder={ASSIGN_COPY.findPerson}
        />
        {typeof people === "string" ? null : (
          <ComboboxEmpty>{ASSIGN_COPY.noSuchPerson}</ComboboxEmpty>
        )}
        <ComboboxList>
          {(id: string) => (
            <ComboboxItem key={id} value={id}>
              {id === NOBODY
                ? ASSIGN_COPY.nobody
                : keepers.has(id)
                  ? `${nameOf(id)} (${ASSIGN_COPY.keeps})`
                  : nameOf(id)}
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
