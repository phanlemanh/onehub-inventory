"use client";
// The inventory's add row (row 12b, them-can-tren-luoi; AC-2, AC-3, AC-4, AC-11b, AC-11c), drawn by DataRegion's add-row
// slot under the last tower group. One code input with the suggestions of row 12's code search (the same search, the
// same groups as UnitCodeField; none chosen for the person): Enter adds the one unit the code names through
// POST /api/v1/listings, or opens the add draft with the code (no unit, several towers, a team lead). A pasted block
// (a tab or a line break, even one row) goes to the caller's paste preview; a single code is pasted as typed.
import { PlusIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { openSeededDraftAddress, type AddRowContext } from "@/components/candidate/data-region";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";
import { parseDataGridClipboardText } from "@/components/reui/data-grid/data-grid-cell-selection";
import { notifyResult } from "@/components/templates/notify";
import { PermittedAction } from "@/modules/identity/ui";

import type { FoundUnit } from "../unit-search-types";

import { ADD_ROW_COPY } from "./add-row-copy";
import { nextOnEnter, type AddRowStep } from "./add-row-state";
import { useUnitSearch } from "./record-parts/draft-search";
import {
  statusLine,
  suggestionGroups,
  suggestionText,
  type Suggestion,
  type SuggestionGroup,
} from "./record-parts/draft-suggest";
import { OpenRecordLink } from "./record-parts/draft-unit";

export interface AddRowProps {
  /** The rows the filters leave and the columns shown (DataRegion's add-row slot). */
  ctx: AddRowContext;
  /** A team lead: Enter always opens the draft, where the list agent is chosen (AC-8). */
  draftOnly: boolean;
  /**
   * A unit was added: the caller reads the region's rows again. The next context the row is given is read as those
   * rows: an added unit the filters hide is said in a toast (AC-11c).
   */
  onAdded: (listingId: string) => void;
  /** A block was pasted into the code input: the caller opens the paste preview (AC-5). */
  onPasteBlock: (block: string[][]) => void;
}

/** What the row says after an Enter: the unit already listed, the add that failed, or the unit just added. */
type RowMessage =
  | { kind: "listed"; listingId?: string }
  | { kind: "failed"; offline: boolean }
  | { kind: "added"; code: string }
  | null;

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
        <span>{ADD_ROW_COPY.alreadyListed()}</span>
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

function AddRowField({ ctx, draftOnly, onAdded, onPasteBlock }: AddRowProps) {
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<RowMessage>(null);
  const [busy, setBusy] = useState(false);
  // The lock of Review Focus 2: set before the request goes, so a second Enter in the same tick sends nothing.
  const sending = useRef(false);
  const highlighted = useRef<Suggestion | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  // The context the add happened under; the first one after it holds the rows read again (AC-11c).
  const current = useRef(ctx);
  const waiting = useRef<{ id: string; code: string; since: AddRowContext } | null>(null);
  useEffect(() => {
    current.current = ctx;
    const added = waiting.current;
    if (!added || added.since === ctx) return;
    waiting.current = null;
    if (!ctx.shownIds.has(added.id))
      notifyResult({ message: ADD_ROW_COPY.addedHidden(added.code) });
  }, [ctx]);

  const { view, retry } = useUnitSearch(typed);
  const code = typed.trim();
  const groups = suggestionGroups(view, code, true);
  const status = statusLine(view, code, true);
  const result = view.status === "done" ? view.result : null;

  const type = (value: string) => {
    setTyped(value);
    setMessage(null);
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
          ...(typeof body?.listingId === "string" ? { listingId: body.listingId } : {}),
        };
      return { kind: "failed", offline: false };
    } catch {
      return { kind: "failed", offline: true };
    }
  }

  async function run(picked: FoundUnit | null) {
    const step = nextOnEnter({
      typed,
      result,
      resultFor: result?.code ?? "",
      picked,
      draftOnly,
      busy: sending.current,
    });
    if (step.kind === "wait") return;
    setOpen(false);
    if (step.kind === "draft") return openSeededDraftAddress(step.seed);
    sending.current = true;
    setBusy(true);
    const answer = await post(step.unit);
    sending.current = false;
    setBusy(false);
    if (answer.kind !== "created") return setMessage(answer);
    // Added: the row empties for the next code and keeps the focus (AC-3).
    setTyped("");
    setMessage({ kind: "added", code: answer.code });
    input.current?.focus();
    waiting.current = { id: answer.id, code: answer.code, since: current.current };
    onAdded(answer.id);
  }

  const pick = (s: Suggestion) => {
    if (s.kind === "retry") return retry();
    setOpen(false);
    if (s.kind === "manual") return openSeededDraftAddress(s.code);
    void run(s.unit);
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
          onOpenChange={(next) => {
            setOpen(next);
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
          <AutocompleteContent data-slot="unit-code-suggestions">
            <AutocompleteStatus>{status}</AutocompleteStatus>
            <AutocompleteList>
              {(group: SuggestionGroup) => (
                <AutocompleteGroup key={group.key} items={[...group.items]}>
                  {group.label ? (
                    <AutocompleteGroupLabel>{group.label}</AutocompleteGroupLabel>
                  ) : null}
                  <AutocompleteCollection>
                    {(s: Suggestion) => (
                      <AutocompleteItem
                        key={s.key}
                        value={s}
                        data-suggestion={s.kind}
                        onClick={() => pick(s)}
                      >
                        {suggestionText(s)}
                      </AutocompleteItem>
                    )}
                  </AutocompleteCollection>
                </AutocompleteGroup>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </span>
      <span aria-live="polite" className="flex min-w-0 items-center gap-2">
        <Message message={message} />
      </span>
    </div>
  );
}
