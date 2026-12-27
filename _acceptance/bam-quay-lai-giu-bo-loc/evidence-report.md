---
schema_version: 2
feature_slug: bam-quay-lai-giu-bo-loc
verdict: REJECT
failed_evals: [E3]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d8896cce4949841eb790aabf43ed757098a8c498
human_signoff:
---

# Evidence Report: bam-quay-lai-giu-bo-loc

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-5 | test | FAIL |
| E4 | AC-6 | test | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-9 | test | PASS |
| E8 | AC-9 | script | PASS |
| E9 | AC-3 | ui-check | PASS |
| E10 | AC-3 | script | PASS |
| E11 | AC-3 | script | PASS |
| E12 | AC-10 | test | PASS |

E3 đỏ: 12 ca trình duyệt đều qua, nhưng phép canh hydration ghi 1 cảnh báo ở ca «kinds · 1440: three kinds, another screen, Back», nên lệnh `bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh kinds` kết thúc đỏ.

bộ test không chạy: eval đỏ E3 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn mã nền, chúng chứng minh lưới chung chứ không chứng minh tính năng): E10, E11. Cả hai là lưới giữ hồi quy về thiết kế; người đọc không nên coi chúng là bằng chứng riêng cho AC-3.

### Baseline khong do

- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh pending: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh inventory: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh kinds: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh same-screen: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh ways-on: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh first-read: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh tightened: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh faults: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh nav-entry: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7d4b0776e4ba99b665b69f73966d198d36dd079c — eval moi, chay tren code cu khong phan biet gi

## Evidence

- eval: E1
  run_id: r1-l1-1-20261227062435
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-bam-quay-lai-giu-bo-loc-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: r1-l3-1-20261227062435
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    [WebServer] +  href={"/inventory?filter=Listing.unitNumber%3AS1.01&status=Active&filter=Listing.list..."}
    [WebServer] -  href={"/inventory?filter=Listing.unitNumber%3AS1.01&filter=Listing.listPrice%3A%3C%3D..."}
    [WebServer]    Thêm căn
    ok 11 [1440] bam-quay-lai.spec.ts:279:5 kinds · 1440: three kinds, another screen, Back (6.8s)
    ok 12 [1440] bam-quay-lai.spec.ts:279:5 kinds · 360: three kinds, another screen, Back (7.0s)
    12 passed (1.4m)
    gac-hydration: 1 canh bao, bai: bam-quay-lai.spec.ts › kinds · 1440: three kinds, another screen, Back

- eval: E4
  run_id: minted-bam-quay-lai-giu-bo-loc-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-bam-quay-lai-giu-bo-loc-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-bam-quay-lai-giu-bo-loc-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E7
  run_id: minted-bam-quay-lai-giu-bo-loc-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bam-quay-lai-giu-bo-loc-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    27 of 27 faults turn their case red

- eval: E9
  run_id: 20261227062435
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (Căn chờ khớp, 1440 sáng, vừa lọc): nút "Chờ khớp", cột Tình trạng "Chọn 1", 3 dòng [Mã] A-1, A-2, A-3 đều gắn nhãn Chờ khớp, chân bảng "3 / 4 dòng" (sát mép dưới khung nhìn).
    step2 (quay lại): cùng nút, cùng 3 dòng, cùng "3 / 4 dòng"; chỉ thêm ô "Hôm nay" ở thanh trái được tô nhẹ.
    step3 (360 tối, vừa lọc): nút "Chờ khớp", 3 dòng A-1..A-3, "3 / 4 dòng", cột Dự án bị che một phần do cuộn ngang.
    step4 (quay lại): giống step3, cắt chữ y như vậy; chỉ nhãn "Hôm nay" ở thanh đáy sáng hơn.
    step5 (Bảng hàng, 1440, vừa lọc): nút "Chưa đủ để rao", 8 dòng S1.01-1202, S1.01-1604, S1.02-0602, S1.05-0606, S1.05-1602, E1-0504, E1-1003, C1-0802, tất cả trạng thái "Chưa đủ để rao", "8 / 60 dòng". Chip trong đầu cột Trạng thái bị cắt còn "Chưa", tên dự án và đầu chủ có chỗ bị cắt.
    step6 (sang màn khác rồi quay lại): cùng nút, cùng 8 căn, cùng "8 / 60 dòng", cùng các chỗ cắt như step5.
    step7 (360 tối, vừa lọc): nút "Chưa đủ để rao", "8 / 60 dòng", danh sách thẻ từ S1.01-1202 đến E1-1003 (7 thẻ trong khung).
    step8 (quay lại): cùng nút, số dòng và các thẻ; chỉ nhãn "Hôm nay" sáng hơn.
    step9 (góc nhìn đã lưu, 1440, vừa lọc): giống hệt step5.
    step10 (mở góc nhìn rồi quay lại): nút "Chưa đủ để rao", cùng 8 căn, "8 / 60 dòng", cùng các chỗ cắt.
    step11 (360, vừa lọc): giống hệt step7.
    step12 (quay lại): cùng nút, "8 / 60 dòng", cùng 7 thẻ; dòng đầu S1.01-1202 sáng nền (rê chuột).
    Không ảnh nào trống. Địa chỉ trong dia-chi.txt khớp từng cặp.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-bam-quay-lai-giu-bo-loc-E10-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-27T06:24:35Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E11
  run_id: minted-bam-quay-lai-giu-bo-loc-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T06:24:35Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: r1-l11-1-20261227062435
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-27T06:24:35Z
  output: |
    gac-hydration: 0 canh bao

## Known limits

## Ngoài hợp đồng

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E3 failed — 12 ca đều qua nhưng phép canh hydration ghi 1 cảnh báo ở ca «three kinds» khổ 1440; đoạn nhật ký cho thấy địa chỉ của nút «Thêm căn» khác nhau về thứ tự bộ lọc giữa hai bản vẽ (máy chủ và trình duyệt). Returned to implementation.
