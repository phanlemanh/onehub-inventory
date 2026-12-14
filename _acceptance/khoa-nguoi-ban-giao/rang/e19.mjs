// E19 (AC-10): the lifecycle cells this round does not build point at row 18c, the lock cells at the actions of row
// 18a, and the roadmap carries row 18c in the 2026-12-21 milestone. Prints one pinned line per miss; exit 1 on any miss.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const root = process.argv[2] ?? ".";
const LOAD = (file) =>
  JSON.parse(
    execFileSync(
      "python3",
      [
        "-c",
        "import json,sys;sys.path.insert(0,'tools');from pathlib import Path;from repo_ontology import load_yaml_file;" +
          `print(json.dumps(load_yaml_file(Path(${JSON.stringify(file)}))))`,
      ],
      { cwd: root, encoding: "utf8" },
    ),
  );

const misses = [];
const roadmap = JSON.parse(readFileSync(`${root}/docs/plan/lo-trinh.json`, "utf8"));
if (!roadmap.hang.some((h) => h.ma === "18c")) misses.push("E19: lộ trình thiếu hàng 18c");
const launch = roadmap.moc.find((m) => m.ngay === "2026-12-21");
if (!launch?.hang.includes("18c")) misses.push("E19: mốc 2026-12-21 thiếu hàng 18c");

const listing = LOAD("ontology/entities/Listing.yaml").vong_doi ?? {};
const member = LOAD("ontology/entities/Member.yaml").vong_doi ?? {};
const deferred = {
  "Listing.rieng.nhan": listing.rieng?.nhan,
  "Listing.rieng.doi_nguoi_giu": listing.rieng?.doi_nguoi_giu,
  "Member.go": member.go,
};
for (const [cell, value] of Object.entries(deferred)) {
  if (value?.hang === "18a") misses.push(`E19: ô ${cell} còn trỏ 18a`);
  else if (value?.hang !== "18c") misses.push(`E19: ô ${cell} không trỏ 18c`);
}
const built = { "Member.rieng.khoa": "lockMember", "Member.rieng.mo_khoa": "unlockMember" };
for (const [cell, action] of Object.entries(built)) {
  const value = cell.endsWith("mo_khoa") ? member.rieng?.mo_khoa : member.rieng?.khoa;
  if (value?.co !== action || value?.hang) misses.push(`E19: ô ${cell} chưa trỏ co: ${action}`);
}

try {
  execFileSync("python3", ["-m", "tools.coverage_matrix.lifecycle", "--check"], { cwd: root, stdio: "pipe" });
} catch {
  misses.push("E19: công cụ vòng đời đỏ (python3 -m tools.coverage_matrix.lifecycle --check)");
}

for (const m of misses) console.log(m);
console.log(misses.length ? `E19: ${misses.length} chỗ chưa đạt` : "E19: đạt");
process.exit(misses.length ? 1 : 0);
