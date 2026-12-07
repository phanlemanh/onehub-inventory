// The company's contacts as the browser and the server share them (row 13a `lien-he-tren-luoi`): what the list gives
// (a name, the types, the last three digits of the first number, the units the contact owns — never a number), what
// adding or editing a contact sends, and the one check of what was typed. Safe in the browser.
import { NAME_MAX } from "./owners";
import { readPhone } from "./phone";

/** The four parties a contact may be (ontology/entities/Contact.yaml `contactTypes`), in the order the input offers them. */
export const CONTACT_TYPES = ["Seller", "Landlord", "Buyer", "Tenant"] as const;
export type ContactType = (typeof CONTACT_TYPES)[number];

/** The most numbers one contact keeps. */
export const PHONES_MAX = 5;

/**
 * Where the company met the contact (RESO `LeadSource`; the values are our own, labels `LeadSource<Value>`), in the
 * order the input offers them. It also answers «where did you get my number» (Luật 91/2025 Điều 4).
 */
export const LEAD_SOURCES = [
  "Referral",
  "SocialZalo",
  "SocialFacebook",
  "Portal",
  "Canvass",
  "Other",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

/** The longest e-mail address (RFC 5321) and the longest note a contact keeps. */
export const EMAIL_MAX = 254;
export const NOTES_MAX = 1000;

/** One contact as the list gives it: no number, only the last three digits of the first one. */
export interface ContactRow {
  id: string;
  fullName: string;
  contactTypes: ContactType[];
  phoneTail: string;
  /** How many numbers the contact keeps; the list shows the first one's tail. */
  phoneCount: number;
  /** The units the contact is the owner of now, by unit code. */
  ownerOf: string[];
  createdBy: string;
  createdAt: string;
  /** The member in charge of the contact (RESO OwnerMemberKey); the one who added it until someone hands it over. */
  ownerMember: string;
  /** Empty when none was typed. */
  email: string;
  leadSource: LeadSource | null;
  notes: string;
  /** The viewer is the member in charge: the own scope of updateContact and removeContact. */
  mine: boolean;
  /** The viewer may see the full numbers (Hỏi-2, lối R1). */
  canReveal: boolean;
  /** Raised by one on every saved edit; an edit names the version it started from. */
  version: number;
}

/** What adding or editing a contact sends. */
export interface ContactInput {
  fullName: string;
  contactTypes: readonly string[];
  phones: readonly string[];
  email?: string;
  leadSource?: string | null;
  notes?: string;
  /** Only a viewer with the company scope of updateContact sends it; otherwise the member in charge stays. */
  ownerMember?: string;
}

export type ContactInputProblem =
  | { field: "fullName"; why: "missing" | "too-long" }
  | { field: "contactTypes"; why: "missing" }
  | { field: "phones"; why: "missing" | "too-many" }
  | { field: "phones"; why: "invalid" | "repeated"; index: number }
  | { field: "email"; why: "invalid" | "too-long" }
  | { field: "leadSource"; why: "invalid" }
  | { field: "notes"; why: "too-long" };

/** Something@something.something with no space: enough to catch a typo, not a proof the address exists. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** What is wrong with a typed contact, field by field; empty when it can be sent. One check for the input and the server. */
export function contactInputProblems(input: ContactInput): ContactInputProblem[] {
  const out: ContactInputProblem[] = [];
  const name = input.fullName.trim();
  if (name === "") out.push({ field: "fullName", why: "missing" });
  else if (name.length > NAME_MAX) out.push({ field: "fullName", why: "too-long" });
  const types = input.contactTypes.filter((t) => (CONTACT_TYPES as readonly string[]).includes(t));
  if (types.length === 0) out.push({ field: "contactTypes", why: "missing" });
  const typed = input.phones.map((p) => p.trim()).filter((p) => p !== "");
  if (typed.length === 0) out.push({ field: "phones", why: "missing" });
  else if (typed.length > PHONES_MAX) out.push({ field: "phones", why: "too-many" });
  const seen = new Set<string>();
  input.phones.forEach((p, index) => {
    if (p.trim() === "") return;
    const read = readPhone(p);
    if (!read.ok) out.push({ field: "phones", why: "invalid", index });
    else if (seen.has(read.digits)) out.push({ field: "phones", why: "repeated", index });
    else seen.add(read.digits);
  });
  const email = (input.email ?? "").trim();
  if (email.length > EMAIL_MAX) out.push({ field: "email", why: "too-long" });
  else if (email !== "" && !EMAIL_SHAPE.test(email)) out.push({ field: "email", why: "invalid" });
  const source = input.leadSource ?? null;
  if (source !== null && source !== "" && !(LEAD_SOURCES as readonly string[]).includes(source))
    out.push({ field: "leadSource", why: "invalid" });
  if ((input.notes ?? "").trim().length > NOTES_MAX) out.push({ field: "notes", why: "too-long" });
  return out;
}

/** The numbers of a valid input, as digits, in the order typed, empty lines dropped. */
export function phoneDigits(phones: readonly string[]): string[] {
  return phones.flatMap((p) => {
    const read = readPhone(p);
    return read.ok ? [read.digits] : [];
  });
}

/** Why the server or the browser did not do a contact action. */
export type ContactRefusal =
  | "invalid"
  | "number-taken"
  | "conflict"
  | "still-owner"
  | "forbidden"
  | "not-found"
  | "offline"
  | "expired"
  | "fault";
