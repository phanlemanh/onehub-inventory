"use client";
// The browser's door to the owners of a listing (row 13 `so-chu-nha`): the calls of /api/v1/listings/[id]/owners, each
// answered with one outcome the owner part can show. The inventory page lends it through OwnerDoorProvider: the real
// door when the page reads the database, a sample door built from the sample contacts on the sample page (no database,
// outside production). The full number only ever comes back from `reveal`; nothing here keeps it.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  ownerInputProblems,
  type OwnerAdded,
  type OwnerEdit,
  type OwnerEdited,
  type OwnerInput,
  type OwnerRefusal,
  type OwnerRemoved,
  type OwnerRevealed,
  type OwnerRow,
  type OwnersRead,
} from "../owners";
import { phoneTail, readPhone } from "../phone";
import { buildSampleContacts, PHONE_SEPARATOR, phoneList } from "../sample";

import type { OwnerWords } from "./owner-copy";

export interface OwnerDoor {
  /** The owners and what else the page draws of them are one sample: nobody edits one behind the other. */
  oneSample?: true;
  /** The owners of a listing; `forbidden` when the person may not see them, null when the read failed. */
  list(listingId: string): Promise<OwnersRead | "forbidden" | null>;
  add(listingId: string, input: OwnerInput): Promise<OwnerAdded>;
  reveal(listingId: string, ownerId: string): Promise<OwnerRevealed>;
  remove(listingId: string, ownerId: string): Promise<OwnerRemoved>;
  /**
   * Row 18b: the contact's full numbers before an edit, through the contact's reveal of row 13a (with its mark). Both
   * edit calls are optional: a door without them (a stand-in of an older screen's test) draws no Edit item.
   */
  contactPhones?(contactId: string): Promise<OwnerRevealed>;
  /** Row 18b: the owner's name and numbers saved on the contact, with the version the person saw. */
  edit?(contactId: string, version: number, input: OwnerEdit): Promise<OwnerEdited>;
}

const contactAt = (contactId: string, rest = "") =>
  `/api/v1/contacts/${encodeURIComponent(contactId)}${rest}`;

const base = (listingId: string) => `/api/v1/listings/${encodeURIComponent(listingId)}/owners`;

function refusalOf(status: number, body: { error?: string }): OwnerRefusal {
  if (status === 400) return "invalid";
  if (status === 401) return "expired";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 409 && body.error === "already-owner") return "already-owner";
  // Row 18b: erased meanwhile. Nothing is left to show or edit, as a contact that is gone.
  if (status === 409 && body.error === "erased") return "not-found";
  return "fault";
}

