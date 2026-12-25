// What a person met on these screens before row NQ-C changed them, read once and kept in the record's rang/base.json
// (Task 0 of the plan). The browser file and the unit tests read the same shapes here, so «as before» is a comparison
// with something measured, never with a number written by hand.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Both runners start at the repository root; Playwright loads this file as a module, where __dirname is not there.
const RANG = join(process.cwd(), "_acceptance/don-mot-khoi-mot-kieu/rang");
export const BASE_FILE = join(RANG, "base.json");
/** The two pictures of the inventory's status button, by width. */
export const statusPicture = (width: number) => join(RANG, `status-button-${width}.png`);

/** Set only for the one run that writes the base, on the code before the change. */
export const WRITES_BASE = process.env["NQC_BASE"] === "1";

export interface Area {
  width: number;
  height: number;
}

/** Where the keyboard stands: the list row it is in, and the control. */
export interface FocusRead {
  row: string | null;
  control: string;
}

export interface Base {
  /** The area a finger may press at 360, by control. */
  touch: Record<"members" | "fees" | "feeMenu", Area>;
  /** The items of the fee menu, by fee item, for the person who may change them. */
  feeMenuItems: Record<string, string[]>;
  /** Where the keyboard stands after each way of closing the fee menu. */
  feeFocus: Record<string, FocusRead>;
  /** Label and value of each line of a sent link, by case. */
  sent: Record<string, [label: string, value: string][]>;
}

export const readBase = (): Base => JSON.parse(readFileSync(BASE_FILE, "utf8")) as Base;

/** Adds one part to the file; the browser and the unit run each write their own. */
export function writeBase(part: Partial<Base>): void {
  let now: Partial<Base> = {};
  try {
    now = readBase();
  } catch {
    // The first part written: there is no file yet.
  }
  writeFileSync(BASE_FILE, `${JSON.stringify({ ...now, ...part }, null, 2)}\n`);
}
