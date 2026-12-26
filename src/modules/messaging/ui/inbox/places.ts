// The three places of the inbox (row ZL-3, AC-1): each has an address, none has a number. Whoever may give conversations starts at
// the ones nobody looks after; everybody else has their own list and no places at all.
import { placesOf, type InCharge, type Place } from "../../places";
import { ASSIGN_COPY } from "./assign-copy";

const ORDER: readonly Place[] = ["mine", "unassigned", "all"];
const START: Place = "unassigned";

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
