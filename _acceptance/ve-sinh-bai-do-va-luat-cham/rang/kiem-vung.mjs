#!/usr/bin/env node
// Vùng tệp của các phép đo (hồ sơ ve-sinh-bai-do-va-luat-cham, phần d: AC-3 … AC-9). Đọc evals.yaml bằng chính hàm của kit
// (evidence-core.cjs, eval-yaml.cjs); khai thử và cổng chạy trên bản chép tạm ngoài cây (git worktree ở thư mục tạm).
//
//   node …/kiem-vung.mjs                       phép chặn (AC-8): mọi hồ sơ áp bộ lọc hoặc có dòng trong no.tsv
//   node …/kiem-vung.mjs --tu-kiem             bốn bản phá của phép chặn, mỗi bản trên một bản chép mới
//   node …/kiem-vung.mjs --mien-phi --khoang   AC-3 · --luat-khai --khoang AC-4 · --chi-paths --khoang AC-5
//   node …/kiem-vung.mjs --bo-chung --khoang   AC-6 · --no --khoang AC-7 · --cho-chay AC-9
//   --khoang: đọc gốc và đỉnh từ rang/khoang.txt («goc <sha>», «dinh <sha>»; đỉnh trống = HEAD). Không đọc origin/main.
//   Thoát 0 xanh · 1 đỏ (dòng «DO <ca>: …» ghim) · 2 không chạy được (thiếu kit, thiếu git).
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const SLUG = "ve-sinh-bai-do-va-luat-cham";
const argv = process.argv.slice(2);
const has = (k) => argv.includes(k);
const ROOT = argv.includes("--root") ? argv[argv.indexOf("--root") + 1] : join(HERE, "..", "..", "..");
const fail = (m) => (console.log(`kiem-vung: không chạy được — ${m}`), process.exit(2));

// The kit: CLAUDE_PLUGIN_ROOT on CI (the gate job fetches it), else the install tools/kit-root.mjs finds on this machine.
function kitRoot() {
  if (process.env.CLAUDE_PLUGIN_ROOT && existsSync(join(process.env.CLAUDE_PLUGIN_ROOT, "lib", "evidence-core.cjs"))) return process.env.CLAUDE_PLUGIN_ROOT;
  try {
    const r = execFileSync("node", [join(ROOT, "tools", "kit-root.mjs")], { encoding: "utf8" }).trim();
    if (r && existsSync(join(r, "lib", "evidence-core.cjs"))) return r;
  } catch {
    /* fall through */
  }
  return "";
}
const KIT = kitRoot();
if (!KIT) fail("không có kit (CLAUDE_PLUGIN_ROOT trống và tools/kit-root.mjs không thấy bản cài)");
const L = require(join(KIT, "lib", "evidence-core.cjs"));
const Y = require(join(KIT, "lib", "eval-yaml.cjs"));
const FIELDS = ["executor", "status", "cmd", "ref", "criterion", "expected", "inputs", "question", "layer", "evidence_required"];
const git = (args, cwd = ROOT) => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.error) fail(`git: ${r.error.message}`);
  return r;
};
const gitOut = (args, cwd) => {
  const r = git(args, cwd);
  if (r.status !== 0) fail(`git ${args[0]}: ${r.stderr.trim().split("\n")[0]}`);
  return r.stdout;
};

// The two signed records of part (b) change cmd/expected (AC-1); E1 measures them, this file leaves them out.
export const PHAN_B = ["bo-kiem-chung-khi-dang-nhap", "khung-luoi-va-ngan-chi-tiet"];
// Records whose own evals pin an old tool build and «go red if anyone pins again» (design.md of 28/11, do-khai-vung-28-11.md).
export const KHONG_GHIM_LAI = ["upgrade-design-assembly-0-7-0", "upgrade-design-assembly-0-7-1", "upgrade-design-assembly-tool", "upgrade-design-assembly-0-33-0"];
// The fourth reason (05/12, scope gate re-signed after round 3): a record of part (b) whose paths AC-1 freezes in this row,
// tried by name — only the two records of PHAN_B may carry it.
export const LY_DO = ["vùng đã trôi từ ngày ký", "không ghim lại được", "theo câu phép chạy cả bộ", "phần (b) giữ nguyên vùng"];
const SUITE = /config:executors\.(script|design)\.(check|build|e2e|floor)\b/;

function khoang() {
  const p = join(HERE, "khoang.txt");
  if (!existsSync(p)) fail("thiếu rang/khoang.txt");
  const kv = Object.fromEntries(readFileSync(p, "utf8").split("\n").filter((l) => /^\w+\s/.test(l)).map((l) => l.trim().split(/\s+/)));
  if (!kv.goc) fail("rang/khoang.txt không có dòng «goc <sha>»");
  return { goc: gitOut(["rev-parse", kv.goc]).trim(), dinh: gitOut(["rev-parse", kv.dinh || "HEAD"]).trim() };
}

