import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { instanceName, takeFolder } from "../src/data-folder.ts";

let dir: string;
beforeEach(async () => void (dir = await mkdtemp(join(tmpdir(), "zalo-lock-"))));
const locks = async () => (await readdir(dir)).filter((name) => name.startsWith("lock"));

describe("the lock of the folder", () => {
  it("never lets two in, however many start at once on a dead lock", async () => {
    for (let round = 0; round < 3; round++) {
      await writeFile(join(dir, "lock"), JSON.stringify({ pid: 2 ** 30, started: "x" }));
      const taken = await Promise.allSettled(Array.from({ length: 6 }, () => takeFolder(dir)));
      const winners = taken.filter((t) => t.status === "fulfilled");
      expect(winners).toHaveLength(1);
      expect(await locks()).toHaveLength(1);
      await winners[0]!.value();
      expect(await locks()).toEqual([]);
    }
  });

  it("can be taken again once it was left", async () => {
    const leave = await takeFolder(dir);
    await expect(takeFolder(dir)).rejects.toThrow(join(dir, "lock"));
    await leave();
    await (
      await takeFolder(dir)
    )();
    expect(await readdir(dir)).toEqual([]);
  });

  it("gives one name to the folder for good", async () => {
    expect(await instanceName(dir)).toBe(await instanceName(dir));
  });
});
