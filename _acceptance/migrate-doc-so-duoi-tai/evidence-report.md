---
schema_version: 2
feature_slug: migrate-doc-so-duoi-tai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6ab001f5826a8c3df7562afdb4783b2ad40446eb
human_signoff:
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
  run_id: r2-l1-1-20261207135008
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E1 hoan tat, ca hai-luot-khong-nhan dat (khong in them dong nao)

- eval: E2
  run_id: minted-migrate-doc-so-duoi-tai-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E2 hoan tat, ca ten-co-so-nhap dat (khong in them dong nao)

- eval: E3
  run_id: minted-migrate-doc-so-duoi-tai-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E3 hoan tat, ca don-khi-bi-ngat dat (khong in them dong nao)

- eval: E4
  run_id: minted-migrate-doc-so-duoi-tai-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E4 hoan tat, ca tu-choi-co-so-dang-dung dat (khong in them dong nao)

- eval: E5
  run_id: minted-migrate-doc-so-duoi-tai-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    AC-5 ok: khoi-phuc-thu.sh unchanged; tests/migrate-so-da-ap.test.ts absent; migrate.sh has no here-string ledger read; 38 changed lines of cach-ly.sh outside the header, CA_SQL, CA_LENH, pha_thu_tep; a planted edit in CA_SQL is caught

- eval: E6
  run_id: minted-migrate-doc-so-duoi-tai-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T13:50:08Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: r2-l7-1-20261207135008
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E7 hoan tat, tests/db/cach-ly.db.test.ts dat tren Postgres day C (khong in them dong nao)

- eval: E8
  run_id: minted-migrate-doc-so-duoi-tai-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T13:50:08Z
  output: |
    chay.sh E8 hoan tat, ca so-thieu nam kieu dat (khong in them dong nao)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-migrate-doc-so-duoi-tai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T13:50:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được đo là xanh trên cả HEAD lẫn baseline (mọi eval đều baseline n-a, xem mục dưới).

Baseline khong do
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

Round 1: lượt chấm S4 đầu ghi BLOCKED (xem commit 90c612d2). Returned to implementation.
Round 2: E1-E8 đều đạt, lệnh suite npm run build đạt, không có mục judgment nào chờ người.
