---
schema_version: 2
feature_slug: can-cho-khop-muon-du-an
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cf8f2bc7e8ff9b01cabe6d100cf92ddea787ee6d
human_signoff:
---

# Evidence Report: can-cho-khop-muon-du-an

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E4 | AC-1 | test | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-can-cho-khop-muon-du-an-E1-r1
  exit_code: 0
  baseline: n-a
  carried_from_round: 1
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-can-cho-khop-muon-du-an-E2-r1
  exit_code: 0
  baseline: n-a
  carried_from_round: 1
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-can-cho-khop-muon-du-an-E3-r1
  exit_code: 0
  baseline: n-a
  carried_from_round: 1
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-can-cho-khop-muon-du-an-E4-r1
  exit_code: 0
  baseline: n-a
  carried_from_round: 1
  verifier: config:executors.test.bang_hang_that_unit
  verified_at: 2026-12-10T07:22:28Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cho-khop-muon-du-an-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-10T07:33:47Z

- cmd: npm run build
  run_id: minted-can-cho-khop-muon-du-an-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-10T07:33:47Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cho-khop-muon-du-an-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-10T07:33:47Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay. Khong co eval khong-phan-biet duoc liet ke.

## Variance

none — moi eval la deterministic (runs: 1), khong co eval nao ngau nhien.

## Iterations

Round 1: E1, E2, E3, E4 chay va xanh.
Round 2: E1-E4 carry-forward tu round 1 (delta khong cham paths cua eval); lenh suite make check, npm run build, DATABASE_URL= make e2e chay lai va xanh.

### Re-pin lần 1 — 2026-12-10, do lấy main 396ea26b sau khi #267 gộp
run_id: repin-20261210T101029Z-39226
sha: cf8f2bc7e8ff9b01cabe6d100cf92ddea787ee6d · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
