// The measures of this record. Each prints one line and exits 0, or prints one line per fault and exits 1.
//
//   node kiem.mjs frame [--root DIR]
//     AC-2: the frame page names the running AppShell as its source and as its running sample, the file is there,
//     and the owner's keep holds it: the waiting question carries the plugin's mark, and the newest answer for
//     waiting:pattern-app-frame is keep, by the owner, about that very question, in a file with its mark.
//   node kiem.mjs plugs [--root DIR]
//     AC-3: each of the three plug rows names its plug, and its newest answer is keep, by the owner, about that
//     very row (decisionOf), in a file of design/answers/ with its mark.
//   node kiem.mjs rules [--root DIR]
//     AC-4: the rules page has the section of chosen plugs, and the bullet that cites each row names its skill.
//   node kiem.mjs audit [--root DIR] [--audit FILE]
//     AC-5: the installed plugin's audit --parts runs, has a P3 line, and that line does not name the frame.
//   node kiem.mjs shape [--root DIR] [--base-file F] [--head-file F] [--files a,b,...]
//     AC-7: over the fixed range BASE..TIP, exactly the files of the matrix changed, none under src/, and the
//     ledger gained exactly the three plug rows with no other row changed or lost.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  AUDIT_PART,
  AUDIT_VERSION,
  BASE,
  DAY,
  FILES,
  FRAME_PAGE,
  FRAME_PLACE,
  FRAME_QUESTION,
  FRAME_SOURCE,
  OWNER,
  PLUGS,
  RULES_PAGE,
  RULES_SECTION,
  RULES_SKILLS,
  TIP,
} from "./matrix.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [mode, ...rest] = process.argv.slice(2);
const flag = (name) => {
  const at = rest.indexOf(name);
  return at === -1 ? undefined : rest[at + 1];
};
const root = path.resolve(flag("--root") ?? path.resolve(HERE, "../../.."));
const tool = (name) => import(path.join(root, "tools/design-assembly", name));
const read = (file) => readFileSync(path.join(root, file), "utf8");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
const faults = [];
const finish = (ok) => {
  if (faults.length) {
    for (const fault of faults) console.log(fault);
    process.exit(1);
  }
  console.log(ok);
};

// The newest answer for a place, from every file of design/answers/ (by `on`, then `n`), with its file's mark.
async function newestAnswer(place) {
  const { answersMark } = await tool("answers.mjs");
  const folder = path.join(root, "design/answers");
  let best = null;
  for (const name of existsSync(folder) ? readdirSync(folder).filter((n) => n.endsWith(".json")) : []) {
    const data = JSON.parse(readFileSync(path.join(folder, name), "utf8"));
    for (const entry of data.entries ?? []) {
      if (entry.where !== place) continue;
      const later = !best || data.on > best.on || (data.on === best.on && data.n > best.n);
      if (later) best = { ...entry, by: data.by, on: data.on, n: data.n, file: name, marked: data.mark === answersMark(data) };
    }
  }
  return best;
}
const answerFaults = (label, answer, of) => {
  if (!answer) return [`${label}: no answer in design/answers/`];
  const out = [];
  if (!of || !answer.of) out.push(`${label}: the question or the answer carries no hash`);
  if (!answer.marked) out.push(`${label}: ${answer.file} does not carry its mark`);
  if (answer.answer !== "keep") out.push(`${label}: answer is ${answer.answer}, not keep`);
  if (answer.by !== OWNER) out.push(`${label}: answered by ${answer.by}, not ${OWNER}`);
  if (answer.on !== DAY) out.push(`${label}: answered on ${answer.on}, not ${DAY}`);
  if (answer.of !== of) out.push(`${label}: answer is about ${answer.of}, the question is ${of}`);
  return out;
};

