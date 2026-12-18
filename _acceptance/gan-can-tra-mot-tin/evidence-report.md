---
schema_version: 2
feature_slug: gan-can-tra-mot-tin
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 015330569bb5f264d58f0427152b4a79b173db2d
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: gan-can-tra-mot-tin

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-3 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-gan-can-tra-mot-tin-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T23:28:45Z
  output: |
    cmd: bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-gan-can-tra-mot-tin-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T23:28:45Z
  output: |
    cmd: bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E2
    cach-ly: 67 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E3
  run_id: minted-gan-can-tra-mot-tin-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T23:28:45Z
  output: |
    cmd: bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-gan-can-tra-mot-tin-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T23:28:45Z
  output: |
    cmd: bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E4
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: minted-gan-can-tra-mot-tin-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T22:54:47Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gan-can-tra-mot-tin-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-17T23:28:45Z

- cmd: npm run build
  run_id: minted-gan-can-tra-mot-tin-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-17T23:28:45Z

- cmd: DATABASE_URL= make e2e
  run_id: r2-l7-1-20261217232845
  exit_code: 0
  verified_at: 2026-12-17T23:28:45Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Không có eval nào bị liệt kê là không-phân-biệt.

## Variance

none — mọi eval chạy một lần, xác định, không có phương sai.

## Iterations

Round 1: E1, E2, E3 không đọc được (Postgres cục bộ của dãy chưa chạy), E4 đỏ; E5 đạt. Trả về để chạy lại với DB lên.
Round 2: E1, E2, E3, E4 và ba lệnh suite xanh; E5 mang sang từ round 1. Không có bảng judge cho hồ sơ này.
