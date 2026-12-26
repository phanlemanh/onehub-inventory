// One press, and the one way the product calls for it (rows ZL-2 and ZL-4): as the person the page was drawn for, the same id
// again when the answer is lost, and no word of what became of it while nobody knows.
import { ANOTHER_OWNER } from "../../tab-owner";
import type { Drafts } from "./drafts";
import { ask, readPicture, sendForm, type Answer, type PictureAnswer } from "./inbox-api";
import type { ChosenCard } from "./unit-card";

const TASK_MS = 1_000;
/** A little longer than a task can last. */
const TASK_TRIES = 90;
const REPEATS = 2;

export type Ask = <T>(
  path: string,
  method?: string,
  body?: object,
  /** The page may go before the answer comes. */
  keepalive?: true,
) => Promise<Answer<T>>;
/**
 * Asks as the person and the company of `drafts`. Once the session is somebody else's, `leave` takes off the page what was
 * read, what was written goes, the page is loaded anew, and nothing more is asked.
 */
export const askFor = (drafts: Drafts, leave: () => void): Ask => doorsFor(drafts, leave).ask;

/** The same for every way to ask: a picture and a form of the inbox too (row ZL-7). */
export function doorsFor(drafts: Drafts, leave: () => void) {
  let left = false;
  const asOwner = async <A extends { ok: boolean; rule?: string | undefined }>(
    call: (owner: string) => Promise<A>,
  ): Promise<A | { ok: false; why: "conflict"; rule: string }> => {
    if (left) return { ok: false, why: "conflict", rule: ANOTHER_OWNER };
    const answer = await call(drafts.owner);
    if (!answer.ok && answer.rule === ANOTHER_OWNER && !left) {
      left = true;
      leave();
      drafts.clear();
      // Everything on this page was drawn for the person before.
      location.reload();
    }
    return answer;
  };
  return {
    ask: (<T>(path: string, method?: string, body?: object, keepalive?: true) =>
      asOwner<Answer<T>>((owner) => ask<T>(owner, path, method, body, keepalive))) satisfies Ask,
    picture: (path: string): Promise<PictureAnswer> =>
      asOwner<PictureAnswer>((owner) => readPicture(owner, path)),
    form: <T>(path: string, form: FormData): Promise<Answer<T>> =>
      asOwner<Answer<T>>((owner) => sendForm<T>(owner, path, form)),
  };
}

export const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The words may be stored though the press did not end well. The id outlives the page (`kept-press.ts`). */
const UNSURE = new Set<string | undefined>(["offline", "error", "signed-out-unsure"]);
export const nobodyKnows = (end: { ok: boolean; why?: string }) => !end.ok && UNSURE.has(end.why);

export type Settled<T> =
  { ok: true; body: T } | { ok: false; why: string; card?: ChosenCard | undefined };

/** Calls until somebody answers. The press is over once it is known what became of it. */
export async function settle<T>(
  press: { again: boolean; over: () => void; lost?: () => void },
  call: () => Promise<Answer<T>>,
): Promise<Settled<T>> {
  let answer = await call();
  const lost = press.again || nobodyKnows(answer);
  for (let n = 1; n <= REPEATS && !answer.ok && answer.why === "offline"; n += 1) {
    await wait(1_000);
    answer = await call();
  }
  // The server looks for the id before it looks for a reason: with a reason, nothing is stored. Without one, after an
  // answer was lost, nobody can tell: the same press again must stay the same one.
  if (!answer.ok && !answer.rule && lost) {
    press.lost?.();
    return {
      ok: false,
      why:
        answer.why === "signed-out"
          ? "signed-out-unsure"
          : answer.why === "offline"
            ? "offline"
            : "error",
    };
  }
  // Whose tab it is comes before the id: refused for that, nobody looked whether it is stored.
  if (!answer.ok && answer.rule === ANOTHER_OWNER && lost) press.lost?.();
  else press.over();
  return answer.ok
    ? answer
    : {
        ok: false,
        why: answer.rule ?? answer.why,
        ...(answer.said?.card && { card: answer.said.card }),
      };
}

/**
 * How a task ended, asked once a second. Still `going`: the chat app was given up, though our own server goes on answering.
 * Null when our own server did not say; `refused` hears that it answered «not yours».
 */
export async function ended<T extends { state: string }>(
  ask: Ask,
  path: string,
  refused?: () => void,
): Promise<T | "signed-out" | null> {
  let last: T | null = null;
  for (let n = 0; n < TASK_TRIES; n += 1) {
    const answer = await ask<T>(path);
    last = answer.ok ? answer.body : null;
    if (answer.ok && answer.body.state !== "going") return answer.body;
    if (!answer.ok && answer.why === "forbidden") refused?.();
    if (!answer.ok && answer.why !== "offline" && answer.why !== "error")
      return answer.why === "signed-out" ? "signed-out" : null;
    await wait(TASK_MS);
  }
  return last;
}