/** Tracked files of a tree, the dossiers and, per dossier, the kit's verdict on the paths filter. */
function doc(root = ROOT, rev = null) {
  const files = rev ? gitOut(["ls-tree", "-r", "--name-only", rev], root).split("\n").filter(Boolean) : gitOut(["ls-files", "-z"], root).split("\0").filter(Boolean);
  const cay = L.dungCayPaths(files);
  const read = (f) => (rev ? (git(["show", `${rev}:${f}`], root).status === 0 ? git(["show", `${rev}:${f}`], root).stdout : null) : existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : null);
  const slugs = [...new Set(files.filter((f) => /^_acceptance\/[^/]+\/evals\.yaml$/.test(f)).map((f) => f.split("/")[1]))].sort();
  const hs = slugs.map((s) => {
    const txt = read(`_acceptance/${s}/evals.yaml`) ?? "";
    const contract = read(`_acceptance/${s}/contract.md`) ?? "";
    const status = (/^status:\s*(\S+)/m.exec(contract) || [])[1] || "";
    const evs = Y.parseEvals(txt, FIELDS);
    const r = L.staleByPaths(["__probe__"], txt, { cay });
    const loi = [];
    for (const e of evs) {
      if (String(e.status).trim() === "not-run") continue;
      const p = L.evalPathsOf(txt, e.id);
      if (!p || !p.length) loi.push({ ma: "thieu-vung", e: e.id });
      else for (const m of p) if (!L.phanLoaiMucPaths(m, cay).nhan) loi.push({ ma: "vung-tro-sai", e: e.id, m });
    }
    return { s, txt, status, evs, apply: r.apply, reason: r.reason, loi };
  });
  return { files, cay, hs, read };
}
const signed = (h) => h.status === "signed-off" || h.status === "machine-cleared";

function readNo(root = ROOT, rev = null) {
  const f = `_acceptance/${SLUG}/no.tsv`;
  const txt = rev ? (git(["show", `${rev}:${f}`], root).status === 0 ? git(["show", `${rev}:${f}`], root).stdout : null) : existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : null;
  if (txt === null) return new Map();
  const m = new Map();
  for (const l of txt.split("\n")) {
    if (!l.trim() || l.startsWith("#") || l.startsWith("ho_so\t")) continue;
    const [s, ly] = l.split("\t");
    m.set(s, (m.get(s) || []).concat(ly ?? ""));
  }
  return m;
}

// ── temp copies ─────────────────────────────────────────────────────────────────────────────────────────────────────
const copies = [];
function banChep(rev) {
  const d = join(mkdtempSync(join(tmpdir(), "kiem-vung-")), "cay");
  gitOut(["worktree", "add", "-q", "--detach", d, rev]);
  copies.push(d);
  return d;
}
function donBanChep() {
  for (const d of copies) git(["worktree", "remove", "--force", d]);
}
process.on("exit", donBanChep);
const commitTam = (d, msg) => {
  gitOut(["add", "-A"], d);
  const r = git(["-c", "core.hooksPath=/dev/null", "-c", "user.name=kiem-vung", "-c", "user.email=kiem-vung@localhost", "commit", "-q", "--no-verify", "--allow-empty", "-m", msg], d);
  if (r.status !== 0) fail(`commit tạm: ${r.stderr.trim()}`);
};
/** Kit gate on a copy: the set of records it calls stale against `base`. */
function cuTheoCong(d, base) {
  const r = spawnSync("bash", [join(KIT, "scripts", "pre-merge-check.sh"), d, "--base", base], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
  const out = `${r.stdout}\n${r.stderr}`;
  return new Set([...out.matchAll(/^VIOLATION \[([^\]]+)\]: evidence is stale/gm)].map((m) => m[1]));
}
const vaThu = (d, chi) => {
  const r = spawnSync("node", [join(HERE, "va.mjs"), d, "union", "--write", "--chi", chi.join(",")], { cwd: d, encoding: "utf8", env: { ...process.env, KIT_LIB: join(KIT, "lib") }, maxBuffer: 1 << 30 });
  if (r.status !== 0) fail(`va.mjs: ${r.stderr.trim().split("\n")[0]}`);
};

// ── modes ──────────────────────────────────────────────────────────────────────────────────────────────────────────
let red = 0;
const DO = (ca, m) => (console.log(`DO ${ca}: ${m}`), red++);

function chan(root = ROOT) {
  const { hs } = doc(root);
  const no = readNo(root);
  if (!hs.length) return DO("rong", "đọc được 0 hồ sơ"), null;
  let a = 0;
  let p = 0;
  for (const h of hs) {
    if (!signed(h)) continue; // only signed records carry a promise about their paths (a draft is still being written)
    if (no.has(h.s)) {
      p++;
      if (h.apply) console.log(`nhac: ${h.s} đã đủ — bỏ dòng nợ khi tiện`);
      continue;
    }
    if (h.apply) {
      a++;
      continue;
    }
    for (const x of h.loi) {
      if (x.ma === "thieu-vung") DO("thieu-vung", `${h.s}:${x.e}`);
      else DO("vung-tro-sai", `${h.s}:${x.e}:${x.m}`);
    }
    if (!h.loi.length) DO("khong-ap", `${h.s} (${h.reason})`);
  }
  const n = hs.filter(signed).length;
  return { n, a, p };
}

