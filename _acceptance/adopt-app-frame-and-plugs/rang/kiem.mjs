// The measures of this record. Each prints one line and exits 0, or prints one line per fault and exits 1.
//
//   node kiem.mjs frame [--root DIR]
//     AC-2: the frame page names the running AppShell as its source and as its running sample, the file is there and
//     exports the component the page names, the file that draws it fills every slot the page requires (read by the
//     acceptance kit's own reader of these pages, which must find the component there),
//     and the owner's keep holds it: the waiting question carries the plugin's mark, and the newest answer for
//     waiting:pattern-app-frame is keep, by the owner, about that very question, in a file with its mark.
//   node kiem.mjs plugs [--root DIR]
//     AC-3: each of the three plug rows names its plug, and its newest answer is keep, by the owner, about that
//     very row (decisionOf), in a file of design/answers/ with its mark.
//   node kiem.mjs rules [--root DIR]
//     AC-4: the rules page has the section of chosen plugs, and the bullet that cites each row tells a builder to use
//     its skill: «use the skill `…`» as an order of its own, at the start of a clause and at the end of its sentence,
//     and nothing in the bullet takes the order back.
//   node kiem.mjs audit [--root DIR] [--audit FILE]
//     AC-5: the installed plugin's audit --parts runs, and its P3 line is one the plugin prints only after it has read
//     the frame's source from a page: P3 reached by the running frame, or a fault of a later step that is not about the
//     frame page. The page it read names the running AppShell.
//   node kiem.mjs shape [--root DIR] [--base-file F] [--head-file F] [--files a,b,...]
//     AC-7: over the fixed range BASE..TIP, exactly the files of the matrix changed, none under src/, and the
//     ledger gained exactly the three plug rows with no other row changed or lost.
//     [--main REF] [--now-files a,b,...] [--now-base-file F] [--now-head-file F]
//     Then the same for the commit under test against main, until the change is on main: after that, what differs from
//     main is another change's work.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  AFTER_THE_FRAME,
  AUDIT_PART,
  AUDIT_VERSION,
  BASE,
  BRANCH_FILES,
  BRANCH_FOLDER,
  DAY,
  FILES,
  FRAME_NAME,
  FRAME_PAGE,
  FRAME_PLACE,
  FRAME_QUESTION,
  FRAME_SOURCE,
  FRAME_USE,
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
const LEDGER = "design/decisions.yaml";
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

