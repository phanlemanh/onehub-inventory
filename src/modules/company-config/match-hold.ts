// When a waiting unit does not take the catalog unit its code finds (row NT-D): two open listings of one company on one
// unit would read as two offers of it. The listings answer through functions of the database, since this module owns none.
import type { DbClient } from "@/modules/identity/server";

/**
 * How careful one pass is. `second-offer`: a pass over many units (an import, a lookup, the button) matches what it
 * always did, but never makes a second open listing. `taken`: a link (row DT-11), an assignment or the place an undo
 * gives back (row can-moi-nap-tu-khop) leaves a unit waiting whenever its catalog unit is on offer, also a unit without
 * a listing. `none`: one unit saved by hand, where the save itself refuses and says why. `peek`: a preview while
 * another pass runs reads what would match and writes none of it.
 */
export type Hold = "taken" | "second-offer" | "none" | "peek";

/** A waiting unit and the one catalog unit its code finds. */
export interface FoundUnit {
  id: string;
  unitKey: string;
}

/**
 * What a pass does while another one of the company runs. `press`: a door a person presses lets its connection go and is
 * tried again (`pressAgain`), but for two presses a company, which wait their turn. `import`: an import's step or its undo
 * waits, with a limit. `command`: a command on connections of its own waits to the end, since a company it gave up on
 * would keep its units unmatched.
 */
export type Waits = "press" | "import" | "command";

/**
 * Milliseconds. Every company of a server shares ten connections (with-company.ts) and whoever waits inside the database
 * keeps one, so ten presses waiting in one company would stop all the others.
 */
/** Longer than opening a file of 5,000 rows takes: two or three statements a unit code, each a trip to the database. */
const IMPORT_WAIT_MS = 60_000;
/** Longer than two steps of 200 rows, which a press waits for when two imports take turns. */
const PRESS_WAIT_MS = 20_000;
/** Longer than such a wait of the presses before it: a press outside comes to its turn while people press together. */
const PRESS_FOR_MS = 20_000;
/** A press in the line is woken when a place is given back; it looks for itself this often all the same. */
const PRESS_EVERY_MS = 1_000;
/** Presses waiting inside the database on one server, all companies together: with the passes they wait for, still under ten. */
const QUEUE_LIMIT = 3;
/** Of them, those of one company: with one, five people pressing during two imports waited longer than they may. */
const COMPANY_LIMIT = 2;

/**
 * The companies of the presses waiting inside the database, on this server, one entry a press. The database serves who
 * waits there in order; a press that only looked in from time to time would never find the units free between two imports
 * taking turns.
 */
const queued: string[] = [];
const placesOf = (company: string) => queued.filter((q) => q === company).length;

/** A press that found no place, and since when it has been pressing. */
interface Pressing {
  since: number;
  company: string | undefined;
  wake: () => void;
}

/** The presses of this server waiting outside the database, without a connection. */
const line = new Set<Pressing>();

/** Whether a press of the company may wait inside: a second one only while no company without a place wants one. */
function hasPlace(company: string): boolean {
  const mine = placesOf(company);
  if (queued.length >= QUEUE_LIMIT || mine >= COMPANY_LIMIT) return false;
  return mine === 0 || ![...line].some((p) => p.company && placesOf(p.company) === 0);
}

/** Wakes the press that has waited longest among those a place is free for. */
function wakeNext(): void {
  const next = [...line]
    .filter((p) => !p.company || hasPlace(p.company))
    .sort((a, b) => a.since - b.since)[0];
  next?.wake();
}

/** Another pass is still running. The transaction is over: nothing it had written stays. */
export class MatchesBusyError extends Error {
  constructor(readonly company?: string) {
    super("another pass over the units of this company is still running");
    this.name = "MatchesBusyError";
  }
}

const LOCK_NOT_AVAILABLE = "55P03";
const LOCK =
  "hashtextextended('company_unit_matches:' || current_setting('app.company_id', true), 0)";

const TRY = `select pg_try_advisory_xact_lock(${LOCK}) as held, current_setting('app.company_id', true) as company`;

/** Takes the company's units if no other pass has them, and says whether it did; it never waits. */
export async function tryHoldMatches(c: DbClient): Promise<boolean> {
  const { rows } = await c.query(TRY);
  return (rows[0] as { held?: boolean } | undefined)?.held === true;
}

