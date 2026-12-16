// The owners of a listing as the browser and the server share them (row 13 `so-chu-nha`): what a list gives (a name, the
// role, the last three digits — never the number), what recording an owner sends, and the one check of what was typed.
// Safe in the browser.
import type { ListingOwnerContactType } from "../../generated/ontology";

import { readPhone } from "./phone";

/** One owner of a listing as a list gives it: no number, only its last three digits. */
export interface OwnerRow {
  /** The owner link's id (ListingOwner), the one a reveal and a removal name. */
  id: string;
  contactId: string;
  /** Empty for an erased owner: the page shows the ErasedOnRequest label in its place. */
  fullName: string;
  contactType: ListingOwnerContactType;
  /** Null for an erased owner: no number is left, not even its last three digits. */
  phoneTail: string | null;
  /** Row 18b: the person's name and number were erased at their request; the link and the history stay. */
  erased?: true;
  /** Row 18b (AC-6): the contact's version, sent back by an edit of the owner (updateContact of row 13a). */
  contactVersion?: number;
  /** Row 18b: the person reading is the member in charge of the contact, the own scope of updateContact. */
  inCharge?: boolean;
}

/** The owners of one listing, and whether the person reading keeps it (own scope of the three owner actions). */
export interface OwnersRead {
  owners: OwnerRow[];
  mine: boolean;
}

/** What recording an owner sends. */
export interface OwnerInput {
  fullName: string;
  phone: string;
  contactType: ListingOwnerContactType;
}

/** The longest name a contact takes. */
export const NAME_MAX = 100;

export type OwnerInputProblem =
  { field: "fullName"; why: "missing" | "too-long" } | { field: "phone"; why: "invalid" };

/** What is wrong with a typed owner, field by field; empty when it can be sent. One check for the input and the server. */
export function ownerInputProblems(
  input: Pick<OwnerInput, "fullName" | "phone">,
): OwnerInputProblem[] {
  const out: OwnerInputProblem[] = [];
  const name = input.fullName.trim();
  if (name === "") out.push({ field: "fullName", why: "missing" });
  else if (name.length > NAME_MAX) out.push({ field: "fullName", why: "too-long" });
  if (!readPhone(input.phone).ok) out.push({ field: "phone", why: "invalid" });
  return out;
}

/** Why the server or the browser did not do an owner action. */
export type OwnerRefusal =
  "invalid" | "already-owner" | "forbidden" | "not-found" | "offline" | "expired" | "fault";

export type OwnerAdded =
  | { kind: "saved"; owner: OwnerRow; linkedExisting: boolean }
  | { kind: "refused"; why: OwnerRefusal; problems?: OwnerInputProblem[] };

export type OwnerRevealed =
  { kind: "shown"; phones: string[] } | { kind: "refused"; why: OwnerRefusal };

export type OwnerRemoved = { kind: "removed" } | { kind: "refused"; why: OwnerRefusal };

/** The roles an owner link takes, in the order the input offers them (Seller first). */
export const OWNER_CONTACT_TYPES: readonly ListingOwnerContactType[] = ["Seller", "Landlord"];

/** What editing an owner's name and numbers sends: the contact's fields of row 13a that the owner part shows. */
export interface OwnerEdit {
  fullName: string;
  phones: string[];
}

/**
 * The answer to an owner's edit (row 18b, AC-6): the saved name and version; a conflict names who saved meanwhile and
 * the version now; a number another contact keeps is `number-taken`.
 */
export type OwnerEdited =
  | { kind: "saved"; fullName: string; version: number }
  | { kind: "refused"; why: "conflict"; by: string; version: number }
  | { kind: "refused"; why: OwnerRefusal | "number-taken" };
