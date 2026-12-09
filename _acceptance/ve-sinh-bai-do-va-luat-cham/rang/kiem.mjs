#!/usr/bin/env node
// Phép đo của chính lát ve-sinh-bai-do-va-luat-cham ngoài phần vùng tệp.
//   --phep-nang --khoang   AC-1: chuyển cho kiem-vung.mjs (đọc sổ, khoảng commit và evals.yaml ở một chỗ)
//   --pha <ca>             chiều đỏ của một chế độ: trên bản chép của HEAD, phá đúng một chỗ, commit, chạy chế độ ấy;
//                          phải thoát 1 với dòng ghim. <ca> ∈ phep-nang mien-phi luat-khai chi-paths bo-chung no cho-chay
//   --tu-kiem-neo          AC-10: tệp đo của lát không đọc nhánh chính hay điểm rẽ; trên bản chép có thêm một commit SAU
//                          đỉnh chạm vùng của chúng, E1, E3, E5 vẫn xanh; đối chứng: bỏ neo đỉnh thì E5 đỏ
// Thoát 0 xanh · 1 đỏ («DO <ca>: …») · 2 không chạy được.
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const SLUG = "ve-sinh-bai-do-va-luat-cham";
const argv = process.argv.slice(2);
const KV = join(HERE, "kiem-vung.mjs");
const git = (args, cwd = ROOT) => spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 30 });
const khongChay = (m) => (console.log(`kiem: không chạy được — ${m}`), process.exit(2));

if (argv.includes("--phep-nang")) {
  const r = spawnSync("node", [KV, ...argv], { cwd: ROOT, stdio: "inherit" });
  process.exit(r.status ?? 2);
}

