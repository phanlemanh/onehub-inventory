---
schema_version: 2
feature_slug: chuan-hoa-he-design-3
verdict: REJECT
failed_evals: ["E1","E3","E4","E5","E6","E7","E8","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fc1019d0cd277e0960df2e094be1d4f6320314a7
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-3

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

Tám eval e2e (E1, E3 đến E9) đều đỏ cùng một kiểu: bài đợi vùng dữ liệu của lưới nạp xong nhưng gặp lỗi «Execution context was destroyed, most likely because of a navigation» hoặc «region not hydrated (vung chua nhan trang): shown 0, hydrated 0» ở khổ 1440. Các ca còn lại của mỗi eval bị bỏ qua nên chưa đo được hành vi của AC. Chưa phân biệt được lỗi hạ tầng e2e (đợi nạp, điều hướng giữa chừng) với lỗi tính năng; cần người xem trước khi chốt.

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (mã thoát 2) — 3 ca đỏ: «man inventory › vung › pha vung loc-dau-cot: them mot dong khong khop» ở 360 và 414, và «AC-2 · unit code is a real link» ở 1440 (lỗi «no cell matches: row «0905», column «Toà»»). Hai ca đầu thuộc bộ khuôn e2e chung, ca sau thuộc tệp chuan-hoa-mo-can.spec.ts, cả ba nằm ngoài các eval của hợp đồng này.

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-3-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    5 failed (1440): filter strip in plain words; axe light; axe dark; red: strip taken off; red: chip reads only its column
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation (phone-list.ts:23)
    18 skipped, 1 passed

- eval: E2
  run_id: minted-chuan-hoa-he-design-3-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    Duration  848ms (import 64%, transform 36%)

- eval: E3
  run_id: minted-chuan-hoa-he-design-3-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    1 failed (1440): AC-3 · rent filters in millions
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation (openAt, loc-loi-thuong.spec.ts:615)
    6 skipped, 1 passed (19.2s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-3-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    2 failed (1440): AC-4 · clear all; AC-4 · red: the toolbar's «Xoá lọc» left beside the strip
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    6 skipped

- eval: E5
  run_id: minted-chuan-hoa-he-design-3-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    5 failed (1440): header mark; mark while typing; red: focus taken; red: filtered column without mark; red: mark on a column with no filter
    Error: region not hydrated (vung chua nhan trang): shown 0, hydrated 0
    15 skipped

- eval: E6
  run_id: minted-chuan-hoa-he-design-3-E6-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    2 failed (1440): AC-6 · one height; AC-6 · red: one box 4 px taller
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    9 skipped, 1 passed (20.6s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-3-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    7 failed (1440): filters live in the address; red: writer off; red: pushState; search words leave (code changed, code cleared); red: unit= left; rule not read yet survives a reload
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    21 skipped

- eval: E8
  run_id: minted-chuan-hoa-he-design-3-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    4 failed (1440): a field nobody has; a column this viewer does not have; red: dropped filter not told; red: reader takes the product's columns
    Error: region not hydrated (vung chua nhan trang): shown 0, hydrated 0
    12 skipped

- eval: E9
  run_id: minted-chuan-hoa-he-design-3-E9-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    4 failed (1440): no match names the filters; red: old fixed sentence; red: way out taken away; red: two clear buttons
    Error: locator.evaluateAll: Execution context was destroyed, most likely because of a navigation
    12 skipped

- eval: E10
  run_id: minted-chuan-hoa-he-design-3-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-06T23:44:14Z
  output: |
    1 passed (25.7s)

- eval: E11
  run_id: minted-chuan-hoa-he-design-3-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T23:44:14Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau 1440 sang: toolbar «14 / 60 dòng, Nhóm theo Toà, Cột, Toàn màn hình»; below it «Đang lọc:» with blue chips «Trạng thái: Đang bán ×» and «Giá chào: đến 5 tỷ ×», then «Xoá tất cả». Header filter row aligned, same height; headings with diacritics. Breadcrumb «Đang bán». 1440 toi: same layout on dark, navy chips with light text, readable. 1024 sang: same strip, table cut at Giá chào column, chips intact. khong-khop 1440: strip «Trạng thái: Đang bán», «Giá chào: đến 0,001 tỷ»; body says «Không có dòng nào khớp / Đang lọc: Trạng thái: Đang bán; Giá chào: đến 0,001 tỷ. Bạn bỏ bớt một bộ lọc hoặc bấm «Xoá lọc».» plus «Xoá lọc» button. 360 sang: «14 / 60 dòng», «Lọc (2)» button, «Đang lọc:» with chips «Trạng thái: Đang bán ×» and «Giá chào: đến 5 tỷ ×» (wrapped to two lines), «Xoá tất cả»; card list below. 360 toi: same on dark, readable. khong-khop 360: chips with values, message naming both filters, «Xoá lọc» button. Truoc frames: 1440 no strip, «Xoá lọc» sits in the toolbar; 360 chips only «Trạng thái ×» «Giá chào ×» without values and no-match text generic «Chữ bạn gõ ở ô lọc đầu cột không có trong dòng nào của vùng này». Approved 28/11 360 reference matches the sau structure.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-chuan-hoa-he-design-3-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T23:44:14Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-chuan-hoa-he-design-3-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-06T23:44:14Z
  output: |
    (không có dòng hex thô nào)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-3-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-06T23:44:14Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-3-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-06T23:44:14Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-3-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-06T23:44:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E12: bước chấm khuôn — xanh cả hai phía.
- E13: sàn thiết kế — xanh cả hai phía.

Baseline không đo:
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E1: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E2: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E3: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E4: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E5: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E6: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E7: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E8: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E9: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E10: bo qua baseline: tep _acceptance/chuan-hoa-he-design-3/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không eval nào ngẫu nhiên hay flaky.

## Iterations

Round 1: E1, E3, E4, E5, E6, E7, E8, E9 failed — các bài e2e ở 1440 đều dừng ở bước đợi vùng dữ liệu nạp xong (lỗi điều hướng giữa chừng hoặc vùng chưa nhận trang), các ca còn lại bị bỏ qua; E2, E10, E11, E12, E13 xanh. Returned to implementation.
