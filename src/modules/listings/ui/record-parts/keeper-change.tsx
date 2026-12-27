"use client";

// Row 18d (nhan-can-va-doi-nguoi-giu): the change-keeper box of the record head's «…», for a team lead. It opens on the
// listing in view, reads who keeps the unit now (GET /api/v1/listings/<id>/list-agent) and the company's working list
// agents (GET /api/v1/imports/list-agents), marks the keeper, and offers nobody too (Hỏi-1). Sending carries the keeper
// it read as `from`, so a keeper changed meanwhile is said in the box and nothing is overwritten
// (_acceptance/nhan-can-va-doi-nguoi-giu/design.md §3, ST-inventory-doi-nguoi-giu*). The «…» item opens the box through
// a small store, as the move dialog does (draft-move.tsx): the box stands in the record (listing-record.tsx).
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { FormDialog, useFieldMissing } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { RecordField } from "@/components/candidate/record-field";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { failureOfStatus } from "@/lib/write-failure";
import { PermittedAction } from "@/modules/identity/ui";

import { useReadAgain } from "./claim";
import { KEEPER_COPY } from "./keeper-copy";
import type { RecordAction, RecordMenuItem } from "./types";

/** The listing whose keeper changes and the unit it is on; null while no box is open. */
export interface KeeperTarget {
  listingId: string;
  unitNumber: string;
}

let target: KeeperTarget | null = null;
const listeners = new Set<() => void>();

function setTarget(next: KeeperTarget | null): void {
  target = next;
  for (const listener of listeners) listener();
}

/** Opens the box on one listing (the «…» item calls it with the listing in view). */
export function openChangeKeeper(next: KeeperTarget): void {
  setTarget(next);
}

/** Puts it away without a word: the screen it was opened on is gone, and the next one with such a box would show it. */
export function closeChangeKeeper(): void {
  if (target) setTarget(null);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const readTarget = (): KeeperTarget | null => target;

export interface Person {
  userId: string;
  name: string;
}

/** What the box reads as it opens: the keeper now (null: nobody) and the list agents to choose from. */
export interface KeeperChoices {
  keeper: Person | null;
  agents: readonly Person[];
}

type Send = (input: string, init?: RequestInit) => Promise<Response>;
const network: Send = (input, init) => fetch(input, init);

const isPerson = (v: unknown): v is Person =>
  typeof v === "object" &&
  v !== null &&
  typeof (v as Person).userId === "string" &&
  typeof (v as Person).name === "string";

/** The keeper now and the list agents, or null when either could not be read (or the unit is gone). */
export async function readChoices(id: string, send: Send = network): Promise<KeeperChoices | null> {
  try {
    const [now, list] = await Promise.all([
      send(`/api/v1/listings/${encodeURIComponent(id)}/list-agent`),
      send("/api/v1/imports/list-agents"),
    ]);
    if (!now.ok || !list.ok) return null;
    const keeper = ((await now.json()) as { keeper?: unknown }).keeper;
    const agents: unknown = await list.json();
    if (!(keeper === null || isPerson(keeper))) return null;
    if (!Array.isArray(agents) || !agents.every(isPerson)) return null;
    return { keeper, agents };
  } catch {
    return null;
  }
}

/** What a change came back with. */
export type ChangeOutcome =
  | { kind: "ok" }
  | { kind: "changed"; name: string }
  | {
      kind:
        | "recipient-locked"
        | "recipient-not-list-agent"
        | "closed"
        | "gone"
        | "refused"
        | "expired"
        | "offline"
        | "failed";
    };

/** PATCH /api/v1/listings/[id]/list-agent with the keeper read and the one chosen; never throws. */
export async function changeOverHttp(
  id: string,
  from: string | null,
  to: string | null,
  send: Send = network,
): Promise<ChangeOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { kind: "offline" };
  let res: Response;
  try {
    res = await send(`/api/v1/listings/${encodeURIComponent(id)}/list-agent`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from, to }),
    });
  } catch {
    return { kind: "offline" };
  }
  if (res.ok) return { kind: "ok" };
  const body = (await res.json().catch(() => null)) as {
    error?: string;
    keeper?: { name?: string };
  } | null;
  switch (failureOfStatus(res.status)) {
    case "expired":
      return { kind: "expired" };
    case "refused":
      return { kind: "refused" };
    case "conflict":
      if (body?.error === "changed") return { kind: "changed", name: body.keeper?.name ?? "" };
      if (body?.error === "not-found") return { kind: "gone" };
      if (
        body?.error === "closed" ||
        body?.error === "recipient-locked" ||
        body?.error === "recipient-not-list-agent"
      )
        return { kind: body.error };
      return { kind: "failed" };
    case "invalid":
    case "fault":
      return { kind: "failed" };
  }
}

