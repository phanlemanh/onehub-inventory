// The sentences of an owner on the network, word for word as the owner of the product approved them (row ZL-4: the state
// table of the design, held by person.test.tsx). What the inbox says already is said with its words.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import { formatDate } from "@/lib/format";

import type { RelationView, Says, ZaloOffer } from "../../relation";
import { LIMITS, type NotDone } from "../../service-protocol";
import {
  attachedSentence,
  expired,
  INBOX_COPY,
  lookupSentence,
  NOT_DONE,
  OURS,
} from "../inbox/copy";
import type { LookupReason } from "../inbox/use-inbox";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const INVITE = LABELS.SendFriendInvitation.pref;
const OWNER = "chủ nhà";
const NOUN = LABELS.Unit.pref.toLocaleLowerCase("vi");
const UNCLEAR = "Chưa rõ lời mời đã đi chưa.";
const NUMBER_CHANGED = `Số của ${OWNER} đã đổi. Tìm lại trên ${ZALO} trước khi mời.`;
const notGone = (why: string) => `Chưa đi: ${why}`;

export const PERSON_COPY = {
  look: INBOX_COPY.find,
  looking: INBOX_COPY.finding,
  invite: INVITE,
  greeting: "Lời chào",
  from: INBOX_COPY.sentFrom,
  cancel: FRAME_COPY.confirm.cancel,
  send: LABELS.SendInvite.pref,
  sending: INBOX_COPY.sending,
  blank: "Viết lời chào trước khi gửi.",
  long: `Lời chào dài quá ${LIMITS.greetingChars} ký tự.`,
  saveFirst: `Lưu ${OWNER} rồi bấm «${INVITE}».`,
  notOwner: `Chỉ kết bạn được với ${OWNER} của ${NOUN} bạn giữ.`,
  lookFull: INBOX_COPY.dayFull,
  inviteFull: `${LABELS.Today.pref} sàn đã hết lượt mời kết bạn.`,
  expired: (admins: string[] | undefined) =>
    expired({ state: "expired", ...(admins && { admins }) }),
  /** Where the connection is known at any moment, in place of the button (the inbox). */
  noInvite: (offer: ZaloOffer) =>
    `Chưa mời được: ${offer.state === "lost" ? NOT_DONE.offline : expired(offer)}`,
  sent: (name: string) => `${LABELS.Sent.pref} lời mời kết bạn tới ${name}.`,
} as const;

const SAYS: Record<Exclude<Says, "asked" | "going" | "attached">, string> = {
  none: `Chưa kết bạn với ${OURS}.`,
  friend: `Đã là bạn với ${OURS}.`,
  "asked-us": `Người này đã mời kết bạn với ${OURS}.`,
  pending: `${OURS} đã mời, đang chờ trả lời.`,
  unknown: `Đã thấy trên ${ZALO}, chưa rõ đã kết bạn chưa.`,
  unclear: `${UNCLEAR} Tìm trên ${ZALO} để biết trước khi mời lại.`,
  "still-unclear": `${ZALO} không cho biết lời mời trước đã đi chưa.`,
  "not-found": lookupSentence("not-found")!,
  "number-changed": NUMBER_CHANGED,
};

/** The day alone, with its year only when it is another one. */
function dayOf(at: string, now: Date): string {
  const day = formatDate(at);
  return day.slice(-4) === formatDate(now).slice(-4) ? day.slice(0, -5) : day;
}

/** `elsewhere`: the person in the card is not the one who was invited. `mayMerge`: the viewer may merge two contacts. */
export function relationSentence(
  says: Says,
  view: RelationView,
  now: Date,
  { elsewhere = false, mayMerge = false }: { elsewhere?: boolean; mayMerge?: boolean } = {},
): string {
  if (says === "attached") return attachedSentence(mayMerge);
  if (says !== "asked" && says !== "going") return SAYS[says];
  const { by = "", at = "", mine = false } = view.invitation ?? {};
  if (says === "going") return mine || !by ? PERSON_COPY.sending : `${by} đang gửi lời mời…`;
  const mark = [`Đã mời kết bạn${at && ` ${dayOf(at, now)}`}`, by].filter(Boolean).join(" · ");
  return elsewhere ? `${mark}, ở số khác của ${OWNER} này.` : mark;
}

const notFound = (why: string) => `Chưa tìm được: ${why}`;
const NOT_FOUND: Record<LookupReason, string> = {
  refused: lookupSentence("refused")!,
  offline: notFound(NOT_DONE.offline),
  waited: notFound(NOT_DONE.waited),
  "not-allowed": notFound(NOT_DONE["not-allowed"]),
  "wrong-account": notFound(NOT_DONE["wrong-account"]),
  unsupported: notFound(NOT_DONE.unsupported),
  "not-found": lookupSentence("not-found")!,
  attached: lookupSentence("attached")!,
  held: lookupSentence("held")!,
  "number-changed": lookupSentence("error")!,
};
/** Why a lookup came to nothing. `unclear` is only for one the chat app left without an answer; the rest is tried again. */
export const notFoundSentence = (why: string | undefined) =>
  why === "unclear"
    ? lookupSentence("unclear")!
    : ((NOT_FOUND as Partial<Record<string, string>>)[why ?? ""] ?? lookupSentence("error")!);

/** Why an invitation did not go, or that nobody knows; the words of the greeting stay in both cases. */
const NOT_GONE: Record<
  NotDone | "locked" | "number-changed" | "signed-out" | "unsure" | "signed-out-unsure",
  string
> = {
  refused: notGone(`${ZALO} từ chối lời mời này.`),
  offline: notGone(NOT_DONE.offline),
  waited: notGone(NOT_DONE.waited),
  "not-allowed": notGone(NOT_DONE["not-allowed"]),
  "wrong-account": notGone(NOT_DONE["wrong-account"]),
  unsupported: notGone(NOT_DONE.unsupported),
  // Row ZL-3: two contacts were merged, or a call to the owner named somebody else. Pressing again never opens it.
  locked: `Chưa chắc người ${ZALO} này là ${OWNER}. Tìm lại trên ${ZALO} hoặc gọi ${OWNER} trước khi mời.`,
  "number-changed": NUMBER_CHANGED,
  "signed-out": `${FRAME_COPY.sessionExpired.title}. Bạn đăng nhập lại rồi mời.`,
  unsure: `${UNCLEAR} Chữ bạn viết còn nguyên, bấm lại vẫn chỉ tính một lần.`,
  "signed-out-unsure": `${UNCLEAR} ${FRAME_COPY.signInAgain} rồi tìm lại trên ${ZALO} trước khi mời.`,
};
export const notGoneSentence = (why: string) =>
  (NOT_GONE as Partial<Record<string, string>>)[why] ?? "Chưa gửi được. Bạn thử lại.";