// The kit's reader of the pages under design/patterns, from the install tools/kit-root.mjs names.
function patternReader() {
  const repo = path.resolve(HERE, "../../..");
  const kit = execFileSync(process.execPath, [path.join(repo, "tools/kit-root.mjs")], { cwd: repo, encoding: "utf8" }).trim();
  const file = path.join(flag("--kit") ?? kit, "scripts/ban-do-khuon.cjs");
  return existsSync(file) ? createRequire(import.meta.url)(file) : null;
}
// The slots of the frame page, checked where the frame is drawn. A check that finds no AppShell to read is a fault.
function slotFaults(text) {
  const reader = patternReader();
  if (!reader) return ["frame: the acceptance kit's reader of pattern pages is not installed"];
  const { nhom: page, sai } = reader.docBanDo(text, FRAME_PAGE);
  if (sai.length || !page) return [`frame: the kit cannot read the page: ${sai.join("; ")}`];
  const out = [];
  if (page.khuon.ten !== FRAME_NAME) out.push(`frame: the page names the component ${page.khuon.ten}, not ${FRAME_NAME}`);
  if (page.khe_bat_buoc.length === 0) out.push("frame: the page requires no slot, so its check reads nothing");
  if (reader.nhomCuaTep({ nhom: [page] }, FRAME_USE).length === 0)
    out.push(`frame: the page does not recognise ${FRAME_USE}, where the frame is drawn`);
  const use = existsSync(path.join(root, FRAME_USE)) ? read(FRAME_USE) : "";
  if (!new RegExp(`<${page.khuon.ten}(?![\\w$.])`).test(use)) out.push(`frame: ${FRAME_USE} draws no ${page.khuon.ten}`);
  const { lech, khong_do: unread } = reader.lechTrongTep(page, FRAME_USE, use);
  for (const fault of lech) out.push(`frame: ${FRAME_USE}: ${fault.khoi}`);
  for (const why of unread) out.push(`frame: ${FRAME_USE} cannot be checked: ${why}`);
  return out;
}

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
    faults.push(...slotFaults(text));
  }
  if (!existsSync(path.join(root, FRAME_SOURCE))) faults.push(`frame: ${FRAME_SOURCE} is not in the repository`);
  else if (!new RegExp(`export function ${FRAME_NAME}\\b`).test(read(FRAME_SOURCE)))
    faults.push(`frame: ${FRAME_SOURCE} exports no ${FRAME_NAME}`);
  const question = JSON.parse(read(FRAME_QUESTION));
  if (!isFiled(question)) faults.push(`frame: ${FRAME_QUESTION} does not carry the plugin's mark`);
  if (question.answer !== "keep" || question.by !== OWNER)
    faults.push(`frame: ${FRAME_QUESTION} says ${question.answer} by ${question.by}, not keep by ${OWNER}`);
  faults.push(...answerFaults(`frame: ${FRAME_PLACE}`, await newestAnswer(FRAME_PLACE), question.filed));
  finish(`frame: ${FRAME_PAGE} names ${FRAME_SOURCE}; the owner kept it in a marked answer\nframe: ${FRAME_USE} draws ${FRAME_NAME} with every slot the page requires`);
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
      else {
        const sentences = bullet.split(/[.;]\s/).filter((sentence) => sentence.includes(`\`${skill}\``));
        const order = `use the skill \`${skill}\``;
        // An order: it opens its clause («when …, use the skill `x`») and closes its sentence, so «nobody may use the
        // skill `x`» and «use the skill `x` for nothing» are not one, whatever words they use.
        const told = sentences.some((sentence) => {
          const said = sentence.trim().replace(/\.$/, "");
          return said.endsWith(order) && /(?:^|[,:] )$/.test(said.slice(0, -order.length));
        });
        const barred =
          sentences.some((sentence) => /\b(never|not|no longer|avoid|stop|without)\b|n't\b/i.test(sentence)) ||
          /\b(forbidden|prohibited|banned|disallowed|nobody|no one|must not|may not|do not|don't)\b/i.test(bullet);
        if (!told || barred) faults.push(`rules: the bullet of decision:${id} does not tell a builder to use ${skill}`);
      }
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
  // What the part says, after its name and its state: each thing it says must open with the words, not only hold them.
  const things = (line ?? "").slice((line ?? "").indexOf(" — ") + 3).split("; ");
  if (!line) faults.push(`audit: no ${AUDIT_PART} line in audit --parts`);
  else if (line.includes("that no page under design/patterns names") && line.includes(FRAME_SOURCE))
    faults.push(`audit: ${AUDIT_PART} still names ${FRAME_SOURCE}`);
  else if (!AFTER_THE_FRAME.some((said) => things.some((thing) => thing.startsWith(said))) || line.includes(`names no source: ${FRAME_PAGE}`) || line.includes(`, ${FRAME_PAGE}`))
    faults.push(`audit: ${AUDIT_PART} does not show the frame's page as read: ${line}`);
  const page = existsSync(path.join(root, FRAME_PAGE)) ? read(FRAME_PAGE) : "";
  if (!page.includes(`file: "${FRAME_SOURCE}"`)) faults.push(`audit: the frame's page the audit read does not name ${FRAME_SOURCE}`);
  finish(`audit: ${AUDIT_PART} of design-assembly ${AUDIT_VERSION} names no ${FRAME_SOURCE}`);
} else if (mode === "shape") {
  const { parseLedger } = await tool("ledger.mjs");
  const rowsOf = (text) => new Map(parseLedger(text).map((row) => [row.id, JSON.stringify(row)]));
  const ledgerAt = (given, ref) => rowsOf(given ? readFileSync(given, "utf8") : git("show", `${ref}:${LEDGER}`));
  // One set of files and two ledgers against what the change may do; `label` says which of the two ranges it is.
  const compare = (label, { files, allowed, before, after }) => {
    for (const file of files) {
      if (file.startsWith("src/")) faults.push(`${label}: ${file} is under src/`);
      else if (!allowed(file)) faults.push(`${label}: file changed outside the matrix: ${file}`);
    }
    for (const [id, row] of before) {
      if (!after.has(id)) faults.push(`${label}: row ${id} lost`);
      else if (after.get(id) !== row) faults.push(`${label}: row ${id} changed`);
    }
    const added = [...after.keys()].filter((id) => !before.has(id));
    for (const id of added) if (!(id in PLUGS)) faults.push(`${label}: row ${id} added outside the matrix`);
    for (const id of Object.keys(PLUGS)) if (!added.includes(id)) faults.push(`${label}: row ${id} not added`);
  };
  const names = (from, to) => git("diff", "--name-only", "--no-renames", from, to).trim().split("\n").filter(Boolean);
  const files = flag("--files")?.split(",") ?? names(BASE, TIP);
  for (const file of FILES) if (!files.includes(file)) faults.push(`shape: ${file} did not change`);
  compare("shape", {
    files,
    allowed: (file) => FILES.includes(file),
    before: ledgerAt(flag("--base-file"), BASE),
    after: ledgerAt(flag("--head-file"), TIP),
  });
  const main = flag("--main") ?? "origin/main";
  const given = flag("--now-files") ?? flag("--now-base-file") ?? flag("--now-head-file");
  const succeeds = (...args) => spawnSync("git", args, { cwd: root, stdio: "ignore" }).status === 0;
  let now = `the change is on ${main}, so only its own range is measured`;
  if (!succeeds("rev-parse", "--verify", "--quiet", `${main}^{commit}`)) faults.push(`shape: this clone has no ${main} to compare with`);
  else if (given || !succeeds("merge-base", "--is-ancestor", TIP, main)) {
    const from = git("merge-base", "HEAD", main).trim();
    const nowFiles = flag("--now-files")?.split(",") ?? names(from, "HEAD");
    if (!nowFiles.includes(LEDGER)) faults.push(`shape now: ${LEDGER} did not change, so the list of changed files is not this change's`);
    compare("shape now", {
      files: nowFiles,
      allowed: (file) => BRANCH_FILES.includes(file) || file.startsWith(BRANCH_FOLDER),
      before: ledgerAt(flag("--now-base-file"), from),
      after: ledgerAt(flag("--now-head-file"), "HEAD"),
    });
    now = `the commit under test differs from ${main} by ${nowFiles.length} files, none under src/, and the same 3 rows`;
  }
  finish(`shape: ${files.length} files changed, none under src/; the ledger gained the 3 plug rows and nothing else\nshape now: ${now}`);
} else {
  console.log("usage: kiem.mjs frame|plugs|rules|audit|shape [--root DIR]");
  process.exit(2);
}
