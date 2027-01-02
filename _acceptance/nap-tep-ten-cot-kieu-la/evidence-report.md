---
schema_version: 2
feature_slug: nap-tep-ten-cot-kieu-la
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6a66a2f31eb59e63fd5771bf332bdc0526fbb4b7
human_signoff:
---

# Evidence Report: nap-tep-ten-cot-kieu-la

còn 3 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng


| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ten-cot-kieu-la-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E1: 14/14 breaks red

    __EXIT=0

- eval: E2
  run_id: E2-xanh-65153
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E2: 3/3 breaks red

    __EXIT=0

- eval: E3
  run_id: 64921
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E3: signed tests, 15 files: 2188/2188 cases passed

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-ten-cot-kieu-la-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E4: 1/1 breaks red

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ten-cot-kieu-la-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E5: 3/3 breaks red

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

- cmd: npm run build
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-build-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả nhánh lẫn baseline. Baseline của cả năm eval không đo được (n-a), nên cũng chưa eval nào được chứng minh là red trên code cũ.

Baseline khong do:

- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: năm eval máy và ba lệnh suite đều đạt; verdict PENDING-JUDGMENT. Review nêu bốn lỗi trong hợp đồng; chủ kho chọn chấm thêm đúng một vòng, nhận nhóm A tới F là ngoài phần một (sổ quyết định d-20270102T090347Z-22, kèm lời «trượt nữa thì dừng và báo tôi»).

Round 2: năm eval máy và ba lệnh suite đều đạt; verdict PENDING-JUDGMENT. Review còn nêu ba lỗi trong hợp đồng và các mục ngoài hợp đồng, đọc review-findings.md trước khi ký.

Ghi chú về giờ: bước chạy lệnh không trả giờ đo, nên verified_at ở trên là giờ của dòng sổ quyết định cuối cùng trước vòng này (mốc chặn dưới), không phải giờ đo từng lệnh.
