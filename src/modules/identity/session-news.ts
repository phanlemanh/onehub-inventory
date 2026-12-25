// The tabs of one browser share one session. A tab that ends it or moves it to another company tells the others, so that
// what a person was writing there does not wait for whoever signs in next (row ZL-2).
let line: BroadcastChannel | undefined;
/** One object for telling and hearing: a channel never hears itself, so the tab that made the change is not told. */
const news = () =>
  typeof BroadcastChannel === "undefined"
    ? undefined
    : (line ??= new BroadcastChannel("session-changed"));

export const tellSessionChanged = () => news()?.postMessage(null);

/** Calls `hear` when another tab changed the session; the answer stops it. */
export function onSessionChanged(hear: () => void): () => void {
  const heard = news();
  heard?.addEventListener("message", hear);
  return () => heard?.removeEventListener("message", hear);
}
