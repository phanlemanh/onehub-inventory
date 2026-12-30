// The frames of E11U are taken before a grading round and judged in it: rang/kiem-anh.sh has to refuse those of another version
// of the product, and a set that is not whole. The script itself runs here, in a repository of its own that holds it and the list,
// so that what is being changed in this one says nothing; the frames are stand-ins.
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { beforeEach, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const RANG = "_acceptance/tra-loi-thanh-ket-qua-goi/rang";
const names = readFileSync(`${RANG}/anh.txt`, "utf8").trim().split("\n");
/** The states of the approved design, by the names its table gives them. */
const states = [
  ...readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/design.md", "utf8").matchAll(
    /^\| ST-(?:inbox-suggest-|company-zalo-)?([a-z-]+) \|/gm,
  ),
].map(([, state]) => state!);
/** One state whose words and way on differ by who looks: the agent, the lead and the company admin. */
const UNKEPT = ["unkept-claim", "unkept-change", "unkept-ask-lead"];
/** What a person reads only after scrolling: without its frame, words at that edge count as cut (E11U). */
const SCROLLED = [
  ...["off", "on", "spent", "unavailable", "unknown"].map((state) => `reading-${state}-end-360`),
  ...["newer-written-end-360", "newer-top-360", "locked-right-360", "pick-right-360"],
  ...["today-prefilled-end-1440", "none-end-1440"],
];

let dir: string;
let repo: string;
let head: string;
const git = (...args: string[]) => {
  const run = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
  if (run.status !== 0) throw new Error(run.stderr);
  return run.stdout.trim();
};
const put = (file: string, words: string) => {
  mkdirSync(dirname(join(repo, file)), { recursive: true });
  writeFileSync(join(repo, file), words);
};
beforeEach(() => {
  repo = tempDir("zl6-kho-");
  put("src/app/page.tsx", "a page");
  put(`${RANG}/anh.txt`, `${names.join("\n")}\n`);
  copyFileSync(`${RANG}/kiem-anh.sh`, join(repo, RANG, "kiem-anh.sh"));
  git("init", "-q");
  git("config", "user.email", "test@example.invalid");
  git("config", "user.name", "Test");
  git("add", "-A");
  git("commit", "-qm", "base");
  head = git("rev-parse", "HEAD");
  dir = tempDir("zl6-anh-");
  for (const name of names) writeFileSync(join(dir, name), "a frame");
  writeFileSync(join(dir, "ban.txt"), `${head}\n`);
});

function frames(word: "don" | "dong" | "xem") {
  const run = spawnSync("bash", [join(repo, RANG, "kiem-anh.sh"), word], {
    encoding: "utf8",
    env: { ...process.env, ZL6_ANH: dir },
  });
  return { status: run.status, said: run.stdout + run.stderr };
}

it("asks for every state of the design, at both sizes, light and dark", () => {
  expect(states).toHaveLength(22);
  const wanted = states
    .flatMap((state) => (state === "unkept" ? UNKEPT : [state]))
    .flatMap((state) =>
      [360, 1440].flatMap((w) => [`${state}-${w}.png`, `${state}-${w}-dark.png`]),
    );
  expect(wanted.filter((name) => !names.includes(name))).toEqual([]);
});

it("asks for what is read only after scrolling, light and dark", () => {
  const wanted = SCROLLED.flatMap((name) => [`${name}.png`, `${name}-dark.png`]);
  expect(wanted.filter((name) => !names.includes(name))).toEqual([]);
});

it("lets a whole set of this version be judged", () => {
  expect(frames("xem")).toEqual({ status: 0, said: `frames of ${head}, none missing\n` });
});

it("refuses the frames of another version", () => {
  writeFileSync(join(dir, "ban.txt"), `${"0".repeat(40)}\n`);
  const { status, said } = frames("xem");
  expect(said).toContain("they are of another version");
  expect(status).toBe(1);
});

it("refuses frames taken with changes that are in no version", () => {
  writeFileSync(join(dir, "ban.txt"), `${head}\n M src/app/page.tsx\n`);
  const { status, said } = frames("xem");
  expect(said).toContain("changes that are in no version");
  expect(status).toBe(1);
});

it.each([
  ["a file of the version was changed", "src/app/page.tsx"],
  ["a file that is in no version stands there", "src/app/new.tsx"],
  ["the list itself was changed", `${RANG}/anh.txt`],
])("refuses to judge while %s", (_, file) => {
  put(file, `${names.join("\n")}\n\n`);
  const { status, said } = frames("xem");
  expect(said).toContain("the tree has changes that are in no version");
  expect(said).toContain(file);
  expect(status).toBe(1);
});

it("lets a round write its own record meanwhile", () => {
  for (const file of ["evidence/E1.log", "evidence-report.md", "run-log.jsonl"])
    put(join(dirname(RANG), file), "of the round");
  expect(frames("xem").status).toBe(0);
});

it("refuses frames nobody wrote the version of", () => {
  rmSync(join(dir, "ban.txt"));
  const { status, said } = frames("xem");
  expect(said).toContain("nobody wrote down");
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
