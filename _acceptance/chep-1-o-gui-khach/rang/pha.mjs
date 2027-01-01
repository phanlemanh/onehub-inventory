#!/usr/bin/env node
// The breaks of this row: each takes one promise out of the code and must turn its test red with the words in `says`,
// read from the thrown messages of the JSON report and never from the test's name or the printed code.
//   node pha.mjs            every break that needs no Postgres
//   node pha.mjs may-chu    those that need one (DB_LANE, DB_PORT)
//   node pha.mjs <name>...  those only
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RULE = "src/modules/sharing/public-unit.ts";
const CHECK = "src/modules/sharing/contact-check.ts";
const UNIT = "tests/chep-1-chan-o.test.ts";
const BEFORE = "tests/chep-1-chu-truoc.test.ts";
const SERVER = "tests/db/chep-1.db.test.ts";
const TOLD = "tests/chep-1-bao-nguoi-gui.test.tsx";
const SENDS = "tests/db/chep-1-gui.db.test.ts";
const DOOR = "src/modules/sharing/customer-copy.ts";
const PAGE = "src/app/(app)/inventory-send-input.ts";
const PANEL = "src/modules/sharing/ui/copy-panel.tsx";
const LANE = "src/modules/messaging/ui/send/lane.tsx";
const ON_BOX = "src/modules/messaging/ui/inbox/unit-card.tsx";
const UNITS = "src/modules/messaging/send-units.ts";
const CARDS = "src/modules/messaging/card-store.ts";
const OUT = "a way to reach a person went out";

/** @type {Record<string, { file: string, from: string, to: string, test: string, only?: string, says: string }>} */
export const BREAKS = {
  "building-not-asked": { file: RULE, from: "building: inText,", to: "", test: UNIT, says: `${OUT}: building` },
  "project-not-asked": { file: RULE, from: "project: inText,", to: "", test: UNIT, says: `${OUT}: project` },
  "direction-not-asked": { file: RULE, from: "directionFaces: inText,", to: "", test: UNIT, says: `${OUT}: directionFaces` },
  "area-not-asked": { file: RULE, from: "livingArea: inNumber,", to: "", test: UNIT, says: `${OUT}: livingArea` },
  "rooms-not-asked": { file: RULE, from: "bedrooms: inNumber,", to: "", test: UNIT, says: `${OUT}: bedrooms` },
  "price-asked-too": { file: RULE, from: "bedrooms: inNumber,", to: "bedrooms: inNumber, price: inNumber,", test: UNIT, says: "the price was held back" },
  "limit-one-digit-up": { file: RULE, from: "NINE_DIGITS = 100_000_000", to: "NINE_DIGITS = 1_000_000_000", test: UNIT, says: "the limit moved" },
  "held-back-not-named": { file: RULE, from: "unit: { ...read, ...without }, heldBack }", to: "unit: { ...read, ...without }, heldBack: [] }", test: UNIT, says: "the field left out is not named" },
  "rule-asked-as-typed": { file: CHECK, from: "redactText(text.toLowerCase())", to: "redactText(text)", test: UNIT, says: `${OUT}: building` },
  "names-count-as-well": { file: CHECK, from: "REDACT_MARKS.email]", to: 'REDACT_MARKS.email, "s1"]', test: UNIT, says: "the clean unit lost building" },
  "clean-text-changed": { file: RULE, from: "unit.building ? `${words.building} ${unit.building}` : null,", to: "unit.building ? unit.building : null,", test: BEFORE, says: "the text of a clean unit changed" },
  "copy-not-told": { file: PANEL, from: "<HeldBackNote heldBack={x.heldBack} />", to: "", test: TOLD, says: "the sender is not told in the copy" },
  "message-not-told": { file: LANE, from: "<HeldBackNote key={id} heldBack={heldBack}", to: "<HeldBackNote key={id} heldBack={undefined}", test: TOLD, says: "the sender is not told in the message" },
  "card-not-told": { file: ON_BOX, from: "<HeldBackNote heldBack={card.heldBack} />", to: "", test: TOLD, says: "the sender is not told on the card" },
  "card-note-scrolls": { file: ON_BOX, from: 'className="w-full border-b text-sm"', to: 'className="max-h-48 w-full overflow-y-auto border-b text-sm"', test: TOLD, says: "the note scrolls away with the text" },
  "newer-text-not-told": { file: LANE, from: "unit.copyText, unit.heldBack)", to: "unit.copyText)", test: TOLD, says: "the newer text came without its note" },
  "page-not-told": { file: DOOR, from: "...leftOut.get(l),", to: "", test: TOLD, says: "the page is not told which field" },
  "label-kept": { file: PAGE, from: '...(heldBack?.includes("building") && { building: "" }),', to: "", test: TOLD, says: "the page was handed what the field held" },
  "server-building-not-asked": { file: RULE, from: "building: inText,", to: "", test: SERVER, says: `${OUT} in the copy: building` },
  "server-project-not-asked": { file: RULE, from: "project: inText,", to: "", test: SERVER, says: `${OUT} in the copy: project` },
  "server-area-not-asked": { file: RULE, from: "livingArea: inNumber,", to: "", test: SERVER, says: `${OUT} in the copy: livingArea` },
  "server-send-not-named": { file: UNITS, from: "...(heldBack && { heldBack })", to: "", test: SENDS, says: "the answer does not name the field" },
  "server-old-text-taken": { file: UNITS, from: "(await messageDigest(text)) !== digest", to: "false", test: SENDS, says: "an old text was sent" },
  "server-old-card-taken": { file: CARDS, from: "card && card.digest !== now.shown.digest", to: "false", test: SENDS, says: "an old card was sent" },
  "server-old-card-again": { file: CARDS, from: "now.shown.text !== repeated.card", to: "false", test: SENDS, says: "an old card was sent again" },
};

