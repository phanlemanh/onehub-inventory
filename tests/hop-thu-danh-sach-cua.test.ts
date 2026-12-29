// A test that asks every door of the inbox asks those of one list (tests/db/giao-cua-world.ts). Twice a door of row ZL-7 was not on
// such a list, and whoever read it thought the door was measured. Here a group of doors that is not on it is red.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const DIR = join(import.meta.dirname, "../src/modules/messaging");
const LIST = readFileSync(join(import.meta.dirname, "db/giao-cua-world.ts"), "utf8");
/** The connection of the brokerage has a file of its own: tests/db/zalo-cua-san-api.db.test.ts. */
const ELSEWHERE = ["createChannelHandlers"];

const groups = readdirSync(DIR)
  .filter((file) => file.endsWith("-http.ts"))
  .flatMap((file) =>
    [
      ...readFileSync(join(DIR, file), "utf8").matchAll(/export function (create\w+Handlers)\(/g),
    ].map(([, name]) => name!),
  );
const missing = (list: string) => {
  const made = /const HANDLERS = \{[\s\S]*?\n\};/.exec(list)?.[0] ?? "";
  return groups.filter((name) => !ELSEWHERE.includes(name) && !made.includes(name));
};

describe("the list of the doors of the inbox", () => {
  it("has every group of doors there is", () => {
    expect(groups.length).toBeGreaterThan(5);
    expect(missing(LIST), "doors no isolation test asks").toEqual([]);
  });

  it("is red when one is taken out", () => {
    const without = LIST.replaceAll("createPhotosHandlers", "none");
    expect(missing(without)).toEqual(["createPhotosHandlers"]);
  });
});
