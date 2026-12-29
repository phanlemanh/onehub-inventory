"use client";
// What the screen around a record does once a call was saved in it (row hom-nay-dung-khung-chung). The grid says nothing: the
// record goes back to reading and is read again. The Today list says it: the unit leaves by the list's own rule and the
// person goes on with the next row. The call mode and the sheet of the record's foot tell it alike.
import { createContext } from "react";

import type { CallOutcome } from "./call-result";

/**
 * Told of a call the server keeps. `still`: the place it was recorded in is open yet, so the screen closes it and moves
 * the focus; an answer that comes later only changes the list. What it returns is said in place of the usual sentence.
 */
export type OnCallSaved = (call: CallOutcome, still: boolean) => string | undefined;

export const CallSavedContext = createContext<OnCallSaved | null>(null);