/** The real door, over /api/v1. Offline, nothing is sent (AGENTS.md: no writes while offline). */
export function httpOwnerDoor(
  deps: { fetch?: typeof fetch; online?: () => boolean } = {},
): Required<Omit<OwnerDoor, "oneSample">> {
  const call = deps.fetch ?? ((input, init) => fetch(input, init));
  const online = deps.online ?? (() => typeof navigator === "undefined" || navigator.onLine);
  const send = async <T,>(
    url: string,
    init: RequestInit,
    ok: (body: Record<string, unknown>) => T,
  ): Promise<T | { kind: "refused"; why: OwnerRefusal }> => {
    if (!online()) return { kind: "refused", why: "offline" };
    try {
      const res = await call(url, { cache: "no-store", ...init });
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return res.ok ? ok(body) : { kind: "refused", why: refusalOf(res.status, body) };
    } catch {
      return { kind: "refused", why: "fault" };
    }
  };
  const json = (method: string, body?: unknown): RequestInit => ({
    method,
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  // The edit form opens on these numbers: an answer without them is a fault, not a person without numbers (S4-r8).
  const numbersOf = (b: Record<string, unknown>): OwnerRevealed =>
    Array.isArray(b.phones)
      ? { kind: "shown", phones: b.phones as string[] }
      : { kind: "refused", why: "fault" };
  return {
    async list(listingId) {
      try {
        const res = await call(base(listingId), { cache: "no-store" });
        if (res.status === 403) return "forbidden";
        return res.ok ? ((await res.json()) as OwnersRead) : null;
      } catch {
        return null;
      }
    },
    add: (listingId, input) =>
      send(base(listingId), json("POST", input), (b) => ({
        kind: "saved" as const,
        owner: b.owner as OwnerRow,
        linkedExisting: b.linkedExisting === true,
      })),
    reveal: (listingId, ownerId) =>
      send(`${base(listingId)}/${encodeURIComponent(ownerId)}/reveal`, json("POST"), numbersOf),
    remove: (listingId, ownerId) =>
      send(`${base(listingId)}/${encodeURIComponent(ownerId)}`, json("DELETE"), () => ({
        kind: "removed" as const,
      })),
    contactPhones: (contactId) => send(contactAt(contactId, "/reveal"), json("POST"), numbersOf),
    async edit(contactId, version, input) {
      if (!online()) return { kind: "refused", why: "offline" };
      try {
        const res = await call(contactAt(contactId), json("PATCH", { ...input, version }));
        const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (res.ok)
          return {
            kind: "saved",
            fullName: String(body.fullName ?? input.fullName),
            version: Number(body.version),
          };
        if (res.status === 409 && body.error === "conflict") {
          // Two saves at the same moment: the database refuses the later one, and its 409 names no one and no version.
          // Sent again, the same save meets the other one written, with both (S4-r9 t1).
          const version = (body.latest as { version?: unknown } | undefined)?.version;
          if (typeof version !== "number") return { kind: "refused", why: "fault" };
          const by = typeof body.by === "string" ? body.by : "";
          return { kind: "refused", why: "conflict", by, version };
        }
        if (res.status === 409 && body.error === "number-taken")
          return { kind: "refused", why: "number-taken" };
        return { kind: "refused", why: refusalOf(res.status, body) };
      } catch {
        return { kind: "refused", why: "fault" };
      }
    },
  };
}

/** What the sample page lends to build the sample door: its listings and the ones the stand-in viewer keeps. */
export interface SampleOwnerSeed {
  companyId: string;
  listingIds: readonly string[];
  mine: readonly string[];
}

/** Row 18b: the sample contact erased at their request; it has no name and no number, so the sample store has none. */
const ERASED_CONTACT = "sample-contact-erased";

/**
 * The sample door (sample page only): the sample contacts of row 1 linked to the sample listings, in memory for the
 * life of the page. It follows the server's rules — one contact per number, one link per contact and listing, removal
 * keeps the contact — so the prototype and the browser tests without a database see the same behaviour.
 */
export function sampleOwnerDoor(seed: SampleOwnerSeed): Required<OwnerDoor> {
  // The browser tests count what the sample door was asked, as the real door's requests would be counted: method and
  // path only, never what was typed (window.__sampleOwnerCalls, sample page only).
  const asked = (method: string, path: string) => {
    if (typeof window === "undefined") return;
    const log = window as unknown as { __sampleOwnerCalls?: string[] };
    (log.__sampleOwnerCalls ??= []).push(`${method} ${path}`);
  };
  const built = buildSampleContacts({ companyId: seed.companyId, listingIds: seed.listingIds });
  const contacts = new Map(built.contacts.map((c) => [c.id, { ...c }]));
  const mine = new Set(seed.mine);
  // Row 18b (E10): one owner erased at their request, so the sample page shows that state too — beside the owners of
  // the last unit the viewer keeps (every kept sample unit has an owner), the line of a person whose name and number
  // are gone.
  const erasedOn = seed.listingIds.findLast((id) => mine.has(id));
  const links = [
    ...built.owners.map((o) => ({ ...o, removed: false })),
    ...(erasedOn
      ? [
          {
            id: "sample-owner-erased",
            companyId: seed.companyId,
            contactId: ERASED_CONTACT,
            listingId: erasedOn,
            contactType: "Seller" as const,
            removed: false,
          },
        ]
      : []),
  ];
  const versions = new Map<string, number>();
  let next = 1;
  const rowOf = (link: (typeof links)[number]): OwnerRow => {
    if (link.contactId === ERASED_CONTACT)
      return {
        id: link.id,
        contactId: link.contactId,
        fullName: "",
        contactType: link.contactType,
        phoneTail: null,
        erased: true,
      };
    const c = contacts.get(link.contactId)!;
    return {
      id: link.id,
      contactId: c.id,
      fullName: c.fullName ?? "",
      contactType: link.contactType,
      phoneTail: phoneTail(phoneList(c)[0]!.replace(/\s/g, "")),
      contactVersion: versions.get(c.id) ?? 1,
      // The stand-in viewer of the sample page is in charge of every sample contact.
      inCharge: true,
    };
  };
  const linkOf = (listingId: string, ownerId: string) =>
    links.find((l) => l.id === ownerId && l.listingId === listingId && !l.removed);
  return {
    oneSample: true,
    async list(listingId) {
      asked("GET", base(listingId));
      return {
        owners: links.filter((l) => l.listingId === listingId && !l.removed).map(rowOf),
        mine: mine.has(listingId),
      };
    },
    async add(listingId, input) {
      asked("POST", base(listingId));
      const problems = ownerInputProblems(input);
      const read = readPhone(input.phone);
      if (problems.length > 0 || !read.ok) return { kind: "refused", why: "invalid", problems };
      const found = [...contacts.values()].find((c) =>
        phoneList(c).some((p) => p.replace(/\s/g, "") === read.digits),
      );
      if (
        found &&
        links.some((l) => l.listingId === listingId && l.contactId === found.id && !l.removed)
      )
        return { kind: "refused", why: "already-owner" };
      const contact = found ?? {
        id: `sample-contact-${next++}`,
        companyId: seed.companyId,
        fullName: input.fullName.trim(),
        contactTypes: input.contactType,
        phones: read.digits,
      };
      contacts.set(contact.id, contact);
      const link = {
        id: `sample-owner-${next++}`,
        companyId: seed.companyId,
        contactId: contact.id,
        listingId,
        contactType: input.contactType,
        removed: false,
      };
      links.push(link);
      return { kind: "saved", owner: rowOf(link), linkedExisting: found !== undefined };
    },
    async reveal(listingId, ownerId) {
      asked("POST", `${base(listingId)}/${ownerId}/reveal`);
      const link = linkOf(listingId, ownerId);
      const c = link ? contacts.get(link.contactId) : undefined;
      // An erased owner has no number left: the same answer as an owner that is gone.
      if (!c) return { kind: "refused", why: "not-found" };
      return { kind: "shown", phones: phoneList(c).map((p) => p.replace(/\s/g, "")) };
    },
    async remove(listingId, ownerId) {
      asked("DELETE", `${base(listingId)}/${ownerId}`);
      const link = linkOf(listingId, ownerId);
      if (!link) return { kind: "refused", why: "not-found" };
      link.removed = true;
      return { kind: "removed" };
    },
    async contactPhones(contactId) {
      asked("POST", contactAt(contactId, "/reveal"));
      const c = contacts.get(contactId);
      if (!c) return { kind: "refused", why: "not-found" };
      return { kind: "shown", phones: phoneList(c).map((p) => p.replace(/\s/g, "")) };
    },
    async edit(contactId, version, input) {
      asked("PATCH", contactAt(contactId));
      const c = contacts.get(contactId);
      if (!c) return { kind: "refused", why: "not-found" };
      const now = versions.get(contactId) ?? 1;
      if (now !== version) return { kind: "refused", why: "conflict", by: "", version: now };
      const digits = input.phones.map(readPhone);
      if (input.fullName.trim() === "" || digits.length === 0 || digits.some((d) => !d.ok))
        return { kind: "refused", why: "invalid" };
      const phones = digits.map((d) => (d.ok ? d.digits : ""));
      const taken = [...contacts.values()].some(
        (o) =>
          o.id !== contactId && phoneList(o).some((p) => phones.includes(p.replace(/\s/g, ""))),
      );
      if (taken) return { kind: "refused", why: "number-taken" };
      contacts.set(contactId, {
        ...c,
        fullName: input.fullName.trim(),
        phones: phones.join(PHONE_SEPARATOR),
      });
      versions.set(contactId, now + 1);
      return { kind: "saved", fullName: input.fullName.trim(), version: now + 1 };
    },
  };
}

interface OwnerContext {
  door: OwnerDoor | null;
  words: OwnerWords | null;
}

const OwnerDoorContext = createContext<OwnerContext>({ door: null, words: null });

/**
 * Lends the owner door and the label words to every record below it: the real door when `live`, the sample door when
 * the sample page passes its `sample` seed, none otherwise (the owner part then draws nothing).
 */
export function OwnerDoorProvider({
  live,
  sample,
  door,
  words,
  children,
}: {
  live: boolean;
  sample?: SampleOwnerSeed | undefined;
  /** A door of the tests; otherwise the real one when `live`. */
  door?: OwnerDoor;
  words: OwnerWords;
  children: ReactNode;
}) {
  // One door for the life of the page, so the sample's changes stay and the part does not rebuild it on every render.
  const [made] = useState<OwnerDoor | null>(() =>
    live ? httpOwnerDoor() : sample ? sampleOwnerDoor(sample) : null,
  );
  const value = useMemo(() => ({ door: door ?? made, words }), [door, made, words]);
  return <OwnerDoorContext.Provider value={value}>{children}</OwnerDoorContext.Provider>;
}

export const useOwnerDoor = (): OwnerDoor | null => useContext(OwnerDoorContext).door;
export const useOwnerWords = (): OwnerWords | null => useContext(OwnerDoorContext).words;
