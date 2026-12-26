// Row NQ-C, AC-5: the two pictures of the status button hold on the kind of machine they were taken on. On another the
// browser draws the letters a few pixels differently, and the case must say that, not that the button changed.
import { arch } from "node:os";

import { describe, expect, it } from "vitest";

import { machineOfPictures, sameMachine, thisMachine, type Machine } from "./base-read";

const TAKEN = machineOfPictures();

describe("the machine of the pictures", () => {
  it("is named whole: the system with its version, the processor, the browser", () => {
    expect(TAKEN.os).toMatch(/^macOS \d+(\.\d+)+$|^linux \d/);
    expect(TAKEN.arch).toMatch(/^(arm64|x64)$/);
    expect(TAKEN.chromium).toMatch(/^\d+(\.\d+){3}$/);
  });

  it("control: the same machine passes", () => {
    expect(() => sameMachine(TAKEN, { ...TAKEN })).not.toThrow();
  });

  it.each<[keyof Machine, string]>([
    ["os", "macOS 99.1"],
    ["arch", "riscv64"],
    ["chromium", "1.0.0.0"],
  ])("another %s: stops and says the pictures are of another machine", (part, other) => {
    const here = { ...TAKEN, [part]: other };
    expect(() => sameMachine(TAKEN, here)).toThrow(/^ảnh gốc chụp ở máy khác loại: /);
    expect(() => sameMachine(TAKEN, here), "it does not say which").toThrow(other);
  });

  it("reads this machine in the same words", () => {
    const here = thisMachine(TAKEN.chromium);
    expect(here.arch).toBe(arch());
    expect(here.os).toMatch(/^\S+ \d+(\.\d+)+/);
  });
});
