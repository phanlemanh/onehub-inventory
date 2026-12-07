---
schema_version: 2
feature_slug: chuan-hoa-he-design-3
verdict: REJECT
failed_evals: ["E1","E3","E4","E5","E6","E7","E8","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5a12aeb42b0b949f0a8897e6efa1992f3623cdfe
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-3

Vòng 2. Có 8 eval không đạt (E1, E3 đến E9). Cả 8 cùng một dạng lỗi trong bài e2e ở khổ 1440: hàm `regionReady` (tests/e2e/phone-list.ts dòng 23) báo "Execution context was destroyed, most likely because of a navigation". Lệnh nào cũng chạy bằng một lệnh gắn eval, nên không có lệnh fail nào không gắn eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | FAIL |
| E4 | AC-4 | script | FAIL |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | FAIL |
| E9 | AC-9 | script | FAIL |
| E10 | AC-10 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-3-E1-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    tests/e2e/loc-loi-thuong.spec.ts, AC-1, khổ 1440: 5 failed, 18 skipped, 1 passed (59.2s)
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    at regionReady (tests/e2e/phone-list.ts:23), gọi từ rowsShown và atWidth (loc-loi-thuong.spec.ts:69)

- eval: E2
  run_id: minted-chuan-hoa-he-design-3-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    Vitest, tests/loc-loi-thuong.test.ts «filterWords»: đạt
    Duration  2.48s (import 53%, transform 46%, worker 1%)

- eval: E3
  run_id: minted-chuan-hoa-he-design-3-E3-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-3 · rent filters in millions: Execution context was destroyed, most likely because of a navigation
    at regionReady (phone-list.ts:23), gọi từ openAt (loc-loi-thuong.spec.ts:643)
    1 failed, 6 skipped, 1 passed (43.9s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-3-E4-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-4 · clear all; AC-4 · red: the toolbar's «Xoá lọc» left beside the strip
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    2 failed, 6 skipped

- eval: E5
  run_id: minted-chuan-hoa-he-design-3-E5-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-5 · header mark: cả 6 ca đều gặp "Execution context was destroyed, most likely because of a navigation"
    at regionReady (phone-list.ts:23)
    6 failed, 18 skipped

- eval: E6
  run_id: minted-chuan-hoa-he-design-3-E6-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-6 · one height; AC-6 · red: one box 4 px taller
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    2 failed, 9 skipped, 1 passed (42.6s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-3-E7-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-7 · filters in the address: cả 7 ca đều gặp "Execution context was destroyed, most likely because of a navigation"
    at regionReady (phone-list.ts:23)
    7 failed, 21 skipped

- eval: E8
  run_id: minted-chuan-hoa-he-design-3-E8-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-8 · a filter that cannot apply: cả 4 ca đều gặp "Execution context was destroyed, most likely because of a navigation"
    at regionReady (phone-list.ts:23), gọi từ openAt (loc-loi-thuong.spec.ts:643)
    4 failed, 12 skipped

- eval: E9
  run_id: minted-chuan-hoa-he-design-3-E9-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    [1440] AC-9 · no match: cả 4 ca đều gặp "Execution context was destroyed, most likely because of a navigation"
    at regionReady (phone-list.ts:23)
    4 failed, 12 skipped

- eval: E10
  run_id: minted-chuan-hoa-he-design-3-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T01:29:42Z
  output: |
    e2e-db AC-10, Postgres của dãy, khổ 1440
    1 passed (49.0s)

- eval: E11
  run_id: minted-chuan-hoa-he-design-3-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T01:29:42Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau/dang-loc-1440-sang: strip «Đang lọc:» under toolbar, chips «Trạng thái: Đang bán ×» and «Giá chào: đến 5 tỷ ×», «Xoá tất cả» at end, 14/60 rows, headers with diacritics, filter inputs aligned. sau/dang-loc-1440-toi: same on dark, navy chips with white text, readable. sau/dang-loc-1024-sang: same strip and chips, readable. sau/khong-khop-1440-sang: 0/60, strip present, empty state says "Đang lọc: Trạng thái: Đang bán; Giá chào: đến 0,001 tỷ. Bạn bỏ bớt một bộ lọc hoặc bấm «Xoá lọc»." with «Xoá lọc» button. sau/dang-loc-360-sang and -toi: Lọc (2) button, «Đang lọc:» with the two chips on two lines with x, «Xoá tất cả», cards below, readable in both themes. sau/khong-khop-360-sang: chips plus empty state naming both filters, «Xoá lọc» button. truoc frames: 1440 has only a «Xoá lọc» text in toolbar and no strip; 360 chips read only «Trạng thái» and «Giá chào»; not-match text does not name filters. Approved loc-dt-360-light-sau.jpg: «Đang lọc:» label, chips «Trạng thái: Đang bán ×», «Giá chào: đến 5 tỷ ×», «Xoá tất cả», same pattern as sau 360. Matches Expected.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-chuan-hoa-he-design-3-E12-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T01:29:42Z
  output: |
    13 tệp giao diện ngoài bản đồ
    không có dòng «lệch:» nào

- eval: E13
  run_id: minted-chuan-hoa-he-design-3-E13-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T01:29:42Z
  output: |
    sàn thiết kế không in dòng nào

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-3-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-07T01:29:42Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-3-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T01:29:42Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-3-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-07T01:29:42Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả code mới lẫn baseline), chứng tỏ harness chứ không chứng tỏ tính năng. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý:
- E12: baseline green, đạt cả hai phía.
- E13: baseline green, đạt cả hai phía.

Baseline khong do:
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E1: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E2: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E3: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E4: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E5: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E6: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E7: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E8: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E9: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E10: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không eval nào ngẫu nhiên hay flaky.

## Iterations

Round 1: đỏ khi máy chạy nặng (theo commit f3d5ec12 «round 1 of chuan-hoa-he-design-3, red under load»). Trả về cho khâu cài đặt.
Round 2: E1, E3, E4, E5, E6, E7, E8, E9 không đạt. Cùng một nguyên nhân gần: trong bài e2e ở khổ 1440, `regionReady` (tests/e2e/phone-list.ts:23) gọi `evaluateAll` đúng lúc trang chuyển hướng nên ngữ cảnh bị huỷ. E2, E10, E11, E12, E13 và ba lệnh suite đạt. Trả về cho khâu cài đặt.
