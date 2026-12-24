---
schema_version: 2
feature_slug: can-moi-nap-tu-khop
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b686771031245c58ae54dbc6140ec1df69a611b8
human_signoff: Phan Le Manh 2026-12-25
---

# Evidence Report: can-moi-nap-tu-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 5: tám eval E1–E8 và ba lệnh suite (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đều qua trên Mini M6-01. Rà soát mã không còn điểm nào trong hợp đồng; các mục ngoài hợp đồng nằm ở `review-findings.md` và chờ người quyết ở Cổng 2.

Kết quả máy không mang giờ chạy, nên `verified_at` dưới đây ghi mốc của commit được chấm. Đó là cận dưới, không phải giờ chạy thật.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-can-moi-nap-tu-khop-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E2
  run_id: minted-can-moi-nap-tu-khop-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E3
  run_id: minted-can-moi-nap-tu-khop-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E4
  run_id: minted-can-moi-nap-tu-khop-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E5
  run_id: minted-can-moi-nap-tu-khop-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E6
  run_id: minted-can-moi-nap-tu-khop-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E7
  run_id: minted-can-moi-nap-tu-khop-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E8
  run_id: minted-can-moi-nap-tu-khop-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T18:06:53Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-moi-nap-tu-khop-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-24T18:06:53Z

- cmd: npm run build
  run_id: minted-can-moi-nap-tu-khop-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-24T18:06:53Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-moi-nap-tu-khop-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-24T18:06:53Z

## Known limits

- Các hạn chế của AC-1 và AC-3 ghi ở mục Notes của `contract.md` (sổ `decisions.jsonl`, dòng 47–70).
- Còn một câu chủ kho chưa được hỏi, cần trình ở Cổng 2 (dòng 70 của sổ). Với Quản trị sàn gán dự án, mất một dòng cho mỗi căn được gán, không phải tổng cộng một dòng. Với bấm khớp hoặc nạp danh mục, tệp có nhiều nhà như vậy có thể mất một dòng cho mỗi nhà (suy từ mã, chưa đo).

## Ngoài hợp đồng

- Có các mục ngoài hợp đồng mới của vòng này và các mục mang sang từ vòng trước, liệt kê ở `review-findings.md`. Người quyết ở Cổng 2.

## Analyst

none — không eval nào được ghi nhận là xanh trên cả HEAD lẫn baseline. Baseline của cả tám eval là n-a (không đo), nên báo cáo này chưa có bằng chứng A/B rằng các eval phân biệt được code cũ với code mới.

Baseline khong do

- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần và không eval nào dao động.

## Iterations

Round 1: E1–E8 và ba lệnh suite đều qua trên Mini M6; verdict PENDING-JUDGMENT. Rà soát mã nêu một điểm trong hợp đồng (AC-3, thứ tự khớp giữa hai cách viết trong một tệp) và chín mục ngoài hợp đồng. Sau vòng này đã sửa thứ tự khớp và siết phép đo E3, E4, E5, E8 (decisions.jsonl d-21 đến d-25); hai ngả được để ngoài (d-26, d-27).

Round 2: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì rà soát mã còn bốn mục trong hợp đồng, cùng về AC-3. Sau vòng này câu luật trong ontology, wiki và chú thích được nói hẹp lại và E3 được thêm ca (d-28 đến d-34).

Round 3: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì còn một mục trong hợp đồng (AC-3, mức vừa: khớp căn vừa tạo ở một lô có thể làm lô sau bỏ dòng đã hứa). Đã tới trần ba vòng; chủ kho chọn lối sửa theo cách giữ chỗ rồi chấm vòng 4, vượt trần (d-38). Sau vòng này đã sửa mã, siết phép đo và ghi các hạn chế chủ kho nhận (d-43 đến d-63).

Round 4: REJECT. E1–E8, `make check` và `npm run build` qua; `DATABASE_URL= make e2e` đỏ 2 ca. Rà soát mã còn một mục trong hợp đồng (AC-3, mức vừa: hoàn tác một lần nạp khớp một căn đã hứa vào căn danh mục đang có tin, lô sau bỏ dòng của nó) và có thêm sáu mục ngoài hợp đồng mới. Sau vòng này đã sửa mã và siết E3 (d-64 đến d-67); chủ kho chọn lối chấm vòng 5 và nhận thêm một hạn chế (d-68). Lượt thử trước vòng 5 thấy một câu tìm kiếm chạy chậm, đã sửa (d-69, d-70).

Round 5: PASS. E1–E8 và ba lệnh suite đều qua trên Mini M6-01. Rà soát mã không còn mục nào trong hợp đồng.
