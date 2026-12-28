"use client";
// The inventory's add row (row 12b, them-can-tren-luoi; AC-2, AC-3, AC-4, AC-11b, AC-11c), drawn by DataRegion's add-row
// slot under the last tower group. One search input with the draft's own suggestions (the same search, the same groups
// as UnitCodeField; none chosen for the person): Enter adds the one unit the code names through POST /api/v1/listings,
// or opens the add draft with the text (no unit, several places, a team lead). A project, a tower or «Chỉ vị trí» picked
// in the list opens the draft with the three fields, what is known filled in (row DT-6, AC-1). A pasted block
// (a tab or a line break, even one row) goes to the caller's paste preview; a single code is pasted as typed.
import { PlusIcon } from "lucide-react";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { openSeededDraftAddress, type AddRowContext } from "@/components/candidate/data-region";
import { Autocomplete, AutocompleteInput } from "@/components/reui/autocomplete";
import { parseDataGridClipboardText } from "@/components/reui/data-grid/data-grid-cell-selection";
import { notifyResult } from "@/components/templates/notify";
import { PermittedAction } from "@/modules/identity/ui";

import type { UnitKeeper } from "../unit-search-types";

import { ADD_ROW_COPY } from "./add-row-copy";
import { TypedCodeContext } from "./grid-visit";
import { nextOnEnter, settleAdded, type AddRowStep, type WaitingAdd } from "./add-row-state";
import { useUnitSearch } from "./record-parts/draft-search";
import { useListOpen } from "./record-parts/draft-asked";
import { cursorIsFree } from "./record-parts/draft-cursor";
import { OpenRecordLink } from "./record-parts/draft-open-unit";
import { keeperSentence } from "./place-copy";
import { seedPlace, type DraftStart } from "./record-parts/draft-place-seed";
import { readKeeper } from "./record-parts/draft-submit";
import {
  soleUnit,
  statusLine,
  suggestionGroups,
  keeperOf,
  type Suggestion,
  type UnitRow,
} from "./record-parts/draft-suggest";
import { SuggestionList } from "./record-parts/draft-suggest-list";
import { placeAt } from "./record-parts/draft-unit-code";
import { RECORD_COPY } from "./record-copy";

/** What the row says after an Enter: the unit already listed, the add that failed, or the unit just added. */
type RowMessage =
  | { kind: "listed"; listingId?: string; keeper?: UnitKeeper | null }
  | { kind: "failed"; offline: boolean }
  | { kind: "added"; code: string }
  | null;

/**
 * What the row keeps when the region draws it in another place: the first unit of an empty grid moves it from the line
 * under the empty words to the table's last row, a new mount of it (AC-3).
 */
export interface AddRowKept {
  /** What the row last said. */
  message: RowMessage;
  /** Units added that the rows do not hold yet. */
  waiting: readonly WaitingAdd[];
  /** The input had the focus when a unit was added: a new mount of the row takes it back. */
  refocus: boolean;
  /** A unit is on its way: a second Enter sends nothing, from a new mount of the row either. */
  sending: boolean;
}

/** Where that is kept: the caller holds one for its grid, so it outlives a mount of the row. */
export interface AddRowMemory {
  read: () => AddRowKept;
  write: (next: AddRowKept) => void;
  /** Tells the row on show of a write: what was sent from a mount before it is answered there. */
  subscribe: (hears: () => void) => () => void;
}

export function newAddRowMemory(): AddRowMemory {
  let kept: AddRowKept = { message: null, waiting: [], refocus: false, sending: false };
  const heard = new Set<() => void>();
  return {
    read: () => kept,
    write: (next) => {
      kept = next;
      heard.forEach((hears) => hears());
    },
    subscribe: (hears) => {
      heard.add(hears);
      return () => heard.delete(hears);
    },
  };
}

export interface AddRowProps {
  /** The rows the region holds, the rows the filters leave and the columns shown (DataRegion's add-row slot). */
  ctx: AddRowContext;
  /** A team lead: Enter always opens the draft, where the list agent is chosen (AC-8). */
  draftOnly: boolean;
  /**
   * A unit was added: the caller reads the region's rows again. Once the rows hold the unit, one the filters hide is
   * said in a toast (AC-11c).
   */
  onAdded: (listingId: string) => void;
  /** A block was pasted into the code input: the caller opens the paste preview (AC-5). */
  onPasteBlock: (block: string[][]) => void;
  /** Kept by the caller across the row's mounts; without one the row keeps its own. */
  memory?: AddRowMemory;
}

