// The door the Contacts screen writes through (row 13a, design.md §3): the same answers whether it goes over /api/v1
// (S3) or, on the sample company, over the sample contacts kept in memory. The sample door keeps the rules the server
// keeps — one number one contact, the version check, no removing an owner — so the screen meets every answer here.
import {
  contactInputProblems,
  phoneDigits,
  type ContactInput,
  type ContactInputProblem,
  type ContactListItem,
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
/**
 * The answer to erasing a contact's name and numbers at that person's request (row 18b, AC-1): erased, the contact left
 * the grid; a save meanwhile names who saved; `erased` when it was erased already.
 */
export type ContactErased =
  | {
      kind: "erased";
      /**
       * The removed contacts the server says are due to be erased after this one (row 18e: every one marked, of this
       * request or an earlier one): not done while there is one (S4-r7 t7).
       */
      left?: ContactRow[];
      /** Row ZL-4: those of `left` this erase did not mark: they wait from another request, for somebody else. */
      others?: string[];
      /** The server named as many as one answer holds; others with the number stay. */
      more?: boolean;
      /** The answer could not be read: whatever it left is read again from the server (row 18e). */
      unread?: true;
    }
  | {
      kind: "refused";
      why: "conflict";
      by: string;
      latest?: number | null;
      /** The record as saved meanwhile, when it could be read: what the next press would erase (S4-r8). */
      row?: ContactRow;
      /** The contact left the list meanwhile: removed, or merged into another (S4-r7 t6). */
      gone?: "removed" | "merged";
    }
  | { kind: "refused"; why: ContactRefusal };

/**
 * What a whole number names: an active contact of the grid, or — row 18b, Hỏi-10, for a team lead only — the removed
 * contacts that keep it (row 18e: every one, newest removed first, at most 50 and `more`), given whole because the grid
 * does not hold them, so their erase can be reached; or nothing. A lookup that failed
 * is none of these: whoever checks that nobody keeps a number must not read a failure as «nobody» (S4-r8 t6).
 */
export type ContactLookup =
  | { kind: "found"; id: string }
  | { kind: "removed"; rows: ContactRow[]; more: boolean }
  | { kind: "none" }
  | { kind: "refused"; why: ContactRefusal };

/** Row 18f: what the server said when asked whether a contact was erased. */
export type ErasedCheck = "erased" | "not-erased" | "unknown";

/** Row 18e: the removed contacts due to be erased, as the server read them for the grid (earliest day first). */
export interface ContactDueRows {
  rows: ContactRow[];
  more: boolean;
  since: string;
}

/** The list read again from the server: the rows the door now holds, and who is due; or a read that failed. */
export type ContactRefreshed =
  | {
      ok: true;
      due: ContactDueRows | null;
      /** What the page reads beside its list (row ZL-4); absent when the answer carries none. */
      beside?: unknown;
    }
  | { ok: false };

export type ContactRemoved =
  { kind: "removed" } | { kind: "refused"; why: ContactRefusal; units?: number };

export interface ContactsDoor {
  rows(): ContactRow[];
  add(input: ContactInput): Promise<ContactWrite>;
  update(id: string, version: number, input: ContactInput): Promise<ContactWrite>;
  /** The name alone, from the grid's cell (AC-4): the numbers and the rest stay as they are, and are not sent. */
  rename(id: string, version: number, fullName: string): Promise<ContactWrite>;
  remove(id: string): Promise<ContactRemoved>;
  reveal(id: string): Promise<ContactRevealed>;
  /** `goneId` folds into `keepId`: its numbers, types and units move over, it leaves the list. Not undone. */
  merge(keepId: string, goneId: string): Promise<ContactWrite>;
  /**
   * Whether the company still has every one of these contacts; null when the server does not say. It changes no row the
   * door holds: a version read here would let the next write go over what someone else saved. Optional, like `erase`.
   */
  has?(ids: readonly string[]): Promise<boolean | null>;
  /**
   * The contact that keeps a full number the viewer typed, or none (the filter of the number column). It answers
   * with an id only, never a number: the viewer already holds the number they typed. Over /api/v1 it is a POST, so the
   * number never reaches an address or a log.
   */
  lookup(digits: string): Promise<ContactLookup>;
  /**
   * Row 18b: erases the name and numbers at the person's request, with the version the grid holds and the day the
   * request came (YYYY-MM-DD). `phone` is the number the team lead typed to reach a removed contact, sent so the server
   * can look for others with it. Optional: a door without it (a stand-in of an older test) draws no erase item.
   */
  erase?(id: string, version: number, requestedOn: string, phone?: string): Promise<ContactErased>;
  /**
   * Row 18f: asks the server, read-only, whether the contact was erased (GET …/erase), after an erase whose answer was
   * lost. Anything but a readable answer — no connection, a server error, an expired session, a refusal — is `unknown`,
   * never «not erased». Optional, like `erase`: a door without it cannot tell, so a lost answer stays unknown.
   */
  checkErased?(id: string): Promise<ErasedCheck>;
  /**
   * Row 18e: reads the list again (GET /api/v1/contacts) and holds its rows; answers who is due to be erased, which the
   * server tells a team lead only. Optional, like `erase`: a door without it never rereads.
   */
  refresh?(): Promise<ContactRefreshed>;
}

/** What is wrong with a typed name alone: the check of the whole contact, its name part. */
export function nameProblems(fullName: string): ContactInputProblem[] {
  return contactInputProblems({
    fullName,
    contactTypes: ["Seller"],
    phones: ["0900000000"],
  }).filter((p) => p.field === "fullName");
}

const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** The sample company's door, in memory; `newId` makes the id of an added contact. */
export function sampleContactsDoor(
  seed: SampleContactRows,
  newId: () => string,
): Required<ContactsDoor> {
  // The browser tests count what the sample door was asked, as the real door's requests would be counted: method and
  // path only, never what was typed (window.__sampleContactCalls, sample page only).
  const asked = (method: string, path: string) => {
    if (typeof window === "undefined") return;
    const log = window as unknown as { __sampleContactCalls?: string[] };
    (log.__sampleContactCalls ??= []).push(`${method} /api/v1/contacts${path}`);
  };
  const rows = new Map(seed.rows.map((r) => [r.id, { ...r }]));
  const phones = new Map(Object.entries(seed.phones).map(([id, p]) => [id, [...p]]));
  // Row 18f: whom this sample erased, so asking after an erase says so.
  const erasedHere = new Set<string>();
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
      // On the sample company a member's id is their name.
      ownerMember: input.ownerMember ?? row.ownerMember,
      ownerMemberId: input.ownerMember ?? row.ownerMemberId,
    };
  };
  return {
    rows: () => [...rows.values()],
    async add(input) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("POST", "");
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
          ownerMemberId: SAMPLE_VIEWER,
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
      asked("PATCH", `/${id}`);
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.version !== version)
        return { kind: "refused", why: "conflict", latest: current, by: "[Tên] Đồng nghiệp 02" };
      const refused = write(id, input);
      if (refused) return refused;
      const shaped = shape(current, input);
      const row = {
        ...shaped,
        mine: shaped.ownerMemberId === SAMPLE_VIEWER,
        version: current.version + 1,
      };
      rows.set(id, row);
      return { kind: "saved", row };
    },
    async rename(id, version, fullName) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("PATCH", `/${id}`);
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.version !== version)
        return { kind: "refused", why: "conflict", latest: current, by: "[Tên] Đồng nghiệp 02" };
      const problems = nameProblems(fullName);
      if (problems.length > 0) return { kind: "refused", why: "invalid", problems };
      const row = { ...current, fullName: fullName.trim(), version: current.version + 1 };
      rows.set(id, row);
      return { kind: "saved", row };
    },
    async remove(id) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("DELETE", `/${id}`);
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.ownerOf.length > 0)
        return { kind: "refused", why: "still-owner", units: current.ownerOf.length };
      rows.delete(id);
      return { kind: "removed" };
    },
    async erase(id, version) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("POST", `/${id}/erase`);
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (current.version !== version)
        return { kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp 02", row: current };
      // The sample keeps no history of its own: the erased contact leaves the list with its numbers.
      rows.delete(id);
      phones.delete(id);
      erasedHere.add(id);
      return { kind: "erased" };
    },
    async checkErased(id) {
      if (offline()) return "unknown";
      asked("GET", `/${id}/erase`);
      return erasedHere.has(id) ? "erased" : rows.has(id) ? "not-erased" : "unknown";
    },
    async reveal(id) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("POST", `/${id}/reveal`);
      const current = rows.get(id);
      if (!current) return { kind: "refused", why: "not-found" };
      if (!current.canReveal) return { kind: "refused", why: "forbidden" };
      return { kind: "shown", phones: [...(phones.get(id) ?? [])] };
    },
    has: async (ids) => (offline() ? null : ids.every((id) => rows.has(id))),
    async merge(keepId, goneId) {
      if (offline()) return { kind: "refused", why: "offline" };
      asked("POST", `/${keepId}/merge`);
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
      asked("POST", "/lookup");
      const id = owner(digits);
      return id ? { kind: "found", id } : { kind: "none" };
    },
    // The sample keeps no removed contact, so nobody is ever due.
    async refresh() {
      asked("GET", "");
      return { ok: true, due: null };
    },
  };
}

