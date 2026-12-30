// Row ZL-7: the frames of E9U are taken before a grading round and judged in it. rang/kiem-anh.sh has to refuse those of another
// version of the product and a set that is not whole, and rang/anh.txt has to name every state of the table, or a frame nobody
// took would be missed by nobody. The script itself runs here, on a folder of its own; the frames are stand-ins.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, expect, it } from "vitest";

import { ERASE_STATES, STATES } from "./e2e/the-can-anh-trang-thai";
import { tempDir } from "./support/temp-dir";

const RANG = "_acceptance/the-can-va-anh-chu-gui/rang";
const DARK = ["card-ready", "photos", "photo-large", "contacts-erase-photos"];
const names = readFileSync(`${RANG}/anh.txt`, "utf8").trim().split("\n");
const head = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim();

let dir: string;
beforeEach(() => {
  dir = tempDir("the-can-anh-chup-truoc-");
  for (const name of names) writeFileSync(join(dir, name), "a frame");
  writeFileSync(join(dir, "ban.txt"), `${head}\n`);
});

function frames(word: "don" | "dong" | "xem") {
  const run = spawnSync("bash", [`${RANG}/kiem-anh.sh`, word], {
    encoding: "utf8",
    env: { ...process.env, THE_CAN_ANH: dir },
  });
  return { status: run.status, said: run.stdout + run.stderr };
}

it("the list names every state at both sizes, and the dark ones", () => {
  const states = [...new Set([...DARK, ...Object.keys(STATES), ...Object.keys(ERASE_STATES)])];
  const wanted = states.flatMap((state) =>
    [360, 1440].flatMap((width) => [
      `${state}-${width}.png`,
      ...(DARK.includes(state) ? [`${state}-${width}-dark.png`] : []),
    ]),
  );
  expect([...names].sort()).toEqual(wanted.sort());
});

it("lets a whole set of this version be judged", () => {
  expect(frames("xem")).toEqual({ status: 0, said: `frames of ${head}, none missing\n` });
});

it.each([
  ["of another version", `${"0".repeat(40)}\n`, "they are of another version"],
  [
    "with changes in no version",
    `${head}\n M src/app/page.tsx\n`,
    "changes that are in no version",
  ],
  ["nobody wrote the version of", "", "nobody wrote down"],
])("refuses frames %s", (_, version, why) => {
  writeFileSync(join(dir, "ban.txt"), version);
  const { status, said } = frames("xem");
  expect(said).toContain(why);
  expect(status).toBe(1);
});

it.each([
  ["missing", (path: string) => rmSync(path)],
  ["empty", (path: string) => writeFileSync(path, "")],
])("is red with one frame %s, and names it", (_, spoil) => {
  const name = names.at(-1)!;
  spoil(join(dir, name));
  const { status, said } = frames("xem");
  expect(said).toContain(`no frame: ${name}`);
  expect(said).toContain(`1 of ${names.length} are missing`);
  expect(status).toBe(1);
});

it("writes the version down once the set is whole, and not before", () => {
  rmSync(join(dir, "ban.txt"));
  rmSync(join(dir, names[0]!));
  expect(frames("dong").status).toBe(1);
  expect(existsSync(join(dir, "ban.txt"))).toBe(false);

  writeFileSync(join(dir, names[0]!), "a frame");
  expect(frames("dong").status).toBe(0);
  expect(readFileSync(join(dir, "ban.txt"), "utf8").split("\n")[0]).toBe(head);
});

it("leaves no old frame behind for the next set", () => {
  expect(frames("don").status).toBe(0);
  expect(readdirSync(dir)).toEqual([]);
});