function mienPhi() {
  const { goc, dinh } = khoang();
  // The free set, computed again: every signed record the filter skipped at the base, declared on a copy, gate run once.
  const g = doc(ROOT, goc);
  const chua = g.hs.filter((h) => signed(h) && !h.apply && !PHAN_B.includes(h.s)).map((h) => h.s);
  const d = banChep(goc);
  vaThu(d, chua);
  commitTam(d, "khai thu");
  const cu = cuTheoCong(d, goc);
  const tap = chua.filter((s) => !cu.has(s));
  if (!tap.length) return DO("mien-phi", "tập miễn phí rỗng");
  const h = doc(ROOT, dinh);
  const changed = new Set(gitOut(["diff", "--name-only", goc, dinh]).split("\n").filter((f) => /^_acceptance\/[^/]+\/evals\.yaml$/.test(f)).map((f) => f.split("/")[1]));
  for (const s of tap) {
    const x = h.hs.find((y) => y.s === s);
    if (!changed.has(s)) DO("mien-phi", `chưa khai: ${s}`);
    else if (!x.apply) DO("mien-phi", `bộ lọc không áp: ${s} (${x.reason})`);
  }
  const d2 = banChep(dinh);
  const cu2 = cuTheoCong(d2, goc);
  for (const s of cu2) if (!PHAN_B.includes(s) && s !== SLUG) DO("mien-phi", `hồ sơ bị cũ: ${s}`);
  if (!red) console.log(`mien-phi: ${tap.length} hồ sơ miễn phí tính lại trên ${goc.slice(0, 8)} · ${tap.length}/${tap.length} đã khai, bộ lọc áp · cổng không nêu hồ sơ nào là cũ ngoài hai hồ sơ của phần (b)`);
}

