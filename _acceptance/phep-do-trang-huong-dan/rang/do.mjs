// Measures of the record phep-do-trang-huong-dan. Usage: node _acceptance/phep-do-trang-huong-dan/rang/do.mjs <chieu-do|vung|ghim>
// Exit 0 is met, 1 is not met, 2 is could not measure. No database, no network.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RECORD = "_acceptance/du-lieu-thu";
const SH = `${RECORD}/rang/chay.sh`;
const EVALS = `${RECORD}/evals.yaml`;
const GUIDE = "docs/van-hanh/du-lieu-thu.md";
const LABELS = "ontology/labels.yaml";
const DONE =
  "huong-dan: fifteen sections whole, 14b, 18a and 18b on their real screens, nothing waits for a merge, sign-in as chosen";
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const fail = (code, lines) => {
  for (const l of [lines].flat()) console.error(l);
  process.exit(code);
};

/** Replaces the one place that says `from`; a page that moved on is a page this measure cannot bend. */
function bend(text, from, to) {
  if (text.split(from).length !== 2) fail(2, `không đo được: không thấy đúng một chỗ «${from}»`);
  return text.replace(from, () => to);
}

/** The signed record's own measure, run on a copy of the page and the labels. */
function run(page, labels) {
  const dir = mkdtempSync(join(tmpdir(), "huong-dan-"));
  try {
    for (const f of [SH, GUIDE, LABELS]) mkdirSync(join(dir, dirname(f)), { recursive: true });
    cpSync(join(ROOT, SH), join(dir, SH));
    writeFileSync(join(dir, GUIDE), page);
    writeFileSync(join(dir, LABELS), labels);
    const r = spawnSync("bash", [SH, "huong-dan"], { cwd: dir, encoding: "utf8" });
    return { code: r.status, last: r.stdout.trim().split("\n").at(-1), said: r.stderr.trim() };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function chieuDo() {
  const page = read(GUIDE);
  const labels = read(LABELS);
  const now = run(page, labels);
  if (now.code !== 0 || now.last !== DONE)
    fail(1, [`E1: trang hôm nay không đạt (thoát ${now.code})`, now.said || now.last]);
  const waits = "the guide still waits for a merged row";
  const cases = [
    ["mục 14 lại chờ PR đã gộp", bend(page, "### 14. Sửa, gỡ, xoá dữ liệu (18b)\n", "### 14. Sửa, gỡ, xoá dữ liệu (18b)\n\nPhần này **chờ PR #316 gộp**, và gộp sau 18a.\n"), labels, waits],
    ["một dòng «Khi 18b gộp» ở phần đăng nhập", bend(page, "## Đăng nhập từng vai\n", "## Đăng nhập từng vai\n\nKhi 18b gộp, làm thêm mục 14.\n"), labels, waits],
    ["mục 14 giao cho vai khác", bend(page, "- **Vai:** Trưởng nhóm. Quản trị sàn không mở được Liên hệ", "- **Vai:** Đầu chủ. Quản trị sàn không mở được Liên hệ"), labels, "18b does not give the work to the team lead"],
    ["mục 14 thiếu lối Xoá căn", bend(page, " › Xoá căn;", ";"), labels, "18b opens [«…» Xoá tên và số], the product has [Xoá căn Xoá tên và số]"],
    ["mục 14 thiếu lối Xoá tên và số", bend(page, " › Xoá tên và số.", "."), labels, "18b opens [Xoá căn «…» của một dòng], the product has [Xoá căn Xoá tên và số]"],
    ["mục 14 không nói xoá là hẳn", bend(page, "và không lấy lại được. Đừng xoá căn mẫu", "trên sàn mẫu. Đừng xoá căn mẫu"), labels, "18b does not say the removal is final"],
    ["mục 14 không dặn chừa căn mẫu", bend(page, "Đừng xoá căn mẫu: ", ""), labels, "18b does not say to leave the sample units alone"],
    ["sản phẩm đổi tên nút mà trang giữ tên cũ", page, bend(labels, "    pref: Xoá căn\n", "    pref: Gỡ căn\n"), "18b opens [Xoá căn Xoá tên và số], the product has [Gỡ căn Xoá tên và số]"],
    ["sản phẩm rút ngắn tên nút mà trang giữ tên cũ", page, bend(labels, "    pref: Xoá tên và số\n", "    pref: Xoá tên\n"), "18b opens [Xoá căn Xoá tên và số], the product has [Xoá căn Xoá tên]"],
    ["mục 14 thêm một lối không có", bend(page, " › Xoá tên và số.", " › Xoá tên và số;\n  - Cài đặt › Xoá sàn."), labels, "18b opens [Xoá căn Xoá tên và số Xoá sàn], the product has [Xoá căn Xoá tên và số]"],
    ["mục 14 giao cho vai khác mà vẫn nhắc Trưởng nhóm", bend(page, "- **Vai:** Trưởng nhóm. Quản trị sàn không mở được Liên hệ", "- **Vai:** Đầu chủ. Trưởng nhóm không mở được Liên hệ"), labels, "18b does not give the work to the team lead"],
    ["nhãn mất khỏi từ điển", page, bend(labels, "  EraseContactPersonalData:\n", "  EraseContactData:\n"), "the ontology has no label for EraseContactPersonalData"],
  ];
  const bad = [];
  for (const [name, p, l, want] of cases) {
    const r = run(p, l);
    const ok = r.code === 1 && r.said.includes(`DO huong-dan: ${want}`);
    console.log(`  ${ok ? "đỏ đúng" : "SAI"} · ${name} · ${r.said || r.last}`);
    if (!ok) bad.push(`E1: «${name}» phải đỏ với «${want}», phép đo thoát ${r.code}`);
  }
  if (bad.length) fail(1, bad);
  console.log(`E1: trang hôm nay đạt, ${cases.length} trang sai đều bị gọi tên`);
}

const START = "  # AC-10: fifteen feature sections";
const END = "  # AC-11: every link code";
/** The lines the change may take out of the signed measure: the wait for #316, and the words that described it. */
const MAY_GO = [
  "  # AC-10: fifteen feature sections, each with role, screen, what to try and what to expect; the three waiting parts name",
  "  # their pull request; the sign-in section is the owner's choice.",
  "    # 14b (#306) and 18a (#315) are on main; only 18b (#316) still waits. The whole page is read, not two sections",
  "    # (round 4: a stale «Khi 18a gộp» sat in the sign-in part): every line that waits on a merge must name 18b or #316.",
  "    waiting=\"$(grep -nE '[Cc]hờ PR #[0-9]+|([Kk]hi|[Cc]hưa|[Ss]ẽ|[Đđ]ợi|[Cc]hờ)[^.]*gộp' \"$GUIDE\" | grep -vE '#316|18b' || true)\"",
  "    sec '### 14. ' | grep -q 'chờ PR #316' || do_ \"huong-dan: 18b does not name #316\"",
  '    echo "huong-dan: fifteen sections whole, 14b and 18a on their real screens, 18b waits for #316, sign-in as chosen"',
];
/** The lines the change puts in, word for word and in this order. */
const ADDED = read("_acceptance/phep-do-trang-huong-dan/rang/dong-them.txt").trimEnd().split("\n");
const MAY_CHANGE = [
  /^_acceptance\/phep-do-trang-huong-dan\//,
  /^_acceptance\/du-lieu-thu\/(rang\/chay\.sh|evals\.yaml|sua-sau-ky\.md|run-log\.jsonl|evidence-report\.md)$/,
  /^wiki\/log\/[^/]+\.md$/,
];

/** What is wrong with a change, by name; empty when it is only what the owner opened this row for. */
function judge({ files, sh, evals }) {
  const out = files.filter((f) => !MAY_CHANGE.some((r) => r.test(f))).map((f) => `đổi tệp ngoài hàng: ${f}`);
  const cut = (t) => [t.slice(0, t.indexOf(START)), t.slice(t.indexOf(START), t.indexOf(END)), t.slice(t.indexOf(END))];
  if ([sh.old, sh.now].some((t) => t.indexOf(START) < 0 || t.indexOf(END) < t.indexOf(START)))
    return [...out, "không thấy nhóm huong-dan trong phép đo"];
  const [a, b] = [cut(sh.old), cut(sh.now)];
  if (a[0] !== b[0] || a[2] !== b[2]) out.push("đổi một nhóm đo khác của hồ sơ đã ký");
  // Every line of the group is accounted for: gone and listed, added and listed, or still there in the same order.
  const kept = a[1].split("\n").filter((l) => !MAY_GO.includes(l));
  const added = [];
  const rest = [];
  for (const l of b[1].split("\n")) (ADDED.includes(l) ? added : rest).push(l);
  for (const l of kept) if (!rest.includes(l)) out.push(`bỏ một dòng của phép đo: ${l.trim()}`);
  for (const l of rest) if (!kept.includes(l)) out.push(`thêm một dòng lạ vào phép đo: ${l.trim()}`);
  if (kept.join("\n") !== rest.join("\n")) out.push("các dòng đo cũ đổi chỗ hay đổi số lần");
  if (added.join("\n") !== ADDED.join("\n")) out.push("các dòng đo mới thiếu hay đổi chỗ");
  // In evals.yaml only E11 may differ: its expected text, and the labels among its paths.
  const e11 = (t) => t.replace(/( {2}- id: E11\n(?: {4}.*\n)*? {4}expected: >-\n)( {6}.*\n)+/, "$1");
  const paths = '    paths: ["docs/van-hanh/du-lieu-thu.md", "_acceptance/du-lieu-thu/rang/chay.sh"]\n';
  const wider = paths.replace(', "_acc', ', "ontology/labels.yaml", "_acc');
  if (evals.old.split(paths).length !== 2 || evals.now.split(wider).length !== 2)
    out.push("vùng tệp của E11 không phải vùng cũ thêm từ điển nhãn");
  if (e11(evals.old).replace(paths, wider) !== e11(evals.now)) out.push("đổi tiêu chí đo khác của hồ sơ đã ký");
  return out;
}

function vung() {
  const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" });
  let base;
  try {
    base = git("merge-base", "HEAD", "origin/main").trim();
  } catch {
    fail(2, "không đo được: không có origin/main để so");
  }
  const at = (f) => git("show", `${base}:${f}`);
  const sh = { old: at(SH), now: read(SH) };
  const evals = { old: at(EVALS), now: read(EVALS) };
  if (sh.old.includes(DONE)) {
    const gone = ADDED.filter((l) => !sh.now.includes(`${l}\n`));
    if (gone.length) fail(1, ["E2: dòng đo của mục 14 đã mất khỏi hồ sơ dữ liệu thử:", ...gone]);
    console.log(`E2: hàng đã vào nhánh chính (${base.slice(0, 9)}), các dòng đo của mục 14 còn đủ`);
    return;
  }
  const files = git("diff", "--name-only", base).split("\n").filter(Boolean);
  const good = { files, sh, evals };
  const edit = (from, to) => ({ ...good, sh: { ...sh, now: bend(sh.now, from, to) } });
  const wrong = [
    ["đổi mã sản phẩm", { ...good, files: [...files, "src/app/page.tsx"] }],
    ["đổi tiêu chí của hồ sơ đã ký", { ...good, files: [...files, `${RECORD}/contract.md`] }],
    ["đổi nhóm đo khác", edit("  ma-ngau-nhien)\n    vunit 1 ", "  ma-ngau-nhien)\n    vunit 0 ")],
    ["bỏ phép đếm mười lăm mục", edit('" = 15 ] || do_ "huong-dan: not fifteen feature sections"', '" = 15 ]')],
    ["bỏ phép kiểm đăng nhập riêng", edit('do_ "huong-dan: a sign-in bypass is described"', "true")],
    ["bọc phép kiểm cũ cho khỏi chạy", edit("    sec '### 7. '", "    if false; then :; fi\n    sec '### 7. '")],
    ["định nghĩa lại lệnh báo đỏ", edit("    s14=", '    do_() { echo "DO $*"; }\n    s14=')],
    ["nuốt lỗi", edit('    s14="$(sec \'### 14. \')"\n', '    s14="$(sec \'### 14. \')"\n    set +e\n')],
    ["đổi E12", { ...good, evals: { ...evals, now: bend(evals.now, "Trả PASS khi cả ba vế đạt", "Trả PASS khi một vế đạt") } }],
  ];
  const missed = wrong.filter(([, c]) => judge(c).length <= judge(good).length).map(([n]) => `E2: thay đổi sai lọt: ${n}`);
  if (missed.length) fail(1, missed);
  console.log(`E2: ${wrong.length} thay đổi sai đều bị gọi tên`);
  const problems = judge(good);
  if (problems.length) fail(1, problems.map((p) => `E2: ${p}`));
  console.log("E2: chỉ phép đo của mục 14 và lời mô tả của nó đổi, không dòng đo nào khác bị bỏ");
}

/** What is wrong with a pin line of the signed record; `at` reads a file as it stood on the pinned commit. */
function judgePin(pin, at, now) {
  if (!pin) return ["hồ sơ du-lieu-thu chưa ghim lại lần nào"];
  const out = [SH, EVALS].filter((f) => at(f) !== now[f]).map((f) => `lần ghim cuối chạy một bản khác của ${f}`);
  if (pin.evals_exit?.E11 !== 0) out.push("lần ghim cuối không có E11 đạt");
  const red = Object.entries(pin.evals_exit ?? {}).filter(([, code]) => code !== 0);
  if (red.length || !pin.suites_exit?.length || pin.suites_exit.some((c) => c !== 0))
    out.push("lần ghim cuối có phép đo chưa đạt");
  return out;
}

/** The signed record is pinned again on the very measure that stands here, with every machine measure met. */
function ghim() {
  const now = { [SH]: read(SH), [EVALS]: read(EVALS) };
  const same = (f) => now[f];
  const ok = { suites_exit: [0], evals_exit: { E1: 0, E11: 0 } };
  const wrong = [
    ["chưa ghim", judgePin(undefined, same, now)],
    ["ghim trên phép đo khác", judgePin(ok, (f) => (f === SH ? `${now[f]}\n` : now[f]), now)],
    ["thiếu E11", judgePin({ ...ok, evals_exit: { E1: 0 } }, same, now)],
    ["E11 đỏ", judgePin({ ...ok, evals_exit: { E1: 0, E11: 1 } }, same, now)],
    ["một phép khác đỏ", judgePin({ ...ok, evals_exit: { E1: 1, E11: 0 } }, same, now)],
    ["bộ kiểm chung đỏ", judgePin({ ...ok, suites_exit: [1] }, same, now)],
  ];
  const missed = wrong.filter(([, said]) => !said.length).map(([n]) => `E3: lần ghim sai lọt: ${n}`);
  if (missed.length || judgePin(ok, same, now).length) fail(1, [...missed, "E3: bộ xét dòng ghim không dùng được"]);
  console.log(`E3: ${wrong.length} lần ghim sai đều bị gọi tên`);
  const pin = read(`${RECORD}/run-log.jsonl`)
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l))
    .filter((r) => r.kind === "repin")
    .at(-1);
  const at = (f) => {
    try {
      return execFileSync("git", ["show", `${pin.sha}:${f}`], { cwd: ROOT, encoding: "utf8", stdio: "pipe" });
    } catch {
      return fail(2, `không đo được: không đọc được ${f} ở commit ${pin.sha} mà lần ghim cuối trỏ tới`);
    }
  };
  const problems = judgePin(pin, at, now);
  if (problems.length) fail(1, problems.map((p) => `E3: ${p}`));
  console.log("E3: hồ sơ du-lieu-thu ghim lại trên đúng phép đo mới, mọi phép đo máy đạt");
}

const groups = { "chieu-do": chieuDo, vung, ghim };
const group = groups[process.argv[2]];
if (!group) fail(2, `nhóm không có: ${process.argv[2] ?? ""} (có: ${Object.keys(groups).join(", ")})`);
group();
