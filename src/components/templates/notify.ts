import { toast } from "sonner";

import { FRAME_COPY } from "./frame-copy";
import {
  clearScreenBanner,
  getScreenBanner,
  onScreenBanner,
  type ScreenBannerState,
  showScreenBanner,
} from "./screen-banner";

/** What happened: a problem with one field, the result of an action, or a problem with the whole screen. */
export type NotifyEvent = "field" | "result" | "screen";
export type NotifyChannel = "inline" | "toast" | "banner";

const CHANNEL: Readonly<Record<NotifyEvent, NotifyChannel>> = {
  field: "inline",
  result: "toast",
  screen: "banner",
};

/** The channel rule of design/behaviors.md: a field at its place, a result in a toast, a screen in a banner. */
export function channelFor(event: NotifyEvent): NotifyChannel {
  return CHANNEL[event];
}

/** Where the notices stand that stay until they are answered, apart from the ones that leave by themselves. */
export const STANDING_REGION = "standing";
/** A box that is open now. They hide under it; the record, over the screen or beside the grid (not modal), is a place to work in, not a box. */
export const OPEN_BOX =
  "[role=dialog]:not([data-slot=record-panel],[aria-modal=false],[data-closed]),[role=alertdialog]:not([data-closed])";

/** A notice that stays until its button is pressed or it is put away. `onAway`: it was put away. */
export interface StayingNotice {
  id: string;
  label: string;
  onPress: () => void;
  onAway: () => void;
}

/**
 * Reports the result of an action in a toast; a reversible action carries «Hoàn tác». An action whose result lives on
 * another screen may carry one step there instead (row 16: the toast after a send leads to the Sent screen). `stay`: a
 * result the person can still do something about, which therefore waits for them (row hop-hoi-mot-cach-tra-loi).
 */
export function notifyResult({
  message,
  undo,
  next,
  stay,
}: {
  message: string;
  undo?: () => void;
  next?: { label: string; onClick: () => void };
  stay?: StayingNotice;
}): void {
  if (stay) {
    // Hidden while a box is open, so it is said at once as well.
    if (document.querySelector(OPEN_BOX)) toast(message);
    toast(message, {
      id: stay.id,
      toasterId: STANDING_REGION,
      duration: Number.POSITIVE_INFINITY,
      closeButton: true,
      onDismiss: stay.onAway,
      action: {
        label: stay.label,
        // The library puts a notice away as its button is pressed; this one goes once what it leads to is there.
        onClick: (e) => {
          e.preventDefault();
          stay.onPress();
        },
      },
    });
  } else if (undo) toast(message, { action: { label: FRAME_COPY.undo, onClick: undo } });
  else if (next) toast(message, { action: { label: next.label, onClick: next.onClick } });
  else toast(message);
}

/**
 * The same, said in the banner above the screen. The banner has one place: once something else needs it, the sentence and
 * its button go on among the notices that stay. Returns how to put it away, wherever it stands by then.
 */
export function notifyScreenStaying(notice: Notice, stay: StayingNotice): () => void {
  const mine: ScreenBannerState = {
    kind: "other",
    title: notice.message,
    detail: notice.detail ?? "",
    press: { label: stay.label, onPress: stay.onPress },
  };
  showScreenBanner(mine);
  const stop = onScreenBanner(() => {
    if (getScreenBanner() === mine) return;
    stop();
    notifyResult({ message: sentences(notice), stay });
  });
  return () => {
    stop();
    if (getScreenBanner() === mine) clearScreenBanner();
    else dismissStaying(stay.id);
  };
}

/** A notice as one text, where there is no title to set apart. */
export const sentences = ({ message, detail }: Notice): string =>
  detail ? `${message}. ${detail}` : message;

/** Puts away a notice that stays. */
export function dismissStaying(id: string): void {
  toast.dismiss(id);
}

export interface Notice {
  message: string;
  detail?: string;
  undo?: () => void;
  retry?: () => void;
}

/**
 * Sends a notice down the channel the rule picks for the event and says which channel it took. `inline` shows
 * nothing here: the screen shows it at the field. `rule` is the channel rule; tests pass a broken one to prove the
 * check turns red.
 */
export function notify(
  event: NotifyEvent,
  notice: Notice,
  rule: (event: NotifyEvent) => NotifyChannel = channelFor,
): NotifyChannel {
  const channel = rule(event);
  if (channel === "toast") notifyResult(notice);
  else if (channel === "banner") {
    showScreenBanner({
      kind: "other",
      title: notice.message,
      detail: notice.detail ?? "",
      retry: notice.retry,
    });
  }
  return channel;
}
