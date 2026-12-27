// E4 (AC-4): counts the runs of one group in a Playwright run and asks for every one of them green, with no retry.
// Usage:
//   node bao.mjs <run> --nhom <label> --du-an <project> --ten <title start> --can <n>
//     <run> is a Playwright JSON report, or the text of a list-reporter log. Exit 0 «bao: <label>: <n>/<n> xanh»;
//     1 «bao: cần <n>/<n> lượt xanh cho <label>, không thử lại (…)» when a run is red, missing or retried.
//   node bao.mjs <run> --doi-chung --nhom <label> --du-an <project> --ten <title start> --can <n>
//     information only, always exit 0: how many runs went red and how often a notice took the pointer.
//   node bao.mjs --tu-kiem
//     the counter's own two sides on real runs in rang/mau/, through both readers. Text: a red run on Mini M6 at the
//     DT-2 tree must give exit 1 with «bao: cần 5/5 lượt xanh cho RF5 1440»; the green log of the forced-position pair
//     must give exit 0. JSON, the reader every graded run uses: five green runs give 0; twenty runs, all there, four of
//     them red give 1; five runs with one green only on its retry give 1; a report that is not there gives 1.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes("--tu-kiem")) {
  const cases = [
    {
      file: "mau/rf5-do-mini-dt2.txt",
      args: ["--nhom", "RF5 1440", "--du-an", "1440", "--ten", "Review Focus 5", "--can", "5"],
      code: 1,
      pinned: "bao: cần 5/5 lượt xanh cho RF5 1440",
    },
    {
      file: "mau/cap-pha-A-xanh.txt",
      args: ["--nhom", "cặp phá A 1440", "--du-an", "1440", "--ten", "K RF5", "--can", "3"],
      code: 0,
      pinned: "bao: cặp phá A 1440: 3/3 xanh",
    },
    {
      file: "mau/json-xanh-360.json",
      args: ["--nhom", "RF5 360", "--du-an", "360", "--ten", "Review Focus 5", "--can", "5"],
      code: 0,
      pinned: "bao: RF5 360: 5/5 xanh",
    },
    {
      file: "mau/json-do-1440.json",
      args: ["--nhom", "RF5 1440", "--du-an", "1440", "--ten", "Review Focus 5", "--can", "20"],
      code: 1,
      pinned: "cho RF5 1440, không thử lại (16 xanh, 4 đỏ, 20 lượt, 0 lượt thử lại)",
    },
    {
      file: "mau/json-thu-lai-360.json",
      args: ["--nhom", "RF5 360", "--du-an", "360", "--ten", "Review Focus 5", "--can", "5"],
      code: 1,
      pinned: "cho RF5 360, không thử lại (4 xanh, 1 đỏ, 5 lượt, 1 lượt thử lại)",
    },
    {
      file: "mau/khong-co.json",
      args: ["--nhom", "RF5 360", "--du-an", "360", "--ten", "Review Focus 5", "--can", "5"],
      code: 1,
      pinned: "bao: không đọc được báo cáo của RF5 360",
    },
  ];
  for (const c of cases) {
    let code = 0;
    let log;
    try {
      log = execFileSync("node", [fileURLToPath(import.meta.url), join(here, c.file), ...c.args], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (e) {
      code = e.status;
      log = `${e.stdout ?? ""}${e.stderr ?? ""}`;
    }
    if (code !== c.code || !log.includes(c.pinned)) {
      console.error(`bao: tự kiểm hỏng trên ${c.file}: thoát ${code}, cần ${c.code} với «${c.pinned}»`);
      console.error(log);
      process.exit(1);
    }
    console.log(`bao: tự kiểm ${c.file}: thoát ${code} đúng «${c.pinned}»`);
  }
  process.exit(0);
}

const file = args[0];
const label = opt("--nhom");
const project = opt("--du-an");
const title = opt("--ten");
const need = Number(opt("--can"));
if (!file || !label || !project || !title || !Number.isInteger(need) || need < 1) {
  console.error("bao: cần <run> --nhom <label> --du-an <project> --ten <title start> --can <n>");
  process.exit(2);
}
let text;
try {
  text = readFileSync(file, "utf8");
} catch {
  // No report means no run: never green. The control stays information only.
  console.error(`bao: không đọc được báo cáo của ${label} (${file}): không có lượt nào để đếm`);
  process.exit(args.includes("--doi-chung") ? 0 : 1);
}

/** Every run of the group: its status, and how many tries it took. */
function runs() {
  if (text.trimStart().startsWith("{")) {
    const out = [];
    const walk = (suite) => {
      for (const spec of suite.specs ?? []) {
        if (!spec.title.startsWith(title)) continue;
        for (const t of spec.tests ?? []) {
          if (t.projectName !== project) continue;
          const results = t.results ?? [];
          out.push({
            ok: results.length === 1 && results[0].status === "passed",
            tries: results.length,
          });
        }
      }
      for (const child of suite.suites ?? []) walk(child);
    };
    for (const suite of JSON.parse(text).suites ?? []) walk(suite);
    return out;
  }
  // The list reporter: «  ✓  3 [1440] › tests/…spec.ts:166:1 › <title> (9.6s)»; a retry is a second line «(retry #1)».
  const re = new RegExp(`^\\s*(✓|✘|-)\\s+\\d+\\s+\\[${project}\\]\\s+›\\s+\\S+\\s+›\\s+(.*)$`);
  return text
    .split("\n")
    .map((l) => l.match(re))
    .filter((m) => m && m[2].startsWith(title))
    .map((m) => ({ ok: m[1] === "✓" && !/retry #/.test(m[2]), tries: /retry #/.test(m[2]) ? 2 : 1 }));
}

const all = runs();
const green = all.filter((r) => r.ok).length;
const retried = all.filter((r) => r.tries > 1).length;

if (args.includes("--doi-chung")) {
  const red = all.length - green;
  if (all.length !== need) {
    console.log(`bao: ${label}: đối chứng chỉ có ${all.length}/${need} lượt, không kết luận được`);
    process.exit(0);
  }
  const covered = (text.match(/intercepts pointer events/g) ?? []).length;
  console.log(
    red > 0
      ? `bao: ${label}: ${red}/${all.length} đỏ, ${covered} lần intercepts pointer events`
      : `bao: ${label}: đối chứng không tái hiện (0/${all.length} đỏ)`,
  );
  process.exit(0);
}

if (all.length !== need || green !== need || retried > 0) {
  console.error(
    `bao: cần ${need}/${need} lượt xanh cho ${label}, không thử lại (${green} xanh, ${all.length - green} đỏ, ${all.length} lượt, ${retried} lượt thử lại)`,
  );
  process.exit(1);
}
console.log(`bao: ${label}: ${need}/${need} xanh`);
