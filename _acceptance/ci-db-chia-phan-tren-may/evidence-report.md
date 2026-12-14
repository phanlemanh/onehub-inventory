---
schema_version: 2
feature_slug: ci-db-chia-phan-tren-may
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1be39284b83751cf073031d453bb3573046c864c
human_signoff: Phan Le Manh 2026-12-14
---

# Evidence Report: ci-db-chia-phan-tren-may

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ci-db-chia-phan-tren-may-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-ci-db-chia-phan-tren-may-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-ci-db-chia-phan-tren-may-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ci-db-chia-phan-tren-may-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-ci-db-chia-phan-tren-may-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-ci-db-chia-phan-tren-may-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh
  verified_at: 2026-12-14T02:19:47Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-ci-db-chia-phan-tren-may-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T05:01:30Z
  output: |
    hai-chieu: E7 ok (good run green, every break red with its line)

- eval: E8
  run_id: minted-ci-db-chia-phan-tren-may-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T05:01:30Z
  output: |
    hai-chieu: E8 ok (good run green, every break red with its line)

- eval: E9
  run_id: minted-ci-db-chia-phan-tren-may-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh
  verified_at: 2026-12-14T05:01:30Z
  output: |
    hai-chieu: E9 ok (good run green, every break red with its line)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-14T05:01:30Z

- cmd: npm run build
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-14T05:01:30Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-db-chia-phan-tren-may-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-14T05:01:30Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E7: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E8: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh E9: bo qua baseline: tep _acceptance/ci-db-chia-phan-tren-may/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: E7, E8, E9 chay lai tren commit 6dcde9020; E1 den E6 mang tu round 2 (delta khong cham paths cua eval); make check, npm run build, DATABASE_URL= make e2e xanh. Verdict PASS.

### Re-pin lần 1 — 2026-12-14, do merge of main bd076843 (#317, #306) and a new measurement on it
run_id: repin-20261214T114628Z-57360
sha: 1be39284b83751cf073031d453bb3573046c864c · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/ci-db-chia-phan-tren-may/do/chay-rieng.txt)