// ── bản chép ──────────────────────────────────────────────────────────────────────────────────────────────────────
const copies = [];
function banChep() {
  const d = join(mkdtempSync(join(tmpdir(), "kiem-")), "cay");
  if (git(["worktree", "add", "-q", "--detach", d, "HEAD"]).status !== 0) khongChay("không dựng được bản chép");
  copies.push(d);
  return d;
}
process.on("exit", () => copies.forEach((d) => git(["worktree", "remove", "--force", d])));
const commit = (d, msg) => {
  git(["add", "-A"], d);
  const r = git(["-c", "core.hooksPath=/dev/null", "-c", "user.name=kiem", "-c", "user.email=kiem@localhost", "commit", "-q", "--no-verify", "-m", msg], d);
  if (r.status !== 0) khongChay(`commit tạm: ${r.stderr.trim()}`);
  return git(["rev-parse", "HEAD"], d).stdout.trim();
};
const chay = (d, mode) => spawnSync("node", [join(d, "_acceptance", SLUG, "rang", "kiem-vung.mjs"), ...mode], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
const doc = (d, f) => readFileSync(join(d, f), "utf8");
const goc = () => readFileSync(join(HERE, "khoang.txt"), "utf8").match(/^goc\s+(\S+)/m)[1];
/** First free record (declared in this range, not part of (b)) and its first eval whose paths line changed. */
function hoSoMienPhi(d) {
  const no = new Set(doc(d, `_acceptance/${SLUG}/no.tsv`).split("\n").map((l) => l.split("\t")[0]));
  const doi = git(["diff", "--name-only", goc(), "HEAD", "--", "_acceptance/*/evals.yaml"], d).stdout.split("\n").filter(Boolean).map((f) => f.split("/")[1]);
  const s = doi.filter((x) => !["bo-kiem-chung-khi-dang-nhap", "khung-luoi-va-ngan-chi-tiet", SLUG].includes(x) && !no.has(x)).sort()[0];
  const diff = git(["diff", "-U0", goc(), "HEAD", "--", `_acceptance/${s}/evals.yaml`], d).stdout;
  return { s, f: `_acceptance/${s}/evals.yaml`, diff };
}

// ── --pha: one break per mode, each pinned line built from the data of the copy ────────────────────────────────────
const PHA = {
  "phep-nang": (d) => {
    // --run-log: the pair of the pinning-lane allowance — a hand edit of the run log of a part (b) record stays red
    if (argv.includes("--run-log")) {
      const rl = "_acceptance/bo-kiem-chung-khi-dang-nhap/run-log.jsonl";
      appendFileSync(join(d, rl), `${JSON.stringify({ ts: "2026-12-05T00:00:00Z", kind: "verify", note: "sửa tay" })}\n`);
      commit(d, "pha phep-nang run-log");
      return ["--phep-nang", "--khoang", `DO phep-nang: bo-kiem-chung-khi-dang-nhap đổi thêm ${rl}`];
    }
    const f = "_acceptance/bo-kiem-chung-khi-dang-nhap/evals.yaml";
    const t = doc(d, f).split("\n");
    const i0 = t.findIndex((l) => /^\s*- id:\s*E9\s*$/.test(l));
    const i = t.findIndex((l, k) => k > i0 && /^\s*expected:/.test(l));
    t[i] = t[i].replace(/"\s*$/, ' (phá thử)"');
    writeFileSync(join(d, f), t.join("\n"));
    commit(d, "pha phep-nang");
    return ["--phep-nang", "--khoang", "DO phep-nang: bo-kiem-chung-khi-dang-nhap:E9.expected đổi"];
  },
  "mien-phi": (d) => {
    const { s, f } = hoSoMienPhi(d);
    writeFileSync(join(d, f), git(["show", `${goc()}:${f}`], d).stdout);
    commit(d, "pha mien-phi");
    return ["--mien-phi", "--khoang", `DO mien-phi: chưa khai: ${s}`];
  },
  "luat-khai": (d) => {
    // --thu-muc: a bare folder the range turned into «<folder>/**» is turned into something else instead — still red
    if (argv.includes("--thu-muc")) {
      const doi = git(["diff", "--name-only", goc(), "HEAD", "--", "_acceptance/*/evals.yaml"], d).stdout.split("\n").filter(Boolean);
      for (const f of doi) {
        if (["bo-kiem-chung-khi-dang-nhap", "khung-luoi-va-ngan-chi-tiet", SLUG].includes(f.split("/")[1])) continue;
        const cu = git(["show", `${goc()}:${f}`], d).stdout.split("\n");
        const t = doc(d, f).split("\n");
        for (let i = 0; i < t.length; i++) {
          const m = /["\s[,]([^"\s[\],]+\/)\*\*(?=["\],])/.exec(t[i]);
          if (!m || !/^\s*paths:/.test(t[i])) continue;
          const id = t.slice(0, i).reverse().find((l) => /^\s*- id:/.test(l)).split("id:")[1].trim();
          // the bare folder must be on the paths line of the SAME eval at the range base, not of any eval of the record
          const ci = cu.findIndex((l) => new RegExp(`^\\s*- id:\\s*${id}\\s*$`).test(l));
          const cuPaths = ci < 0 ? undefined : cu.slice(ci + 1).find((l, k, a) => /^\s*paths:/.test(l) && !a.slice(0, k).some((x) => /^\s*- id:/.test(x)));
          if (!cuPaths || ![`${m[1]}"`, `${m[1]}]`, `${m[1]},`].some((x) => cuPaths.includes(x))) continue;
          t[i] = t[i].replace(`${m[1]}**`, `${m[1]}*.tsx`);
          writeFileSync(join(d, f), t.join("\n"));
          commit(d, "pha luat-khai thu-muc");
          return ["--luat-khai", "--khoang", `DO luat-khai: ${f.split("/")[1]}:${id} đổi ${m[1]} thành ${m[1]}*.tsx`];
        }
      }
      return khongChay("không có thư mục trần nào được khai thành «<thư mục>/**» trong khoảng để phá");
    }
    const { s, f, diff } = hoSoMienPhi(d);
    const dong = diff.split("\n").find((l) => /^\+\s*paths:\s*\[/.test(l)).slice(1);
    writeFileSync(join(d, f), doc(d, f).replace(dong, dong.replace(/paths:\s*\[/, 'paths: ["**", ')));
    commit(d, "pha luat-khai");
    const ev = doc(d, f).split("\n");
    const at = ev.findIndex((l) => l.includes('paths: ["**", '));
    const id = ev.slice(0, at).reverse().find((l) => /^\s*- id:/.test(l)).split("id:")[1].trim();
    return ["--luat-khai", "--khoang", `DO luat-khai: ${s}:${id} nhận **`];
  },
  "chi-paths": (d) => {
    const { s, f } = hoSoMienPhi(d);
    // The pair of the pinning-lane allowance (G-2911-102): a hand edit of the run log or the evidence report that is not
    // what the lane writes must still turn the check red.
    if (argv.includes("--run-log")) {
      const rl = `_acceptance/${s}/run-log.jsonl`;
      appendFileSync(join(d, rl), `${JSON.stringify({ ts: "2026-11-29T00:00:00Z", kind: "verify", note: "sửa tay" })}\n`);
      commit(d, "pha chi-paths run-log");
      return ["--chi-paths", "--khoang", `DO chi-paths: ${s} đổi thêm ${rl}`];
    }
    if (argv.includes("--bao-cao")) {
      const bc = `_acceptance/${s}/evidence-report.md`;
      const t = doc(d, bc).split("\n");
      const i = t.findIndex((l, k) => k > 0 && l.trim() && !/^(verified_commit|---)/.test(l));
      t[i] = `${t[i]} (sửa tay)`;
      writeFileSync(join(d, bc), t.join("\n"));
      commit(d, "pha chi-paths bao-cao");
      return ["--chi-paths", "--khoang", `DO chi-paths: ${s} đổi thêm ${bc}`];
    }
    const t = doc(d, f).split("\n");
    const i = t.findIndex((l) => /^\s*expected:/.test(l));
    t[i] = `${t[i]} `;
    writeFileSync(join(d, f), t.join("\n"));
    commit(d, "pha chi-paths");
    return ["--chi-paths", "--khoang", `DO chi-paths: ${s} đổi dòng ngoài paths: +`];
  },
  "bo-chung": (d) => {
    // a suite eval of a record declared in this range: drop one entry of its union
    const doi = git(["diff", "--name-only", goc(), "HEAD", "--", "_acceptance/*/evals.yaml"], d).stdout.split("\n").filter(Boolean);
    for (const f of doi) {
      const t = doc(d, f).split("\n");
      for (let i = 0; i < t.length; i++) {
        if (!/^\s*cmd:\s*config:executors\.(script|design)\.(check|build|e2e|floor)\b/.test(t[i])) continue;
        const j = t.findIndex((l, k) => k > i && /^\s*paths:\s*\[.+,.+\]/.test(l));
        const k = t.findIndex((l, n) => n > i && /^\s*- id:/.test(l));
        if (j < 0 || (k >= 0 && j > k)) continue;
        t[j] = t[j].replace(/,\s*[^,\]]+\]\s*$/, "]");
        writeFileSync(join(d, f), t.join("\n"));
        commit(d, "pha bo-chung");
        const id = t.slice(0, i).reverse().find((l) => /^\s*- id:/.test(l)).split("id:")[1].trim();
        return ["--bo-chung", "--khoang", `DO bo-chung: ${f.split("/")[1]}:${id} vùng khác hợp vùng`];
      }
    }
    return khongChay("không có phép chạy cả bộ đã khai vùng nào để phá");
  },
  no: (d) => {
    const f = `_acceptance/${SLUG}/no.tsv`;
    const t = doc(d, f).split("\n");
    const i = t.findIndex((l) => /\tvùng đã trôi/.test(l));
    const s = t[i].split("\t")[0];
    t.splice(i, 1);
    writeFileSync(join(d, f), t.join("\n"));
    commit(d, "pha no");
    return ["--no", "--khoang", `DO no: thiếu dòng nợ: ${s}`];
  },
  "cho-chay": (d) => {
    // the owner's answer decides the break: «ci-may» measures the step itself, the other ways the machine's commits
    const ci = join(d, ".github", "workflows", "ci.yml");
    const so = doc(d, `_acceptance/${SLUG}/decisions.jsonl`);
    if (/«chỗ chạy phép chặn»: ci-may —/.test(so)) {
      const t = doc(d, ".github/workflows/ci.yml");
      const dong = t.split("\n").find((l) => l.includes(`_acceptance/${SLUG}/rang/kiem-vung.mjs`));
      if (!dong) return khongChay("ci.yml chưa có bước kiem-vung để phá");
      // three breaks of «ci-may»: the step allowed to fail (default), the step twice (--lap), and another line of ci.yml
      // edited in the same range (--sua-khac: the machine may add the step's two lines, nothing else)
      // five more from the class table bang-lop-ci-may.tsv: one per red line of «ci-may» that had no break
      const kiTu = t.split("\n").find((l) => /Fetch the kit/.test(l));
      const phaThem = {
        "--them-dong": [() => writeFileSync(ci, t.replace(dong, `${dong}\n        env: { PHA: "1" }`)), "DO cho-chay: khoảng thêm 3 dòng vào workflows"],
        "--tep-khac": [() => appendFileSync(join(d, ".github", "workflows", "security.yml"), "# phá thử\n"), "DO cho-chay: khoảng đổi tệp workflows khác ci.yml"],
        "--truoc-kit": [
          () => {
            const buoc = t.slice(t.lastIndexOf("\n      - name:", t.indexOf(dong)) + 1, t.indexOf(dong) + dong.length + 1);
            const kitAt = t.lastIndexOf("\n      - name:", t.indexOf(kiTu)) + 1;
            const bo = t.replace(buoc, "");
            writeFileSync(ci, bo.slice(0, kitAt) + buoc + bo.slice(kitAt));
          },
          "DO cho-chay: bước kiem-vung đứng trước bước tải kit",
        ],
        "--dong-khac": [() => writeFileSync(ci, t.replace(dong, `${dong} --tu-kiem`)), "DO cho-chay: dòng chạy khác nguyên văn"],
        "--khong-buoc": [() => writeFileSync(ci, t.replace(dong, dong.replace("kiem-vung.mjs", "kiem-vung-khac.mjs"))), "DO cho-chay: không thấy bước kiem-vung trong việc gate"],
      };
      const chon = Object.keys(phaThem).find((k) => argv.includes(k));
      if (chon) {
        if (!kiTu) return khongChay("ci.yml không có bước tải kit để phá");
        phaThem[chon][0]();
        commit(d, "pha cho-chay");
        return ["--cho-chay", phaThem[chon][1]];
      }
      if (argv.includes("--sua-khac")) {
        const khac = t.split("\n").find((l) => /^\s+KIT_TAG:/.test(l));
        if (!khac) return khongChay("ci.yml không có dòng KIT_TAG để phá");
        writeFileSync(ci, t.replace(khac, `${khac}-pha`));
        commit(d, "pha cho-chay");
        return ["--cho-chay", "DO cho-chay: dòng workflows bị đổi hay bỏ"];
      }
      const ca2 = argv.includes("--lap");
      writeFileSync(ci, ca2 ? t.replace(dong, `${dong}\n      - name: lặp\n${dong}`) : t.replace(dong, `${dong}\n        continue-on-error: true`));
      commit(d, "pha cho-chay");
      return ["--cho-chay", ca2 ? "DO cho-chay: bước kiem-vung có 2 lần trong việc gate" : "DO cho-chay: bước kiem-vung được phép đỏ"];
    }
    appendFileSync(ci, "# phá thử\n");
    const h = commit(d, "pha cho-chay\n\nCo-Authored-By: Claude <noreply@anthropic.com>");
    return ["--cho-chay", `DO cho-chay: máy sửa .github/workflows/ ở ${h.slice(0, 8)}`];
  },
};

if (argv.includes("--pha")) {
  const ca = argv[argv.indexOf("--pha") + 1];
  if (!PHA[ca]) khongChay(`ca lạ: ${ca} (có: ${Object.keys(PHA).join(", ")})`);
  const lanh = banChep();
  const r0 = chay(lanh, ca === "cho-chay" ? ["--cho-chay"] : [`--${ca}`, "--khoang"]);
  const d = banChep();
  const [...a] = PHA[ca](d);
  const want = a.pop();
  const r = chay(d, a);
  const dong = r.stdout.split("\n");
  const hit = r.status === 1 && dong.some((l) => l.startsWith(want));
  console.log(`${r0.status === 0 ? "ok" : "DO"} vat-lanh — ${r0.stdout.trim().split("\n").pop()}`);
  console.log(`${hit ? "ok" : "DO"} ban-pha — ${hit ? dong.find((l) => l.startsWith(want)) : `thoát ${r.status}: ${r.stdout.trim().split("\n").pop()}`}`);
  if (r0.status === 0 && hit) console.log(`pha ${ca}: vật lành xanh · bản phá đỏ đúng thông điệp`);
  else console.log(`DO pha-${ca}: ${r0.status !== 0 ? "vật lành không xanh" : `bản phá không đỏ đúng (chờ «${want}»)`}`);
  process.exit(r0.status === 0 && hit ? 0 : 1);
}

// --tu-kiem-va (S4-r2, G-3011-21): va.mjs never drops an entry. On a copy, one eval of a signed record gets a bare
// folder entry: va.mjs must write «<folder>/**». Another gets an entry that names no file: va.mjs must exit 1 with
// «không khai được» and leave the file as it was. Before the fix the bare folder was silently left out.
if (argv.includes("--tu-kiem-va")) {
  const S = "luoi-va-o-theo-kieu";
  const F = `_acceptance/${S}/evals.yaml`;
  const va = (d) => spawnSync("node", [join(d, "_acceptance", SLUG, "rang", "va.mjs"), d, "union", "--write", "--chi", S], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
  const datMuc = (d, them) => {
    const t = doc(d, F).split("\n");
    const i = t.findIndex((l) => /^\s+paths:\s*\[/.test(l));
    t[i] = t[i].replace(/\]\s*$/, `, ${them}]`);
    writeFileSync(join(d, F), t.join("\n"));
    commit(d, `dat muc ${them}`);
    return i;
  };
  let red = 0;
  const d1 = banChep();
  const i1 = datMuc(d1, "src/components/candidate/");
  const r1 = va(d1);
  const dong1 = doc(d1, F).split("\n")[i1];
  if (r1.status === 0 && dong1.includes("src/components/candidate/**")) console.log("ok thu-muc-tran — va.mjs ghi «src/components/candidate/**»");
  else (red++, console.log(`DO tu-kiem-va: thư mục trần không thành «/**» (exit ${r1.status}): ${dong1.trim().slice(0, 160)}`));
  const d2 = banChep();
  datMuc(d2, "khong-co-tep-nay/x.ts");
  const truoc = doc(d2, F);
  const r2 = va(d2);
  if (r2.status === 1 && /không khai được/.test(r2.stderr) && doc(d2, F) === truoc) console.log("ok muc-khong-tro-tep — va.mjs thoát 1 «không khai được», tệp không đổi");
  else (red++, console.log(`DO tu-kiem-va: mục không trỏ tệp không bị chặn (exit ${r2.status}, tệp ${doc(d2, F) === truoc ? "không đổi" : "BỊ GHI"})`));
  console.log(red ? `tu-kiem-va: ${2 - red}/2 ca đúng` : "tu-kiem-va: 2/2 ca đúng");
  process.exit(red ? 1 : 0);
}

// --cay-ban (S4-r2, G-2911-54): the modes that read a pinned revision give the same result on a dirty working tree.
// A copy of HEAD; run --mien-phi and --phep-nang; then change, without committing, a free record's paths, E14's command of
// part (b) and the record script of khung-luoi; run again. Same exit code and same lines, or red.
if (argv.includes("--cay-ban")) {
  const d = banChep();
  const CA = [
    ["--mien-phi", "--khoang"],
    ["--phep-nang", "--khoang"],
  ];
  const ket = (m) => {
    const r = chay(d, m);
    return `${r.status}\n${r.stdout}`.replace(/\/\S*\/(kiem-vung|doc-ci)-[^/\s]+/g, "<tam>");
  };
  const truoc = CA.map(ket);
  const sua = (f, a, b) => {
    const t = doc(d, f);
    if (!t.includes(a)) khongChay(`${f} không có «${a}» để làm bẩn`);
    writeFileSync(join(d, f), t.replace(a, b));
  };
  const mp = doc(d, "_acceptance/bien-do-sau-xoay-mat-khau/evals.yaml").match(/^ {4}paths: .*$/m)[0];
  sua("_acceptance/bien-do-sau-xoay-mat-khau/evals.yaml", mp, '    paths: ["**"]');
  sua("_acceptance/bo-kiem-chung-khi-dang-nhap/evals.yaml", "doc-ci.mjs --cho 60", "doc-ci.mjs --cho 61");
  sua("_acceptance/khung-luoi-va-ngan-chi-tiet/rang/chay.sh", "doc-ci.mjs --cho 60", "doc-ci.mjs --cho 61");
  const sau = CA.map(ket);
  let red = 0;
  CA.forEach((m, i) => {
    if (truoc[i] !== sau[i]) {
      red++;
      console.log(`DO cay-ban: ${m[0]} đổi kết quả khi cây làm việc bẩn: «${truoc[i].split("\n").slice(0, 2).join(" ")}» → «${sau[i].split("\n").slice(0, 2).join(" ")}»`);
    }
  });
  if (!red) console.log(`cay-ban: ${CA.length}/${CA.length} chế độ cho cùng kết quả khi cây làm việc bẩn (ba tệp đổi chưa commit)`);
  process.exit(red ? 1 : 0);
}
if (!argv.includes("--tu-kiem-neo")) khongChay("cần --phep-nang, --pha <ca> --tu-kiem-neo hay --cay-ban");

let red = 0;
const DO = (m) => (console.log(`DO tu-kiem-neo: ${m}`), red++);
// Every code file of rang/: a ref to the moving branch or to a branch point in its code (not in comments) is the shape the
// sister slice repairs; the words are put together here so this file does not match itself.
const TEP = readdirSync(HERE).filter((f) => /\.(mjs|cjs|js|sh)$/.test(f)).sort();
const CAM = ["origin" + "/main", "merge" + "-base", "@" + "{u}"];
for (const f of TEP) {
  readFileSync(join(HERE, f), "utf8")
    .split("\n")
    .forEach((l, i) => {
      const code = l.replace(/^\s*(\/\/|#).*$/, "").replace(/\s\/\/\s.*$/, "");
      for (const c of CAM) if (code.includes(c)) DO(`${f}:${i + 1} đọc ${c}`);
    });
}

// A copy of HEAD, the range pinned to HEAD, then one later commit that touches the measured areas (an evals.yaml of a
// record on the debt list, a file in the paths of bo-kiem-chung-khi-dang-nhap). The pinned range must hide it; the
// control is the same copy with the tip unpinned, where E5 must see the later commit and go red.
const head = git(["rev-parse", "HEAD"]).stdout.trim();
const d = banChep();
const kp = join(d, "_acceptance", SLUG, "rang", "khoang.txt");
writeFileSync(kp, `goc ${goc()}\ndinh ${head}\n`);
commit(d, "neo dinh");
const no = doc(d, `_acceptance/${SLUG}/no.tsv`).split("\n").find((l) => /\tvùng đã trôi/.test(l)).split("\t")[0];
appendFileSync(join(d, "_acceptance", no, "evals.yaml"), "# một commit sau đỉnh (kiem.mjs --tu-kiem-neo)\n");
appendFileSync(join(d, "tools", "e2e_templates", "settle.ts"), "\n// một commit sau đỉnh (kiem.mjs --tu-kiem-neo)\n");
commit(d, "sau dinh");
const CA = [
  ["E1", ["--phep-nang", "--khoang"]],
  ["E3", ["--mien-phi", "--khoang"]],
  ["E5", ["--chi-paths", "--khoang"]],
];
let xanh = 0;
for (const [e, a] of CA) {
  const r = chay(d, a);
  const cuoi = r.stdout.trim().split("\n").pop();
  if (r.status === 0) xanh++;
  else DO(`${e} đỏ trên bản chép sau đỉnh: ${cuoi}`);
  console.log(`${r.status === 0 ? "ok" : "DO"} ${e} — ${cuoi}`);
}
writeFileSync(kp, `goc ${goc()}\ndinh\n`);
commit(d, "bo neo dinh");
const dc = chay(d, ["--chi-paths", "--khoang"]);
const dcDo = dc.status === 1 && dc.stdout.includes(`DO chi-paths: ${no} đổi dòng ngoài paths:`);
console.log(`${dcDo ? "ok" : "DO"} doi-chung — bỏ neo đỉnh: ${dc.stdout.trim().split("\n").find((l) => l.startsWith("DO")) ?? dc.stdout.trim().split("\n").pop()}`);
if (!dcDo) DO("đối chứng không đỏ: bỏ neo đỉnh mà E5 vẫn không thấy commit sau đỉnh");
if (!red) console.log(`tu-kiem-neo: ${CA.length} phép so khoảng · 0 phép đọc ${CAM[0]} hay điểm rẽ (${TEP.length} tệp đo) · bản chép có commit sau đỉnh chạm vùng → ${xanh}/${CA.length} vẫn xanh · bỏ neo thì E5 đỏ`);
process.exitCode = red ? 1 : 0;
