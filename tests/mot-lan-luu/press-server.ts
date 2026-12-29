// Row mot-lan-luu-mot-dong: a stand-in for PATCH /api/v1/listings/{id} that keeps the listings and the calls, and tells a
// press it kept from a new one. A case says what becomes of each answer. The real rule is held on Postgres by
// tests/db/mot-lan-luu.db.test.ts.
import type { Listing } from "@/generated/ontology";
import {
  ASK_HEADER,
  CALL_RETRY_MINUTES,
  callContent,
  outcomeFits,
  PRESS_HEADER,
  UNHEARD_HEADER,
} from "@/modules/listings/owner-call";
import { applyChange, type CallChange, type ListingChange } from "@/modules/listings/save-door";

/**
 * `lost` and `broken`: kept, and the answer never comes or is the gateway's 502. `never`: it did not arrive. `refused`:
 * 403, nothing kept.
 */
export type Fate = "answered" | "lost" | "broken" | "never" | "refused";
export interface Sent {
  id: string;
  key: string | null;
  ask: string | null;
  unheard: number;
  body: { version: number; change: ListingChange };
}
interface Kept {
  id: string;
  key: string | null;
  at: number;
  change: CallChange;
  /** The version of the listing it left; null when it was only noted. */
  left: number | null;
}

export class PressServer {
  sent: Sent[] = [];
  calls: Kept[] = [];
  /** What becomes of the next ones, in order; after them each is answered. */
  fates: Fate[] = [];
  /** Set: each one waits here until `release` says what becomes of it. */
  holds = false;
  private waiting: ((fate: Fate) => void)[] = [];
  constructor(readonly listings: Map<string, Listing>) {}

  release = (fate: Fate) => this.waiting.shift()!(fate);

  patch = async (url: string, init: RequestInit): Promise<Response> => {
    const head = new Headers(init.headers);
    const one: Sent = {
      id: url.split("/").at(-1)!,
      key: head.get(PRESS_HEADER),
      ask: head.get(ASK_HEADER),
      unheard: Number(head.get(UNHEARD_HEADER) ?? 0),
      body: JSON.parse(String(init.body)) as Sent["body"],
    };
    this.sent.push(one);
    const fate = this.holds
      ? await new Promise<Fate>((told) => this.waiting.push(told))
      : (this.fates.shift() ?? "answered");
    if (fate === "never") throw new TypeError("Failed to fetch");
    if (fate === "refused") return Response.json({ error: "forbidden" }, { status: 403 });
    const answer = this.keep(one);
    if (fate === "lost") throw new TypeError("Failed to fetch");
    return fate === "broken" ? new Response("<html>", { status: 502 }) : answer;
  };

  private keep({ id, key, ask, unheard, body: { version, change } }: Sent): Response {
    const listing = this.listings.get(id)!;
    const recorded = (call: Kept) =>
      Response.json(
        {
          error: "call-recorded",
          calledAt: new Date(call.at).toISOString(),
          ...(outcomeFits(listing.standardStatus!, call.change.outcome) ? {} : { once: true }),
        },
        { status: 409 },
      );
    if (change.field === "call" && key) {
      const same = this.calls.find(
        (c) => c.id === id && c.key === key && callContent(c.change) === callContent(change),
      );
      if (same)
        return ask === "yes" || ask === "own"
          ? recorded(same)
          : Response.json({ listing, repeated: true });
    }
    // Moved by the page's own unheard calls and nothing else: no change of somebody else's.
    const own = this.calls.filter((c) => c.id === id && (c.left ?? 0) > version).length;
    const gap = listing.version - version;
    if (gap !== 0 && (gap < 0 || gap > unheard || own !== gap))
      return Response.json({ error: "conflict", current: listing }, { status: 409 });
    if (change.field === "call" && ask && ask !== "own") {
      const like = this.calls.findLast(
        (c) =>
          c.id === id &&
          c.change.outcome === change.outcome &&
          (c.change.note ?? "") === (change.note ?? "") &&
          Date.now() - c.at <= CALL_RETRY_MINUTES * 60_000,
      );
      if (like) return recorded(like);
    }
    const next = applyChange(listing, change, new Date().toISOString());
    if (!next.ok) return Response.json({ error: "invalid", why: next.why }, { status: 400 });
    this.listings.set(id, next.listing);
    if (change.field === "call")
      this.calls.push({
        id,
        key,
        at: Date.now(),
        change,
        left: next.listing.version > listing.version ? next.listing.version : null,
      });
    return Response.json({ listing: next.listing });
  }

  /** Someone else's change of the unit, which no page has read. */
  elsewhere(id: string, change: Partial<Listing> = {}) {
    const listing = this.listings.get(id)!;
    this.listings.set(id, { ...listing, ...change, version: listing.version + 1 });
  }
}