/** A paste with a tab or a line break is a block, even one row (the paste preview's own rule, isBlock). */
const BLOCK_PASTE = /[\t\r\n]/;

export function AddRow(props: AddRowProps) {
  // Only a session that may add a listing has the row; the add door below is createListing's.
  return (
    <PermittedAction action="createListing">
      <AddRowField {...props} />
    </PermittedAction>
  );
}

function Message({ message }: { message: RowMessage }): ReactNode {
  if (!message) return null;
  if (message.kind === "listed")
    return (
      <span data-state="da-co-tin" className="flex items-center gap-2">
        <span>
          {[ADD_ROW_COPY.alreadyListed(), keeperSentence(message.keeper)]
            .filter(Boolean)
            .join(". ")}
        </span>
        {message.listingId ? <OpenRecordLink listingId={message.listingId} /> : null}
      </span>
    );
  if (message.kind === "failed")
    return (
      <span role="alert" data-state="loi" className="text-destructive">
        {ADD_ROW_COPY.failed(message.offline)}
      </span>
    );
  return (
    <span data-state="vua-them" className="text-muted-foreground">
      {ADD_ROW_COPY.added(message.code)}
    </span>
  );
}

/** The answer of the add door, as the row reads it: the listing made, or what the row says instead. */
type Added =
  | { kind: "created"; id: string; code: string }
  | Extract<RowMessage, { kind: "listed" | "failed" }>;

