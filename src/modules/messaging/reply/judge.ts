// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-1 to AC-4): from what the machine understood to an offer for a unit, or to
// nothing. The machine is not trusted here: a price must stand whole in the owner's own words, an outcome must fit the
// status of the unit, and a unit is offered for one press only when the words leave no other. Pure and browser-safe;
// the units passed in are the ones this person keeps, so no other keeper's unit can come out.
import type { RawReply } from "@/ai/owner-reply";
import type { ListingStandardStatus } from "@/generated/ontology";
import {
  hasUnreadPrice,
  priceAsksAgain,
  priceBeside,
  pricesIn,
  type SaidPrice,
  type UnitFacts,
} from "@/modules/listings";

import type { BurstWords } from "./burst";

export type SuggestedOutcome = Exclude<RawReply["outcome"], "none" | "PriceChanged">;

export interface Reading {
  /** `PriceChanged`: lower or higher is told by the list price of each unit. */
  outcome: SuggestedOutcome | "PriceChanged";
  price: Pick<SaidPrice, "bare" | "value"> | null;
}

export interface Offer {
  listingId: string;
  unitCode: string;
  version: number;
  outcome: SuggestedOutcome;
  from: number | null;
  to: number | null;
  /** `save`: one press records it; `review`: the press opens the result panel, filled in. */
  press: "save" | "review";
}

export type Offers = { kind: "one"; offer: Offer } | { kind: "pick"; offers: Offer[] };

/** What a reply may suggest for a unit of each status (design, «Kết quả nào được gợi ý»). */
export const SUGGESTED_BY_STATUS: Readonly<
  Partial<Record<ListingStandardStatus, readonly SuggestedOutcome[]>>
> = {
  Active: [
    "PriceKept",
    "PriceLowered",
    "PriceRaised",
    "Deposited",
    "SoldElsewhere",
    "OwnerPaused",
    "OwnerChangedMind",
  ],
  Pending: ["DepositFell", "SoldElsewhere", "OwnerChangedMind"],
  Hold: ["OwnerResumed", "StillPaused", "OwnerChangedMind"],
};

/** The outcomes that leave the status of the unit as it is; a test holds this against the calls' own table. */
const STAYS: ReadonlySet<SuggestedOutcome> = new Set([
  "PriceKept",
  "PriceLowered",
  "PriceRaised",
  "StillPaused",
]);

const plain = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();

/** A price beside one of these is a floor, a condition or a guess, never the new asking price. A closed list. */
const GUARD =
  /(?<![\p{L}\d])(?:duoi|it nhat|toi thieu|thap nhat|neu|hoac|khoang|tro len|tro xuong|gi do|(?:tam|chung)(?= \d))(?![\p{L}\d])/u;

const isNewPrice = (outcome: Reading["outcome"]): boolean =>
  outcome === "PriceLowered" || outcome === "PriceRaised" || outcome === "PriceChanged";

const joined = (lines: readonly string[]): string => lines.join("\n");

/** From the machine's words to something that may be kept; null: nothing is suggested to anyone. */
export function readingOf(raw: RawReply, burst: BurstWords): Reading | null {
  const { outcome } = raw;
  if (outcome === "none") return null;
  if (!isNewPrice(outcome) && outcome !== "PriceKept") return { outcome, price: null };

  const words = joined(burst.said);
  const said = pricesIn(words);
  if (hasUnreadPrice(words)) return null;
  const guarded = GUARD.test(plain(words));
  if (outcome === "PriceKept")
    return guarded && said.some((p) => !p.bare) ? null : { outcome, price: null };

  if (guarded) return null;
  const [named, ...more] = pricesIn(raw.priceWords ?? "");
  if (!named || more.length > 0) return null;
  // The price the machine points at must be one the owner wrote, whole: «4 tỷ» out of «4 tỷ 1» is none.
  const found = said.find((p) => p.bare === named.bare && p.value === named.value);
  return found ? { outcome, price: { bare: found.bare, value: found.value } } : null;
}

/** The prices of a text as they would be for this unit; a number alone that is no price of it is left out. */
const pricesFor = (text: string, unit: UnitFacts): number[] =>
  pricesIn(text).flatMap((p) => {
    if (!p.bare) return [p.value];
    const value = priceBeside(p, unit);
    return value === null ? [] : [value];
  });

function offerFor(reading: Reading, burst: BurstWords, unit: UnitFacts): Offer | null {
  // Touched after the owner wrote: the book already knows better than the message.
  if (unit.changedAt !== null && unit.changedAt.getTime() > burst.wroteAt.getTime()) return null;
  const { listPrice: from } = unit;
  const words = joined(burst.said);
  let outcome = reading.outcome;
  let to: number | null = null;

  if (isNewPrice(outcome) || outcome === "PriceKept") {
    if (from === null || from <= 0) return null;
    if (reading.price) to = priceBeside(reading.price, unit);
    if (isNewPrice(outcome)) {
      if (to === null || to === from) return null;
      const way = to < from ? "PriceLowered" : "PriceRaised";
      if (outcome !== "PriceChanged" && outcome !== way) return null;
      outcome = way;
    }
    const said = pricesFor(words, unit);
    if (said.some((p) => p !== from && p !== to)) return null;
    // «4 tỷ được không?» «ok em»: a price the company offered is not the owner's word, for it or for the old one.
    const offered = joined(burst.before);
    const otherOffered =
      hasUnreadPrice(offered) || pricesFor(offered, unit).some((p) => p !== from);
    if (outcome === "PriceKept" && otherOffered && !said.includes(from)) return null;
  }

  if (outcome === "PriceChanged" || !SUGGESTED_BY_STATUS[unit.status]?.includes(outcome))
    return null;
  const review =
    !STAYS.has(outcome) || (to !== null && priceAsksAgain(from, to)) ? "review" : "save";
  return {
    listingId: unit.listingId,
    unitCode: unit.unitCode,
    version: unit.version,
    outcome,
    from,
    to,
    press: review,
  };
}

