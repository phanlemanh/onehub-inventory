// The door the Contacts screen writes through (row 13a, design.md §3): the same answers whether it goes over /api/v1
// (S3) or, on the sample company, over the sample contacts kept in memory. The sample door keeps the rules the server
// keeps — one number one contact, the version check, no removing an owner — so the screen meets every answer here.
import {
  contactInputProblems,
  phoneDigits,
  type ContactInput,
  type ContactInputProblem,
  type ContactRefusal,
  type ContactRow,
  type ContactType,
  type LeadSource,
} from "../contacts";
import { SAMPLE_VIEWER, type SampleContactRows } from "../contact-rows";
import { phoneTail } from "../phone";

export type ContactWrite =
  | { kind: "saved"; row: ContactRow }
  | {
      kind: "refused";
      why: ContactRefusal;
      problems?: ContactInputProblem[];
      /** number-taken: the contact the number already belongs to, and which typed number it is. */
      taken?: { id: string; fullName: string; index: number };
      /** conflict: the version saved meanwhile, and who saved it. */
      latest?: ContactRow;
      by?: string;
    };

export type ContactRevealed =
  { kind: "shown"; phones: string[] } | { kind: "refused"; why: ContactRefusal };
export type ContactRemoved =
  { kind: "removed" } | { kind: "refused"; why: ContactRefusal; units?: number };

export interface ContactsDoor {
  rows(): ContactRow[];
  add(input: ContactInput): Promise<ContactWrite>;
  update(id: string, version: number, input: ContactInput): Promise<ContactWrite>;
  remove(id: string): Promise<ContactRemoved>;
  reveal(id: string): Promise<ContactRevealed>;
  /** `goneId` folds into `keepId`: its numbers, types and units move over, it leaves the list. Not undone. */
  merge(keepId: string, goneId: string): Promise<ContactWrite>;
  /**
   * The contact that keeps a full number the viewer typed, or none (the filter of the number column). It answers
   * with an id only, never a number: the viewer already holds the number they typed. Over /api/v1 it is a POST, so the
   * number never reaches an address or a log.
   */
  lookup(digits: string): Promise<{ kind: "found"; id: string } | { kind: "none" }>;
}

const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** The sample company's door, in memory; `newId` makes the id of an added contact. */
export function sampleContactsDoor(seed: SampleContactRows, newId: () => string): ContactsDoor {
  const rows = new Map(seed.rows.map((r) => [r.id, { ...r }]));
  const phones = new Map(Object.entries(seed.phones).map(([id, p]) => [id, [...p]]));
  const owner = (digits: string, except?: string) =>
    [...phones].find(([id, list]) => id !== except && rows.has(id) && list.includes(digits))?.[0];
  const write = (id: string | null, input: ContactInput): ContactWrite | null => {
    const problems = contactInputProblems(input);
    if (problems.length > 0) return { kind: "refused", why: "invalid", problems };
    for (const [index, typed] of input.phones.entries()) {
      const [d] = phoneDigits([typed]);
      const taken = d ? owner(d, id ?? undefined) : undefined;
      if (taken)
        return {
          kind: "refused",
          why: "number-taken",
          taken: { id: taken, fullName: rows.get(taken)!.fullName, index },
        };
    }
    return null;
  };
  const shape = (row: ContactRow, input: ContactInput): ContactRow => {
    const digits = phoneDigits(input.phones);
    phones.set(row.id, digits);
    return {
      ...row,
      fullName: input.fullName.trim(),
      contactTypes: input.contactTypes as ContactType[],
      phoneTail: phoneTail(digits[0] ?? ""),
      phoneCount: digits.length,
      email: (input.email ?? "").trim(),
      leadSource: (input.leadSource || null) as LeadSource | null,
      notes: (input.notes ?? "").trim(),
      ownerMember: input.ownerMember ?? row.ownerMember,
    };
  };
  return {
    rows: () => [...rows.values()],
    async add(input) {
      if (offline()) return { kind: "refused", why: "offline" };
      const refused = write(null, input);
      if (refused) return refused;
      const id = newId();
      const row = shape(
        {
          id,
          fullName: "",
          contactTypes: [],
          phoneTail: "",
          phoneCount: 0,
          ownerOf: [],
          createdBy: SAMPLE_VIEWER,
          createdAt: new Date().toISOString(),
          ownerMember: SAMPLE_VIEWER,
          email: "",
          leadSource: null,
          notes: "",
          mine: true,
          canReveal: true,
          version: 1,
        },
        input,
      );
      // Newest first: the added contact heads the list.
      const rest = [...rows];
      rows.clear();
      rows.set(id, row);
      for (const [k, v] of rest) rows.set(k, v);
      return { kind: "saved", row };
    },
    async update(id, version, input) {
      if (offline()) return { kind: "refused", why: "offline" };
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.version !== version)
        return { kind: "refused", why: "conflict", latest: current, by: "[Tên] Đồng nghiệp 02" };
      const refused = write(id, input);
      if (refused) return refused;
      const shaped = shape(current, input);
      const row = {
        ...shaped,
        mine: shaped.ownerMember === SAMPLE_VIEWER,
        version: current.version + 1,
      };
      rows.set(id, row);
      return { kind: "saved", row };
    },
    async remove(id) {
      if (offline()) return { kind: "refused", why: "offline" };
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.ownerOf.length > 0)
        return { kind: "refused", why: "still-owner", units: current.ownerOf.length };
      rows.delete(id);
      return { kind: "removed" };
    },
    async reveal(id) {
      if (offline()) return { kind: "refused", why: "offline" };
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (!current.canReveal) return { kind: "refused", why: "forbidden" };
      return { kind: "shown", phones: [...(phones.get(id) ?? [])] };
    },
    async merge(keepId, goneId) {
      if (offline()) return { kind: "refused", why: "offline" };
      const keep = rows.get(keepId);
      const gone = rows.get(goneId);
      if (!keep || !gone || keepId === goneId) return { kind: "refused", why: "not-found" };
      const numbers = [...new Set([...(phones.get(keepId) ?? []), ...(phones.get(goneId) ?? [])])];
      phones.set(keepId, numbers);
      const row: ContactRow = {
        ...keep,
        contactTypes: [...new Set([...keep.contactTypes, ...gone.contactTypes])],
        phoneCount: numbers.length,
        ownerOf: [...new Set([...keep.ownerOf, ...gone.ownerOf])],
        canReveal: keep.canReveal || gone.canReveal,
        email: keep.email || gone.email,
        leadSource: keep.leadSource ?? gone.leadSource,
        notes: [keep.notes, gone.notes].filter(Boolean).join("\n"),
        version: keep.version + 1,
      };
      rows.set(keepId, row);
      rows.delete(goneId);
      return { kind: "saved", row };
    },
    async lookup(digits) {
      const id = owner(digits);
      return id ? { kind: "found", id } : { kind: "none" };
    },
  };
}
