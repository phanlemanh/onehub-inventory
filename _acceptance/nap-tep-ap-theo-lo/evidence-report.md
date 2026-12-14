---
schema_version: 2
feature_slug: nap-tep-ap-theo-lo
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 82b1e8b4b1fe7d8ae4b4938b0fe7d1458aadf6de
human_signoff: Manh Phan 2026-12-14
---

# Evidence Report: nap-tep-ap-theo-lo

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E6 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ap-theo-lo-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh theo-lo
    Ca «a 1,000-row file: pending units are looked up and custom field values written once a batch, not once a row» xanh.

- eval: E2
  run_id: minted-nap-tep-ap-theo-lo-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh theo-lo
    Cùng ca với E1 xanh, gồm khẳng định thời gian đọc căn chờ theo mã của từng lô dưới nửa tổng thời gian lô 1.

- eval: E3
  run_id: minted-nap-tep-ap-theo-lo-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh giong-truoc
    Ca «a 225-row file in two batches: same marks, same listings, same pending units as the code before» xanh.

- eval: E4
  run_id: minted-nap-tep-ap-theo-lo-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh hai-san
    Ca «two companies with the same codes: the batch lookup answers each company with its own units only» xanh.

- eval: E6
  run_id: minted-nap-tep-ap-theo-lo-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh tra-tung-ma
    Hai tệp bài them-can và lop-rieng xanh trọn.

- eval: E5
  run_id: minted-nap-tep-ap-theo-lo-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ap-theo-lo/rang/chay.sh
  verified_at: 2026-12-14T02:52:09Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh ap-that
    ap-that: 2/2 runs passed under a minute

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ap-theo-lo-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-14T02:52:09Z

- cmd: npm run build
  run_id: minted-nap-tep-ap-theo-lo-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-14T02:52:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-ap-theo-lo-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-14T02:52:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh theo-lo: bo qua baseline: tep _acceptance/nap-tep-ap-theo-lo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh giong-truoc: bo qua baseline: tep _acceptance/nap-tep-ap-theo-lo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh hai-san: bo qua baseline: tep _acceptance/nap-tep-ap-theo-lo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh tra-tung-ma: bo qua baseline: tep _acceptance/nap-tep-ap-theo-lo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh ap-that: bo qua baseline: tep _acceptance/nap-tep-ap-theo-lo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all evals passed; no judgment items; machine-verified at commit 82b1e8b4.