// ---- Which unit -----------------------------------------------------------------------------------------------------

const PHONE_LIKE = /\+?\d(?:[ .-]?\d){8,}/g;
const CALLED_UNIT = "(?:can|ma|nha|phong)(?: ho| so| nha)?[ :]*";
/** What reads as a unit code of some building: «S2.05-1010», «A1205», «căn 1508», «căn 12A05», or four digits alone. */
const SOME_CODE = new RegExp(
  "(?<![\\p{L}\\d])(?:" +
    "[a-z]{1,4}\\d*(?:[.][a-z\\d]+)?-\\d{1,5}[a-z]?\\d*" +
    "|[a-z]{1,3}\\d{3,5}" +
    `|(?<=${CALLED_UNIT})(?:\\d{3,5}[a-z]?|\\d{1,2}[a-z]\\d{1,2})` +
    "|(?!(?:19|20)\\d\\d(?![\\p{L}\\d]))\\d{4}" +
    ")(?![\\p{L}\\d]|[.,-]\\d)",
  "gu",
);

const escape = (s: string): string => s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
const bounded = (body: string): RegExp =>
  new RegExp(`(?<![\\p{L}\\d]|\\d[.,-])(?:${body})(?![\\p{L}\\d]|[.,-]\\d)`, "gu");

/** A whole code with whatever separators people type: «S1.01-0905», «s1.01 0905», «S101-0905». */
const wholeCode = (code: string): RegExp =>
  bounded(
    plain(code)
      .split(/[^\p{L}\d]+/u)
      .filter(Boolean)
      .map(escape)
      .join("[ ._-]*"),
  );

/** The last part of a code, by which people call a unit; a short one only after «căn». */
function lastPart(code: string): RegExp | null {
  const parts = plain(code)
    .split(/[^\p{L}\d]+/u)
    .filter(Boolean);
  const last = parts.at(-1);
  if (parts.length < 2 || last === undefined || !/\d/.test(last)) return null;
  return bounded(last.length >= 3 ? escape(last) : `(?<=${CALLED_UNIT})${escape(last)}`);
}

type Named =
  | { by: "nothing" }
  | { by: "whole" | "part"; units: UnitFacts[] }
  /** A code that is none of these units: the words are about a unit this person does not keep. */
  | { by: "other" };

function unitsNamed(lines: readonly string[], units: readonly UnitFacts[]): Named {
  let text = plain(joined(lines)).replace(PHONE_LIKE, " ");
  const take = (what: RegExp): boolean => {
    const before = text;
    text = text.replace(what, " ");
    return text !== before;
  };
  // Read from one copy, so that two units with one code are both named.
  const all = text;
  const whole = units.filter((u) => all.search(wholeCode(u.unitCode)) !== -1);
  for (const u of whole) take(wholeCode(u.unitCode));
  const rest = text;
  const byPart = units.filter((u) => {
    const part = lastPart(u.unitCode);
    return part !== null && !whole.includes(u) && rest.search(part) !== -1;
  });
  for (const u of byPart) take(lastPart(u.unitCode)!);
  for (const p of pricesIn(text)
    .filter((x) => !x.bare)
    .reverse())
    text = `${text.slice(0, p.at)} ${text.slice(p.end)}`;
  if (text.search(SOME_CODE) !== -1) return { by: "other" };
  if (whole.length + byPart.length === 0) return { by: "nothing" };
  return { by: byPart.length > 0 ? "part" : "whole", units: [...whole, ...byPart] };
}

/**
 * The offers for the units one person keeps.
 * @param of.elsewhere this owner has a unit this person does not keep
 * @param of.askedLast the unit asked about last, which stands first
 */
export function offersOf(
  reading: Reading,
  burst: BurstWords,
  units: readonly UnitFacts[],
  of: { elsewhere: boolean; askedLast: string | null },
): Offers | null {
  const named = unitsNamed(burst.said, units);
  if (named.by === "other") return null;
  // The question named a unit that is not here, and the answer named none: the answer is about that one.
  if (named.by === "nothing" && unitsNamed(burst.before, units).by === "other") return null;

  const meant = named.by === "nothing" ? units : named.units;
  const offers = meant.flatMap((u) => offerFor(reading, burst, u) ?? []);
  if (offers.length === 0) return null;
  // One press only when nothing else could be meant: a whole code, or an owner with this one unit in the brokerage.
  if (meant.length === 1 && (named.by === "whole" || !of.elsewhere))
    return { kind: "one", offer: offers[0]! };

  const first = (o: Offer): number => (o.listingId === of.askedLast ? 0 : 1);
  offers.sort(
    (a, b) =>
      first(a) - first(b) ||
      a.unitCode.localeCompare(b.unitCode, "vi", { numeric: true }) ||
      a.listingId.localeCompare(b.listingId),
  );
  return { kind: "pick", offers };
}
