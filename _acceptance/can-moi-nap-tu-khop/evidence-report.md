---
schema_version: 2
feature_slug: can-moi-nap-tu-khop
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: dd0cd1df6452d9539624b3b4d911a24c4be32397
human_signoff:
---

# Evidence Report: can-moi-nap-tu-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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
  run_id: minted-can-moi-nap-tu-khop-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-can-moi-nap-tu-khop-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-can-moi-nap-tu-khop-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-can-moi-nap-tu-khop-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-can-moi-nap-tu-khop-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-can-moi-nap-tu-khop-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E7
  run_id: minted-can-moi-nap-tu-khop-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: minted-can-moi-nap-tu-khop-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T01:16:19Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-moi-nap-tu-khop-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-24T01:16:19Z

- cmd: npm run build
  run_id: minted-can-moi-nap-tu-khop-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-24T01:16:19Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-moi-nap-tu-khop-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-24T01:16:19Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả HEAD lẫn baseline. Baseline của cả tám eval là n-a (không đo), nên báo cáo này chưa có bằng chứng A/B rằng các eval phân biệt được code cũ với code mới.

Baseline khong do

- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần và không eval nào dao động.

## Iterations

Round 1: E1–E8 và ba lệnh suite đều qua trên Mini M6; verdict PENDING-JUDGMENT. Rà soát mã nêu một điểm trong hợp đồng (AC-3, thứ tự khớp giữa hai cách viết trong một tệp) và chín mục ngoài hợp đồng. Sau vòng này đã sửa thứ tự khớp và siết phép đo E3, E4, E5, E8 (decisions.jsonl d-21 đến d-25); hai ngả được để ngoài (d-26, d-27).

Round 2: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì rà soát mã còn bốn mục trong hợp đồng, cùng về AC-3 (thứ tự khớp được hứa rộng hơn điều mã làm, và E3 không đo tới). Sau vòng này câu luật trong ontology, wiki và chú thích được nói hẹp lại và E3 được thêm ca (d-28 đến d-34).

Round 3: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì rà soát mã còn một mục trong hợp đồng (AC-3, mức vừa): khớp căn vừa tạo ở một lượt có thể làm lượt sau bỏ dòng mà bước xem trước đã hứa tạo, lần nạp vẫn báo xong. Người rà soát ghi là đã dựng lại được qua cửa thật; E3 không đo tới ngả này. Đọc review-findings.md trước khi ký. Có thêm một mục ngoài hợp đồng mới; chín mục mang sang từ vòng 1 không chấm lại. Đây là vòng thứ ba, đã tới trần: chuyển người quyết.
