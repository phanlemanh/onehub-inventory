// What a person met on these screens before row NQ-C changed them, read once and kept in the record's rang/base.json
// (Task 0 of the plan). The browser file and the unit tests read the same shapes here, so «as before» is a comparison
// with something measured, never with a number written by hand.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { arch, platform, release } from "node:os";
import { join } from "node:path";

// Both runners start at the repository root; Playwright loads this file as a module, where __dirname is not there.
const RANG = join(process.cwd(), "_acceptance/don-mot-khoi-mot-kieu/rang");
export const BASE_FILE = join(RANG, "base.json");

/** The kind of machine a set of pictures was taken on: letters are drawn a few pixels differently on another. */
export interface Machine {
  /** With its version: «macOS 26.3». */
  os: string;
  arch: string;
  chromium: string;
}
/**
 * The pictures of the inventory's status button, one folder for each kind of machine that grades, all taken from the code of
 * rang/base.txt: 1440.png, 360.png and machine.json. rang/status-button.md says when and how each was taken.
 */
export const PICTURES = join(RANG, "status-button");
export interface PictureSet {
  folder: string;
  machine: Machine;
}
export const pictureSets = (from = PICTURES): PictureSet[] =>
  readdirSync(from)
    .toSorted()
    .map((name) => {
      const folder = join(from, name);
      const {
        os,
        arch: of,
        chromium,
      } = JSON.parse(readFileSync(join(folder, "machine.json"), "utf8")) as Machine;
      return { folder, machine: { os, arch: of, chromium } };
    });
/** Where the pictures of one kind of machine are kept: «macos-26.3». */
export const pictureFolder = (machine: Machine) =>
  join(PICTURES, machine.os.toLowerCase().replaceAll(" ", "-"));
export const statusPicture = (folder: string, width: number) => join(folder, `${width}.png`);
export const writeMachine = (machine: Machine) =>
  writeFileSync(
    join(pictureFolder(machine), "machine.json"),
    `${JSON.stringify(machine, null, 2)}\n`,
  );
export const thisMachine = (chromium: string): Machine => ({
  os:
    platform() === "darwin"
      ? `macOS ${execFileSync("sw_vers", ["-productVersion"], { encoding: "utf8" }).trim()}`
      : `${platform()} ${release()}`,
  arch: arch(),
  chromium,
});

/**
 * The set taken on this kind of machine. Without one it stops: a button that differs from the pictures of another machine is
 * not a button that changed, and a case left out would look like one that passed.
 */
export function picturesOf(here: Machine, sets: PictureSet[]): string {
  const name = (m: Machine) => `${m.os}, ${m.arch}, Chromium ${m.chromium}`;
  const own = sets.find(({ machine }) => name(machine) === name(here));
  if (!own)
    throw new Error(
      `chưa có ảnh gốc cho loại máy này: ${name(here)}; đã có: ${sets.map(({ machine }) => name(machine)).join(" · ")}. Chụp ảnh gốc từ rang/base.txt ở máy này rồi so.`,
    );
  return own.folder;
}

/** Set only for the one run that writes the base, on the code before the change. */
export const WRITES_BASE = process.env["NQC_BASE"] === "1";
/** The pictures alone, for one more kind of machine: also on the code before the change. */
export const WRITES_PICTURES = WRITES_BASE || process.env["NQC_BASE"] === "pictures";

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
