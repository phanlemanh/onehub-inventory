// Row NQ-C, AC-5: the pictures of the status button hold on the kind of machine they were taken on; on another the browser
// draws the letters a few pixels differently. Each kind that grades has a set of its own, the case takes the one of the
// machine it runs on, and a machine without one stops the case instead of leaving it out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { arch } from "node:os";
import { basename, join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "../support/temp-dir";
import {
  pictureFolder,
  pictureSets,
  picturesOf,
  statusPicture,
  thisMachine,
  type Machine,
} from "./base-read";

const SETS = pictureSets();

describe("the sets of pictures, one for each kind of machine", () => {
  it.each(SETS.map((set) => [basename(set.folder), set] as const))(
    "%s: names its machine whole, and holds both pictures",
    (_, { folder, machine }) => {
      expect(machine.os).toMatch(/^macOS \d+(\.\d+)+$|^linux \d/);
      expect(machine.arch).toMatch(/^(arm64|x64)$/);
      expect(machine.chromium).toMatch(/^\d+(\.\d+){3}$/);
      expect(folder, "kept under another name").toBe(pictureFolder(machine));
      for (const width of [1440, 360])
        expect(readFileSync(statusPicture(folder, width)).subarray(1, 4).toString()).toBe("PNG");
    },
  );

  it("each machine gets its own set", () => {
    expect(SETS.length).toBeGreaterThan(0);
    for (const { folder, machine } of SETS) expect(picturesOf({ ...machine }, SETS)).toBe(folder);
  });

  it("of two sets the one of this machine is taken, whichever comes first", () => {
    const root = tempDir("pictures-");
    const put = (name: string, os: string) => {
      mkdirSync(join(root, name));
      const machine: Machine = { os, arch: "arm64", chromium: "1.2.3.4" };
      writeFileSync(join(root, name, "machine.json"), JSON.stringify(machine));
      return machine;
    };
    const [one, two] = [put("a", "macOS 26.3"), put("b", "macOS 27.2.1")];
    const sets = pictureSets(root);
    expect(picturesOf(one, sets)).toBe(join(root, "a"));
    expect(picturesOf(two, sets)).toBe(join(root, "b"));
  });

  it.each<[keyof Machine, string]>([
    ["os", "macOS 99.1"],
    ["arch", "riscv64"],
    ["chromium", "1.0.0.0"],
  ])("another %s: stops and says there are no pictures for this machine", (part, other) => {
    const here = { ...SETS[0]!.machine, [part]: other };
    expect(() => picturesOf(here, SETS)).toThrow(/^chưa có ảnh gốc cho loại máy này: /);
    expect(() => picturesOf(here, SETS), "it does not say which").toThrow(other);
  });

  it("reads this machine in the same words", () => {
    const here = thisMachine(SETS[0]!.machine.chromium);
    expect(here.arch).toBe(arch());
    expect(here.os).toMatch(/^\S+ \d+(\.\d+)+/);
  });
});
