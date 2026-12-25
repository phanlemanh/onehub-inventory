// The three places of the inbox (row ZL-3, AC-1): each has an address, none has a number. Whoever may give conversations starts at
// the ones nobody looks after; everybody else has their own list and no places at all.
import type { ConversationRow } from "../../conversation";
import { placesOf, type InCharge, type Place } from "../../places";
import { ASSIGN_COPY } from "./assign-copy";

const ORDER: readonly Place[] = ["mine", "unassigned", "all"];
const START: Place = "unassigned";

/** Always names the conversation: a contact can have several, and which one is the newest changes. */
export type Named = Pick<ConversationRow, "id" | "contactId">;
export const conversationHref = ({ contactId, id }: Named) =>
  `/inbox${contactId ? `/${encodeURIComponent(contactId)}` : ""}?conversation=${id}`;

/** The tasks one can list by, in the order of Today (row ZL-5). */
export const TASK_KINDS = ["price", "waiting"] as const;
type Kind = (typeof TASK_KINDS)[number];
/** The task of the address `?task=`; null when it names none. */
export const taskKindOf = (said: string | null): Kind | null =>
  TASK_KINDS.find((kind) => kind === said) ?? null;
/** The task an address goes on listing by. */
export const withTask = (href: string, kind: Kind | null) =>
  kind === null ? href : `${href}${href.includes("?") ? "&" : "?"}task=${kind}`;

export const placeHref = (place: Place) => (place === START ? "/inbox" : `/inbox?place=${place}`);

/** The place an address carries on: a conversation opened from «all» leads back to «all». */
export const withPlace = (href: string, place: Place | null) =>
  place === null || place === START ? href : `${href}&place=${place}`;

/** Where one stands in the inbox, whole: the way back after signing in again. */
export function inboxHref(
  contact: string | null,
  conversation: string | null,
  place: Place | null,
) {
  const said = new URLSearchParams();
  if (conversation) said.set("conversation", conversation);
  if (place !== null && place !== START) said.set("place", place);
  return `/inbox${contact ? `/${contact}` : ""}${said.size > 0 ? `?${said}` : ""}`;
}

const link = (place: Place) => ({ title: ASSIGN_COPY.places[place], href: placeHref(place) });
export const inboxPlaces = () => ORDER.map((place) => ({ place, ...link(place) }));

/** The place of the address `?place=`. */
export function placeOf(said: string | null, mayAssign: boolean): Place {
  if (!mayAssign) return "mine";
  return ORDER.find((place) => place === said) ?? START;
}

export const inPlace = <Row extends { inCharge: readonly InCharge[] }>(
  rows: readonly Row[],
  place: Place,
  me: string,
): Row[] => rows.filter((row) => placesOf(row, me).includes(place));

/** What an empty place says and where to go from it; null for «all», where nothing at all is there. */
export function emptyPlace(place: Place) {
  if (place === "unassigned") return { says: ASSIGN_COPY.noneUnassigned, next: link("all") };
  if (place === "mine") return { says: ASSIGN_COPY.noneMine, next: link("unassigned") };
  return null;
}
