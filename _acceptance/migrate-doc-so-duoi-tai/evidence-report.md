---
schema_version: 2
feature_slug: migrate-doc-so-duoi-tai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7dd08aff950b03d1aba057e71ff9f541b9292c57
human_signoff: Phan Le Manh 2026-12-08
---

# Evidence Report: migrate-doc-so-duoi-tai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |

## Evidence

- eval: E1
  run_id: r3-l1-1-20261207151511
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E1 — 1 run, 1 pass, no variance.

- eval: E2
  run_id: r3-l2-1-20261207151511
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E2 — 1 run, 1 pass, no variance.

- eval: E3
  run_id: minted-migrate-doc-so-duoi-tai-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E3 — 1 run, 1 pass, no variance.

- eval: E4
  run_id: minted-migrate-doc-so-duoi-tai-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E4 — 1 run, 1 pass, no variance.

- eval: E5
  run_id: minted-migrate-doc-so-duoi-tai-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    AC-5 ok: khoi-phuc-thu.sh unchanged; tests/migrate-so-da-ap.test.ts absent; migrate.sh has no here-string ledger read; 38 changed lines of cach-ly.sh outside the header, CA_SQL, CA_LENH, pha_thu_tep; a planted edit in CA_SQL is caught

- eval: E6
  run_id: minted-migrate-doc-so-duoi-tai-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T15:15:11Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-migrate-doc-so-duoi-tai-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E7 — 1 run, 1 pass, no variance.

- eval: E8
  run_id: r3-l8-1-20261207151511
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T15:15:11Z
  output: |
    bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E8 — 1 run, 1 pass, no variance.

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-migrate-doc-so-duoi-tai-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-07T15:15:11Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều chưa có baseline để so (xem "Baseline khong do"), không eval nào được xác định là không-phân-biệt.

### Baseline khong do

- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E1: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E2: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E3: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E4: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E5: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E7: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E8: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E1-E8 và lệnh suite build đều đạt trên commit 711d2f66cba5c94f2819ae0342dc31f7bff9086d; không có judgment item, không có eval ui-check.

### Re-pin lần 1 — 2026-12-08, do lượt luật 30 cuối, Postgres làn c2 cổng 5591, main bf066f8c
run_id: repin-20261208T122048Z-87420
sha: 7dd08aff950b03d1aba057e71ff9f541b9292c57 · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
