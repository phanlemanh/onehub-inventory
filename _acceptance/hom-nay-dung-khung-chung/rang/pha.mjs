#!/usr/bin/env node
// The red side of the measures: `node pha.mjs <group>`. Each line of pha-bang.mjs changes the product in a copy of the tree and runs the
// one test that guards against it, which must fail and say the words pinned there in its own message or in the difference under it, not in
// its name or in the code around it. A break that only makes the product fall over proves nothing and is red here. `node pha.mjs vua` asks of every break
// whether it still fits the code; `node pha.mjs <group> xem` prints what each red case says, to pin it. A break that says `all: true`
// asks it of every case that ran, not of one: all are red, and each says the words. The copy is in the system's temporary folder and
// goes at the end; the working tree is not touched.
import { spawnSync } from "node:child_process";
import {
  constants,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BREAKS } from "./pha-bang.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
/** The product fell over: whatever the test waited for, it would be red. */
const FELL =
  /\b(?:Type|Reference|Syntax|Range)Error\b|Failed to (?:parse|resolve|load)|is not a function/;

/** A file with its edits: each names a piece of text that stands there exactly once. */
function edited(root, file, edits) {
  let text = existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : null;
  for (const [was, now] of edits) {
    if (was === null) {
      if (text !== null) throw new Error(`${file} is there already`);
      text = now;
      continue;
    }
    const found = text === null ? 0 : text.split(was).length - 1;
    if (found !== 1)
      throw new Error(`${file}: «${was.slice(0, 70)}» stands there ${found} times, not once`);
    text = text.replace(was, () => now);
  }
  return text;
}

/** The files a break changes, whole: `edits` is a list of [file, was, now]; `was` null makes a new file. */
function broken(root, edits) {
  const byFile = Map.groupBy(edits, ([file]) => file);
  return [...byFile].map(([file, its]) => [
    file,
    edited(
      root,
      file,
      its.map(([, was, now]) => [was, now]),
    ),
  ]);
}

/** The signed records of other rows: hundreds of megabytes that no break reads. */
const isOfAnotherRow = (rel) =>
  rel.startsWith("_acceptance/") && !rel.startsWith("_acceptance/hom-nay-dung-khung-chung/");

/**
 * The tracked files and the new ones as they stand, put into `dir` with the packages linked in. Where the disk can, a file is cloned and
 * takes no room of its own.
 */