const MAP = JSON.parse(readFileSync(join(HERE, "va.mjs"), "utf8").match(/const MAP=(\{[\s\S]*?\n\});/)[1].replace(/'/g, '"').replace(/,\s*\}/g, "}").replace(/\n/g, ""));
function luatKhai() {
  const { goc, dinh } = khoang();
  const g = doc(ROOT, goc);
  const h = doc(ROOT, dinh);
  let m = 0;
  let k = 0;
  for (const x of h.hs) {
    if (PHAN_B.includes(x.s) || x.s === SLUG) continue;
    const o = g.hs.find((y) => y.s === x.s);
    if (!o || o.txt === x.txt) continue;
    k++;
    const IN = L.evalListsOf(x.txt, ["inputs"]).byId;
    for (const e of x.evs) {
      const cu = L.evalPathsOf(o.txt, e.id) || [];
      const moi = L.evalPathsOf(x.txt, e.id) || [];
      const them = moi.filter((p) => !cu.includes(p));
      const bo = cu.filter((p) => !moi.includes(p));
      if (!them.length && !bo.length) continue;
      m += them.length + bo.length;
      for (const p of them) {
        if (p === "**") DO("luat-khai", `${x.s}:${e.id} nhận **`);
        const c = L.phanLoaiMucPaths(p, h.cay);
        if (!c.nhan) DO("luat-khai", `${x.s}:${e.id}:${p} (${c.ma})`);
      }
      if (!cu.length) {
        // a new paths line: judgment → its inputs (renamed by MAP); rang call → that file; suite → union (E6)
        const cmd = String(e.cmd || "");
        if (String(e.executor).trim() === "judgment") {
          // same rule as va.mjs fix(): an input the kit accepts stays; only a dead one is renamed through MAP
          const inp = ((IN.get(e.id) || {}).inputs || []).flatMap((f) => (L.phanLoaiMucPaths(f, h.cay).nhan ? [f] : f in MAP ? MAP[f] : []));
          for (const p of them) if (!inp.includes(p)) DO("luat-khai", `${x.s}:${e.id} nhận ${p} không có trong inputs`);
        } else if (!SUITE.test(cmd)) {
          const rang = cmd.match(/_acceptance\/[^\s'"]+\/rang\/[^\s'"]+/g) || [];
          for (const p of them) if (!rang.includes(p)) DO("luat-khai", `${x.s}:${e.id} nhận ${p} không phải tệp rang/ mà lệnh gọi`);
        }
      } else {
        // an existing line: an entry leaves only for its MAP replacement, as a bare folder for «<folder>/**» (the rule of
        // va.mjs, d-20261130T023418Z-35: the kit takes no bare folder), or because it never matched a file
        for (const p of bo) {
          const tungCo = git(["log", "--all", "-1", "--format=%H", "--", `:(glob)${p}`]).stdout.trim() !== "";
          const thuMuc = p.endsWith("/") && moi.includes(`${p}**`) && L.phanLoaiMucPaths(`${p}**`, h.cay).nhan;
          const ok = (p in MAP && MAP[p].every((r) => moi.includes(r))) || thuMuc || (!tungCo && !L.phanLoaiMucPaths(p, g.cay).nhan);
          if (!ok) DO("luat-khai", `${x.s}:${e.id} đổi ${p} thành ${them.join(",") || "∅"}, bảng nói ${p in MAP ? MAP[p].join(",") || "bỏ" : tungCo ? "giữ (từng có tệp khớp)" : "giữ"}`);
        }
      }
    }
  }
  if (!m) DO("luat-khai", "không mục nào mới hay đổi");
  if (!red) console.log(`luat-khai: ${m} mục mới hoặc đổi ở ${k} hồ sơ, 0 lệch luật`);
}

/**
 * A change the kit's pinning lane made, not this row: run-log.jsonl that only gained lines of kind «repin» or «repin-do»,
 * or evidence-report.md whose only changes are its verified_commit line and added «### Re-pin lần» sections.
 */
function cuaLanGhim(f, goc, dinh) {
  const cu = git(["show", `${goc}:${f}`]).stdout ?? "";
  const moi = git(["show", `${dinh}:${f}`]).stdout ?? "";
  const vc = (t) => (t.match(/^verified_commit: .*$/m) || [""])[0];
  const cuCungDau = vc(cu) ? cu.replace(vc(cu), vc(moi)) : cu;
  if (!moi.startsWith(cuCungDau)) return false;
  const them = moi.slice(cuCungDau.length);
  if (f.endsWith("/run-log.jsonl"))
    return them
      .split("\n")
      .filter((l) => l.trim())
      .every((l) => {
        try {
          return ["repin", "repin-do"].includes(JSON.parse(l).kind);
        } catch {
          return false;
        }
      });
  if (f.endsWith("/evidence-report.md")) return /^\s*$/.test(them.replace(/\n### Re-pin lần [^\n]*\n[\s\S]*?(?=\n### Re-pin lần |$)/g, ""));
  return false;
}

function chiPaths() {
  const { goc, dinh } = khoang();
  const g = doc(ROOT, goc);
  const h = doc(ROOT, dinh);
  let k = 0;
  for (const x of h.hs) {
    if (PHAN_B.includes(x.s) || x.s === SLUG) continue;
    const o = g.hs.find((y) => y.s === x.s);
    if (!o || o.txt === x.txt) continue;
    k++;
    const diff = gitOut(["diff", "-U0", goc, dinh, "--", `_acceptance/${x.s}/evals.yaml`]).split("\n").filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+)/.test(l));
    for (const l of diff) if (!/^[-+]\s*paths:/.test(l)) DO("chi-paths", `${x.s} đổi dòng ngoài paths: ${l.slice(0, 120)}`);
    if (o.evs.map((e) => e.id).join() !== x.evs.map((e) => e.id).join()) DO("chi-paths", `${x.s} đổi danh sách phép`);
    let doiThat = 0;
    for (const e of x.evs) {
      const c = o.evs.find((y) => y.id === e.id);
      if (c) for (const f of FIELDS) if (JSON.stringify(c[f]) !== JSON.stringify(e[f])) DO("chi-paths", `${x.s}:${e.id}.${f} đổi`);
      if (JSON.stringify(L.evalPathsOf(o.txt, e.id)) !== JSON.stringify(L.evalPathsOf(x.txt, e.id))) doiThat++;
    }
    // every «+ paths:» line must carry a real change of entries: more added lines than changed lists = a quoting-only rewrite
    const them = diff.filter((l) => /^\+\s*paths:/.test(l)).length;
    if (them > doiThat) DO("chi-paths", `${x.s}: ${them - doiThat} dòng paths chỉ đổi kiểu viết`);
    const tep = gitOut(["diff", "--name-only", goc, dinh, "--", `_acceptance/${x.s}/`]).split("\n").filter(Boolean);
    for (const f of tep) if (!/\/(evals\.yaml|decisions\.jsonl)$/.test(f) && !cuaLanGhim(f, goc, dinh)) DO("chi-paths", `${x.s} đổi thêm ${f}`);
    const dong = (rev) => (git(["show", `${rev}:_acceptance/${x.s}/decisions.jsonl`]).stdout || "").split("\n").filter((l) => l.trim());
    const cuSo = new Set(dong(goc));
    const moiSo = dong(dinh).filter((l) => !cuSo.has(l));
    const fix = moiSo.filter((l) => {
      try {
        const e = JSON.parse(l);
        return e.type === "fix" && String(e.decision).includes(SLUG);
      } catch {
        return false;
      }
    });
    if (moiSo.length !== 1 || fix.length !== 1) DO("chi-paths", `${x.s} có ${fix.length} dòng sổ fix mới`);
  }
  if (!k) DO("chi-paths", "không hồ sơ nào được sửa");
  if (!red) console.log(`chi-paths: ${k} hồ sơ, mọi trường ngoài paths giữ nguyên · dòng paths không cần đổi giữ nguyên byte`);
}

/** The owner's word on a gate question of this record: the last gate1 line pointing at the S1 line that asks it. */
function loiChuKho(cau, rev) {
  const so = gitOut(["show", `${rev}:_acceptance/${SLUG}/decisions.jsonl`]).split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const bi = new Set(so.map((e) => e.supersedes).filter(Boolean));
  const s1 = so.filter((e) => e.stage === "S1" && !bi.has(e.id) && e.decision.includes(`«${cau}»`)).map((e) => e.id);
  const g = so.filter((e) => e.stage === "gate1" && s1.includes(e.ve)).pop();
  if (!g) return { loi: null };
  return { loi: g, nguoi: !!g.decided_by && g.may !== "mac-ky", lua: (/»: (?:lối )?(\S+) —/.exec(g.decision) || [])[1] };
}

function boChung() {
  const { goc, dinh } = khoang();
  const w = loiChuKho("phép chạy cả bộ", dinh);
  if (!w.loi) return DO("bo-chung", "chưa có lời chủ kho ở câu phep-chay-ca-bo");
  if (!w.nguoi) return DO("bo-chung", "lời ở câu phep-chay-ca-bo là dòng máy");
  if (!["hop", "de-nguyen"].includes(w.lua)) return DO("bo-chung", `lời lạ ở câu phep-chay-ca-bo: ${w.lua ?? "không đọc được"}`);
  const lua = w.lua;
  const g = doc(ROOT, goc);
  const h = doc(ROOT, dinh);
  const no = readNo(ROOT, dinh);
  let j = 0;
  for (const x of h.hs) {
    if (PHAN_B.includes(x.s) || x.s === SLUG) continue;
    const o = g.hs.find((y) => y.s === x.s);
    for (const e of x.evs.filter((y) => SUITE.test(String(y.cmd || "")))) {
      const p = L.evalPathsOf(x.txt, e.id);
      const truoc = o && L.evalPathsOf(o.txt, e.id);
      if (truoc && JSON.stringify(truoc) === JSON.stringify(p)) continue; // declared before this round
      if (!p) {
        if (lua === "de-nguyen" && !(no.get(x.s) || []).includes("theo câu phép chạy cả bộ") && !x.apply) DO("bo-chung", `${x.s}:${e.id} thiếu dòng nợ theo câu phep-chay-ca-bo`);
        continue;
      }
      j++;
      if (lua === "de-nguyen") DO("bo-chung", `${x.s}:${e.id} có vùng dù câu phep-chay-ca-bo = de-nguyen`);
      const hop = [...new Set(x.evs.filter((y) => !SUITE.test(String(y.cmd || ""))).flatMap((y) => L.evalPathsOf(x.txt, y.id) || []))];
      if (JSON.stringify([...p].sort()) !== JSON.stringify(hop.sort())) DO("bo-chung", `${x.s}:${e.id} vùng khác hợp vùng`);
    }
  }
  if (!red) console.log(`bo-chung: ${j} phép chạy cả bộ · theo câu phep-chay-ca-bo = ${lua} · lời của chủ kho`);
}

function no() {
  const { goc, dinh } = khoang();
  const h = doc(ROOT, dinh);
  const n = readNo(ROOT, dinh);
  const chua = h.hs.filter((x) => signed(x) && !x.apply).map((x) => x.s);
  for (const s of chua) if (!n.has(s)) DO("no", `thiếu dòng nợ: ${s}`);
  for (const [s, ly] of n) {
    if (ly.length !== 1) DO("no", `${s} có ${ly.length} dòng`);
    if (!chua.includes(s)) DO("no", `dòng thừa: ${s}`);
    if (!LY_DO.includes(ly[0])) DO("no", `lý do lạ: ${s}`);
  }
  // Reasons are tried, not read: declare every «drifted» record on a copy of the tip; the gate must call each one stale.
  const troi = [...n].filter(([, ly]) => ly[0] === LY_DO[0]).map(([s]) => s);
  const d = banChep(dinh);
  vaThu(d, troi);
  commitTam(d, "khai thu no");
  const cu = cuTheoCong(d, dinh);
  for (const s of troi) if (!cu.has(s)) DO("no", `lý do sai: ${s} (khai thử mà không cũ)`);
  for (const [s, ly] of n) if (ly[0] === LY_DO[1] && !KHONG_GHIM_LAI.includes(s)) DO("no", `lý do sai: ${s} (không có tên trong danh sách ghim bản cũ)`);
  const w = loiChuKho("phép chạy cả bộ", dinh);
  for (const [s, ly] of n) if (ly[0] === LY_DO[2] && w.lua === "hop") DO("no", `lý do sai: ${s} (lời đã chốt là hợp vùng)`);
  for (const [s, ly] of n) if (ly[0] === LY_DO[3] && !PHAN_B.includes(s)) DO("no", `lý do sai: ${s} (không thuộc phần (b))`);
  if (!red) console.log(`no: ${chua.length} hồ sơ bộ lọc chưa áp = ${n.size} dòng nợ · mọi lý do đúng (khai thử ${troi.length} hồ sơ trên ${dinh.slice(0, 8)}, gốc ${goc.slice(0, 8)})`);
}

export const DONG_BUOC = `run: node _acceptance/${SLUG}/rang/kiem-vung.mjs`;
function choChay() {
  const { goc, dinh } = khoang();
  const w = loiChuKho("chỗ chạy phép chặn", dinh);
  if (!w.loi) return DO("cho-chay", "chưa có lời chủ kho ở câu cho-chay-phep-chan");
  const lua = w.lua;
  // «ci» (the owner adds the step) and the other ways: no commit of the machine in the range touches .github/workflows/.
  // «ci-may» (the owner's later word: the machine adds the step in this PR, the owner merges it): the step is measured.
  if (lua !== "ci-may") {
    const log = gitOut(["log", "--format=%H%x00%an%x00%B%x01", `${goc}..${dinh}`, "--", ".github/workflows/"]);
    for (const c of log.split("\x01").filter((x) => x.trim())) {
      const [h, an, body] = c.trim().split("\x00");
      if (/claude/i.test(an) || /Co-Authored-By: Claude/i.test(body)) DO("cho-chay", `máy sửa .github/workflows/ ở ${h.slice(0, 8)}`);
    }
  }
  const ci = gitOut(["show", `${dinh}:.github/workflows/ci.yml`]);
  const gate = ci.slice(ci.search(/^ {2}gate:\s*$/m));
  const lines = gate.split("\n");
  const at = lines.findIndex((l) => l.includes(`_acceptance/${SLUG}/rang/kiem-vung.mjs`));
  let note = "";
  // The step's own checks, the same for every way that has the step in ci.yml (ci, ci-may).
  const kiemBuoc = () => {
    if (lines[at].trim() !== DONG_BUOC) DO("cho-chay", `dòng chạy khác nguyên văn: ${lines[at].trim()}`);
    const kit = lines.findIndex((l) => /Fetch the kit/.test(l));
    if (kit < 0 || kit > at) DO("cho-chay", "bước kiem-vung đứng trước bước tải kit");
    // The step's own lines only: from its «- » line to the next step of the job, not a fixed window that catches neighbours.
    const dau = lines.slice(0, at + 1).map((l, i) => [l, i]).filter(([l]) => /^ {6}- /.test(l)).at(-1)?.[1] ?? at;
    const sau = lines.findIndex((l, i) => i > at && /^ {6}- |^ {2}\S/.test(l));
    const buoc = lines.slice(dau, sau < 0 ? lines.length : sau).join("\n");
    if (/continue-on-error:\s*true/.test(buoc)) DO("cho-chay", "bước kiem-vung được phép đỏ");
  };
  // «ci-may» lets the machine edit .github/workflows/ in this PR: only to add the step's two lines, nothing else anywhere.
  const kiemDiff = () => {
    const tep = gitOut(["diff", "--name-only", goc, dinh, "--", ".github/workflows/"]).split("\n").filter(Boolean);
    if (tep.join() !== ".github/workflows/ci.yml") DO("cho-chay", `khoảng đổi tệp workflows khác ci.yml: ${tep.join(" ")}`);
    const d = gitOut(["diff", "--unified=0", goc, dinh, "--", ".github/workflows/"]).split("\n");
    const them = d.filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1).trim());
    for (const l of d.filter((x) => x.startsWith("-") && !x.startsWith("---"))) DO("cho-chay", `dòng workflows bị đổi hay bỏ: ${l.slice(1).trim()}`);
    if (them.length !== 2 || !/^- name: \S/.test(them[0]) || them[1] !== DONG_BUOC) DO("cho-chay", `khoảng thêm ${them.length} dòng vào workflows, không đúng hai dòng của bước kiem-vung`);
  };
  const soLan = lines.filter((l) => l.includes(`_acceptance/${SLUG}/rang/kiem-vung.mjs`)).length;
  if (soLan > 1) DO("cho-chay", `bước kiem-vung có ${soLan} lần trong việc gate`);
  if (lua === "ci-may") {
    if (at < 0) DO("cho-chay", "không thấy bước kiem-vung trong việc gate");
    else {
      kiemBuoc();
      kiemDiff();
      note = " · bước đứng sau bước tải kit, không được phép đỏ · khoảng chỉ thêm đúng hai dòng ấy vào ci.yml (lượt CI thật: xem bằng chứng)";
    }
  } else if (lua === "ci") {
    if (at < 0) {
      const soan = git(["show", `${dinh}:_acceptance/${SLUG}/buoc-ci.md`]);
      if (soan.status !== 0 || !soan.stdout.includes(DONG_BUOC)) DO("cho-chay", "không thấy bước kiem-vung trong việc gate, và chưa có đoạn soạn sẵn buoc-ci.md");
      else note = " · bước chưa có trong ci.yml — đoạn soạn sẵn ở buoc-ci.md, chờ chủ kho thêm";
    } else {
      kiemBuoc();
      note = " · bước có trong việc gate (lượt CI thật: xem bằng chứng)";
    }
  } else if (lua === "luot-cham") {
    if (gitOut(["diff", "--name-only", goc, dinh, "--", ".github/workflows/ci.yml", "Makefile", "mk/"]).trim()) DO("cho-chay", "ci.yml hay Makefile đổi dù câu cho-chay-phep-chan = luot-cham");
  } else if (lua !== "make-check") DO("cho-chay", `lời lạ ở câu cho-chay-phep-chan: ${lua}`);
  const may = lua === "ci-may" ? "máy thêm đúng một bước vào .github/workflows/ci.yml theo lời chủ kho" : "máy không đổi .github/workflows/";
  if (!red) console.log(`cho-chay: theo câu cho-chay-phep-chan = ${lua} · ${may}${note}`);
}

// AC-1: the owner's answer at «ba phép nặng», and nothing else of the two records of part (b) moved.
function phepNang() {
  const { goc, dinh } = khoang();
  const w = loiChuKho("ba phép nặng", dinh);
  if (!w.loi) return DO("phep-nang", "chưa có lời chủ kho ở câu ba-phep-nang");
  if (!w.nguoi) return DO("phep-nang", "lời ở câu ba-phep-nang là dòng máy");
  const lua = w.lua;
  if (!["K", "R", "N"].includes(lua)) return DO("phep-nang", `lời lạ ở câu ba-phep-nang: ${lua ?? "không đọc được"}`);
  const g = doc(ROOT, goc);
  const h = doc(ROOT, dinh);
  const DOI = { "bo-kiem-chung-khi-dang-nhap": ["E14"], "khung-luoi-va-ngan-chi-tiet": ["E15"] };
  const CI = `_acceptance/${SLUG}/rang/doc-ci.mjs`;
  let doi = 0;
  for (const s of PHAN_B) {
    const o = g.hs.find((x) => x.s === s);
    const x = h.hs.find((y) => y.s === s);
    const tep = gitOut(["diff", "--name-only", goc, dinh, "--", `_acceptance/${s}/`]).split("\n").filter(Boolean);
    if (lua === "N") {
      if (tep.length) DO("phep-nang", `${s} đổi ${tep.join(", ")} dù câu ba-phep-nang = N`);
      continue;
    }
    const cho = new Set([`_acceptance/${s}/evals.yaml`, `_acceptance/${s}/decisions.jsonl`, ...(s === "khung-luoi-va-ngan-chi-tiet" ? [`_acceptance/${s}/rang/chay.sh`] : [])]);
    // what the kit's pinning lane writes (run-log lines of kind repin or repin-do, the report's verified_commit and «Re-pin
    // lần» sections) is not this row's change: the same allowance as --chi-paths (G-2911-102)
    for (const f of tep) if (!cho.has(f) && !cuaLanGhim(f, goc, dinh)) DO("phep-nang", `${s} đổi thêm ${f}`);
    if (o.evs.map((e) => e.id).join() !== x.evs.map((e) => e.id).join()) DO("phep-nang", `${s} đổi danh sách phép`);
    for (const e of x.evs) {
      const c = o.evs.find((y) => y.id === e.id);
      const duocDoi = (DOI[s].includes(e.id) || (lua === "R" && s === "bo-kiem-chung-khi-dang-nhap" && e.id === "E9")) ? ["cmd", "expected"] : [];
      for (const f of FIELDS) if (!duocDoi.includes(f) && JSON.stringify(c[f]) !== JSON.stringify(e[f])) DO("phep-nang", `${s}:${e.id}.${f} đổi`);
      if (JSON.stringify(L.evalPathsOf(o.txt, e.id)) !== JSON.stringify(L.evalPathsOf(x.txt, e.id))) DO("phep-nang", `${s}:${e.id}.paths đổi`);
      if (duocDoi.length && JSON.stringify(c.cmd) !== JSON.stringify(e.cmd) || (duocDoi.length && JSON.stringify(c.expected) !== JSON.stringify(e.expected))) doi++;
    }
    // the changed measure must reach the CI reader: directly (E14) or through the record's own script (E15)
    const e = x.evs.find((y) => y.id === DOI[s][0]);
    const goi = String(e.cmd).includes(CI) || (/rang\/chay\.sh/.test(String(e.cmd)) && gitOut(["show", `${dinh}:_acceptance/${s}/rang/chay.sh`]).split("\n").some((l) => l.trim().startsWith(`${DOI[s][0]})`) && l.includes(CI)));
    if (!goi) DO("phep-nang", `${s}:${DOI[s][0]} khác lối ${lua}: không gọi ${CI}`);
    if (lua === "K") {
      const e9 = (t2) => (t2.split(/\n(?=\s*- id:)/).find((b) => /- id:\s*E9\s*$/m.test(b)) || "");
      if (s === "bo-kiem-chung-khi-dang-nhap" && e9(o.txt) !== e9(x.txt)) DO("phep-nang", `${s}:E9 khác lối K: E9 phải giữ nguyên từng byte`);
    }
    const cuSo = new Set((git(["show", `${goc}:_acceptance/${s}/decisions.jsonl`]).stdout || "").split("\n"));
    const moi = (git(["show", `${dinh}:_acceptance/${s}/decisions.jsonl`]).stdout || "").split("\n").filter((l) => l.trim() && !cuSo.has(l)).map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return {};
      }
    });
    const thay = new Set(moi.map((j) => j.supersedes).filter(Boolean));
    const song = moi.filter((j) => !thay.has(j.id));
    const fix = song.filter((j) => j.type === "fix" && String(j.decision).includes(SLUG));
    if (song.length !== 1 || fix.length !== 1) DO("phep-nang", `${s} có ${fix.length} dòng sổ fix mới còn hiệu lực`);
  }
  if (!red) console.log(`phep-nang: theo câu ba-phep-nang = ${lua} · ${doi} phép đổi · trường khác giữ nguyên`);
}