/** Waits for the company's units, at most `limit` milliseconds when there is one, then throws MatchesBusyError. */
async function waitForMatches(c: DbClient, limit?: number): Promise<void> {
  const take = `select pg_advisory_xact_lock(${LOCK})`;
  try {
    await c.query(
      limit === undefined
        ? take
        : `set local lock_timeout = ${limit}; ${take}; set local lock_timeout to default`,
    );
  } catch (err) {
    if ((err as { code?: string }).code === LOCK_NOT_AVAILABLE) throw new MatchesBusyError();
    throw err;
  }
}

/** Two presses of a company wait their turn, three on the server at most; the ones that come meanwhile let go. */
async function pressForMatches(c: DbClient): Promise<void> {
  const { rows } = await c.query(TRY);
  const { held, company } = (rows[0] ?? {}) as { held?: boolean; company?: string };
  if (held === true) return wakeNext();
  if (!company || !hasPlace(company)) throw new MatchesBusyError(company);
  queued.push(company);
  try {
    await waitForMatches(c, PRESS_WAIT_MS);
  } finally {
    queued.splice(queued.indexOf(company), 1);
    wakeNext();
  }
}

/**
 * One pass over many units at a time in a company, until the caller's transaction ends: what is on offer is read and the
 * units are written after it, so two passes at once would both see none. Whoever writes projects or waiting units as well
 * takes it before them, first of all, so nobody waits in a ring; asking again in one transaction costs nothing. One lock
 * for the company, not one a unit: a pass over thousands of units would fill the lock table. A limit is
 * this lock's alone, set and put back in the one call: the rows written after it wait as they always did (back to the
 * session's own value, since no other code of the app sets one).
 */
export async function holdMatches(c: DbClient, waits: Waits): Promise<void> {
  if (waits === "press") return pressForMatches(c);
  return waitForMatches(c, waits === "import" ? IMPORT_WAIT_MS : undefined);
}

/**
 * Runs a person's press again while another pass has the units, for twenty seconds, then lets MatchesBusyError out. `press`
 * is one whole transaction that takes the units first, so a try that failed wrote nothing, and between two tries no
 * connection is kept. Who pressed first goes first. A press that gets its place late in those twenty seconds still waits its
 * whole turn.
 */
export async function pressAgain<T>(press: () => Promise<T>): Promise<T> {
  const since = Date.now();
  for (;;) {
    try {
      return await press();
    } catch (err) {
      const left = since + PRESS_FOR_MS - Date.now();
      if (!(err instanceof MatchesBusyError) || left <= 0) throw err;
      await placeFree({ since, company: err.company }, Math.min(left, PRESS_EVERY_MS));
    }
  }
}

/** Stands in the line until woken, or for `most` milliseconds. */
async function placeFree(who: Omit<Pressing, "wake">, most: number): Promise<void> {
  await new Promise<void>((go) => {
    const timer = setTimeout(leave, most);
    const me: Pressing = { ...who, wake: leave };
    line.add(me);
    function leave() {
      clearTimeout(timer);
      line.delete(me);
      go();
    }
  });
}

/** Of these, the waiting units that must keep waiting; the first of several that find one catalog unit gets it. */
export async function heldBack(
  c: DbClient,
  found: readonly FoundUnit[],
  hold: Hold,
): Promise<Set<string>> {
  if (hold === "none" || !found.length) return new Set();
  // Every caller has the units by now; asked again so that one that forgot waits rather than writes beside another pass.
  if (hold !== "peek") await holdMatches(c, "import");
  const { rows } = await c.query(
    `select (select coalesce(array_agg(k), '{}') from app.catalog_units_on_offer($1::text[]) k) as taken,
            (select coalesce(array_agg(p::text), '{}') from app.pending_units_on_offer($2::uuid[]) p) as offered`,
    [found.map((f) => f.unitKey), found.map((f) => f.id)],
  );
  const { taken, offered } = rows[0] as { taken: string[]; offered: string[] };
  const own = new Set(offered);
  // Without a listing of its own a unit makes no second offer: only the careful pass counts it.
  const counts = hold === "taken" ? found : found.filter((f) => own.has(f.id));
  const gone = new Set(taken);
  const held = new Set<string>();
  for (const f of counts) {
    if (gone.has(f.unitKey)) held.add(f.id);
    else gone.add(f.unitKey);
  }
  return held;
}
