// The question of the record panel on the page (rows NQ-B and doi-san-tai-lai-va-che-the), apart from the panel itself: the
// top bar asks it before it changes the company, and must not bring the whole grid to pages that have none.

/** Runs `go` once the person agrees to leave what is typed; nothing runs when they stay. */
export type LeaveQuestion = (go: () => void) => void;

/** The question of the panel open on the page; null while nothing is open in it. */
let question: LeaveQuestion | null = null;

/** The open panel says how to ask; the answer takes it back, unless another panel has spoken since. */
export function askBeforeLeaving(ask: LeaveQuestion): () => void {
  question = ask;
  return () => {
    if (question === ask) question = null;
  };
}

/** What `leaveOpenRecord` of the panel does, for whoever takes the person away from pages with and without a panel. */
export function askOpenRecord(go: () => void): void {
  if (question) question(go);
  else go();
}
