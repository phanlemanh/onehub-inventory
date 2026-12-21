#!/usr/bin/env node
// Every red message evals.yaml pins («Chiều đỏ ghim») must be written in a test or a check of this row: a message no
// file can say is a measure promised and not made (grading round 1, decision 0056 L3). Run from the repository root.
// Usage: node quet-loi-hua.mjs [--thu]   (--thu: a made-up message must be named)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RECORD = "_acceptance/dat-va-duong-thap-tang";
const ROW = /^dat-va-duong-thap-tang.*\.(ts|tsx)$/;
const inDir = (dir, keep) =>
  readdirSync(dir)
    .filter(keep)
    .map((f) => join(dir, f));

/** The pinned messages of each eval: [eval, message]. A quote before «s » is a possessive, not the end. */
function pinned(yaml) {
  return yaml.split(/\n(?= {2}- id: )/).flatMap((block) => {
    const id = block.match(/- id: (E\d+)/)?.[1];
    const text = block.match(/Chiều đỏ ghim: (.*)/)?.[1];
    if (!id || !text) return [];
    return [...text.matchAll(/'((?:[^']|'(?=s ))+)'/g)].map((m) => [id, m[1]]);
  });
}

/** The fixed parts of a message: what stands between its `<…>` places, words only. */
const parts = (message) =>
  message
    .split(/<[^>]+>/)
    .map((p) => p.trim())
    .filter((p) => /[a-z]{3}/i.test(p));

/** The messages no single file holds whole. */
function missing(messages, files) {
  return messages.filter(
    ([, message]) => !files.some((text) => parts(message).every((p) => text.includes(p))),
  );
}

const files = [
  ...inDir("tests", (f) => ROW.test(f)),
  ...inDir("tests/db", (f) => ROW.test(f)),
  ...inDir("tests/e2e-db", (f) => ROW.test(f)),
  ...inDir(`${RECORD}/rang`, (f) => f.endsWith(".mjs") && f !== "quet-loi-hua.mjs"),
].map((f) => readFileSync(f, "utf8"));
const messages = pinned(readFileSync(`${RECORD}/evals.yaml`, "utf8"));

if (process.argv[2] === "--thu") {
  const said = missing([...messages, ["E0", "lot roof of <f> blown off"]], files);
  if (!said.some(([id]) => id === "E0")) throw new Error("a message no file says was not named");
  console.log("quet-loi-hua --thu: the made-up message is named");
} else {
  const lost = missing(messages, files);
  for (const [id, message] of lost) console.error(`${id} promises «${message}», no check says it`);
  if (messages.length === 0) throw new Error("no pinned message read from evals.yaml");
  console.log(`${messages.length} pinned messages, ${messages.length - lost.length} said by a check`);
  process.exitCode = lost.length > 0 ? 1 : 0;
}
