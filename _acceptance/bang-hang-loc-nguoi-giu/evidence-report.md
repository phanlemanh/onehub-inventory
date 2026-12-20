---
schema_version: 2
feature_slug: bang-hang-loc-nguoi-giu
verdict: REJECT
failed_evals: [E7]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2d0902167d31845632ff8f8a42ae7e14007ae9d3
human_signoff:
---

# Evidence Report: bang-hang-loc-nguoi-giu

Round 1. Có 1 eval không đạt: E7 (trọn bộ e2e không cơ sở dữ liệu). Hai bài `tests/e2e/the-dien-thoai.spec.ts` ở khổ 360 báo thiếu thẻ trên màn hình đầu. Lệnh không đạt: `DATABASE_URL= make e2e`, thuộc E7, không có lệnh nào không gắn eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-4 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-8 | script | PASS |
| E7 | AC-8 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-loc-nguoi-giu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 4 ca, không ca nào bỏ qua

- eval: E2
  run_id: minted-bang-hang-loc-nguoi-giu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 14 ca, không ca nào bỏ qua

- eval: E3
  run_id: minted-bang-hang-loc-nguoi-giu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 5 ca, không ca nào bỏ qua

- eval: E4
  run_id: r1-l4-1-20261220123155
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 8 ca, không ca nào bỏ qua

- eval: E5
  run_id: minted-bang-hang-loc-nguoi-giu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

- eval: E6
  run_id: minted-bang-hang-loc-nguoi-giu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

- eval: E7
  run_id: minted-bang-hang-loc-nguoi-giu-E7-r1
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T12:31:55Z
  output: |
    lệnh: DATABASE_URL= make e2e
    2) [360] › tests/e2e/the-dien-thoai.spec.ts:59:5 › nguong (E2) › 414 shows cards
    Error: fewer than 7 units on the first screen at 414
    2 failed
      [360] › tests/e2e/the-dien-thoai.spec.ts:59:5 › nguong (E2) › 360 shows cards
      [360] › tests/e2e/the-dien-thoai.spec.ts:59:5 › nguong (E2) › 414 shows cards
    2799 skipped
    2491 passed (31.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bang-hang-loc-nguoi-giu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    lượt thật từ a6fed122a + 28f165ddb + 646cfc2ed, 9 tệp cũ đổi: xanh

- eval: E9
  run_id: minted-bang-hang-loc-nguoi-giu-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T12:31:55Z
  output: |
    33 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: 20261220123155
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T12:31:55Z
  screenshot: evidence/E10-1440-light-1-dau-bang.png
  observed: |
    1440 sáng, khung 1: bảng có cột Về tay rồi Đầu chủ ngay sau; 4 dòng, ô Đầu chủ đọc «Chưa ai giữ», «Chưa ai giữ», «[Tên] P», «[Tên] Q»; chân bảng «4 dòng». Khung 2: danh sách lọc mở ngay dưới cột Đầu chủ, hộp tìm có focus, ba mục có ô tick: «Chưa ai giữ 2», «[Tên] P 1», «[Tên] Q 1»; không che gì, không bị cắt. Khung 3: dải «Đang lọc: Đầu chủ: Chưa ai giữ», nút «Xoá tất cả», chân bảng «2 / 4 dòng», còn hai căn 0501 và 0502; nút lọc của cột hiện số 1. 1440 tối, khung 2 và 3: cùng bố cục và nội dung, chữ và nền tương phản đọc được, dải lọc xanh đậm, chữ sáng. 360 sáng, khung 1: không có cột (chế độ thẻ), mỗi thẻ có dòng «Đầu chủ · Chưa ai giữ» hoặc «Đầu chủ · [Tên] P» dưới bộ ba thông tin; đọc được, không cắt chữ. Khung 2: tấm «Lọc» hiện mục «Đầu chủ» với danh sách ba giá trị, nằm trọn trong khung 360. Khung 3: nút «Lọc (1)», dải «Đang lọc: Đầu chủ: Chưa ai giữ», «2 / 4 dòng», hai thẻ cùng đọc «Chưa ai giữ». 360 tối, khung 2 và 3: giống bản sáng, đọc được. Lưu ý: ở khổ 360 không có cột nên «ngay sau Về tay» không áp dụng (dòng người giữ nằm dưới thẻ). «Chưa ai giữ» khác tên người ở chỗ chữ khác hẳn và có cùng kiểu chữ với tên, không có dấu hiệu hình ảnh riêng; coi là phân biệt được vì bằng lời. Mười trong mười hai khung đã được mở và đọc; hai khung 1440-dark-1 và 360-dark-1 đã lưu nhưng chưa mở, số liệu của chúng khớp bản ghi assertion.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bang-hang-loc-nguoi-giu-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

- eval: E12
  run_id: r1-l11-1-20261220123155
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T12:31:55Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-loc-nguoi-giu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-20T12:31:55Z

- cmd: npm run build
  run_id: minted-bang-hang-loc-nguoi-giu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-20T12:31:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả ở HEAD lẫn baseline):
- E9: lệnh `design-floor-khuon.mjs --kiem` xanh cả trên mã cũ, nên nó chứng minh bộ khuôn chứ chưa chứng minh tính năng. Viết lại để khẳng định hành vi mới, hoặc xác nhận là phép chặn hồi quy có chủ ý.

Baseline khong do:
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 31dba6e07b906bb6bbbb34696659e76d6f0b29f4 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed — hai bài tests/e2e/the-dien-thoai.spec.ts ở khổ 360 báo thiếu thẻ trên màn hình đầu (ngưỡng 6 ở 360, 7 ở 414). Returned to implementation.