/**
 * `door`, telling `onErased` whenever a command hears that the person was erased by someone else (row 18b, S4-r6 t3):
 * one place for every command, so no dialog, cell or record has to take that person off the screen by itself. `ids` are the
 * contacts the command named.
 */
export function hearingErased(
  door: ContactsDoor,
  onErased: (ids: readonly string[]) => void,
): ContactsDoor {
  const heard = async <T extends ContactWrite | ContactRevealed | ContactErased | ContactRemoved>(
    answer: Promise<T>,
    ids: readonly string[],
  ): Promise<T> => {
    const got = await answer;
    if (got.kind === "refused" && got.why === "erased") onErased(ids);
    return got;
  };
  const { erase, checkErased } = door;
  return {
    ...door,
    update: (...a) => heard(door.update(...a), [a[0]]),
    rename: (...a) => heard(door.rename(...a), [a[0]]),
    remove: (...a) => heard(door.remove(...a), a),
    reveal: (...a) => heard(door.reveal(...a), a),
    merge: (...a) => heard(door.merge(...a), a),
    ...(erase ? { erase: (id, ...rest) => heard(erase(id, ...rest), [id]) } : {}),
    ...(checkErased ? { checkErased } : {}),
  };
}

/** An answer of /api/v1/contacts that refused: the screen's refusal, from the status and the error code. */
function refusalOf(status: number, body: { error?: string }): ContactRefusal {
  if (status === 400) return "invalid";
  if (status === 401) return "expired";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 409 && body.error === "number-taken") return "number-taken";
  if (status === 409 && body.error === "conflict") return "conflict";
  if (status === 409 && body.error === "still-owner") return "still-owner";
  if (status === 409 && body.error === "erased") return "erased";
  if (status === 409 && body.error === "not-erased") return "not-erased";
  return "fault";
}