function copyInto(dir) {
  const listed = spawnSync(
    "git",
    ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"],
    {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  const files = listed.status === 0 ? listed.stdout.split("\0").filter(Boolean) : [];
  if (files.length === 0) throw new Error(`git ls-files: ${listed.stderr}`);
  // Drawn from the ontology and the components, kept out of git, and read by the tests.
  const drawn = ["src/generated", "design/component-registry.json"];
  for (const rel of [...files, ...drawn]) {
    // A tree whose packages are a link lists that link as a new file; it is made below.
    if (rel === "node_modules" || isOfAnotherRow(rel) || !existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), {
      recursive: true,
      verbatimSymlinks: true,
      mode: constants.COPYFILE_FICLONE,
    });
  }
  symlinkSync(realpathSync(join(ROOT, "node_modules")), join(dir, "node_modules"));
}

/**
 * What came and was not waited for, once for each red case: the lines vitest marks «+» in the difference it prints. Cases that failed
 * alike stand together over one difference, each with its own «FAIL» line.
 */
function differencesIn(output) {
  const [, ...blocks] = output
    .replace(/^(?: FAIL .*\n\s*)+/gm, (heads) => `\0${heads}`)
    .split("\0");
  return blocks.flatMap((block) => {
    const lines = block.split("\n");
    const came = lines.filter((line) => /^\s*\+ /.test(line)).join("\n");
    return lines.filter((line) => line.startsWith(" FAIL ")).map(() => came);
  });
}

/** What the red cases of one run say, each its own message. */
function redMessages(dir, [file, only]) {
  const out = join(dir, "pha-report.json");
  rmSync(out, { force: true });
  const run = spawnSync(
    "npx",
    [
      "vitest",
      "run",
      "--coverage.enabled=false",
      "--maxWorkers=1",
      "--reporter=default",
      "--reporter=json",
      `--outputFile.json=${out}`,
      file,
      ...(only ? ["-t", only.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")] : []),
    ],
    { cwd: dir, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (run.signal) throw new Error(`vitest was stopped by ${run.signal}`);
  if (!existsSync(out)) return { ran: 0, said: [`no report: ${run.stderr.slice(-800)}`], came: [] };
  const { testResults } = JSON.parse(readFileSync(out, "utf8"));
  const cases = testResults.flatMap((t) => t.assertionResults);
  // The message without the stack under it: a stack names files, and a file may hold the pinned words.
  const bare = (text) => text.split(/\n\s+at /)[0];
  return {
    came: differencesIn(`${run.stdout}\n${run.stderr}`),
    ran: cases.filter((c) => c.status === "passed" || c.status === "failed").length,
    said: [
      ...cases.filter((c) => c.status === "failed").map((c) => bare(c.failureMessages.join("\n"))),
      ...testResults.filter((t) => t.assertionResults.length === 0).map((t) => bare(t.message)),
    ],
  };
}

function isRed({ name, want, check, all = false }, dir, isLooking) {
  const { ran, said, came } = redMessages(dir, check);
  // Asked of every case, the difference of each must say the words.
  const isInCame = came.filter((text) => text.includes(want)).length >= (all ? said.length : 1);
  const pinned = said.filter((text) => text.includes(want) || isInCame);
  const fell = pinned.filter((text) => FELL.test(text));
  if (isLooking) {
    console.log(`\n## ${name} · ${said.length} of ${ran} red`);
    for (const text of said.slice(0, 3)) console.log(text.split("\n").slice(0, 7).join("\n"));
    for (const text of came.slice(0, 3)) console.log(text.split("\n").slice(0, 4).join("\n"));
    return true;
  }
  const asked = all ? ran : 1;
  if (pinned.length > 0 && pinned.length >= asked && fell.length === 0) {
    console.log(`red  ${name} · ${said.length} of ${ran} · «${want}»`);
    return true;
  }
  const why =
    ran === 0
      ? "NO CASE RAN"
      : said.length === 0
        ? "STAYED GREEN"
        : fell.length > 0
          ? "THE PRODUCT FELL OVER"
          : pinned.length > 0
            ? `ONLY ${pinned.length} OF ${ran} RED with «${want}»`
            : `red without «${want}»`;
  console.error(`BAD  ${name}: ${why}\n${(fell[0] ?? said[0] ?? "").slice(0, 600)}`);
  return false;
}

const [group, how] = process.argv.slice(2);
if (group === "vua") {
  const misfits = BREAKS.flatMap(({ of, name, edits }) => {
    try {
      broken(ROOT, edits);
      return [];
    } catch (error) {
      return [`${of} · ${name}: ${error.message}`];
    }
  });
  for (const line of misfits) console.error(line);
  console.log(`${BREAKS.length - misfits.length}/${BREAKS.length} breaks fit the code`);
  process.exit(misfits.length === 0 ? 0 : 1);
}
const mine = BREAKS.filter(({ of }) => of === group);
if (mine.length === 0) {
  console.error(`pha.mjs: no break of «${group ?? ""}»`);
  process.exit(2);
}
/** The signal that asked this script to stop. The run of a test holds everything else up, so it is heard only between two breaks. */
let stopped = null;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => {
    stopped ??= signal;
  });
async function isStopped() {
  await new Promise((go) => setTimeout(go, 50));
  return stopped !== null;
}
const dir = realpathSync(mkdtempSync(join(tmpdir(), "khung-chung-pha-")));
let bad = 0;
let done = 0;
try {
  copyInto(dir);
  for (const one of mine) {
    if (await isStopped()) break;
    const files = broken(dir, one.edits);
    const whole = files.map(([file]) => [
      file,
      existsSync(join(dir, file)) ? readFileSync(join(dir, file), "utf8") : null,
    ]);
    for (const [file, text] of files) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      writeFileSync(join(dir, file), text);
    }
    if (!isRed(one, dir, how === "xem")) bad += 1;
    for (const [file, text] of whole)
      if (text === null) rmSync(join(dir, file));
      else writeFileSync(join(dir, file), text);
    done += 1;
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (await isStopped()) {
  console.error(`pha.mjs: ${stopped} after ${done} of ${mine.length} breaks; the copy is gone`);
  process.exit(1);
}
console.log(`${mine.length - bad}/${mine.length} breaks of ${group} are red as pinned`);
process.exit(bad === 0 ? 0 : 1);
