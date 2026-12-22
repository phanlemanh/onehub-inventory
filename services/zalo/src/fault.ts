// What a failure is called in the log: one word of a closed list and a number. An error of the Zalo library may carry the
// answer it got, a message or the session, so its text never goes further than this file.
export const FAULTS = ["network", "answer", "zalo", "closed", "timeout", "other"] as const;
export type Fault = (typeof FAULTS)[number];

/** A failure whose kind and number are known where it happened: the status of an answer, the code of a close. */
export class ZaloFault extends Error {
  readonly fault: Fault;
  readonly code: number;
  constructor(fault: Fault, code: number) {
    super(fault);
    this.fault = fault;
    this.code = code;
  }
}

export type Why = { fault: Fault; code?: number };

export function faultOf(error: unknown): Why {
  if (error instanceof ZaloFault) return { fault: error.fault, code: error.code };
  if (!(error instanceof Error)) return { fault: "other" };
  const { code } = error as { code?: unknown };
  if (typeof code === "number") return { fault: "zalo", code };
  // Node names the trouble of a connection with a word; `fetch` hides it behind this one sentence.
  if (typeof code === "string" || error.message === "fetch failed") return { fault: "network" };
  if (error instanceof SyntaxError || error instanceof TypeError) return { fault: "answer" };
  return { fault: "other" };
}
