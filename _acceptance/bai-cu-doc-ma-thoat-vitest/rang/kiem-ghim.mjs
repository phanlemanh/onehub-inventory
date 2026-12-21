#!/usr/bin/env node
// E6 of bai-cu-doc-ma-thoat-vitest: DT-8 was re-pinned once AFTER the fix of bai-cu.mjs, by the kit's repin-lane.
// Reads DT-8's run-log.jsonl, evidence-report.md and evals.yaml and names the first broken link. The signature it
// keeps is the one on the main line (git show <merge base>), not a typed constant; the re-pin must descend from the
// last commit on the branch that changed bai-cu.mjs, so an older re-pin line of DT-8 does not count.
// Usage: node kiem-ghim.mjs [--thu]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const DT8 = "_acceptance/dat-va-duong-thap-tang";
const FIXED = `${DT8}/rang/bai-cu.mjs`;
// A record re-pinned by the kit's repin-lane, its pin intact: the positive control of the reader on a real line.
const REAL = "_acceptance/adopt-design-assembly";

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const isAncestor = (a, b) => {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", a, b]);
    return true;
  } catch {
    return false;
  }
};
const parseLog = (text) =>
  text.split("\n").flatMap((l) => {
    try {
      return [JSON.parse(l)];
    } catch {
      return [];
    }
  });
const signoffOf = (report) => report.match(/^human_signoff:\s*(.*)$/m)?.[1].trim();

/** The ids of the machine evals (test or script) of an evals.yaml, by line. */
export const machineIds = (yaml) => {
  const out = [];
  let id;
  for (const line of yaml.split("\n")) {
    const m = line.match(/^\s*-\s+id:\s*(\S+)/);
    if (m) id = m[1];
    const e = line.match(/^\s+executor:\s*(\S+)/);
    if (e && id && (e[1] === "test" || e[1] === "script")) out.push(id);
  }
  return out;
};

/**
 * What is wrong with the re-pin, or null. `signoff` is the signature the record had before the row; `afterFix(sha)`
 * says whether a pinned commit holds the fix.
 */
export function pinWrong(lines, report, ids, { signoff, afterFix }) {
  const pin = lines.filter((l) => l.kind === "repin").at(-1);
  if (!pin) return "không có dòng repin";
  if (!afterFix(pin.sha)) return `dòng repin cũ hơn bản sửa (${pin.run_id})`;
  for (const id of ids) {
    if (!(id in (pin.evals_exit ?? {}))) return `dòng repin thiếu ${id}`;
    if (pin.evals_exit[id] !== 0) return `${id} thoát ${pin.evals_exit[id]}`;
  }
  const vc = report.match(/^verified_commit:\s*(\S+)/m)?.[1];
  if (vc !== pin.sha) return `verified_commit ${vc} khác sha ${pin.sha}`;
  if (!new RegExp(`### Re-pin lần[^\\n]*\\nrun_id: ${pin.run_id}`).test(report)) return `báo cáo không cite run_id ${pin.run_id}`;
  if (signoffOf(report) !== signoff) return "human_signoff đã đổi";
  return null;
}

function selfCheck() {
  const ids = ["E1", "E10"];
  const so = "[Tên] 2026-12-21";
  const good = { kind: "repin", run_id: "r1", sha: "abc", evals_exit: { E1: 0, E10: 0 } };
  const rep = (sha, s = so) => `verified_commit: ${sha}\nhuman_signoff: ${s}\n### Re-pin lần 1 — x\nrun_id: r1\n`;
  const yes = { signoff: so, afterFix: () => true };
  const cases = [
    ["xanh", [good], rep("abc"), yes, null],
    ["không dòng", [], rep("abc"), yes, "không có dòng repin"],
    ["dòng cũ", [good], rep("abc"), { ...yes, afterFix: () => false }, "dòng repin cũ hơn bản sửa (r1)"],
    ["lệch sha", [good], rep("def"), yes, "verified_commit def khác sha abc"],
    ["thiếu E10", [{ ...good, evals_exit: { E1: 0 } }], rep("abc"), yes, "dòng repin thiếu E10"],
    ["E10 đỏ", [{ ...good, evals_exit: { E1: 0, E10: 1 } }], rep("abc"), yes, "E10 thoát 1"],
    ["không cite", [good], "verified_commit: abc\nhuman_signoff: " + so + "\n", yes, "báo cáo không cite run_id r1"],
    ["chữ ký đổi", [good], rep("abc", "ai đó"), yes, "human_signoff đã đổi"],
  ];
  for (const [name, lines, report, opt, want] of cases) {
    const got = pinWrong(lines, report, ids, opt);
    if (got !== want) throw new Error(`kiem-ghim --thu [${name}]: nói ${got}, cần ${want}`);
  }
  // The reader on a real line the kit wrote: a record pinned by repin-lane reads as whole.
  const report = readFileSync(`${REAL}/evidence-report.md`, "utf8");
  const real = pinWrong(parseLog(readFileSync(`${REAL}/run-log.jsonl`, "utf8")), report, machineIds(readFileSync(`${REAL}/evals.yaml`, "utf8")), {
    signoff: signoffOf(report),
    afterFix: () => true,
  });
  if (real !== null) throw new Error(`kiem-ghim --thu [dòng thật ${REAL}]: nói ${real}, cần xanh`);
  console.log(`kiem-ghim --thu: ${cases.length} ca giả nói đúng, dòng repin thật của ${REAL} đọc xanh`);
}

function main() {
  const base = git("merge-base", "HEAD", "origin/main");
  const fix = git("log", "-1", "--format=%H", `${base}..HEAD`, "--", FIXED);
  if (!fix) {
    console.log(`DO ghim: nhánh chưa có commit sửa ${FIXED}`);
    process.exitCode = 1;
    return;
  }
  const signoff = signoffOf(git("show", `${base}:${DT8}/evidence-report.md`));
  const wrong = pinWrong(
    parseLog(readFileSync(`${DT8}/run-log.jsonl`, "utf8")),
    readFileSync(`${DT8}/evidence-report.md`, "utf8"),
    machineIds(readFileSync(`${DT8}/evals.yaml`, "utf8")),
    { signoff, afterFix: (sha) => isAncestor(fix, sha) },
  );
  if (wrong) {
    console.log(`DO ghim: ${wrong}`);
    process.exitCode = 1;
  } else console.log(`ghim: DT-8 ghim lại xanh sau bản sửa ${fix.slice(0, 9)}, chữ ký giữ nguyên`);
}

if (process.argv[2] === "--thu") selfCheck();
else main();