/**
 * The real door, over /api/v1/contacts. It starts from the list the page read on the server and keeps it as each write
 * answers, so `rows()` stays synchronous; the listings a contact owns come by id and `unitOf` names their units. Offline,
 * nothing is sent (AGENTS.md: no writes while offline). A typed number goes in a POST body only, never in an address.
 */
export function httpContactsDoor(
  initial: readonly ContactListItem[],
  unitOf: (listingId: string) => string,
  deps: { fetch?: typeof fetch; online?: () => boolean } = {},
): Required<ContactsDoor> {
  const call = deps.fetch ?? ((input, init) => fetch(input, init));
  const online =
    deps.online ?? (() => typeof navigator === "undefined" || navigator.onLine !== false);
  const rowOf = ({ ownerListings, canEdit: _canEdit, ...item }: ContactListItem): ContactRow => ({
    ...item,
    ownerOf: ownerListings.map(unitOf),
  });
  const rows = new Map(initial.map((c) => [c.id, rowOf(c)]));
  const BASE = "/api/v1/contacts";
  const json = (method: string, body?: unknown): RequestInit => ({
    method,
    headers: { "content-type": "application/json" },
    cache: "no-store",
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const send = async (
    url: string,
    init: RequestInit,
  ): Promise<
    | { ok: true; status: number; body: Record<string, unknown> }
    | { ok: false; why: ContactRefusal; body: Record<string, unknown> }
  > => {
    if (!online()) return { ok: false, why: "offline", body: {} };
    try {
      const res = await call(url, init);
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return res.ok
        ? { ok: true, status: res.status, body }
        : { ok: false, why: refusalOf(res.status, body), body };
    } catch {
      return { ok: false, why: "fault", body: {} };
    }
  };
  /**
   * A command on contacts this door holds. Answered 409 erased, someone else erased one of them meanwhile: that person's
   * name and number tail leave the rows here, whichever command heard it, so no screen draws them again (row 18b, S4-r6
   * t3). A merge names two and the answer does not say which, so the list is read: the one no longer on it leaves. If
   * it cannot be read both do, and a reload brings back the one still there.
   */
  const command = async (ids: readonly string[], url: string, init: RequestInit) => {
    const r = await send(url, init);
    if (r.ok || r.why !== "erased") return r;
    const list = ids.length > 1 ? await send(BASE, { method: "GET", cache: "no-store" }) : null;
    const left =
      list?.ok && Array.isArray(list.body.contacts)
        ? new Set((list.body.contacts as ContactListItem[]).map((c) => c.id))
        : new Set<string>();
    for (const id of ids) if (!left.has(id)) rows.delete(id);
    return r;
  };
  const refusedWrite = (why: ContactRefusal, body: Record<string, unknown>): ContactWrite => ({
    kind: "refused",
    why,
    ...(Array.isArray(body.problems) ? { problems: body.problems as ContactInputProblem[] } : {}),
    ...(body.taken ? { taken: body.taken as { id: string; fullName: string; index: number } } : {}),
    ...(body.latest ? { latest: rowOf(body.latest as ContactListItem) } : {}),
    ...(typeof body.by === "string" ? { by: body.by } : {}),
  });
  const saved = (item: ContactListItem, first = false): ContactWrite => {
    const row = rowOf(item);
    if (first) {
      // Newest first: the added contact heads the list.
      const rest = [...rows];
      rows.clear();
      rows.set(row.id, row);
      for (const [k, v] of rest) rows.set(k, v);
    } else rows.set(row.id, row);
    return { kind: "saved", row };
  };
  const at = (id: string, tail = "") => `${BASE}/${encodeURIComponent(id)}${tail}`;
  return {
    rows: () => [...rows.values()],
    async add(input) {
      const r = await send(BASE, json("POST", input));
      return r.ok ? saved(r.body as unknown as ContactListItem, true) : refusedWrite(r.why, r.body);
    },
    async update(id, version, input) {
      const r = await command([id], at(id), json("PATCH", { ...input, version }));
      return r.ok ? saved(r.body as unknown as ContactListItem) : refusedWrite(r.why, r.body);
    },
    async rename(id, version, fullName) {
      const r = await command([id], at(id), json("PATCH", { fullName, version }));
      return r.ok ? saved(r.body as unknown as ContactListItem) : refusedWrite(r.why, r.body);
    },
    async remove(id) {
      const r = await command([id], at(id), json("DELETE"));
      if (!r.ok)
        return {
          kind: "refused",
          why: r.why,
          ...(typeof r.body.units === "number" ? { units: r.body.units } : {}),
        };
      rows.delete(id);
      return { kind: "removed" };
    },
    async erase(id, version, requestedOn, phone) {
      const r = await command(
        [id],
        at(id, "/erase"),
        json("POST", { version, requestedOn, ...(phone === undefined ? {} : { phone }) }),
      );
      if (r.ok) {
        rows.delete(id);
        // The erase went through, and what it leaves is in an answer nobody could read: not «nobody is left» (S4-r8).
        if (typeof r.body.version !== "number") return { kind: "erased", unread: true };
        return {
          kind: "erased",
          ...(Array.isArray(r.body.left)
            ? { left: (r.body.left as ContactListItem[]).map(rowOf) }
            : {}),
          ...(Array.isArray(r.body.others) ? { others: r.body.others as string[] } : {}),
          ...(r.body.more === true ? { more: true } : {}),
        };
      }
      if (r.why === "conflict") {
        // A save meanwhile. The erase answer names only the version (it carries no name or number, AC-5), so the
        // whole record is read again through the list the screen reads, and the cached row is replaced by it — fields
        // and version together. Stamping the newer version on the old fields would let the next edit overwrite the
        // colleague's save (S4-r1 t4, S4-r2 t1). A failed read leaves the row as it was read: an edit from it still
        // meets the conflict; a contact gone from the list leaves the grid.
        const held = (r.body.latest as { version?: unknown } | undefined)?.version;
        let latest = typeof held === "number" ? held : null;
        let row: ContactRow | undefined;
        const list = await send(BASE, { method: "GET", cache: "no-store" });
        if (list.ok && Array.isArray(list.body.contacts)) {
          const fresh = (list.body.contacts as ContactListItem[]).find((c) => c.id === id);
          if (fresh) {
            row = rowOf(fresh);
            rows.set(id, row);
            latest = fresh.version;
          } else rows.delete(id);
        }
        return {
          kind: "refused",
          why: "conflict",
          by: typeof r.body.by === "string" ? r.body.by : "",
          latest,
          ...(row ? { row } : {}),
          ...(r.body.gone === "removed" || r.body.gone === "merged" ? { gone: r.body.gone } : {}),
        };
      }
      return { kind: "refused", why: r.why };
    },
    async checkErased(id) {
      const r = await send(at(id, "/erase"), { method: "GET", cache: "no-store" });
      if (!r.ok || typeof r.body.erased !== "boolean") return "unknown";
      if (!r.body.erased) return "not-erased";
      rows.delete(id);
      return "erased";
    },
    async refresh() {
      const r = await send(BASE, { method: "GET", cache: "no-store" });
      if (!r.ok || !Array.isArray(r.body.contacts)) return { ok: false };
      rows.clear();
      for (const c of r.body.contacts as ContactListItem[]) rows.set(c.id, rowOf(c));
      const due = r.body.due as { rows?: unknown; more?: unknown; since?: unknown } | undefined;
      const beside = "beside" in r.body ? { beside: r.body.beside } : {};
      if (!due || !Array.isArray(due.rows) || due.rows.length === 0)
        return { ok: true, due: null, ...beside };
      return {
        ok: true,
        due: {
          rows: (due.rows as ContactListItem[]).map(rowOf),
          more: due.more === true,
          since: typeof due.since === "string" ? due.since : "",
        },
        ...beside,
      };
    },
    async reveal(id) {
      const r = await command([id], at(id, "/reveal"), json("POST"));
      if (!r.ok) return { kind: "refused", why: r.why };
      // The edit form opens on these numbers: an answer without them is a fault, not a person without numbers (S4-r8).
      return Array.isArray(r.body.phones)
        ? { kind: "shown", phones: r.body.phones as string[] }
        : { kind: "refused", why: "fault" };
    },
    async merge(keepId, goneId) {
      const version = rows.get(keepId)?.version ?? 1;
      const r = await command(
        [keepId, goneId],
        at(keepId, "/merge"),
        json("POST", { from: goneId, version }),
      );
      if (!r.ok) return refusedWrite(r.why, r.body);
      rows.delete(goneId);
      return saved(r.body as unknown as ContactListItem);
    },
    async has(ids) {
      const r = await send(BASE, { method: "GET", cache: "no-store" });
      if (!r.ok || !Array.isArray(r.body.contacts)) return null;
      const now = new Set((r.body.contacts as ContactListItem[]).map((c) => c.id));
      return ids.every((id) => now.has(id));
    },
    async lookup(digits) {
      const r = await send(`${BASE}/lookup`, json("POST", { phone: digits }));
      if (!r.ok) return { kind: "refused", why: r.why };
      const { id, removed } = r.body;
      if (typeof id === "string") return { kind: "found", id };
      if (Array.isArray(removed) && removed.length > 0)
        return {
          kind: "removed",
          rows: (removed as ContactListItem[]).map(rowOf),
          more: r.body.more === true,
        };
      // «Nobody» is said by the server, with a null id; an answer that could not be read says nothing.
      return id === null ? { kind: "none" } : { kind: "refused", why: "fault" };
    },
  };
}
