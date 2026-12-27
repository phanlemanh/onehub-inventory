---
schema_version: 2
feature_slug: bam-quay-lai-giu-bo-loc
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 56aa5e6e96dd49dae22d83e43311bc56a0ffb919
human_signoff:
---

# Evidence Report: bam-quay-lai-giu-bo-loc

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 2 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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
| E11 | AC-3 | script | PASS (mang từ vòng 1) |
| E12 | AC-10 | test | PASS |

Mọi eval máy đều đạt và ba lệnh chung đều xanh. Trước khi ký, người quyết cần đọc `review-findings.md`: có hai lỗi mức vừa trong hợp đồng (AC-10, đường quay lại và mục «Bảng hàng» khi có hồ sơ mở) mà các eval ở trên không đi tới.

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn mã nền, chứng minh lưới chung chứ không chứng minh tính năng): E10. Đây là lưới giữ hồi quy về thiết kế, không phải bằng chứng riêng cho AC-3.

E11 không chạy lại ở lượt này (mang sang từ lượt 1). Ở lượt 1 nó cũng được ghi là xanh trên cả hai phía.

### Baseline khong do

- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh pending: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh inventory: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh kinds: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh same-screen: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh ways-on: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh first-read: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh tightened: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh faults: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh nav-entry: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 107b83d8ac2a5c65445177059ef6ce87a5652e95 — eval moi, chay tren code cu khong phan biet gi

## Evidence

- eval: E1
  run_id: minted-bam-quay-lai-giu-bo-loc-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-bam-quay-lai-giu-bo-loc-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: r2-l3-1-20261227081627
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: r2-l4-1-20261227081627
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-bam-quay-lai-giu-bo-loc-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-bam-quay-lai-giu-bo-loc-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E7
  run_id: r2-l7-1-20261227081627
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bam-quay-lai-giu-bo-loc-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    29 of 29 faults turn their case red

- eval: E9
  run_id: 20261227081627
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.

    Căn chờ khớp, 1440 sáng: step1 (lúc rời) và step2 (quay lại) cùng nút "Chờ khớp", cột Tình trạng đang lọc "Chọn 1", đúng ba dòng [Mã] A-1, A-2, A-3 đều gắn nhãn "Chờ khớp", chân "3 / 4 dòng". Khác biệt nhìn thấy: ở step2 biểu tượng "Hôm nay" trên thanh trái còn nền sáng sau khi bấm sang màn khác.

    Căn chờ khớp, 360 tối: step3 và step4 cùng nút "Chờ khớp", cùng ba dòng A-1, A-2, A-3, chân "3 / 4 dòng". Khác biệt: mục "Hôm nay" ở thanh dưới sáng hơn ở step4.

    Bảng hàng, 1440 sáng: step5 và step6 cùng nút "Chưa đủ để rao", thẻ "Tất cả 8 / Căn hộ 8 / Nhà phố 0 / Biệt thự 0", tám căn cùng thứ tự (S1.01-1202, S1.01-1604, S1.02-0602, S1.05-0606, S1.05-1602, E1-0504, E1-1003, C1-0802), chân "8 / 60 dòng". Không có khung trống.

    Bảng hàng, 360 tối: step7 (lúc rời) và step8 (quay lại) cùng "8 / 60 dòng" và cùng các căn từ S1.01-1202 tới E1-1003 trong phần nhìn thấy. Ở step7, chú giải nổi "Nhóm theo Toà" che một phần chữ trên nút lọc (chỉ thấy "Chưa đủ..."). Ở step8 nút đọc đủ "Chưa đủ để rao". Chữ bị che nằm ở ảnh lúc vừa lọc, không phải ảnh quay lại.

    Bảng hàng mở góc nhìn đã lưu, 1440 sáng: step9 và step10 giống step5 về nút, tám căn, chân "8 / 60 dòng".

    Góc nhìn đã lưu, 360 tối: step11 giống step7, cũng có chú giải "Nhóm theo Toà" che một phần nút. step12 đọc đủ "Chưa đủ để rao", "8 / 60 dòng", cùng các căn; dòng đầu có nền sáng nhẹ.

    Địa chỉ trong dia-chi.txt: cặp Căn chờ khớp đều là /settings/pending-units?match=waiting; bốn cặp Bảng hàng đều là /inventory?status=Incomplete; không có tham số thừa. Không thấy khung trống hay chữ bị cắt mới ở ảnh quay lại so với ảnh lúc vừa lọc.

    Giới hạn: ở step7 và step11, phần cuối chữ trên nút không đọc được từ ảnh vì bị chú giải che; chỉ đối chiếu được phần đầu "Chưa đủ", nhãn trạng thái trên từng căn, số dòng và địa chỉ.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-bam-quay-lai-giu-bo-loc-E10-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-27T08:16:27Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E11
  run_id: minted-bam-quay-lai-giu-bo-loc-E11-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T06:24:35Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-bam-quay-lai-giu-bo-loc-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T08:16:27Z
  output: |
    gac-hydration: 0 canh bao

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-27T08:16:27Z

- cmd: npm run build
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-27T08:16:27Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-27T08:16:27Z

## Known limits

## Ngoài hợp đồng

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E3 failed — 12 ca đều qua nhưng phép canh hydration ghi 1 cảnh báo ở ca «three kinds» khổ 1440; địa chỉ của nút «Thêm căn» khác thứ tự bộ lọc giữa bản vẽ máy chủ và trình duyệt. Returned to implementation.

Round 2: mọi eval đạt (E11 mang sang từ lượt 1), ba lệnh chung xanh. Soát mã còn hai mục mức vừa trong hợp đồng ở AC-10, ghi trong review-findings.md; chờ người quyết.
