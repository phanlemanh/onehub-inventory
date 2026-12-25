// Probes of loi-luat-mot-lan-mot-nguoi: node do.mjs luat | dau-hieu | commit [--root <copy>] [--ledger <copy>].
//   luat      PRODUCT-INVARIANTS.md is the file before this round with exactly the two approved lines of SP-3.
//   dau-hieu  the signal of SP-3 finds each new call that sends, which the old one missed, and no line of main.
//   commit    the commit that brings the approved file changes no other file and quotes the owner's words.
// «Before» and «main» are git objects, so nothing moves with main: a later change of the rule belongs to the record of
// that change, and the row that sends for the first time (ZL-2) is meant to be found.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HOME = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const RULES = "PRODUCT-INVARIANTS.md";
const BEFORE = "482f143f4ce073dcffc564ab3715f7208e9f60bd";
const MAIN = "c7b63049f429e34afda35fb2631330b813d3117f";
/** What the owner approved: the sentence ends «Vì sao», the calls end «Dấu hiệu». */
export const SENTENCE =
  "Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi hàng loạt.";
export const CALLS = String.raw`|\.(sendMessage|sendFriendRequest|forwardMessage)\(`;
const SENDS = [
  "await api.sendMessage(text, id, ThreadType.User);",
  "await api.sendFriendRequest(greeting, user);",
  "await this.#api.forwardMessage(message, ids);",
];
const CLEAN = ["await sendMessage({ requestId, text });", "navigator.share({ url });"];

const [, , probe, ...argv] = process.argv;
const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const root = resolve(arg("--root") ?? HOME);
const say = (text) => console.log(`${probe}: ${text}`);
const fail = (text) => {
  say(text);
  process.exit(1);
};
const git = (at, args, input) =>
  execFileSync("git", ["-C", at, ...args], { encoding: "utf8", input, maxBuffer: 256 << 20 });
const before = () => git(HOME, ["cat-file", "-p", BEFORE]);

/** The row of the ledger that copies the sentence, the calls and the owner's words from the page he approved. */
function source() {
  const file = arg("--ledger") ?? join(HOME, "_acceptance/loi-luat-mot-lan-mot-nguoi/decisions.jsonl");
  const rows = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const row = rows.find((r) => r.id === "d-20261224T043144Z-3");
  if (!row) fail("the ledger has lost the row with the approved text");
  return row.decision;
}

function approved() {
  const lines = before().split("\n");
  const from = lines.findIndex((l) => l.startsWith("## SP-3 "));
  const at = (start) => lines.findIndex((l, i) => i > from && l.startsWith(start));
  const signal = at("- Dấu hiệu: `");
  lines[signal] = lines[signal].replace(/`$/, () => `${CALLS}\``);
  lines[at("- Vì sao: ")] += ` ${SENTENCE}`;
  return lines.join("\n");
}

function signal(text) {
  const block = text.split(/^## /m).find((b) => b.startsWith("SP-3 "));
  const source = block?.match(/^- Dấu hiệu: `(.*)`$/m)?.[1];
  if (!source) fail("SP-3 has no signal");
  return new RegExp(source);
}

/** The files of main in the scope of SP-3, unpacked in a folder of their own; --main <folder> reads that one instead. */
function mainLines() {
  const given = arg("--main");
  const dir = given ?? realpathSync(mkdtempSync(join(tmpdir(), "sp3-main-")));
  try {
    if (!given) {
      const tar = execFileSync("git", ["-C", HOME, "archive", MAIN, "src", "services/zalo"], { maxBuffer: 256 << 20 });
      execFileSync("tar", ["-x", "-C", dir], { input: tar });
    }
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
    return files.map((f) => {
      const path = join(f.parentPath, f.name);
      return [path.slice(dir.length + 1), readFileSync(path, "utf8").split("\n")];
    });
  } finally {
    if (!given) rmSync(dir, { recursive: true, force: true });
  }
}

const PROBES = {
  luat() {
    if (!source().includes(`«${SENTENCE}»`)) fail("the sentence differs from the one the owner approved");
    if (!source().includes(`\`${CALLS}\``)) fail("the calls differ from the ones the owner approved");
    const [now, want] = [readFileSync(join(root, RULES), "utf8"), approved()];
    if (now !== want) {
      const [a, b] = [now.split("\n"), want.split("\n")];
      const i = a.findIndex((line, k) => line !== b[k]);
      fail(`${RULES} is not the approved file, line ${i + 1}: ${a[i] ?? "missing"}`);
    }
    say("only the signal and the reason of SP-3 changed, to the approved text");
  },
  "dau-hieu"() {
    const [old, now] = [signal(before()), signal(readFileSync(join(root, RULES), "utf8"))];
    for (const line of SENDS) {
      if (old.test(line)) fail(`the old signal already finds: ${line}`);
      if (!now.test(line)) fail(`misses a call that sends: ${line}`);
    }
    for (const line of CLEAN) if (now.test(line)) fail(`flags clean code: ${line}`);
    const files = mainLines();
    if (files.length < 500) fail(`read only ${files.length} files of main`);
    const hits = files.flatMap(([f, lines]) => lines.flatMap((l, i) => (now.test(l) ? [`${f}:${i + 1}`] : [])));
    if (hits.length) fail(`flags ${hits.length} lines of main: ${hits.slice(0, 5).join(", ")}`);
    say(`finds ${SENDS.length} calls the old one missed, flags 0 lines in ${files.length} files of main`);
  },
  commit() {
    const words = source().match(/nguyên văn «([^»]+)»/)?.[1];
    if (!words) fail("the ledger holds no words of the owner");
    const id = git(HOME, ["hash-object", "--stdin"], approved()).trim();
    const log = ["log", "--no-merges", "--reverse", "--format=%H", `--find-object=${id}`, "HEAD", "--", RULES];
    const sha = git(root, log).split("\n")[0];
    if (!sha) fail(`no commit brings the approved ${RULES}`);
    const others = git(root, ["show", "--format=", "--name-only", sha])
      .split("\n")
      .filter((f) => f && f !== RULES);
    if (others.length) fail(`commit ${sha.slice(0, 8)} also changes ${others.join(", ")}`);
    if (!git(root, ["show", "-s", "--format=%B", sha]).includes(`«${words}»`))
      fail(`commit ${sha.slice(0, 8)} does not quote «${words}»`);
    say(`commit ${sha.slice(0, 8)} changes only ${RULES} and quotes the owner`);
  },
};

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  if (!PROBES[probe]) throw new Error("usage: do.mjs luat | dau-hieu | commit");
  say(`root ${root}`);
  for (const id of [BEFORE, MAIN])
    if (spawnSync("git", ["-C", HOME, "cat-file", "-e", id]).status !== 0) fail(`needs the full history of git: no ${id}`);
  PROBES[probe]();
}
