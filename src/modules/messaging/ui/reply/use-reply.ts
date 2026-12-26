"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";

import { notifyResult } from "@/components/templates/notify";

import type { ConversationView } from "../../conversation";
import { ResultWords, useDrafts } from "../inbox/drafts";
import type { Ask } from "../inbox/press";
import { REPLY_COPY } from "./copy";
import { ReplyFeed, type ReplyState } from "./reply-feed";

/** What a suggestion needs of its conversation, wherever that stands: the inbox, or the drawer of Today. */
export type ReplyView = Pick<
  ConversationView,
  "id" | "entries" | "keptUnits" | "recorded" | "unkept"
>;

export type Reply = {
  state: ReplyState;
  feed: ReplyFeed;
  view: ReplyView;
  /** The place of the owner's last words. */
  lastIn: number | null;
  /** The conversation is worth reading again. */
  onChanged: () => void;
};

/**
 * The suggestion of the conversation on the screen (row ZL-6). Whoever draws it is mounted once per conversation, so that
 * nothing of the one before, and none of its late answers, comes into this one.
 */
export function useReply({
  view,
  ask,
  about = null,
  onChanged,
}: {
  view: ReplyView;
  ask: Ask;
  /** The unit the person came here about: it stands first among several. */
  about?: string | null;
  onChanged: () => void;
}): Reply {
  const changed = useEffectEvent(onChanged);
  const drafts = useDrafts();
  const [feed] = useState(
    () =>
      new ReplyFeed({
        ask,
        conversationId: view.id,
        about,
        onNotDismissed: () => notifyResult({ message: REPLY_COPY.notDismissed }),
        wordsOf: (offer) => new ResultWords(drafts, view.id, offer),
      }),
  );
  const state = useSyncExternalStore(feed.subscribe, feed.snapshot, feed.snapshot);
  const lastIn = view.entries.filter((entry) => entry.kind === "in").at(-1)?.seq ?? null;
  useEffect(() => feed.start(() => changed()), [feed]);
  const kept = view.keptUnits
    .filter((unit) => unit.keeper === "me")
    .map((unit) => unit.listingId)
    .join(" ");
  useEffect(() => feed.heard(lastIn, kept), [feed, lastIn, kept]);
  return { state, feed, view, lastIn, onChanged };
}