function tuKiem() {
  const head = gitOut(["rev-parse", "HEAD"]).trim();
  const run = (d) => spawnSync("node", [join(d, "_acceptance", SLUG, "rang", "kiem-vung.mjs"), "--root", d], { cwd: d, encoding: "utf8", env: process.env });
  const ok = [];
  // the sound tree: the working tree's own rang/ and no.tsv, on a copy of HEAD
  const lanh = banChep(head);
  const r0 = run(lanh);
  console.log(`${r0.status === 0 ? "ok" : "DO"} vat-lanh — ${r0.stdout.trim().split("\n").pop()}`);
  const ca = [
    ["1 bỏ paths một phép của hồ sơ ngoài danh sách", (d, no) => {
      const s = doc(d).hs.find((h) => h.apply && signed(h) && !no.has(h.s) && h.evs.some((e) => L.evalPathsOf(h.txt, e.id)));
      const e = s.evs.find((x) => L.evalPathsOf(s.txt, x.id));
      const p = join(d, "_acceptance", s.s, "evals.yaml");
      const t = readFileSync(p, "utf8").split("\n");
      const i0 = t.findIndex((l) => new RegExp(`^\\s*- id:\\s*${e.id}\\s*$`).test(l));
      const i = t.findIndex((l, k) => k > i0 && /^\s*paths:/.test(l));
      t.splice(i, 1);
      writeFileSync(p, t.join("\n"));
      return [`DO thieu-vung: ${s.s}:${e.id}`, 1];
    }],
    ["2 đổi tên tệp đích của một mục vùng", (d, no) => {
      const { hs } = doc(d);
      for (const h of hs) {
        if (!h.apply || no.has(h.s)) continue;
        for (const e of h.evs) for (const m of L.evalPathsOf(h.txt, e.id) || []) if (!/[*?[]/.test(m) && !m.startsWith("_acceptance/") && existsSync(join(d, m))) {
          renameSync(join(d, m), join(d, `${m}.doi-ten`));
          commitTam(d, "doi ten");
          return [`DO vung-tro-sai: ${h.s}:${e.id}:${m}`, 1];
        }
      }
      return ["(không tìm được mục trỏ tệp)", 9];
    }],
    ["3 không hồ sơ nào", (d) => {
      for (const s of readdirSync(join(d, "_acceptance"))) if (existsSync(join(d, "_acceptance", s, "evals.yaml"))) git(["rm", "-q", `_acceptance/${s}/evals.yaml`], d);
      commitTam(d, "rong");
      return ["DO rong: đọc được 0 hồ sơ", 1];
    }],
    ["4 hồ sơ trong danh sách nợ được khai đủ", (d, no) => {
      for (const s of [...no.keys()].filter((x) => !PHAN_B.includes(x) && !KHONG_GHIM_LAI.includes(x))) {
        vaThu(d, [s]);
        if (doc(d).hs.find((h) => h.s === s)?.apply) return [`nhac: ${s} đã đủ — bỏ dòng nợ khi tiện`, 0];
        gitOut(["checkout", "-q", "--", `_acceptance/${s}/evals.yaml`], d);
      }
      return ["(không hồ sơ nợ nào khai đủ được)", 9];
    }],
  ];
  for (const [ten, pha] of ca) {
    const d = banChep(head);
    const [want, code] = pha(d, readNo(d));
    const r = run(d);
    const hit = r.stdout.split("\n").some((l) => l.trim() === want) && r.status === code;
    console.log(`${hit ? "ok" : "DO"} bản phá ${ten} — ${hit ? want : `thoát ${r.status}: ${r.stdout.trim().split("\n").slice(-1)[0]}`}`);
    if (hit) ok.push(ten);
    else console.log(`DO tu-kiem: bản phá ${ten.split(" ")[0]} không đỏ đúng`);
  }
  console.log(`tu-kiem: vật lành ${r0.status === 0 ? "xanh" : "ĐỎ"} · ${ok.length}/${ca.length} bản phá đỏ đúng thông điệp`);
  process.exit(r0.status === 0 && ok.length === ca.length ? 0 : 1);
}

if (has("--tu-kiem")) tuKiem();
else if (has("--mien-phi")) mienPhi();
else if (has("--luat-khai")) luatKhai();
else if (has("--chi-paths")) chiPaths();
else if (has("--bo-chung")) boChung();
else if (has("--no")) no();
else if (has("--cho-chay")) choChay();
else if (has("--phep-nang")) phepNang();
else {
  const r = chan();
  if (r) console.log(`kiem-vung: ${r.n} hồ sơ đọc được · ${r.a} bộ lọc áp · ${r.p} trong danh sách nợ · ${red} lỗi`);
}
process.exitCode = red ? 1 : 0;