/** The sentence a change leaves, by outcome; `chosen` is the person chosen (null: nobody). */
export function changeWords(outcome: ChangeOutcome, unit: string, chosen: Person | null): string {
  switch (outcome.kind) {
    case "ok":
      return KEEPER_COPY.changed(unit, chosen?.name ?? null);
    case "changed":
      return KEEPER_COPY.changedMeanwhile(unit, outcome.name);
    case "recipient-locked":
      return KEEPER_COPY.recipientLocked(chosen?.name ?? "");
    case "recipient-not-list-agent":
      return KEEPER_COPY.recipientNotListAgent(chosen?.name ?? "");
    case "closed":
      return KEEPER_COPY.closed(unit);
    case "gone":
      return KEEPER_COPY.gone(unit);
    case "refused":
      return FRAME_COPY.refusedAction;
    case "offline":
      return KEEPER_COPY.offline;
    case "expired":
    case "failed":
      return KEEPER_COPY.changeFailed(unit);
  }
}

/** The nobody choice (NoListAgent), as the select keeps it. */
export const NOBODY = "nobody";
const CHOOSER_ID = "keeper-change-agent";

/** The choices of the select: the list agents, the keeper now marked (and added when no longer in the list), nobody. */
export function keeperItems(choices: KeeperChoices): { value: string; label: string }[] {
  const { keeper, agents } = choices;
  const people =
    keeper && !agents.some((a) => a.userId === keeper.userId) ? [keeper, ...agents] : agents;
  return [
    ...people.map((p) => ({
      value: p.userId,
      label: p.userId === keeper?.userId ? `${p.name} (${KEEPER_COPY.keepingNow()})` : p.name,
    })),
    {
      value: NOBODY,
      label:
        keeper === null
          ? `${KEEPER_COPY.nobody()} (${KEEPER_COPY.keepingNow()})`
          : KEEPER_COPY.nobody(),
    },
  ];
}

function Chooser({
  items,
  value,
  onChange,
  disabled,
  empty,
}: {
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  empty: boolean;
}) {
  const missing = useFieldMissing(CHOOSER_ID);
  return (
    <RecordField
      label={KEEPER_COPY.chooser()}
      mode="draft"
      field="Listing.listAgent"
      htmlFor={CHOOSER_ID}
      error={missing ?? null}
    >
      <Select
        value={value}
        items={items}
        onValueChange={(next) => onChange(next ? String(next) : NOBODY)}
        disabled={disabled}
      >
        <SelectTrigger id={CHOOSER_ID} aria-invalid={missing ? true : undefined}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {empty ? (
        <p data-slot="keeper-change-empty" className="text-sm text-muted-foreground">
          {KEEPER_COPY.noListAgents()}
        </p>
      ) : null}
    </RecordField>
  );
}

