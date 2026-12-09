// The steps of one send in the «Gửi cho khách» panel (roadmap row 16, AC-2, AC-7): «Tạo link» writes the link once,
// «Gửi» shares it, «Gửi lại» shares the same link again after the person closed the share sheet, and a changed pick
// makes a different send — the link made for the old pick is never shared. Pure, so the steps are measured without a
// screen (tests/gui-link-chia-se.test.tsx); the panel only draws them.
import type { ShareOutcome } from "@/lib/share";

/** What the panel holds between presses. `key` names the pick a link was made for (its listing ids, in order). */
export interface SendFlow {
  link: { url: string; key: string } | null;
  busy: boolean;
  outcome: ShareOutcome | null;
}

export type SendEvent =
  | { type: "create-start" }
  | { type: "create-ok"; url: string; key: string }
  | { type: "create-failed" }
  | { type: "shared"; outcome: ShareOutcome }
  /** The panel opened again: a fresh start at «Tạo link» (Review Focus 4); the link made before stays in Sent. */
  | { type: "reset" };

export const SEND_FLOW_START: SendFlow = { link: null, busy: false, outcome: null };

export function sendFlow(state: SendFlow, event: SendEvent): SendFlow {
  switch (event.type) {
    case "create-start":
      return { ...state, busy: true, outcome: null };
    case "create-ok":
      return { link: { url: event.url, key: event.key }, busy: false, outcome: null };
    case "create-failed":
      return { ...state, busy: false };
    case "shared":
      return { ...state, outcome: event.outcome };
    case "reset":
      return SEND_FLOW_START;
  }
}

/** The link for the pick on screen, or null when there is none or it was made for another pick. */
export function linkFor(state: SendFlow, key: string): string | null {
  return state.link && state.link.key === key ? state.link.url : null;
}

/** What the panel's main button does now for the pick `key`: write a link, share it, or share it again. */
export function nextStep(state: SendFlow, key: string): "create" | "send" | "resend" {
  if (!linkFor(state, key)) return "create";
  return state.outcome === "huy" ? "resend" : "send";
}

/** The key of a pick: its listing ids in the order they will be sent. */
export const pickKey = (ids: readonly string[]) => ids.join(",");
