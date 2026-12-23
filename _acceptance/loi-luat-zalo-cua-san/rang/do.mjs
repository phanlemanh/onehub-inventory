// Probes of loi-luat-zalo-cua-san: node do.mjs luat | agents | commit [--root <copy>] [--ledger <copy>].
//   luat    PRODUCT-INVARIANTS.md is the file before this round with exactly the two approved lines of SP-3.
//   agents  the «Product invariants» section of AGENTS.md is the one before this round with exactly the approved line.
//   commit  the commit that brings the approved file changes no other file and quotes the owner's words of the gate.
// The owner's words are the last line of the ledger with stage gate1 and decided_by; it names the Hỏi-1 line it answers.
// «Before» is a git blob, so nothing moves with main, and no probe counts commits: a later change of the rule belongs to
// the record of that change. Each probe prints the root it measured.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HOME = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const RULES = "PRODUCT-INVARIANTS.md";
const BEFORE = {
  rules: "d997b8bd3854734b2ce2cf6b0954920ba88b75f7",
  agents: "f6d23377322f42f540c0096e15ba97e97d1bdb40",
};
/** [old, new] lines. The new ones are the texts of Hỏi-1; the ledger must hold them word for word. */
export const SCOPE = ["- Phạm vi: `src/**`", "- Phạm vi: `src/**`, `services/zalo/**`"];
export const WHY = [
  "- Vì sao: Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình để nhắn và trả lời ngay trong sản phẩm. Sản phẩm không tự trả lời và không đăng vào nhóm.",
  "- Vì sao: Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình để nhắn và trả lời ngay trong sản phẩm. Quản trị sàn được nối Zalo của sàn để người của sàn cùng nhắn và trả lời ngay trong sản phẩm. Sản phẩm không tự trả lời và không đăng vào nhóm.",
];
export const TWO = [
  "2. **A person always presses send.** A member may connect their own Zalo account and chat from inside the product. No posting to groups, no automatic replies.",
  "2. **A person always presses send.** A member may connect their own Zalo account and chat from inside the product. A company admin may connect the company's Zalo account for members to chat from inside the product. No posting to groups, no automatic replies.",
];

const [, , probe, ...argv] = process.argv;
const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const root = resolve(arg("--root") ?? HOME);
const say = (text) => console.log(`${probe}: ${text}`);
const fail = (text) => {
  say(text);
  process.exit(1);
};
const git = (at, args, input) => execFileSync("git", ["-C", at, ...args], { encoding: "utf8", input });
const blob = (sha) => git(HOME, ["cat-file", "-p", sha]);

const rows = () =>
  readFileSync(arg("--ledger") ?? join(HOME, "_acceptance/loi-luat-zalo-cua-san/decisions.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));

/** The last Hỏi-1 line holds the texts word for word, and the owner's answer names that very line. */
function checkAsked() {
  const asked = rows()
    .filter((r) => r.decision?.startsWith("Hỏi-1 "))
    .at(-1);
  for (const text of [SCOPE[1], WHY[1], TWO[1]])
    if (!asked?.decision.includes(text.replace(/^(- [^:]+: |2\. )/, "")))
      fail(`the text differs from Hỏi-1: ${text}`);
  const answer = ownerAnswer();
  if (!answer) fail("the owner has not answered at the scope gate");
  if (!answer.why?.includes(`trả lời dòng ${asked.id}`)) fail(`the owner's answer does not name ${asked.id}`);
}

function ownerAnswer() {
  return rows()
    .filter((r) => r.stage === "gate1" && r.decided_by)
    .at(-1);
}

function approvedRules() {
  const lines = blob(BEFORE.rules).split("\n");
  const at = lines.findIndex((l) => l.startsWith("## SP-3 "));
  for (const [old, next] of [SCOPE, WHY]) {
    const i = lines.indexOf(old, at);
    if (i < 0) fail(`the file before the round has no line: ${old}`);
    lines[i] = next;
  }
  return lines.join("\n");
}

function firstDifference(now, want) {
  const [a, b] = [now.split("\n"), want.split("\n")];
  const i = a.findIndex((line, k) => line !== b[k]);
  return i < 0 ? `line ${a.length + 1} is missing` : `line ${i + 1}: ${a[i]}`;
}

function section(text) {
  const from = text.indexOf("## Product invariants");
  const to = text.indexOf("\n## ", from);
  if (from < 0 || to < 0) fail("AGENTS.md has no «Product invariants» section");
  return text.slice(from, to);
}

const PROBES = {
  luat() {
    checkAsked();
    const now = readFileSync(join(root, RULES), "utf8");
    const want = approvedRules();
    if (now !== want) fail(`${RULES} is not the approved file, ${firstDifference(now, want)}`);
    say("only the scope and the reason of SP-3 changed, to the approved text");
  },
  agents() {
    checkAsked();
    const now = section(readFileSync(join(root, "AGENTS.md"), "utf8"));
    const want = section(blob(BEFORE.agents)).replace(TWO[0], () => TWO[1]);
    if (now !== want) fail(`the invariants are not the approved text, ${firstDifference(now, want)}`);
    say("only invariant 2 changed, to the approved text");
  },
  commit() {
    const words = ownerAnswer()?.decision.match(/«([^»]+)»/)?.[1];
    if (!words) fail("the ledger holds no words of the owner at the scope gate");
    const id = git(HOME, ["hash-object", "--stdin"], approvedRules()).trim();
    const log = ["log", "--no-merges", "--reverse", "--format=%H", `--find-object=${id}`, "HEAD", "--", RULES];
    const sha = git(root, log).split("\n")[0];
    if (!sha) fail(`no commit brings the approved ${RULES}`);
    const files = git(root, ["show", "--format=", "--name-only", sha]).split("\n");
    const others = files.filter((f) => f && f !== RULES);
    if (others.length) fail(`commit ${sha.slice(0, 8)} also changes ${others.join(", ")}`);
    const message = git(root, ["show", "-s", "--format=%B", sha]);
    if (!message.includes(`«${words}»`)) fail(`commit ${sha.slice(0, 8)} does not quote «${words}»`);
    say(`commit ${sha.slice(0, 8)} changes only ${RULES} and quotes the owner`);
  },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!PROBES[probe]) throw new Error("usage: do.mjs luat | agents | commit");
  say(`root ${root}`);
  PROBES[probe]();
}
