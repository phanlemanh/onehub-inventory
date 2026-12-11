---
schema_version: 2
feature_slug: luoi-cao-het-man-dien-thoai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: acddef8e322085d96d1b44223032504a4fda449c
human_signoff: Manh Phan 2026-12-11
---

# Evidence Report: luoi-cao-het-man-dien-thoai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-4 | test | PASS |
| E5 | AC-2 | test | PASS |
| E6 | AC-3 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E3 | AC-4 | script | PASS |
| E4 | khong-lui | test | PASS |
| E9 | khong-lui | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luoi-cao-het-man-dien-thoai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    23 passed (1.0m)

- eval: E2
  run_id: minted-luoi-cao-het-man-dien-thoai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    4 passed (16.2s)

- eval: E5
  run_id: minted-luoi-cao-het-man-dien-thoai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    2 passed (14.4s)

- eval: E6
  run_id: minted-luoi-cao-het-man-dien-thoai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    3 passed (16.6s)

- eval: E7
  run_id: minted-luoi-cao-het-man-dien-thoai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    2 passed (14.2s)

- eval: E8
  run_id: minted-luoi-cao-het-man-dien-thoai-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    2 passed (21.0s)

- eval: E3
  run_id: minted-luoi-cao-het-man-dien-thoai-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh
  verified_at: 2026-12-10T18:32:51Z
  output: |
    giu-dong: base d0d53c61 · 2 lines kept · 0 broken

- eval: E4
  run_id: minted-luoi-cao-het-man-dien-thoai-E4-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T18:32:51Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E9
  run_id: minted-luoi-cao-het-man-dien-thoai-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T18:32:51Z
  output: |
    1 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luoi-cao-het-man-dien-thoai-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-10T18:32:51Z

- cmd: npm run build
  run_id: minted-luoi-cao-het-man-dien-thoai-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T18:32:51Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E9 (khuôn thiết kế, lệnh design-floor-khuon.mjs --kiem). Đây là regression-guard có chủ ý, thêm sau ký, không phủ tiêu chí nào.

Baseline khong do
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E1: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E2: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E5: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E6: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E7: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E8: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh E3: bo qua baseline: tep _acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả eval xanh, không có eval nào đỏ; không có mục cần người chốt.