if (mode === "frame") {
  const { readYaml } = await tool("yaml.mjs");
  const { isFiled } = await tool("waiting.mjs");
  const text = existsSync(path.join(root, FRAME_PAGE)) ? read(FRAME_PAGE) : null;
  if (!text) faults.push(`frame: ${FRAME_PAGE} missing`);
  else {
    const head = readYaml(text.split(/^---$/m)[1] ?? "");
    if (head?.khuon?.source?.file !== FRAME_SOURCE)
      faults.push(`frame: source names ${head?.khuon?.source?.file ?? "no file"}, not ${FRAME_SOURCE}`);
    if (head?.khuon?.source?.kind !== "running") faults.push(`frame: source kind is ${head?.khuon?.source?.kind}, not running`);
    if (head?.mau_dang_chay?.tep !== FRAME_SOURCE)
      faults.push(`frame: running sample is ${head?.mau_dang_chay?.tep ?? "none"}, not ${FRAME_SOURCE}`);
  }
  if (!existsSync(path.join(root, FRAME_SOURCE))) faults.push(`frame: ${FRAME_SOURCE} is not in the repository`);
  const question = JSON.parse(read(FRAME_QUESTION));
  if (!isFiled(question)) faults.push(`frame: ${FRAME_QUESTION} does not carry the plugin's mark`);
  if (question.answer !== "keep" || question.by !== OWNER)
    faults.push(`frame: ${FRAME_QUESTION} says ${question.answer} by ${question.by}, not keep by ${OWNER}`);
  faults.push(...answerFaults(`frame: ${FRAME_PLACE}`, await newestAnswer(FRAME_PLACE), question.filed));
  finish(`frame: ${FRAME_PAGE} names ${FRAME_SOURCE}; the owner kept it in a marked answer`);
} else if (mode === "plugs") {
  const { parseLedger } = await tool("ledger.mjs");
  const { decisionOf } = await tool("answers.mjs");
  const rows = new Map(parseLedger(read("design/decisions.yaml")).map((row) => [row.id, row]));
  for (const [id, plug] of Object.entries(PLUGS)) {
    const row = rows.get(id);
    if (!row) {
      faults.push(`plugs: ${id} has no row`);
      continue;
    }
    if (row.source !== plug) faults.push(`plugs: ${id} names ${row.source}, not ${plug}`);
    faults.push(...answerFaults(`plugs: decision:${id}`, await newestAnswer(`decision:${id}`), decisionOf(row)));
  }
  finish(`plugs: ${Object.keys(PLUGS).length} plug rows name their plug, each kept by ${OWNER} in a marked answer`);
} else if (mode === "rules") {
  const text = read(RULES_PAGE);
  const start = text.indexOf(`\n${RULES_SECTION}\n`);
  if (start === -1) faults.push(`rules: section «${RULES_SECTION.slice(3)}» missing`);
  else {
    const end = text.indexOf("\n## ", start + 1);
    const lines = text.slice(start, end === -1 ? undefined : end).split("\n");
    for (const [id, skill] of Object.entries(RULES_SKILLS)) {
      const bullet = lines.find((line) => line.startsWith("- ") && line.includes(`\`decision:${id}\``));
      if (!bullet) faults.push(`rules: no bullet cites decision:${id}`);
      else if (!bullet.includes(`\`${skill}\``)) faults.push(`rules: the bullet of decision:${id} names no ${skill}`);
    }
  }
  finish(`rules: ${Object.keys(RULES_SKILLS).length} chosen plugs each name their skill (${Object.values(RULES_SKILLS).join(", ")})`);
} else if (mode === "audit") {
  const script =
    flag("--audit") ??
    path.join(homedir(), ".claude/plugins/cache/design-assembly/design-assembly", AUDIT_VERSION, "scripts/audit.mjs");
  if (!existsSync(script)) {
    console.log(`audit: design-assembly ${AUDIT_VERSION} is not installed (${script})`);
    process.exit(1);
  }
  const out = execFileSync(process.execPath, [script, "--target", root, "--parts"], { encoding: "utf8" });
  const line = out.split("\n").find((l) => l.startsWith(`${AUDIT_PART} `));
  if (!line) faults.push(`audit: no ${AUDIT_PART} line in audit --parts`);
  else if (line.includes(FRAME_SOURCE)) faults.push(`audit: ${AUDIT_PART} still names ${FRAME_SOURCE}`);
  finish(`audit: ${AUDIT_PART} of design-assembly ${AUDIT_VERSION} names no ${FRAME_SOURCE}`);
} else if (mode === "shape") {
  const { parseLedger } = await tool("ledger.mjs");
  const files = flag("--files")?.split(",") ?? git("diff", "--name-only", BASE, TIP).trim().split("\n");
  for (const file of files) {
    if (file.startsWith("src/")) faults.push(`shape: ${file} is under src/`);
    else if (!FILES.includes(file)) faults.push(`shape: file changed outside the matrix: ${file}`);
  }
  for (const file of FILES) if (!files.includes(file)) faults.push(`shape: ${file} did not change`);
  const rowsOf = (text) => new Map(parseLedger(text).map((row) => [row.id, JSON.stringify(row)]));
  const before = rowsOf(flag("--base-file") ? readFileSync(flag("--base-file"), "utf8") : git("show", `${BASE}:design/decisions.yaml`));
  const after = rowsOf(flag("--head-file") ? readFileSync(flag("--head-file"), "utf8") : git("show", `${TIP}:design/decisions.yaml`));
  for (const [id, row] of before) {
    if (!after.has(id)) faults.push(`shape: row ${id} lost`);
    else if (after.get(id) !== row) faults.push(`shape: row ${id} changed`);
  }
  const added = [...after.keys()].filter((id) => !before.has(id));
  for (const id of added) if (!(id in PLUGS)) faults.push(`shape: row ${id} added outside the matrix`);
  for (const id of Object.keys(PLUGS)) if (!added.includes(id)) faults.push(`shape: row ${id} not added`);
  finish(`shape: ${files.length} files changed, none under src/; the ledger gained the 3 plug rows and nothing else`);
} else {
  console.log("usage: kiem.mjs frame|plugs|rules|audit|shape [--root DIR]");
  process.exit(2);
}
