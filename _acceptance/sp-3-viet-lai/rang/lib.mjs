// Shared by the probes of sp-3-viet-lai. The tree root comes from this file's place (three levels up from rang/), or
// from --root <dir> for a broken copy; each probe prints the root it measured so the two-way test can check it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** The texts the owner approves at the scope gate. Change them only with a new signature. */
export const APPROVED = {
  why: "- Vì sao: Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình để nhắn và trả lời ngay trong sản phẩm. Sản phẩm không tự trả lời và không đăng vào nhóm.",
  agents2:
    "2. **A person always presses send.** A member may connect their own Zalo account and chat from inside the product. No posting to groups, no automatic replies.",
  ownerWords: "Bỏ luật SP-3 và viết lại",
};

/** The files as they were before this round: git blobs, so the measure does not move when main moves. */
export const BEFORE = {
  rules: "8ee15fdf20865e117d188e4fcb9769b2318e98e0",
  agents: "227a542079a23241f8d6c99fb81f546686098dc3",
  declareCommit: "b455ce3d",
};

export const OLD = {
  why: "- Vì sao: Không tích hợp gửi qua Zalo cá nhân, không đăng vào nhóm, không tự trả lời; sản phẩm chỉ mở bảng chia sẻ của thiết bị.",
  agents2: "2. **A person always presses send.** No sending through personal Zalo, no posting to groups, no automatic replies.",
};

export function blob(sha) {
  return execFileSync("git", ["-C", HOME, "cat-file", "-p", sha], { encoding: "utf8" });
}

export function arg(argv, name) {
  const at = argv.indexOf(name);
  return at > 0 ? argv[at + 1] : undefined;
}

export function rootFromArgs(argv) {
  const r = arg(argv, "--root");
  return r ? resolve(r) : resolve(HOME);
}

export function printRoot(name, root) {
  console.log(`${name}: root ${root}`);
}

export function fail(name, message) {
  console.log(`${name}: ${message}`);
  process.exit(1);
}

/** The last Hỏi-1 line of the record's ledger (or a gate1 line that replaces it) must hold both approved texts word for
 * word, so APPROVED cannot drift from what the owner signed. --ledger <file> points at a broken copy. */
export function checkSigned(name, argv) {
  const file = arg(argv, "--ledger") ?? join(HOME, "_acceptance", "sp-3-viet-lai", "decisions.jsonl");
  const rows = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const isQ1 = (r) => typeof r.decision === "string" && r.decision.startsWith("Hỏi-1 ");
  const q1ids = new Set(rows.filter(isQ1).map((r) => r.id));
  const signed = rows.filter((r) => isQ1(r) || (r.stage === "gate1" && q1ids.has(r.supersedes))).at(-1);
  const body = APPROVED.why.replace("- Vì sao: ", "");
  if (!signed || !signed.decision.includes(body) || !signed.decision.includes(APPROVED.agents2))
    fail(name, "APPROVED differs from the signed Hỏi-1 text");
}
