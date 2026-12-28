---
schema_version: 2
feature_slug: bam-quay-lai-giu-bo-loc
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d181b76b51118936661da873f1e558f74a9dad65
human_signoff:
---

# Evidence Report: bam-quay-lai-giu-bo-loc

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng


| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-5 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-9 | test | PASS |
| E8 | AC-9 | script | PASS |
| E9 | AC-3 | ui-check | PASS |
| E10 | AC-3 | script | PASS |
| E11 | AC-3 | script | PASS |
| E12 | AC-10 | test | PASS |
| E13 | AC-10 | test | PASS |

Mọi eval máy đều đạt và ba lệnh chung đều xanh. Trước khi ký, người quyết cần đọc `review-findings.md`. Có một mục mức vừa trong hợp đồng (AC-9): bài siết «màn được dựng lại» đo hai trong bốn việc trên một đường mà sản phẩm không còn đi, nên hai việc ấy chưa được canh trên đường thật. Các mục ngoài hợp đồng cũng ghi ở tệp ấy, trong đó có chuyện thêm căn đang gửi dở rồi chuyển sang toà hay góc nhìn khác thì không báo được kết quả.

## Evidence

- eval: E1
  run_id: minted-bam-quay-lai-giu-bo-loc-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-bam-quay-lai-giu-bo-loc-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: r3-l3-1-20261228163412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: r3-l4-1-20261228163412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: r3-l5-1-20261228163412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-bam-quay-lai-giu-bo-loc-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E7
  run_id: minted-bam-quay-lai-giu-bo-loc-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bam-quay-lai-giu-bo-loc-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    93 of 93 faults turn their case red

- eval: E9
  run_id: minted-bam-quay-lai-giu-bo-loc-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (Căn chờ khớp, 1440 sáng, lúc vừa lọc): nút "Chờ khớp", cột Tình trạng "Chọn 1", ba dòng [Mã] A-1, A-2, A-3 đều nhãn "Chờ khớp", chân bảng "3 / 4 dòng".
    step2 (quay lại): giống step1 về nút, ba dòng và "3 / 4 dòng"; khác duy nhất là biểu tượng đầu thanh trái sáng nhẹ.
    step3 (360 tối, lúc vừa lọc): nút "Chờ khớp", ba dòng A-1, A-2, A-3, "3 / 4 dòng"; cột Dự án bị che bởi mép cuộn ngang.
    step4 (quay lại): giống step3, cột Dự án che như cũ; "Hôm nay" ở thanh dưới sáng.
    step5 (Bảng hàng 1440, lúc vừa lọc): nút "Chưa đủ để rao", "Tất cả 8 / Căn hộ 8 / Nhà phố 0 / Biệt thự 0", tám căn S1.01-1202, S1.01-1604, S1.02-0602, S1.05-0606, S1.05-1602, E1-0504, E1-1003, C1-0802, "8 / 60 dòng".
    step6 (quay lại): cùng nút, cùng số đếm, cùng tám căn cùng thứ tự, "8 / 60 dòng"; chữ bị cắt (chip "Chưa" trong cột Trạng thái, "[Tên] quản tr") y như step5.
    step7 (Bảng hàng 360, lúc vừa lọc): "8 / 60 dòng", các thẻ S1.01-1202 tới E1-1003 đều "Chưa đủ để rao"; nút lọc bị chú giải "Nhóm theo Toà" che một phần, đọc được "Chưa đủ...".
    step8 (quay lại): nút đầy đủ "Chưa đủ để rao", cùng "8 / 60 dòng", cùng các thẻ, giá và đầu chủ.
    step9 (Bảng hàng, góc nhìn, 1440, lúc vừa lọc): giống step5, tám căn, nút "Chưa đủ để rao".
    step10 (quay lại từ góc nhìn đã lưu): cùng nút, cùng tám căn, "8 / 60 dòng".
    step11 (góc nhìn, 360, lúc vừa lọc): "8 / 60 dòng", cùng các thẻ, nút bị chú giải che một phần như step7.
    step12 (quay lại): nút "Chưa đủ để rao", cùng "8 / 60 dòng" và cùng các thẻ; dòng đầu có nền sáng.
    Địa chỉ trong dia-chi.txt của từng cặp trùng nhau và chỉ chứa đúng bộ lọc đang hiện. Không ảnh nào có khung trống.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-bam-quay-lai-giu-bo-loc-E10-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-28T16:34:12Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E11
  run_id: minted-bam-quay-lai-giu-bo-loc-E11-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T16:34:12Z
  output: |
    54 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: r3-l11-1-20261228163412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-bam-quay-lai-giu-bo-loc-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-28T16:34:12Z
  output: |
    gac-hydration: 0 canh bao

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-28T16:34:12Z

- cmd: npm run build
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-28T16:34:12Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-28T16:34:12Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn mã nền, chứng minh lưới chung chứ không chứng minh tính năng): E10, E11. Cả hai là lưới giữ hồi quy về thiết kế, không phải bằng chứng riêng cho AC-3.

### Baseline khong do

- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh pending: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh inventory: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh kinds: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh same-screen: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh ways-on: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh first-read: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh tightened: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh faults: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh nav-entry: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh walks: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 97b9930246f73c9765e8c723b4994d936ab75f2c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E3 failed — 12 ca đều qua nhưng phép canh hydration ghi 1 cảnh báo ở ca «three kinds» khổ 1440; địa chỉ của nút «Thêm căn» khác thứ tự bộ lọc giữa bản vẽ máy chủ và trình duyệt. Returned to implementation.

Round 2: mọi eval đạt (E11 mang sang từ lượt 1), ba lệnh chung xanh. Soát mã còn hai mục mức vừa trong hợp đồng ở AC-10; chờ người quyết.

Round 3: chấm lại trên mã đã đổi, mọi eval đạt (có thêm E13; E11 chạy lại), ba lệnh chung xanh. Soát mã còn một mục mức vừa trong hợp đồng ở AC-9, ghi trong review-findings.md; chờ người quyết.
