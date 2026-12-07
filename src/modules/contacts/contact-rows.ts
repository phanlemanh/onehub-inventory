// The sample company's contacts as the Contacts screen lists them (row 13a): the MAU contacts of ./sample.ts with the
// units each owns, a made-up creator and creation date, and whether the stand-in viewer may edit or reveal each one.
// The full numbers stay in a separate map the sample door alone reads, so a row never carries one. Safe in the browser.
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  type ContactMember,
  type ContactRow,
  type ContactType,
} from "./contacts";
import type { Role } from "@/generated/ontology";

import { phoneTail, readPhone } from "./phone";
import { contactTypesOf, phoneList, type SampleContacts } from "./sample";

/** The stand-in viewer of the sample company, and the other members who made the rest of the contacts. */
export const SAMPLE_VIEWER = "[Tên] Bạn";
/** The stand-in viewer's role when the address names none: the role these sample contacts are written for. */
export const SAMPLE_VIEWER_ROLE: Role = "ListAgent";
const SAMPLE_MEMBERS = ["[Tên] Đồng nghiệp 02", "[Tên] Đồng nghiệp 03"];
/** Everyone the sample company has, for the member-in-charge choice of a team lead. */
export const SAMPLE_TEAM: readonly ContactMember[] = [SAMPLE_VIEWER, ...SAMPLE_MEMBERS].map(
  (name) => ({
    id: name,
    name,
  }),
);
/** A note some sample contacts keep. */
const SAMPLE_NOTE = "Gọi sau 18 giờ; muốn bán trước Tết.";

/** Day one of the sample: creation dates walk back one day per contact from here. */
const SAMPLE_DAY = Date.UTC(2026, 10, 30, 2, 0, 0);
const DAY_MS = 86_400_000;

export interface SampleContactRows {
  rows: ContactRow[];
  /** Full numbers by contact id, as digits: what the reveal shows on the sample company. */
  phones: Record<string, string[]>;
}

const isContactType = (t: string): t is ContactType =>
  (CONTACT_TYPES as readonly string[]).includes(t);

/**
 * The rows of the Contacts screen on the sample company. Every third contact is someone else's; `scope` is the viewer's
 * scope of updateContact (company for a team lead), `seesOwnerPhones` whether they hold viewOwnerPhone.
 */
export function sampleContactRows(input: {
  data: SampleContacts;
  unitOf: (listingId: string) => string;
  scope: "own" | "company" | null;
  seesOwnerPhones: boolean;
}): SampleContactRows {
  const phones: Record<string, string[]> = {};
  const rows = input.data.contacts.map((c, i): ContactRow => {
    const digits = phoneList(c).flatMap((p) => {
      const read = readPhone(p);
      return read.ok ? [read.digits] : [];
    });
    phones[c.id] = digits;
    const ownerOf = input.data.owners
      .filter((o) => o.contactId === c.id)
      .map((o) => input.unitOf(o.listingId));
    const addedByViewer = i % 3 !== 1;
    // Every fifth contact the viewer added was handed to a colleague: added by one, in the charge of another.
    const handed = addedByViewer && i % 5 === 3;
    const createdBy = addedByViewer ? SAMPLE_VIEWER : SAMPLE_MEMBERS[i % SAMPLE_MEMBERS.length]!;
    const ownerMember = handed ? SAMPLE_MEMBERS[0]! : createdBy;
    const mine = ownerMember === SAMPLE_VIEWER;
    const mayEdit = input.scope === "company" || (input.scope === "own" && mine);
    return {
      id: c.id,
      fullName: c.fullName ?? "",
      contactTypes: contactTypesOf(c).filter(isContactType),
      phoneTail: phoneTail(digits[0] ?? ""),
      phoneCount: digits.length,
      ownerOf,
      createdBy,
      createdAt: new Date(SAMPLE_DAY - i * DAY_MS).toISOString(),
      ownerMember,
      ownerMemberId: ownerMember,
      email: i % 4 === 0 ? `lien-he-${String(i + 1).padStart(2, "0")}@example.com` : "",
      leadSource: i % 7 === 6 ? null : LEAD_SOURCES[i % LEAD_SOURCES.length]!,
      notes: i % 6 === 0 ? SAMPLE_NOTE : "",
      mine,
      canReveal: mayEdit || (input.seesOwnerPhones && ownerOf.length > 0),
      version: 1,
    };
  });
  return { rows, phones };
}
