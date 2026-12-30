// The browser's side of the tab's owner (record trang-cu-khong-ghi-nham). The frame says for whom it was drawn, every write to
// our own /api/v1 carries that mark, and a write the server refuses for it ends the tab: the screen that sent it never hears
// back, because every sentence it has («added», «your session has expired») would be wrong, and the frame's box says what
// happened instead. One tab holds one frame, so this is kept here and not in a component.
import { AUTH_BASE_PATH } from "./constants";
import { NOBODYS, TAB_OWNER } from "./tab-owner";

const API = "/api/v1/";
/** The session's own doors compare nothing, and speed samples answer to nobody. */
const UNMARKED = [`${AUTH_BASE_PATH}/`, `${API}web-vitals`];
/** How long the question «is somebody signed in» may take before the refusal is read as it came. */
const ASK_MS = 5_000;

/** Null until a frame is drawn: the sign-in pages and the customer page have none, and their calls carry no mark. */
let drawnFor: string | null = null;
let over = false;
const listeners = new Set<() => void>();

/**
 * The frame now on the page was drawn for `owner`; "" when it knew of nobody, and then a write is marked as nobody's and refused.
 * Unmarked it would pass, into whichever company the browser works in by the time of the press.
 */
export function drawTabFor(owner: string): void {
  drawnFor = owner || NOBODYS;
}

/** Whether a write of this tab was refused because the session is somebody else's. Nothing but a reload ends that. */
export const isTabOver = (): boolean => over;
export function onTabOver(hear: () => void): () => void {
  listeners.add(hear);
  return () => listeners.delete(hear);
}

/** The mark a call to `address` carries, or null: a read, another site, or a door that compares nothing. */
export function markFor(address: string, method: string): string | null {
  if (drawnFor === null || /^(GET|HEAD)$/i.test(method)) return null;
  const url = new URL(address, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(API)) return null;
  return UNMARKED.some((door) => url.pathname.startsWith(door)) ? null : drawnFor;
}

/** Whether somebody is signed in and works in a company; false too when that cannot be asked. */
async function isSomebodyIn(): Promise<boolean> {
  try {
    const answer = await fetch(`${AUTH_BASE_PATH}/session`, {
      cache: "no-store",
      signal: AbortSignal.timeout(ASK_MS),
    });
    return answer.ok && Boolean(((await answer.json()) as { company?: unknown }).company);
  } catch {
    // Offline, too slow, or no answer of ours: the refusal then reads as it came.
    return false;
  }
}

/**
 * What to make of the answer to a write that went with `mark`. The server says 401 both when nobody works here now and when the tab is
 * somebody else's, and has written nothing either way; asking who is in tells the two apart, for the words alone. Never
 * settles once the tab is over. Otherwise, and when the question itself fails, the answer stands as it came; so it does
 * for a frame that knew of nobody, where the browser need not have changed hands at all.
 */
export async function hearRefusal(status: number, mark: string): Promise<void> {
  if (status !== 401 || mark === NOBODYS || !(await isSomebodyIn())) return;
  over = true;
  for (const hear of [...listeners]) hear();
  await neverSettles();
}

/** For a write of a tab that is over: it is not sent, and its screen waits for the reload. */
export const neverSettles = (): Promise<never> => new Promise(() => {});

type Fetch = typeof fetch;

/** `send` with the mark on every write of ours. A call that says for whom it is, as the inbox's do, is left as it is. */
export function markedFetch(send: Fetch): Fetch {
  return async (input, init) => {
    const request = input instanceof Request ? input : null;
    const mark = markFor(request?.url ?? String(input), init?.method ?? request?.method ?? "GET");
    if (mark === null) return send(input, init);
    if (over) return neverSettles();
    const headers = new Headers(init?.headers ?? request?.headers);
    if (!headers.has(TAB_OWNER)) headers.set(TAB_OWNER, mark);
    const answer = await send(input, { ...init, headers });
    await hearRefusal(answer.status, mark);
    return answer;
  };
}

let marking = false;
/** Puts the mark on every write this page makes from now on, once. */
export function markWrites(): void {
  if (marking) return;
  marking = true;
  window.fetch = markedFetch(window.fetch.bind(window));
}
