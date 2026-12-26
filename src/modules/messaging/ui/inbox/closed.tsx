"use client";

// Why nothing can be sent in a conversation that was open once, and the one lookup that opens it again (rows ZL-2 and ZL-3): at the foot
// of the inbox, and in the drawer of Today (row ZL-5).
import { LockIcon, UnplugIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { ChannelState, ConversationView } from "../../conversation";
import { INBOX_COPY, noFindSentence } from "./copy";
import { FindButton, FindStatus, type Lookups } from "./lookup";
import { Notice } from "./notice";

export function Closed({
  view,
  stop,
  channel,
  dayHasRoom,
  lookups,
  instead,
}: {
  view: Pick<ConversationView, "id" | "contactId" | "lock" | "find">;
  /** Null: the block of the owner says it. */
  stop: string | null;
  channel: ChannelState;
  dayHasRoom: boolean;
  lookups: Lookups;
  /** What opens it when no lookup does. */
  instead?: ReactNode;
}) {
  const { lock } = view;
  // There when a new lookup opens the conversation again and this person may make it; whoever may not reads whom to ask instead.
  const findable = lock ? lock.find === "mine" : view.find !== undefined;
  const phones = lock ? 1 : (view.find?.phones ?? 0);
  const noFind = findable ? noFindSentence(channel, dayHasRoom) : null;
  const search =
    lock || !view.contactId ? lookups.of(view.id) : lookups.of(view.contactId, view.find?.version);
  const offered = findable && !noFind && phones > 0;
  return (
    <>
      {stop ? (
        <Notice
          icon={UnplugIcon}
          action={
            offered ? (
              <FindButton
                search={search}
                onFind={() =>
                  void (lock || !view.contactId || !view.find
                    ? lookups.lookUpHere(view.id)
                    : lookups.lookUp(view.contactId, phones, view.find.version))
                }
              />
            ) : (
              (instead ?? null)
            )
          }
        >
          {stop}
        </Notice>
      ) : null}
      {noFind ? (
        <Notice icon={LockIcon}>
          {noFind}
          {noFind === INBOX_COPY.dayFull ? ` ${INBOX_COPY.dayFullTomorrow}` : null}
        </Notice>
      ) : null}
      {findable && !noFind ? (
        <FindStatus
          search={search}
          phones={phones}
          offered={offered}
          instead={phones === 0 ? INBOX_COPY.noPhone : undefined}
        />
      ) : null}
    </>
  );
}
