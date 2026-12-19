---
schema_version: 2
feature_slug: nang-kit-3-10-0
verdict: BLOCKED
failed_evals: ["E9"]
reason: "Hai lenh vuot thoi luong khai (long_running), lenh cho tra __QUA_HAN chua co dong __EXIT=: (1) node _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs (E12); (2) node --test _acceptance/nang-kit-3-10-0/rang/two-way.mjs (E11). Cach go: chay lai voi thoi luong dai hon, khong phai sua code."
blocked:
  - cmd: "node _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs"
    reason: "vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT="
  - cmd: "node --test _acceptance/nang-kit-3-10-0/rang/two-way.mjs"
    reason: "vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT="
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 978ac5f3bf801662e26923d446dc9da07dd9d55b
human_signoff:
---

# Evidence Report: nang-kit-3-10-0

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E12 | AC-5 | script | BLOCKED |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-8 | script | FAIL |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | BLOCKED |

Bo test khong chay: eval do E9 (lenh suite `npm run build` va `DATABASE_URL= make e2e` khong chay round nay).

Lenh fail khong gan them eval nao ngoai E9: `node _acceptance/nang-kit-3-10-0/rang/ci-run.mjs` (chi gan E9, thoat 2 vi lan CI tren HEAD chua xong).

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-10-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/settings.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.10.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.10.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-10-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/tag.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    tag: v3.10.0 on phanlemanh/delivery-loop peels to 526cad2b; 6 plugin versions as in the matrix (5 at 3.10.0)

- eval: E3
  run_id: minted-nang-kit-3-10-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-line.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.9.0 -> v3.10.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r1-l4-1-20261219143927
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.10.0 --ref v3.10.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.10.0 (526cad2b) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-10-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/kit-diff.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, present in v3.10.0 and byte-identical to v3.9.0

- eval: E12
  run_id: minted-nang-kit-3-10-0-E12-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    Lenh vuot thoi luong khai (long_running): tra __QUA_HAN, chua co dong __EXIT=. BLOCKED (ha tang/thoi luong), khong phai ket qua do cua code.

- eval: E6
  run_id: bn5v49lgg
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/s4-args-same.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    s4-args-same: acceptance-verify.js v3.9.0..v3.10.0 differs only by the MAY-PHU-S4 block and 3 call lines; the block run without mayPhuS4 leaves every command unwrapped and adds no may_chay

- eval: E7
  run_id: minted-nang-kit-3-10-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/dot-shape.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    dot-shape: 3 dot packages (dot-macbook, dot-nen, dot-studio) pass the config check of dispatch v3.9.0 and v3.10.0; none declares may_phu as a list or loai

- eval: E8
  run_id: minted-nang-kit-3-10-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    gate-branch: kit v3.10.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-10-0

- eval: E9
  run_id: 50500032496
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-run.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    ci-run: CI run 50500032496 on 978ac5f3 not finished (in_progress)

- eval: E10
  run_id: r1-l11-1-20261219143927
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-19T14:39:27Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- eval: E11
  run_id: r1-l12-1-20261219143927
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/two-way.mjs
  verified_at: 2026-12-19T14:39:27Z
  output: |
    Interrupted while running:
    _acceptance/nang-kit-3-10-0/rang/two-way.mjs
    Lenh vuot thoi luong khai (long_running): tra __QUA_HAN, chua co dong __EXIT=. BLOCKED (thoi luong), khong phai ket qua do cua code.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet). Luu y: khong eval nao co baseline do duoc (tat ca n-a), nen "co phan biet" o day nghia la khong co eval nao duoc xac nhan green-on-both; khong co muc nao de liet ke.

Baseline khong do:
- node _acceptance/nang-kit-3-10-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/s4-args-same.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/s4-args-same.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/dot-shape.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/dot-shape.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-10-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E9 chua co ket qua (lan CI 50500032496 tren 978ac5f3 con in_progress); E11 va E12 vuot thoi luong khai (__QUA_HAN). Verdict BLOCKED; cach go: doi lan CI tren HEAD xong va chay lai E11, E12 voi thoi luong dai hon.
