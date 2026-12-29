// The two marks of row ZL-6 (AC-7, AC-10) that let a reply of an owner be read by Claude. They are facts written down in
// git, each in a change of its own, and both are null until somebody has done what they say.

export interface Measured {
  model: string;
  /** The hashes of reading-hash.ts at the time of the measure. */
  words: string;
  code: string;
  at: string;
}

export interface TransferReviewed {
  by: string;
  /** YYYY-MM-DD. */
  on: string;
  /** The owner of the product, word for word: the leave to switch reading on. */
  ownersWord: string;
}

/** Filled only from a measure that passed (evals/tra-loi-thanh-ket-qua-goi). */
export const MEASURED: Measured | null = {
  model: "claude-opus-5-5",
  words: "bb5d0437b0732fde7c9df58e47d05f7bc1e705d07957e5143e54b5f1ef2a59c2",
  code: "449ba676cacb3d90405b53c3b014e037c92285a19e31332b6ad51c51408f1041",
  at: "2026-12-28T08:58:02.008Z",
};

/**
 * Who has read the file on sending personal data abroad, and the owner's own word to switch reading on. No machine
 * fills this in: approving the row was a yes to building it, not to running it.
 */
export const TRANSFER_REVIEWED: TransferReviewed | null = null;
