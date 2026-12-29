import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { LABELS } from "@/generated/labels";
import { CALL_NOTE, NEW_PRICE } from "@/modules/listings/ui";

import { PERSON_COPY } from "../person/copy";
import { INBOX_COPY } from "./copy";
import { RESULT_BOXES, unitOf, useLeftDrafts, type Place } from "./drafts";

/** What each box is called where its words are left to copy. */
export const WRITTEN: Record<Place, string> = {
  ask: INBOX_COPY.message,
  reply: INBOX_COPY.message,
  note: LABELS.InternalNote.pref,
  greeting: PERSON_COPY.greeting,
  "sender-name": LABELS.ContactFullName.pref,
  "sender-phone": LABELS.ContactPhones.pref,
  "result-price": NEW_PRICE,
  "result-close-price": LABELS.ClosePrice.pref,
  "result-close-date": LABELS.CloseDate.pref,
  "result-note": CALL_NOTE,
  "result-floor": LABELS.OwnerFloorPrice.pref,
};

/** What a person was writing where it cannot go any more: theirs, to copy. */
export function LeftWords({ name, why, text }: { name: string; why: string; text: string }) {
  if (!text) return null;
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-muted-foreground">{why}</p>
      <InputGroup>
        <InputGroupTextarea readOnly autoComplete="off" rows={3} aria-label={name} value={text} />
      </InputGroup>
    </div>
  );
}

/** What was changed in a suggestion of this conversation and not recorded (row ZL-6), by the unit it is about. */
export function useLeftResults(conversationId: string) {
  const left = useLeftDrafts().filter(({ key }) =>
    RESULT_BOXES.some((box) => key.startsWith(`${box} ${conversationId} `)),
  );
  const units = new Set(left.map(({ key }) => unitOf(key).listingId));
  return [...units].map((unit) => left.filter(({ key }) => unitOf(key).listingId === unit));
}
/** Where the conversation is not to be read any more: neither is the unit. */
export function LeftResults({ conversationId }: { conversationId: string }) {
  return useLeftResults(conversationId)
    .flat()
    .map(({ key, pane, text }) => (
      <LeftWords key={key} name={WRITTEN[pane]} why={WRITTEN[pane]} text={text} />
    ));
}