function ChangeBody({
  at,
  onClose,
  read,
  change,
  tell,
}: {
  at: KeeperTarget;
  onClose: () => void;
  read: (id: string) => Promise<KeeperChoices | null>;
  change: (id: string, from: string | null, to: string | null) => Promise<ChangeOutcome>;
  tell: typeof notifyResult;
}) {
  const readAgain = useReadAgain();
  const [choices, setChoices] = useState<KeeperChoices | null | "loading">("loading");
  const [chosen, setChosen] = useState<string>(NOBODY);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<{ message: string; refused: boolean } | null>(null);
  // A unit removed meanwhile leaves the record once the page reads again, and the box with it: the page reads again only
  // when the box closes, so the sentence stays in the box until the person has read it (E6, «hộp vẫn mở»).
  const readOnClose = useRef(false);
  // Closing takes this body away; one opened since is another, with the person chosen in it (row NQ-B).
  const openings = useOpenings();
  const close = () => {
    if (readOnClose.current) readAgain();
    onClose();
  };

  useEffect(() => {
    let live = true;
    void read(at.listingId).then((got) => {
      if (!live) return;
      setChoices(got);
      if (got?.keeper) setChosen(got.keeper.userId);
      if (got === null)
        setFormError({ message: KEEPER_COPY.readFailed(at.unitNumber), refused: false });
    });
    return () => {
      live = false;
    };
  }, [at, read]);

  const ready = choices !== "loading" && choices !== null ? choices : null;
  const from = ready?.keeper?.userId ?? null;
  const to = chosen === NOBODY ? null : chosen;
  const person = ready
    ? ([ready.keeper, ...ready.agents].find((p) => p?.userId === to) ?? null)
    : null;

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    const still = openings.sent();
    const outcome = await change(at.listingId, from, to);
    setBusy(false);
    const said = changeWords(outcome, at.unitNumber, person);
    if (outcome.kind === "ok") {
      tell({ message: said });
      readAgain();
      if (still()) onClose();
      return;
    }
    if (!still()) {
      // The box was left: said by its unit, never in the box open now.
      const { unitNumber } = at;
      tell({ message: said.includes(unitNumber) ? said : `${unitNumber}: ${said}` });
      if (["gone", "changed", "closed"].includes(outcome.kind)) readAgain();
      return;
    }
    setFormError({
      message: said,
      // A unit removed meanwhile can never take a keeper again: like a refusal, only «Thôi» stays and closing does not ask
      // about the choice.
      refused: outcome.kind === "refused" || outcome.kind === "gone",
    });
    if (outcome.kind === "gone") readOnClose.current = true;
    else if (outcome.kind === "changed" || outcome.kind === "closed") readAgain();
  };

  return (
    <FormDialog
      open
      onOpenChange={(open) => (open ? undefined : close())}
      // The dialog takes its opening state before the keeper is read, so the chooser appearing would count as a change:
      // ask before closing only when the person chose someone other than the keeper read.
      askBeforeDiscard={ready !== null && to !== from}
      title={KEEPER_COPY.title(at.unitNumber)}
      description={KEEPER_COPY.change()}
      submitLabel={KEEPER_COPY.change()}
      busyLabel={KEEPER_COPY.saving}
      busy={busy || choices === "loading"}
      slot="keeper-change"
      formError={formError?.message}
      refused={formError?.refused ?? false}
      missing={() =>
        ready && to === from
          ? [
              {
                field: CHOOSER_ID,
                message: KEEPER_COPY.sameKeeper(ready.keeper?.name ?? null, at.unitNumber),
              },
            ]
          : []
      }
      onSubmit={() => void submit()}
    >
      {ready ? (
        <Chooser
          items={keeperItems(ready)}
          value={chosen}
          onChange={(next) => {
            setChosen(next);
            setFormError(null);
          }}
          disabled={busy}
          empty={ready.agents.length === 0}
        />
      ) : null}
    </FormDialog>
  );
}

/** The change-keeper box, open while the «…» item has set a listing; it stands in the record. */
export function ChangeKeeperDialog({
  read = readChoices,
  change = (id, from, to) => changeOverHttp(id, from, to),
  tell = notifyResult,
}: {
  read?: (id: string) => Promise<KeeperChoices | null>;
  change?: (id: string, from: string | null, to: string | null) => Promise<ChangeOutcome>;
  /** Says what came of it once the box is closed. A screen that may be another company's by then says it its own way. */
  tell?: typeof notifyResult;
}) {
  const at = useSyncExternalStore(subscribe, readTarget, () => null);
  if (!at) return null;
  // The box writes, so it stands inside the one door of action buttons (row 9e): only a session the permission table
  // gives changeListAgent sees it.
  return (
    <PermittedAction action="changeListAgent">
      <ChangeBody
        key={at.listingId}
        at={at}
        onClose={() => setTarget(null)}
        read={read}
        change={change}
        tell={tell}
      />
    </PermittedAction>
  );
}

/**
 * The «…» item of the record head that opens the box, on the listing in view while it is open (a sold, leased or
 * withdrawn unit keeps its keeper, Hỏi-6), or null. The server checks it all again (app.change_list_agent).
 */
export function changeListAgentAction(
  props: {
    listing?: { id: string; standardStatus: string } | undefined;
    open: boolean;
    view: { unitNumber: string };
  },
  open: (at: KeeperTarget) => void = openChangeKeeper,
): RecordAction | null {
  const l = props.listing;
  if (!l || !props.open) return null;
  if (l.standardStatus === "Closed" || l.standardStatus === "Withdrawn") return null;
  const at = { listingId: l.id, unitNumber: props.view.unitNumber };
  return {
    key: "change-list-agent",
    label: KEEPER_COPY.changeItem(),
    permission: "changeListAgent",
    onSelect: () => open(at),
  };
}

/**
 * The record head's «…» with the change-keeper item put before the removal, as the «…» rule wants the removal last.
 * `base` is row 12's list (more.tsx), which stays as it was.
 */
export function withKeeperChange(
  base: readonly RecordMenuItem[],
  props: Parameters<typeof changeListAgentAction>[0],
): readonly RecordMenuItem[] {
  const item = changeListAgentAction(props);
  if (!item) return base;
  const at = base.findIndex((a) => "remove" in a && a.remove !== undefined);
  return at === -1 ? [...base, item] : [...base.slice(0, at), item, ...base.slice(at)];
}
