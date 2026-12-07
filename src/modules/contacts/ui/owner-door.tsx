"use client";
// The browser's door to the owners of a listing (row 13 `so-chu-nha`): the calls of /api/v1/listings/[id]/owners, each
// answered with one outcome the owner part can show. The inventory page lends it through OwnerDoorProvider: the real
// door when the page reads the database, a sample door built from the sample contacts on the sample page (no database,
// outside production). The full number only ever comes back from `reveal`; nothing here keeps it.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  ownerInputProblems,
  type OwnerAdded,
  type OwnerInput,
  type OwnerRefusal,
  type OwnerRemoved,
  type OwnerRevealed,
  type OwnerRow,
  type OwnersRead,
} from "../owners";
import { phoneTail, readPhone } from "../phone";
import { buildSampleContacts, phoneList } from "../sample";

import type { OwnerWords } from "./owner-copy";

export interface OwnerDoor {
  /** The owners of a listing; `forbidden` when the person may not see them, null when the read failed. */
  list(listingId: string): Promise<OwnersRead | "forbidden" | null>;
  add(listingId: string, input: OwnerInput): Promise<OwnerAdded>;
  reveal(listingId: string, ownerId: string): Promise<OwnerRevealed>;
  remove(listingId: string, ownerId: string): Promise<OwnerRemoved>;
}

const base = (listingId: string) => `/api/v1/listings/${encodeURIComponent(listingId)}/owners`;

function refusalOf(status: number, body: { error?: string }): OwnerRefusal {
  if (status === 400) return "invalid";
  if (status === 401) return "expired";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 409 && body.error === "already-owner") return "already-owner";
  return "fault";
}

/** The real door, over /api/v1. Offline, nothing is sent (AGENTS.md: no writes while offline). */
export function httpOwnerDoor(
  deps: { fetch?: typeof fetch; online?: () => boolean } = {},
): OwnerDoor {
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
      send(`${base(listingId)}/${encodeURIComponent(ownerId)}/reveal`, json("POST"), (b) => ({
        kind: "shown" as const,
        phones: (b.phones as string[]) ?? [],
      })),
    remove: (listingId, ownerId) =>
      send(`${base(listingId)}/${encodeURIComponent(ownerId)}`, json("DELETE"), () => ({
        kind: "removed" as const,
      })),
  };
}

/** What the sample page lends to build the sample door: its listings and the ones the stand-in viewer keeps. */
export interface SampleOwnerSeed {
  companyId: string;
  listingIds: readonly string[];
  mine: readonly string[];
}

/**
 * The sample door (sample page only): the sample contacts of row 1 linked to the sample listings, in memory for the
 * life of the page. It follows the server's rules — one contact per number, one link per contact and listing, removal
 * keeps the contact — so the prototype and the browser tests without a database see the same behaviour.
 */
export function sampleOwnerDoor(seed: SampleOwnerSeed): OwnerDoor {
  // The browser tests count what the sample door was asked, as the real door's requests would be counted: method and
  // path only, never what was typed (window.__sampleOwnerCalls, sample page only).
  const asked = (method: string, path: string) => {
    if (typeof window === "undefined") return;
    const log = window as unknown as { __sampleOwnerCalls?: string[] };
    (log.__sampleOwnerCalls ??= []).push(`${method} ${path}`);
  };
  const built = buildSampleContacts({ companyId: seed.companyId, listingIds: seed.listingIds });
  const contacts = new Map(built.contacts.map((c) => [c.id, { ...c }]));
  const links = built.owners.map((o) => ({ ...o, removed: false }));
  const mine = new Set(seed.mine);
  let next = 1;
  const rowOf = (link: (typeof links)[number]): OwnerRow => {
    const c = contacts.get(link.contactId)!;
    return {
      id: link.id,
      contactId: c.id,
      fullName: c.fullName ?? "",
      contactType: link.contactType,
      phoneTail: phoneTail(phoneList(c)[0]!.replace(/\s/g, "")),
    };
  };
  const linkOf = (listingId: string, ownerId: string) =>
    links.find((l) => l.id === ownerId && l.listingId === listingId && !l.removed);
  return {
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
      if (!link) return { kind: "refused", why: "not-found" };
      return {
        kind: "shown",
        phones: phoneList(contacts.get(link.contactId)!).map((p) => p.replace(/\s/g, "")),
      };
    },
    async remove(listingId, ownerId) {
      asked("DELETE", `${base(listingId)}/${ownerId}`);
      const link = linkOf(listingId, ownerId);
      if (!link) return { kind: "refused", why: "not-found" };
      link.removed = true;
      return { kind: "removed" };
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
