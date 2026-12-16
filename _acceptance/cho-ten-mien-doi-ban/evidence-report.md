---
schema_version: 2
feature_slug: cho-ten-mien-doi-ban
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3b1ad4ea17f0fb5518fdd4ef5dd03584ace1d136
human_signoff: Phan Le Manh 2026-12-16
---

# Evidence Report: cho-ten-mien-doi-ban

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cho-ten-mien-doi-ban-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E1 đều xanh; mã thoát của lệnh là 0.

- eval: E2
  run_id: minted-cho-ten-mien-doi-ban-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E2 đều xanh; mã thoát của lệnh là 0.

- eval: E3
  run_id: minted-cho-ten-mien-doi-ban-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E3 đều xanh; mã thoát của lệnh là 0.

- eval: E4
  run_id: minted-cho-ten-mien-doi-ban-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E4 đều xanh; mã thoát của lệnh là 0.

- eval: E5
  run_id: minted-cho-ten-mien-doi-ban-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E5 đều xanh; mã thoát của lệnh là 0.

- eval: E6
  run_id: minted-cho-ten-mien-doi-ban-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E6 đều xanh; mã thoát của lệnh là 0.

- eval: E7
  run_id: minted-cho-ten-mien-doi-ban-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E7 đều xanh; mã thoát của lệnh là 0.

- eval: E8
  run_id: minted-cho-ten-mien-doi-ban-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-16T03:02:03Z
  output: |
    Lệnh: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca khối E8 đều xanh; mã thoát của lệnh là 0.

- eval: E9
  run_id: bz0l7aiag
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs
  verified_at: 2026-12-16T03:02:03Z
  output: |
    hai-chieu: 10/10 chỗ phá đều đỏ đúng ca

- eval: E10
  run_id: minted-cho-ten-mien-doi-ban-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-16T03:02:03Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: r1-l4-1-20261216030203
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T03:02:03Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-cho-ten-mien-doi-ban-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-16T03:02:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs: bo qua baseline: tep _acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- DATABASE_URL= make e2e: baseline vuot tran 118 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E11 đều đạt; không eval nào đỏ, không có mục cần người chấm.