function AddRowField({ ctx, draftOnly, onAdded, onPasteBlock, memory: given }: AddRowProps) {
  const [own] = useState(newAddRowMemory);
  const memory = given ?? own;
  // On the inventory page the code outlives the row: another address of the screen draws the list anew (row BL-1).
  const ownTyped = useState("");
  const [typed, setTyped] = useContext(TypedCodeContext) ?? ownTyped;
  const { open, setOpen, again, onOpenChange } = useListOpen();
  const { message, sending: busy } = useSyncExternalStore(
    memory.subscribe,
    memory.read,
    memory.read,
  );
  const highlighted = useRef<Suggestion | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const say = (next: RowMessage) => memory.write({ ...memory.read(), message: next });
  // A new mount of the row after an add (the region moved it) takes the focus back, unless the person went elsewhere.
  useEffect(() => {
    if (!memory.read().refocus) return;
    if (cursorIsFree()) input.current?.focus();
  }, [memory]);
  // The rows read again hold the units added: one the filters hide is said in a toast (AC-11c). A render with the rows
  // the grid had before says nothing; the context is a new object on every render and is not the signal.
  useEffect(() => {
    const kept = memory.read();
    const settled = settleAdded(kept.waiting, ctx);
    if (settled.waiting.length === kept.waiting.length) return;
    memory.write({ ...kept, waiting: settled.waiting, refocus: false });
    for (const added of settled.hidden)
      notifyResult({ message: ADD_ROW_COPY.addedHidden(added.code) });
  }, [ctx, memory]);

  const { view, retry } = useUnitSearch(typed);
  const code = typed.trim();
  const groups = suggestionGroups(view, code, true);
  const status = statusLine(view, code, true);
  const result = view.status === "done" ? view.result : null;

  const type = (value: string) => {
    setTyped(value);
    say(null);
    setOpen(value.trim() !== "");
  };

  async function post(unit: Extract<AddRowStep, { kind: "post" }>["unit"]): Promise<Added> {
    try {
      const response = await fetch("/api/v1/listings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ unit }),
      });
      const body = (await response.json().catch(() => null)) as {
        id?: unknown;
        code?: unknown;
        listingId?: unknown;
        keeper?: unknown;
      } | null;
      if (response.status === 201 && typeof body?.id === "string")
        return {
          kind: "created",
          id: body.id,
          code: typeof body.code === "string" ? body.code : code,
        };
      if (response.status === 409)
        return {
          kind: "listed",
          ...(typeof body?.listingId === "string"
            ? { listingId: body.listingId, keeper: readKeeper(body.keeper) }
            : {}),
        };
      return { kind: "failed", offline: false };
    } catch {
      return { kind: "failed", offline: true };
    }
  }

  const openDraft = (seed: string, start: DraftStart | null) => {
    // What was picked goes to the draft only as it opens: the person may choose to stay with what they typed instead.
    if (start) return openSeededDraftAddress(seed, () => seedPlace(seed, start));
    seedPlace(seed, null);
    openSeededDraftAddress(seed);
  };

  async function run(row: UnitRow | null) {
    const picked = row?.unit ?? null;
    const step = nextOnEnter({
      typed,
      result,
      resultFor: result?.code ?? "",
      picked,
      draftOnly,
      busy: memory.read().sending,
    });
    if (step.kind === "wait") return;
    setOpen(false);
    if (step.kind === "draft")
      return openDraft(
        step.seed,
        row && { kind: "unit", unit: row.unit, code: row.code, keeper: row.keeper },
      );
    // Who keeps the unit as the search said it, for a door that does not name the listing. A unit that had no open
    // listing then was listed since, and the search cannot say by whom.
    const asked = picked ?? (result && soleUnit(result, code, true));
    const heldBy = asked?.openListingId
      ? row
        ? row.keeper
        : keeperOf(asked, result?.keepers)
      : undefined;
    // The lock of Review Focus 2: set before the request goes, so a second Enter in the same tick sends nothing.
    memory.write({ ...memory.read(), sending: true });
    const answer = await post(step.unit);
    memory.write({ ...memory.read(), sending: false });
    if (answer.kind === "listed")
      return say({ ...answer, keeper: answer.keeper === undefined ? heldBy : answer.keeper });
    if (answer.kind !== "created") return say(answer);
    // Added: the row empties for the next code and keeps the focus (AC-3), unless the person went elsewhere meanwhile.
    // The next code may have been typed while this one was on its way: only what was sent goes.
    setTyped((now) => (now === typed ? "" : now));
    say({ kind: "added", code: answer.code });
    if (cursorIsFree()) input.current?.focus();
    const kept = memory.read();
    memory.write({
      ...kept,
      waiting: [...kept.waiting, { id: answer.id, code: answer.code }],
      refocus: true,
    });
    onAdded(answer.id);
  }

  const pick = (s: Suggestion) => {
    if (s.kind === "retry") {
      // The list stays for the answer: it is what the person asked to see.
      again();
      return retry();
    }
    setOpen(false);
    if (s.kind === "unit") return void run(s);
    openDraft(code, { kind: "place", at: placeAt(s) });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter on a highlighted suggestion is the list's own: it picks that row.
    if (event.key !== "Enter" || (open && highlighted.current)) return;
    event.preventDefault();
    void run(null);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text/plain");
    if (!BLOCK_PASTE.test(text)) return;
    event.preventDefault();
    const block = parseDataGridClipboardText(text);
    if (!block.some((row) => row.some((cell) => cell.trim() !== ""))) return;
    setOpen(false);
    onPasteBlock(block);
  };

  return (
    <div
      role="group"
      aria-label={ADD_ROW_COPY.rowName()}
      aria-busy={busy || undefined}
      data-slot="them-can-dong-trong"
      className="flex min-h-8 items-center gap-3 px-3 py-1 text-sm"
    >
      <PlusIcon aria-hidden="true" className="text-muted-foreground size-3.5 shrink-0" />
      <span className="w-64 shrink-0">
        <Autocomplete
          items={groups}
          mode="none"
          value={typed}
          open={open && (groups.length > 0 || status !== null)}
          onOpenChange={(next, details) => {
            onOpenChange(next, details);
            if (!next) highlighted.current = undefined;
          }}
          onItemHighlighted={(item) => {
            highlighted.current = item as Suggestion | undefined;
          }}
          onValueChange={(value, details) => {
            // A row pressed acts through its own click; Esc with the list closed empties the input.
            if (details.reason === "item-press") return;
            type(value);
          }}
          itemToStringValue={(s: Suggestion) => (s.kind === "unit" ? s.code : typed)}
        >
          <AutocompleteInput
            ref={input}
            size="sm"
            aria-label={ADD_ROW_COPY.rowName()}
            placeholder={ADD_ROW_COPY.placeholder()}
            autoComplete="off"
            onKeyDown={onKeyDown}
            onPaste={onPaste}
          />
          <SuggestionList status={status} onPick={pick} />
        </Autocomplete>
      </span>
      <span aria-live="polite" className="flex min-w-0 items-center gap-2">
        {/* Rule (e): an import of the company at work can keep the add waiting for a while. */}
        {busy ? (
          <span className="text-muted-foreground">{RECORD_COPY.saving}</span>
        ) : (
          <Message message={message} />
        )}
      </span>
    </div>
  );
}
