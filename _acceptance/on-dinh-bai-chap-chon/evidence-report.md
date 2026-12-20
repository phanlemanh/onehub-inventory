---
schema_version: 2
feature_slug: on-dinh-bai-chap-chon
verdict: REJECT
failed_evals: ["E5"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3c5e90a8283bf40b68127dd820fd3db183b82e01
human_signoff:
---

# Evidence Report: on-dinh-bai-chap-chon

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Bộ test không chạy: eval đỏ E5 (make check, npm run build, DATABASE_URL= make e2e).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | test | REJECT |
| E7 | AC-6 | script | PASS |

## Evidence

- eval: E4
  run_id: minted-on-dinh-bai-chap-chon-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:14:57Z
  output: |
    chay.sh: chiều đỏ 2 (bỏ một lần chờ) đỏ đúng: kiem-h1: đọc h1 không chờ một thẻ: .acceptance-runs/on-dinh-bai-chap-chon/app-shell.bo-cho.ts:555

- eval: E5
  run_id: minted-on-dinh-bai-chap-chon-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:14:57Z
  output: |
    20 failed, ở project 360: tests/e2e/app-shell.spec.ts:548 «App Shell on a phone › no column takes the screen and nothing scrolls sideways» (light và dark, mỗi chế độ 10 lượt), lỗi ở app-shell.spec.ts:556
    bao-e5: light: 0/10 lượt xanh ở 360, lâu nhất 8952 ms
    bao-e5: dark: 0/10 lượt xanh ở 360, lâu nhất 8320 ms
    bao-e5: cần 10/10 lượt xanh cho mỗi chế độ màu, không thử lại

- eval: E7
  run_id: minted-on-dinh-bai-chap-chon-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:14:57Z
  output: |
    chay.sh: chiều đỏ 3 (đổi tệp layer-screen) đỏ đúng: kiem-diff: ngoài phép: src/modules/company-config/ui/layer-screen.test.tsx: tệp ngoài danh sách

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt). Lưu ý: không eval nào được đo baseline (xem dưới), nên câu này chưa được máy xác nhận.

Baseline không đo:
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E4: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E5: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E7: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lượt đều đồng nhất (E5 chạy một lệnh, 0/10 lượt xanh ở mỗi chế độ màu, không chập chờn).

## Iterations

Round 1: E5 failed — bài «no column takes the screen and nothing scrolls sideways» ở 360 đỏ 0/10 cho cả light và dark (lâu nhất 8952 ms), lỗi tại tests/e2e/app-shell.spec.ts:556. Returned to implementation.
