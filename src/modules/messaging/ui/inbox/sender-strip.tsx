"use client";

// What is known of somebody unknown, over their conversation (row ZL-3, AC-6 and AC-7): that their messages go away, what became of the
// number they gave, and what can be done about both. While the conversation is locked, the place of «Gửi» says why and looks up.
import { HourglassIcon, UserXIcon } from "lucide-react";
import { useState } from "react";

import { BUYER_COPY } from "../../buyer-copy";
import type { ConversationView, InboxView } from "../../conversation";
import { SENDER_COPY } from "./assign-copy";
import { noFindFor } from "./copy";
import { FindButton, FindStatus, type Lookups } from "./lookup";
import { Notice } from "./notice";
import type { Ask } from "./press";
import { CorrectNumber, SaveSender } from "./save-sender";

export function SenderStrip({
  me,
  view,
  inbox,
  actions,
  lookups,
}: {
  me: string;
  view: ConversationView;
  inbox: InboxView | null;
  actions: { ask: Ask; refresh: () => Promise<void> };
  lookups: Lookups;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  // An open dialog stays, also when they are a contact by now.
  if (!view.sender && !dialogOpen) return null;
  const { lock } = view;
  const sender = view.sender ?? { saved: true };
  const changed = {
    conversationId: view.id,
    // Reading it does not make it theirs: an admin reads all of them, and saves only as the list agent they also are.
    mine: view.inCharge.some((person) => person.userId === me),
    ask: actions.ask,
    onOpen: setDialogOpen,
    onSaved: () => void actions.refresh(),
  };
  const noFind = sender.find ? noFindFor(inbox, sender.ofBuyer === true) : null;
  const offered = sender.find === true && !noFind;
  const search = lookups.of(view.id);
  // Whom the number belongs to is said in the words for a number they gave, also in the moment before the view knows it.
  const someoneElse = sender.claim === "someone-else" || search.end === "attached";
  return (
    <div data-slot="sender-strip" className="flex flex-col gap-2 border-b px-3 py-2">
      {/* The buttons stand first, the sentences under them: one that comes or goes moves no button. */}
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {/* The number of an owner makes no contact of its own: it is corrected, or they are found by it. */}
        <SaveSender
          {...changed}
          offered={!sender.saved && !lock}
          hasNumber={view.correctable === true}
        />
        <CorrectNumber
          {...changed}
          offered={view.sender !== undefined && view.correctable === true}
          onSaved={() => {
            // Also when the view has not been read since the last lookup, and so never stopped offering one.
            lookups.outdated(view.id);
            changed.onSaved();
          }}
        />
        {/* The last one: it goes once the number was looked up, and nothing may come to stand in its place. */}
        {offered ? (
          <FindButton search={search} onFind={() => void lookups.lookUpHere(view.id)} />
        ) : null}
      </div>
      {!view.sender || lock ? null : (
        <FindStatus
          search={search}
          phones={1}
          offered={offered}
          instead={someoneElse ? "" : undefined}
        />
      )}
      {sender.saved ? null : <Notice icon={HourglassIcon}>{SENDER_COPY.expires}</Notice>}
      {view.sender && someoneElse ? (
        <Notice icon={UserXIcon}>{SENDER_COPY.someoneElse}</Notice>
      ) : null}
      {view.sender && sender.ofBuyer && !someoneElse ? (
        <Notice icon={UserXIcon}>
          {BUYER_COPY[sender.find ? "number-of-a-buyer" : "number-of-a-buyer-assigned"]}
        </Notice>
      ) : null}
      {noFind ? <Notice icon={UserXIcon}>{noFind}</Notice> : null}
    </div>
  );
}
