// Row mot-lan-luu-mot-dong: what /api/v1 does with the code of a press, for the pages' tests that answer `fetch` themselves.
// The real rule is held on Postgres by tests/db/mot-lan-luu.db.test.ts.
import { ASK_HEADER, PRESS_HEADER } from "@/modules/listings/owner-call";

export const CALLED_AT = "2026-12-25T03:00:00.000Z";

const headers = (init: RequestInit) => new Headers(init.headers);
export const codeOf = (init: RequestInit) => headers(init).get(PRESS_HEADER);
export const askOf = (init: RequestInit) => headers(init).get(ASK_HEADER);

export class PressBook {
  private kept = new Map<string, string>();
  /** The answer to a press kept before, or null for one the server never kept. */
  again(url: string, init: RequestInit, listing: unknown): Response | null {
    const change = JSON.stringify((JSON.parse(String(init.body)) as { change: unknown }).change);
    if (this.kept.get(`${url} ${codeOf(init)}`) !== change) return null;
    return askOf(init) === "yes"
      ? Response.json({ error: "call-recorded", calledAt: CALLED_AT }, { status: 409 })
      : Response.json({ listing, repeated: true });
  }
  keep(url: string, init: RequestInit) {
    const change = JSON.stringify((JSON.parse(String(init.body)) as { change: unknown }).change);
    if (codeOf(init)) this.kept.set(`${url} ${codeOf(init)}`, change);
  }
}