function run(name) {
  const root = fileURLToPath(new URL("../../..", import.meta.url));
  const config = fileURLToPath(new URL("./pha.config.ts", import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), "pha-"));
  const report = join(dir, "report.json");
  const { test, only, says } = BREAKS[name];
  try {
    const out = spawnSync(
      join(root, "node_modules/.bin/vitest"),
      ["run", "--config", config, "--reporter=json", `--outputFile=${report}`, test, ...(only ? ["-t", only] : [])],
      { cwd: root, env: { ...process.env, PHA: name, NO_COLOR: "1" }, encoding: "utf8" },
    );
    let messages;
    try {
      const read = JSON.parse(readFileSync(report, "utf8"));
      messages = read.testResults.flatMap((f) => f.assertionResults.flatMap((a) => a.failureMessages));
    } catch {
      return `no report: ${`${out.stdout}${out.stderr}`.slice(-300)}`;
    }
    if (out.status === 0) return "still green";
    // The stack under a message quotes the test's own lines: only the message itself counts.
    const heads = messages.map((m) => m.split(/\n\s+at /)[0]);
    return heads.some((m) => m.includes(says)) ? null : `red for another reason: ${heads[0]?.slice(0, 200)}`;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const needsServer = (name) => BREAKS[name].test.startsWith("tests/db/");
  const asked = process.argv.slice(2);
  const all = Object.keys(BREAKS);
  const names =
    asked.length === 0
      ? all.filter((n) => !needsServer(n))
      : asked[0] === "may-chu"
        ? all.filter(needsServer)
        : asked;
  let bad = 0;
  for (const name of names) {
    if (!BREAKS[name]) throw new Error(`no break named ${name}`);
    const wrong = run(name);
    if (wrong) bad += 1;
    console.log(`${wrong ? "KHÔNG ĐỎ ĐÚNG" : "đỏ đúng"}\t${name}${wrong ? `\t${wrong}` : ""}`);
  }
  console.log(`${names.length - bad}/${names.length} breaks`);
  process.exitCode = bad === 0 ? 0 : 1;
}
