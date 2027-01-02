"use client";

// Whom the units go to (row ZL-8, AC-4 and AC-5): one buyer, found by a name or the last digits of a number, or saved here. The store's
// one block of suggestions (ReUI Autocomplete), as the project field composes it. Enter takes only a row the person has marked.
import { useId, useRef, useState } from "react";

import { TouchTarget } from "@/components/candidate/touch-target";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";
import { Button } from "@/components/ui/button";
import { SaveBuyer, type ContactsDoor } from "@/modules/contacts/ui";

import type { Buyer } from "../../buyers";
import { useTell } from "../inbox/drafts";
import { SEND_UNITS_COPY as C } from "./send-copy";
import { useBuyers, type BuyersState, type FindBuyers } from "./use-buyers";

export type ChosenBuyer = Pick<Buyer, "contactId" | "name">;
type Row = { key: string; buyer: Buyer | null };

const RETRY: Row = { key: "retry", buyer: null };
const rowsOf = (state: BuyersState): Row[] => {
  if (state.is === "failed") return [RETRY];
  if (state.is !== "read") return [];
  return state.view.buyers.map((buyer) => ({ key: buyer.contactId, buyer }));
};
function statusOf(state: BuyersState, typed: string, everybody: boolean): string | null {
  if (state.is === "slow") return C.searching;
  if (state.is === "failed") return C.unread;
  if (state.is !== "read") return null;
  if (state.view.more) return C.more;
  // Nobody at all is said under the field, where it stands without a list.
  return state.view.buyers.length === 0 && typed ? C.noMatch(everybody) : null;
}

export function BuyerPicker({
  chosen,
  everybody,
  find,
  contacts,
  onChoose,
}: {
  chosen: ChosenBuyer | null;
  /** They reach the buyers of the whole brokerage, not only those they look after. */
  everybody: boolean;
  find: FindBuyers;
  contacts: Pick<ContactsDoor, "add">;
  /** Null: what is typed is nobody any more. */
  onChoose: (buyer: ChosenBuyer | null) => void;
}) {
  const id = useId();
  const tell = useTell();
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const block = useRef<HTMLDivElement>(null);
  /** One of theirs whose number was typed again: the only one the block may offer. */
  const [met, setMet] = useState<ChosenBuyer | null>(null);
  const words = typed.trim();
  const { state, retry } = useBuyers(find, chosen ? null : words);
  const rows = rowsOf(state);
  const status = statusOf(state, words, everybody);
  const nobody = !words && state.is === "read" && state.view.buyers.length === 0;

  /** The block and its button take each other's place: the keyboard goes on from there, unless the person went elsewhere by then. */
  const leaveBlock = (to: () => HTMLElement | null, asked = false) => {
    const at = document.activeElement;
    const elsewhere = at && !asked && !at.contains(block.current) && !block.current?.contains(at);
    setSaving(false);
    if (!elsewhere) requestAnimationFrame(() => to()?.focus());
  };
  const choose = ({ contactId, name }: ChosenBuyer) => {
    setTyped("");
    if (saving) leaveBlock(() => document.getElementById(id));
    onChoose({ contactId, name });
  };
  /** A number that is taken: whether it is one of theirs is asked before the sentence is drawn, since the save that made them may have lost its answer. */
  const saveNew: ContactsDoor["add"] = async (input) => {
    const answer = await contacts.add(input);
    const taken = answer.kind === "refused" && answer.taken;
    const theirs = taken ? (await find({ contactId: taken.id }))?.buyers[0] : undefined;
    setMet(theirs ?? null);
    return answer;
  };

  return (
    <div data-slot="buyer-picker" className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {C.to}
      </label>
      <Autocomplete
        items={rows}
        mode="none"
        openOnInputClick
        value={chosen?.name ?? typed}
        open={open && (rows.length > 0 || status !== null)}
        onOpenChange={(next, details) => {
          // Asking again is not a choice: the list stays for its answer.
          if (details.reason === "item-press" && state.is === "failed") return;
          setOpen(next);
        }}
        onValueChange={(value, details) => {
          // Esc keeps the text and goes on to the drawer; a row pressed speaks through its own click.
          if (details.reason === "escape-key") return details.allowPropagation();
          if (details.reason === "item-press") return;
          if (chosen) onChoose(null);
          setTyped(value);
        }}
        itemToStringValue={(row: Row) => row.buyer?.name ?? typed}
      >
        <AutocompleteInput
          id={id}
          placeholder={C.hint}
          autoComplete="off"
          className="max-md:min-h-11"
        />
        <AutocompleteContent data-slot="buyers">
          <AutocompleteStatus>{status}</AutocompleteStatus>
          <AutocompleteList>
            {(row: Row) => (
              <AutocompleteItem
                key={row.key}
                value={row}
                className="max-md:min-h-11"
                onClick={() => (row.buyer ? choose(row.buyer) : retry())}
              >
                {row.buyer ? C.who(row.buyer) : C.retry}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      {nobody ? <p className="text-sm text-muted-foreground">{C.none(everybody)}</p> : null}
      {saving ? (
        <div ref={block}>
          <SaveBuyer
            door={{ add: saveNew }}
            mine={(contactId) => (met?.contactId === contactId ? met.name : undefined)}
            tell={tell}
            onSaved={(contact) => choose({ contactId: contact.id, name: contact.name })}
            onChoose={() => met && choose(met)}
            onCancel={() =>
              leaveBlock(
                () => opener.current,
                // The question whether to let go of what was typed is asked by the block, and drawn outside it.
                Boolean(document.activeElement?.closest('[role="alertdialog"]')),
              )
            }
          />
        </div>
      ) : (
        <div>
          <TouchTarget phoneOnly>
            <Button
              ref={opener}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSaving(true)}
            >
              {C.saveNew}
            </Button>
          </TouchTarget>
        </div>
      )}
    </div>
  );
}
