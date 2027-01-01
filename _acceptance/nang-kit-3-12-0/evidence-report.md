---
schema_version: 2
feature_slug: nang-kit-3-12-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9b2497ae47552931da42b0b848d2a948b502b376
human_signoff: Manh Phan 2027-01-01
---

# Evidence Report: nang-kit-3-12-0

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

`verified_at` ở mọi khối là mốc mở lượt chấm, không phải giờ xong của từng lệnh. Khối `output` là phần đuôi mà lượt chạy ghi lại được.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS |
| E13 | AC-12 | script | PASS |
| E14 | AC-12 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-12-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/settings.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.12.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.12.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-12-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/tag.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    tag: v3.12.0 on phanlemanh/delivery-loop -> 5d38d52f, plugins tree 462c6d1deaf4; 5 plugins at 3.12.0, diagram-design at 3.0.0

- eval: E3
  run_id: minted-nang-kit-3-12-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/ci-line.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.10.0 -> v3.12.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r1-l4-1-20270101035729
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/kiem-ban-cai.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.12.0 --ref v3.12.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.12.0 (5d38d52f) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-12-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/kit-diff.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    kit-diff: 4 kit files run by the repo executors (product-map.mjs, design-floor-s4.mjs, design-floor-khuon.mjs, design-scan.js) are byte-identical in v3.10.0 and v3.12.0

- eval: E6
  run_id: minted-nang-kit-3-12-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/keys.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    keys: 3 dot packages (dot-macbook, dot-nen, dot-studio) pass the config check of dispatch v3.10.0 and v3.12.0; none declares suc_khoe.dot_dung_phut

- eval: E7
  run_id: minted-nang-kit-3-12-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/gate-control.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    gate-control: gate cards of nang-kit-3-12-0 are byte-identical for the three kits

- eval: E8
  run_id: minted-nang-kit-3-12-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/s4-args.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    s4-args: with main one commit behind, v3.10.0 takes diffBase from main and v3.12.0 from origin/main

- eval: E9
  run_id: minted-nang-kit-3-12-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/gate-branch.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    gate-branch: kit v3.12.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-12-0

- eval: E10
  run_id: 53067016226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/ci-run.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    ci-run: gate job of run 53067016226 on 9b2497ae ran with KIT_TAG v3.12.0; pre-merge-check rules ran=4

- eval: E11
  run_id: r1-l11-1-20270101035729
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/two-way.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    ℹ duration_ms 188065.210833

- eval: E12
  run_id: minted-nang-kit-3-12-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/da-content.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    da-content: the branch changes 47 files, all in the matrix, 13 of them the upgrade; no commit but a merge of origin/main changes both parts

- eval: E13
  run_id: minted-nang-kit-3-12-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-12-0/rang/da-states.mjs
  verified_at: 2027-01-01T03:57:29Z
  output: |
    da-states: so-man.cjs --dien, design-floor-bac.mjs and design-floor-khuon.mjs --dem of kit v3.12.0 print the same on both sides

- eval: E14
  run_id: minted-nang-kit-3-12-0-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2027-01-01T03:57:29Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-12-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T03:57:29Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-12-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-01T03:57:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh ở cả hai phía. Cũng không eval nào được đo đỏ trên baseline (mọi eval đều n-a), nên lượt này không chứng được sức phân biệt bằng A/B.

Baseline khong do
- node _acceptance/nang-kit-3-12-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/keys.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/keys.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/s4-args.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/s4-args.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/nang-kit-3-12-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/da-content.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/da-content.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-12-0/rang/da-states.mjs: bo qua baseline: tep _acceptance/nang-kit-3-12-0/rang/da-states.mjs co o cay dang kiem nhung chua co o merge-base f9d60217fe989fd04d02d9db339f6ea5792d7c5f — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E14 và hai lệnh suite đều đạt trên commit 9b2497ae47552931da42b0b848d2a948b502b376.
